// Preprocessing forecasting NasbakPintar — unit MINGGUAN.
// Data warung bersifat mingguan (1 transaksi per minggu), sehingga
// prediksi dihitung per minggu menggunakan Moving Average 4 minggu (MA4).
// WINDOW = 10 minggu (jumlah data yang tersedia).

export const WINDOW = 10; // minggu

export interface ModelCard {
  mu: number;
  sigma: number;
  window: number;
  modelMae: number | null;
  baselineMae: number | null;
}

/** Normalisasi satu nilai qty -> skala latih. */
export function normalisasi(qty: number, mu: number, sigma: number): number {
  return (qty - mu) / sigma;
}

/** Kebalikan normalisasi: keluaran model -> qty asli. */
export function denormalisasi(nilai: number, mu: number, sigma: number): number {
  return nilai * sigma + mu;
}

/**
 * Ambil WINDOW minggu terakhir dari deret qty.
 * Mengembalikan null bila data kurang dari WINDOW minggu.
 */
export function ambilWindow(deret: number[]): number[] | null {
  if (deret.length < WINDOW) return null;
  return deret.slice(deret.length - WINDOW);
}

/**
 * Moving Average 4 minggu (MA4) — baseline prediksi mingguan.
 * Rata-rata 4 minggu terakhir yang ada data (qty > 0).
 */
export function ma7(deret: number[]): number | null {
  // Ambil 4 minggu terakhir yang punya data
  const berData = deret.filter((q) => q > 0);
  if (berData.length < 4) {
    // Kalau kurang 4 tapi ada minimal 1, pakai rata-rata semua yang ada
    if (berData.length >= 1) {
      return berData.reduce((a, b) => a + b, 0) / berData.length;
    }
    return null;
  }
  const empat = berData.slice(berData.length - 4);
  return empat.reduce((a, b) => a + b, 0) / empat.length;
}

/** Saran stok: prediksi dibulatkan ke atas. */
export function saranStok(prediksiQty: number): number {
  return Math.max(0, Math.ceil(prediksiQty));
}
