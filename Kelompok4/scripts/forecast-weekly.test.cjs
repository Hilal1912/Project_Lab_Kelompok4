// node --test scripts/forecast-weekly.test.cjs
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { join } = require('node:path');
const { createHash } = require('node:crypto');
const ts = require('typescript');
const metrics = require('../assets/ai/metrics.json');

function load(name, deps = {}) {
  const source = readFileSync(join(__dirname, '../src/lib/ai', name + '.ts'), 'utf8');
  const { outputText } = ts.transpileModule(source, {
    compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.CommonJS, esModuleInterop: true },
  });
  const exports = {};
  new Function('require', 'exports', outputText)(id => {
    assert.ok(Object.hasOwn(deps, id), id);
    return deps[id];
  }, exports);
  return exports;
}

const preprocess = load('forecast-preprocess');
const { agregasiMinggu, kalenderWib, WINDOW } = preprocess;
function sale(tanggal, qty, nama_menu = 'Gorengan') {
  return { tanggal, nomor_order: 'NB1', catatan: null, pesanan_items: [{ qty, nama_menu }] };
}
function split(date, qty) {
  return Array.from({ length: 7 }, (_, i) => {
    const day = new Date(Date.parse(date) + i * 86400000).toISOString().slice(0, 10);
    return {
      ...sale(day, Math.floor(qty / 7) + Number(i < qty % 7)),
      catatan: 'DATA REAL HARIAN', nomor_order: 'NB' + day.replaceAll('-', '') + '0' + i,
    };
  });
}

test('Model dan metrik mingguan berasal dari ekspor yang sama', () => {
  const model = readFileSync(join(__dirname, '../assets/ai/model.tflite'));
  assert.equal(model.toString('ascii', 4, 8), 'TFL3');
  assert.equal(createHash('sha256').update(model).digest('hex'), metrics.sha256);
  assert.equal(metrics.window, WINDOW);
  assert.ok(metrics.train_sundays.at(-1) < metrics.test_sundays[0]);
  assert.equal(metrics.n_test, metrics.menus.length * metrics.test_sundays.length);
});

test('Tanggal target mengikuti WIB, termasuk lima Minggu dan pergantian bulan', () => {
  assert.deepEqual(kalenderWib(Date.parse('2026-11-28T17:00:00Z')), { hariIni: '2026-11-29', target: '2026-11-29' });
  assert.deepEqual(kalenderWib(Date.parse('2026-11-29T17:00:00Z')), { hariIni: '2026-11-30', target: '2026-12-06' });
  assert.equal(kalenderWib(Date.parse('2026-12-31T16:00:00Z')).target, '2027-01-03');
});

test('Rekonstruksi impor tujuh hari, abaikan Sabtu dan impor parsial yang tumpang tindih', () => {
  const rows = [...split('2026-10-31', 49), ...split('2026-11-01', 49), ...split('2026-11-08', 48),
    ...split('2026-11-15', 50), ...split('2026-11-22', 49), ...split('2026-11-28', 48),
    ...split('2026-12-06', 60).slice(0, 6)];
  assert.deepEqual(agregasiMinggu(rows.reverse(), 'Gorengan', '2026-12-17').map(d => d.qty), [49, 48, 50, 49]);
});

test('Jumlahkan per menu, jangan isi libur dengan nol atau sertakan hari ini', () => {
  const rows = [sale('2026-11-01', 30), sale('2026-11-01', 9, 'gorengan'), sale('2026-11-01', 4, 'Gorengan jumbo'),
    sale('2026-11-07', 8), sale('2026-11-15', 0), sale('2026-11-29', 16)];
  assert.deepEqual(agregasiMinggu(rows, 'Gorengan', '2026-11-29'), [
    { minggu: '2026-11-01', qty: 39 }, { minggu: '2026-11-15', qty: 0 },
  ]);
});

test('Pemuatan APK memakai URL file lokal dan empat float32 dari lama ke baru', async () => {
  const deps = {
    './forecast-preprocess': preprocess,
    '../../../assets/ai/model.tflite': 71,
    'expo-constants': {
      __esModule: true, default: { executionEnvironment: 'standalone' }, ExecutionEnvironment: { StoreClient: 'storeClient' },
    },
    'expo-asset': { Asset: { loadAsync: async id => {
      assert.equal(id, 71);
      return [{ localUri: 'file:///app/model.tflite' }];
    } } },
    'react-native-fast-tflite': { loadTensorflowModel: async (source, delegates) => {
      assert.equal(source.url, 'file:///app/model.tflite');
      assert.deepEqual(delegates, []);
      return {
        inputs: [{ dataType: 'float32', shape: [1, 4] }], outputs: [{ dataType: 'float32', shape: [1, 1] }],
        runSync([buf]) {
          assert.deepEqual([...new Float32Array(buf)], [59, 58, 59, 60]);
          return [new Float32Array([58.45]).buffer];
        },
      };
    } },
  };
  const runtime = load('forecast-runtime', deps);
  const service = load('forecast-service', {
    './forecast-preprocess': preprocess,
    './forecast-runtime': runtime,
    '../../../assets/ai/metrics.json': metrics,
    './forecast-data': { getSeriMingguan: async name => (name === 'Baru' ? [1] : [59,58,59,60]).map(qty => ({qty})) },
  });
  assert.equal((await service.prediksiUntukMenu('Baru')).sumber, 'kurang-data');
  const result = await service.prediksiUntukMenu('Nasi Bakar Cumi');
  assert.equal(result.sumber, 'tflite');
  assert.equal(result.prediksi, 58);
  assert.equal(result.ma4, 59);
});

test('Output rusak tidak diberi label TFLite, lalu hitung ulang bisa pulih', async t => {
  t.mock.method(console, 'warn', () => {});
  let attempts = 0;
  const service = load('forecast-service', {
    './forecast-preprocess': preprocess,
    './forecast-runtime': { loadForecastModel: async () => {
      attempts++;
      return () => attempts === 1 ? NaN : 19.71;
    } },
    '../../../assets/ai/metrics.json': metrics,
    './forecast-data': { getSeriMingguan: async () => [18, 20, 19, 18].map(qty => ({ qty })) },
  });
  const first = await service.prediksiUntukMenu('Es Teh Manis');
  assert.equal(first.sumber, 'gagal');
  assert.equal(first.ma4, 18.75);
  assert.equal(first.prediksi, undefined);
  const next = await service.prediksiUntukMenu('Es Teh Manis');
  assert.equal(next.sumber, 'tflite');
  assert.equal(next.prediksi, 20);
  assert.equal(attempts, 2);
});
