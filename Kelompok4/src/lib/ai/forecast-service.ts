// Layanan inferensi forecasting NasbakPintar.
//
// Jalur TFLite (on-device) hanya aktif di DEVELOPMENT BUILD (native).
// react-native-fast-tflite adalah modul native (Nitro/C++) dan TIDAK
// ada di dalam Expo Go — di Expo Go / web, layanan ini otomatis memakai
// fallback MA7 (JS murni). Karena itu fitur prediksi tetap bisa didemokan
// di Expo Go, tapi dengan label jujur "MA7", bukan "model TFLite".
//
// Runtime: react-native-fast-tflite 3.0.1 (CPU, delegate []).

import { Platform } from 'react-native';
import Constants, { ExecutionEnvironment } from 'expo-constants';
import { getJumlahHariTransaksi, getJumlahMingguTransaksi, getSeriHarian, getSeriMingguan, keSlug } from './forecast-data';
import { ambilWindow, denormalisasi, ma7, normalisasi, WINDOW } from './forecast-preprocess';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type TfliteModel = any;

const isExpoGo =
  Constants.executionEnvironment === ExecutionEnvironment.StoreClient ||
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  (Constants as any).appOwnership === 'expo';

// metrics.json hasil latih (disalin ke assets/ai/metrics.json).
// Metro membundel JSON lewat require; angka mu/sigma dibaca dari file ini.
// Path require naik 3 tingkat dari src/lib/ai/ ke root Kelompok4, lalu assets/ai/.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
let metricsJson: any = null;
try {
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  metricsJson = require('../../../assets/ai/metrics.json');
} catch {
  metricsJson = null;
}

export type PrediksiSumber = 'tflite' | 'ma7' | 'kurang-data';

export interface PrediksiMenu {
  menu: string;
  slug: string;
  prediksi: number | null; // porsi besok (dibulatkan), null bila kurang-data
  ma7: number | null;      // baseline MA7 (porsi), null bila < 7 hari data
  sumber: PrediksiSumber;
  catatan: string;         // penjelasan sumber, ditampilkan apa adanya di UI
  nHari: number;           // jumlah hari transaksi nyata dalam 14 hari terakhir
  modelMae: number | null; // dari metrics.json (data uji)
  baselineMae: number | null; // dari metrics.json (data uji)
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
let model: any | null = null;
let modelGagal: string | null = null;

function bacaMetrics(): { mu: number; sigma: number; modelMae: number | null; baselineMae: number | null } {
  const p = metricsJson?.preprocess ?? {};
  return {
    mu: typeof p.mu === 'number' ? p.mu : 0,
    sigma: typeof p.sigma === 'number' && p.sigma !== 0 ? p.sigma : 1,
    modelMae: typeof metricsJson?.model?.MAE === 'number' ? metricsJson.model.MAE : null,
    baselineMae: typeof metricsJson?.baseline_ma7?.MAE === 'number' ? metricsJson.baseline_ma7.MAE : null,
  };
}

/** true hanya bila model TFLite berhasil dimuat di proses ini. */
export function isTfliteAktif(): boolean {
  return model !== null;
}

/**
 * Muat model .tflite sekali (lazy). Di Expo Go / web langsung mengembalikan
 * null dengan pesan yang jelas — pemanggil memakai fallback MA7.
 */
export async function muatModel(): Promise<TfliteModel | null> {
  if (model) return model;
  if (modelGagal) return null;

  if (Platform.OS === 'web') {
    modelGagal = 'TFLite tidak didukung di web';
    return null;
  }

  if (isExpoGo) {
    modelGagal = 'TFLite tidak didukung di Expo Go (gunakan APK development/standalone)';
    return null;
  }

  // Guard tambahan: cek apakah NitroModules tersedia sebelum load
  try {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const nitro = require('react-native-nitro-modules');
    if (!nitro?.NitroModules) {
      modelGagal = 'NitroModules tidak tersedia di perangkat ini';
      return null;
    }
  } catch {
    modelGagal = 'react-native-nitro-modules tidak tersedia (Expo Go tidak didukung)';
    return null;
  }

  try {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const { loadTensorflowModel } = require('react-native-fast-tflite');
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    model = await loadTensorflowModel(require('../../../assets/ai/model.tflite'), []);

    // Verifikasi bentuk input
    const inp = model.inputs[0];
    if (!inp || inp.shape[0] !== 1 || inp.shape[1] !== WINDOW || inp.shape[2] !== 1 || inp.dataType !== 'float32') {
      throw new Error(
        `Bentuk input model tidak cocok: ${JSON.stringify(inp?.shape)} (diharapkan [1, ${WINDOW}, 1] float32)`,
      );
    }
    return model;
  } catch (e: unknown) {
    modelGagal = e instanceof Error ? e.message : 'Gagal memuat model TFLite';
    console.warn('[forecast] model TFLite gagal dimuat:', modelGagal);
    return null;
  }
}

/**
 * Prediksi permintaan minggu depan untuk satu menu.
 * Data warung bersifat mingguan — unit analisis adalah minggu.
 * Tangga fallback:
 *   1. >= 10 minggu data + model termuat  -> TFLite
 *   2. >= 4 minggu data (atau model gagal) -> MA4 (rata-rata 4 minggu terakhir)
 *   3. < 4 minggu data                    -> kurang-data (prediksi null)
 */
export async function prediksiUntukMenu(namaMenu: string): Promise<PrediksiMenu> {
  if (!metricsJson) {
    throw new Error('metrics.json belum ada di assets/ai/ — selesaikan Langkah 2 dulu (latih + salin model.tflite dan metrics.json).');
  }

  const { mu, sigma, modelMae, baselineMae } = bacaMetrics();
  const slug = keSlug(namaMenu);
  // Hitung langsung dalam satuan minggu
  const nHari = await getJumlahMingguTransaksi(WINDOW);
  const seri = await getSeriMingguan(namaMenu, WINDOW);
  const deret = seri.map((s) => s.qty);
  const nilaiMa7 = ma7(deret); // MA4 mingguan

  const dasar: Omit<PrediksiMenu, 'prediksi' | 'sumber' | 'catatan'> = {
    menu: namaMenu,
    slug,
    ma7: nilaiMa7 !== null ? Math.round(nilaiMa7 * 10) / 10 : null,
    nHari,
    modelMae,
    baselineMae,
  };

  // Kurang dari 4 minggu data — belum bisa prediksi
  if (nHari < 4) {
    return { ...dasar, prediksi: null, sumber: 'kurang-data', catatan: 'Belum cukup data (butuh minimal 4 minggu)' };
  }

  // Coba TFLite kalau data cukup dan model tersedia
  if (nHari >= WINDOW) {
    const m = await muatModel();
    if (m) {
      const window = ambilWindow(deret);
      if (window) {
        const ternormalisasi = window.map((q) => normalisasi(q, mu, sigma));
        const input = new Float32Array(ternormalisasi);
        const outputs = await m.run([input.buffer]);
        const y = new Float32Array(outputs[0]!)[0];
        const prediksi = Math.max(0, Math.round(denormalisasi(y, mu, sigma)));
        return { ...dasar, prediksi, sumber: 'tflite', catatan: 'Model TFLite (on-device)' };
      }
    }
  }

  // Fallback MA4 mingguan
  return {
    ...dasar,
    prediksi: nilaiMa7 !== null ? Math.max(0, Math.round(nilaiMa7)) : null,
    sumber: 'ma7',
    catatan: nHari < WINDOW
      ? `Estimasi MA4 mingguan (dari ${nHari} minggu data terakhir)`
      : 'Estimasi MA4 mingguan (model TFLite tidak termuat di perangkat ini)',
  };
}
