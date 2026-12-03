// Preprocessing forecasting NasbakPintar — HARUS sama persis dengan train.py.
// train.py (k4_forecast): window 14 hari, normalisasi (x - mu) / sigma dengan
// mu/sigma dari data TRAIN (tersimpan di metrics.json -> "preprocess").
// Bila satu angka saja berbeda (window, mu, sigma, urutan hari), prediksi
// model menjadi sampah meski modelnya benar. File ini TIDAK boleh diubah
// tanpa mengubah train.py juga — keduanya harus selalu berpasangan.

export const WINDOW = 14;

export interface ModelCard {
  mu: number;
  sigma: number;
  window: number;
  modelMae: number | null;
  baselineMae: number | null;
}

/** Normalisasi satu nilai qty -> skala latih. Sama dengan train.py: (x - mu) / sigma. */
export function normalisasi(qty: number, mu: number, sigma: number): number {
  return (qty - mu) / sigma;
}

/** Kebalikan normalisasi: keluaran model (skala latih) -> qty asli. */
export function denormalisasi(nilai: number, mu: number, sigma: number): number {
  return nilai * sigma + mu;
}

/**
 * Ambil 14 hari terakhir dari deret qty (urut tanggal menaik).
 * Mengembalikan null bila data kurang dari 14 hari — pemanggil harus
 * memakai fallback MA7 (bila >= 7 hari) atau "belum cukup data".
 */
export function ambilWindow(deret: number[]): number[] | null {
  if (deret.length < WINDOW) return null;
  return deret.slice(deret.length - WINDOW);
}

/**
 * Baseline MA7 — SAMA PERSIS dengan train.py: rata-rata 7 hari terakhir.
 * Dipakai dua tempat: (1) pembanding model di metrics.json, (2) fallback
 * di aplikasi bila data 7-13 hari (model belum bisa dipakai).
 */
export function ma7(deret: number[]): number | null {
  if (deret.length < 7) return null;
  const tujuh = deret.slice(deret.length - 7);
  return tujuh.reduce((a, b) => a + b, 0) / tujuh.length;
}

/** Saran stok: prediksi dibulatkan ke atas (lebih baik pesan lebih daripada kurang). */
export function saranStok(prediksiQty: number): number {
  return Math.max(0, Math.ceil(prediksiQty));
}
