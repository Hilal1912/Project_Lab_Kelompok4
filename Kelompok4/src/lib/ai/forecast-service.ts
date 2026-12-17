import metrics from '../../../assets/ai/metrics.json';
import { getSeriMingguan } from './forecast-data';
import { kalenderWib, WINDOW } from './forecast-preprocess';
import { loadForecastModel } from './forecast-runtime';

let loading: ReturnType<typeof loadForecastModel> | undefined;

export type PrediksiMenu = Awaited<ReturnType<typeof prediksiUntukMenu>>;

export async function prediksiUntukMenu(menu: string) {
  const { hariIni, target } = kalenderWib();
  const seri = await getSeriMingguan(menu, hariIni);
  const base = { menu, target, seri };
  if (seri.length < WINDOW) return { ...base, sumber: 'kurang-data' as const };

  // Model menerima porsi asli berurutan dari terlama ke terbaru.
  const qty = seri.map(point => point.qty);
  const ma4 = qty.reduce((sum, q) => sum + q, 0) / WINDOW;
  try {
    loading ??= loadForecastModel();
    const predict = await loading;
    const raw = await predict(qty);
    if (!Number.isFinite(raw)) throw new Error('Prediksi TFLite tidak valid.');
    return {
      ...base, sumber: 'tflite' as const, prediksi: Math.max(0, Math.round(raw)),
      ma4, modelMae: metrics.model.MAE, baselineMae: metrics.baseline_ma4.MAE, nTest: metrics.n_test,
    };
  } catch (error) {
    // Jangan simpan kegagalan pemuatan. Hitung ulang dapat mencoba lagi.
    loading = undefined;
    console.warn('[forecast] TFLite', error);
    const reason = error instanceof Error && error.message.includes('Expo Go')
      ? error.message
      : 'Model TFLite gagal dijalankan. Muat ulang atau gunakan APK terbaru.';
    return { ...base, sumber: 'gagal' as const, reason, ma4 };
  }
}
