#!/usr/bin/env python3
# SALINAN train.py -- split kronologis per menu (dibuat 2026-11-13).
# File asli train.py TIDAK diubah. Jalankan dari laptop (butuh tensorflow):
#   python train_kronologis.py --data data_dummy_nasbakpintar.csv
# Output menimpa model.tflite + metrics.json di folder ini (itu tujuannya: retrain).
"""
K4 NasbakPintar — Prediksi Permintaan Harian (arsitektur base mobile).

Arsitektur : Conv1D mini pada window 14 hari
             -> Conv1D(16) -> Conv1D(16) -> GlobalAveragePooling
             -> Dense(12) -> Dense(1)
             (dipilih karena LSTM gagal dikonversi TFLiteConverter standar;
              Conv1D setara ringannya dan 100% mobile-friendly)
             Input  : 14 hari permintaan terakhir (1 menu)
             Output : prediksi permintaan hari berikutnya
             Baseline pembanding: moving average 7 hari.
Data      : sintetis (seeded) bila --data tidak diisi.
            Data REAL: CSV dengan kolom date,menu,qty (lihat data_template.csv),
            contoh: 2026-10-01,nasi_bakar_ayam,45. Urut tanggal menaik.

Cara pakai : python k4_forecast/train.py [--data k4_forecast/data.csv]
Output     : k4_forecast/model.tflite , k4_forecast/metrics.json
"""
import argparse
import csv
import json
import os

import numpy as np

SEED = 42
np.random.seed(SEED)
os.environ["TF_CPP_MIN_LOG_LEVEL"] = "2"

import tensorflow as tf  # noqa: E402

tf.random.set_seed(SEED)

HERE = os.path.dirname(os.path.abspath(__file__))
W = 14  # window

ap = argparse.ArgumentParser(description="Latih model prediksi permintaan NasbakPintar")
ap.add_argument("--data", default=None,
                help="CSV data latih REAL: kolom date,menu,qty "
                     "(lihat data_template.csv). Kosongkan untuk sintetis.")
args = ap.parse_args()


def load_real_csv(path):
    per_menu = {}
    with open(path, newline="", encoding="utf-8") as f:
        rows = [r for r in csv.DictReader(f) if r.get("qty")]
    if len(rows) < 30:
        raise SystemExit(f"[error] data real terlalu sedikit ({len(rows)} baris). "
                         "Minimal 30 baris (disarankan >= 60 hari per menu).")
    for r in rows:
        per_menu.setdefault(r["menu"], []).append((r["date"], float(r["qty"])))
    series = {}
    for m, lst in per_menu.items():
        lst.sort(key=lambda x: x[0])
        series[m] = np.array([q for _, q in lst])
    return series


def gen_sintetis():
    menus = {"nasi_bakar_ayam": 42, "nasi_bakar_tongkol": 30, "nasi_bakar_jamur": 18}
    days = 240
    series = {}
    for m, base in menus.items():
        t = np.arange(days)
        weekend = ((t % 7) >= 5).astype(float)
        s = (base * (1 + 0.35 * weekend + 0.02 * t / 30)
             + np.random.normal(0, base * 0.12, days))
        series[m] = np.clip(s, 1, None).round()
    return series


if args.data:
    series = load_real_csv(args.data)
    print(f"[data] REAL dari {args.data}: menu={list(series)}")
else:
    series = gen_sintetis()
    print(f"[data] SINTETIS: menu={list(series)}")

# Split KRONOLOGIS per menu (pengganti split acak di train.py):
# tiap menu dipotong 80/20 menurut urutan tanggal, jadi test set selalu
# berisi 20% TERAKHIR tiap menu -- bukan window acak yang bisa bocor
# dari masa depan lewat window tetangga.
Xtr, Xte, ytr, yte = [], [], [], []
for s in series.values():
    if len(s) <= W:
        continue
    Xs = np.array([s[i:i + W] for i in range(len(s) - W)], dtype=float)[..., None]
    ys = np.array([s[i + W] for i in range(len(s) - W)], dtype=float)
    cut = int(0.8 * len(Xs))
    Xtr.append(Xs[:cut]); Xte.append(Xs[cut:])
    ytr.append(ys[:cut]); yte.append(ys[cut:])
Xtr = np.concatenate(Xtr); Xte = np.concatenate(Xte)
ytr = np.concatenate(ytr); yte = np.concatenate(yte)
mu, sigma = Xtr.mean(), Xtr.std() + 1e-8
Xtr_n, Xte_n = (Xtr - mu) / sigma, (Xte - mu) / sigma
print(f"[data] train={len(ytr)} test={len(yte)}")

model = tf.keras.Sequential(
    [
        tf.keras.layers.Input(shape=(W, 1)),
        tf.keras.layers.Conv1D(16, 3, activation="relu"),
        tf.keras.layers.Conv1D(16, 3, activation="relu"),
        tf.keras.layers.GlobalAveragePooling1D(),
        tf.keras.layers.Dense(12, activation="relu"),
        tf.keras.layers.Dense(1),
    ]
)
model.compile(optimizer="adam", loss="mse")
model.fit(Xtr_n, ytr, epochs=30, batch_size=32, verbose=0, validation_split=0.15)

pred = model.predict(Xte_n, verbose=0).ravel()
base = Xte[:, -7:, 0].mean(axis=1)  # baseline: moving average 7 hari


def mae(a, b):
    return float(np.mean(np.abs(a - b)))


def rmse(a, b):
    return float(np.sqrt(np.mean((a - b) ** 2)))


metrics = {
    "model": {"MAE": mae(pred, yte), "RMSE": rmse(pred, yte)},
    "baseline_ma7": {"MAE": mae(base, yte), "RMSE": rmse(base, yte)},
    "n_test": int(len(yte)),
    "data_source": args.data or "sintetis",
    "preprocess": {"mu": float(mu), "sigma": float(sigma)},
    "window": W,
}
print(f"[eval] model  MAE={metrics['model']['MAE']:.2f} "
      f"RMSE={metrics['model']['RMSE']:.2f}")
print(f"[eval] base   MAE={metrics['baseline_ma7']['MAE']:.2f} "
      f"RMSE={metrics['baseline_ma7']['RMSE']:.2f}")

converter = tf.lite.TFLiteConverter.from_keras_model(model)
with open(os.path.join(HERE, "model.tflite"), "wb") as f:
    f.write(converter.convert())
with open(os.path.join(HERE, "metrics.json"), "w") as f:
    json.dump(metrics, f, indent=2)
print("[ok] tersimpan: model.tflite, metrics.json")
print("[integrasi] Di HP: ambil 14 hari qty terakhir per menu dari backend, "
      "normalisasi (mu/sigma), TFLite -> prediksi besok -> tampilkan saran stok.")
