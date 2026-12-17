# /// script
# requires-python = ">=3.12,<3.13"
# dependencies = ["numpy==1.26.4", "ai-edge-litert==2.4.1", "tflite==2.18.0", "flatbuffers==26.12.11"]
# ///
"""Latih regresi ridge dari empat hari Minggu sebelumnya dan uji berkas TFLite."""
import csv
import hashlib
import json
import sys
from collections import defaultdict
from datetime import date
from pathlib import Path

import flatbuffers
import numpy as np
import tflite as tf
from ai_edge_litert.interpreter import Interpreter

WINDOW = 4
HOLDOUT = 2
DEST = Path(__file__).resolve().parents[1] / "assets" / "ai"


def read_sales(path):
    sales = defaultdict(dict)
    with open(path, encoding="utf-8-sig", newline="") as source:
        for row in csv.DictReader(source):
            day = date.fromisoformat(row["date"])
            if day.weekday() != 6:
                continue
            name = row["menu"].strip().lower()
            qty = int(row["qty"])
            if not name or qty < 0 or name in sales[day]:
                raise ValueError(f"Data kosong, negatif, atau duplikat pada {day} {name}")
            sales[day][name] = qty
    days = sorted(sales)
    if len(days) <= WINDOW + HOLDOUT:
        raise ValueError("Perlu sedikitnya 7 hari Minggu untuk pelatihan dan pengujian.")
    menus = sorted(set.intersection(*(set(sales[d]) for d in days)))
    if not menus:
        raise ValueError("Tidak ada menu dengan riwayat lengkap.")
    return days, menus, np.array([[sales[d][m] for m in menus] for d in days], dtype=float)


def fit(x, y):
    # Satu model untuk semua menu. Penalti rata-rata kuadrat bobot mengurangi
    # pengaruh kebetulan pada sampel kecil. Intersep tidak dikenai penalti.
    center = x.mean(axis=0)
    dx = x - center
    weights = np.linalg.solve(dx.T @ dx + len(x) * np.eye(WINDOW), dx.T @ (y - y.mean()))
    return weights, y.mean() - center @ weights


def export_tflite(weights, bias):
    # Operator FullyConnected bawaan TFLite, tanpa custom ops atau Select TF.
    b = flatbuffers.Builder(1024)

    def vector(start, offsets):
        start(b, len(offsets))
        for offset in reversed(offsets):
            b.PrependUOffsetTRelative(offset)
        return b.EndVector()

    def indices(values):
        return b.CreateNumpyVector(np.array(values, dtype="<i4"))

    def buffer(values=None):
        data = b.CreateByteVector(np.asarray(values, dtype="<f4").tobytes()) if values is not None else None
        tf.BufferStart(b)
        if data is not None:
            tf.BufferAddData(b, data)
        return tf.BufferEnd(b)

    def tensor(name, shape, buffer_id):
        label, dims = b.CreateString(name), indices(shape)
        tf.TensorStart(b)
        tf.TensorAddName(b, label)
        tf.TensorAddShape(b, dims)
        tf.TensorAddBuffer(b, buffer_id)
        tf.TensorAddType(b, tf.TensorType.FLOAT32)
        return tf.TensorEnd(b)

    buffers = vector(tf.ModelStartBuffersVector, [buffer(), buffer(weights), buffer([bias])])
    tensors = vector(tf.SubGraphStartTensorsVector, [
        tensor("porsi_mingguan", [1, WINDOW], 0),
        tensor("bobot", [1, WINDOW], 1),
        tensor("bias", [1], 2),
        tensor("prediksi", [1, 1], 0),
    ])
    tf.OperatorCodeStart(b)
    tf.OperatorCodeAddDeprecatedBuiltinCode(b, tf.BuiltinOperator.FULLY_CONNECTED)
    tf.OperatorCodeAddBuiltinCode(b, tf.BuiltinOperator.FULLY_CONNECTED)
    tf.OperatorCodeAddVersion(b, 1)
    codes = vector(tf.ModelStartOperatorCodesVector, [tf.OperatorCodeEnd(b)])

    tf.FullyConnectedOptionsStart(b)
    options = tf.FullyConnectedOptionsEnd(b)
    inputs, outputs = indices([0, 1, 2]), indices([3])
    tf.OperatorStart(b)
    tf.OperatorAddOpcodeIndex(b, 0)
    tf.OperatorAddInputs(b, inputs)
    tf.OperatorAddOutputs(b, outputs)
    tf.OperatorAddBuiltinOptionsType(b, tf.BuiltinOptions.FullyConnectedOptions)
    tf.OperatorAddBuiltinOptions(b, options)
    ops = vector(tf.SubGraphStartOperatorsVector, [tf.OperatorEnd(b)])

    name, inputs, outputs = b.CreateString("mingguan"), indices([0]), indices([3])
    tf.SubGraphStart(b)
    tf.SubGraphAddName(b, name)
    tf.SubGraphAddTensors(b, tensors)
    tf.SubGraphAddInputs(b, inputs)
    tf.SubGraphAddOutputs(b, outputs)
    tf.SubGraphAddOperators(b, ops)
    graphs = vector(tf.ModelStartSubgraphsVector, [tf.SubGraphEnd(b)])
    tf.ModelStart(b)
    tf.ModelAddVersion(b, 3)
    tf.ModelAddSubgraphs(b, graphs)
    tf.ModelAddOperatorCodes(b, codes)
    tf.ModelAddBuffers(b, buffers)
    b.Finish(tf.ModelEnd(b), file_identifier=b"TFL3")
    return bytes(b.Output())


def scores(actual, predicted):
    errors = predicted - actual
    return {"MAE": float(np.abs(errors).mean()), "RMSE": float(np.sqrt(np.mean(errors ** 2)))}


def main(path):
    days, menus, sales = read_sales(path)
    # Pisahkan berdasarkan tanggal target, bukan urutan baris menu.
    x = np.concatenate([sales[i-WINDOW:i].T for i in range(WINDOW, len(days))])
    y = sales[WINDOW:].flatten()
    split = len(y) - HOLDOUT * len(menus)
    weights, bias = fit(x[:split], y[:split])
    model = export_tflite(weights, bias)
    runtime = Interpreter(model_content=model)
    runtime.allocate_tensors()
    inp, = runtime.get_input_details()
    out, = runtime.get_output_details()
    assert list(inp["shape"]) == [1, WINDOW] and list(out["shape"]) == [1, 1]
    assert inp["dtype"] == out["dtype"] == np.float32

    def predict(row):
        runtime.set_tensor(inp["index"], np.array([row], dtype=np.float32))
        runtime.invoke()
        result = float(runtime.get_tensor(out["index"])[0, 0])
        np.testing.assert_allclose(result, row @ weights + bias, atol=1e-5)
        return max(0, result)

    predictions = np.array([predict(row) for row in x[split:]])
    metrics = {
        "model": {"type": "ridge", **scores(y[split:], predictions)},
        "baseline_ma4": scores(y[split:], x[split:].mean(axis=1)),
        "window": WINDOW, "n_train": split, "n_test": len(predictions),
        "train_sundays": [str(d) for d in days[:-HOLDOUT]],
        "test_sundays": [str(d) for d in days[-HOLDOUT:]],
        "menus": menus, "sha256": hashlib.sha256(model).hexdigest(),
    }
    print(json.dumps(metrics, indent=2))
    for menu, row in zip(menus, sales[-WINDOW:].T):
        print(menu, row, "TFLite", predict(row), "MA4", row.mean())
    DEST.mkdir(parents=True, exist_ok=True)
    (DEST / "model.tflite").write_bytes(model)
    (DEST / "metrics.json").write_text(json.dumps(metrics, indent=2) + "\n", encoding="utf-8")


if __name__ == "__main__":
    main(sys.argv[1])
