// Mengambil data deret penjualan dari Supabase.
// DATA MINGGUAN: warung buka sekali seminggu, jadi unit analisis adalah minggu.
// Prediksi menggunakan Moving Average 4 minggu (MA4) karena ada 10 minggu data.

import { supabase } from '../supabase';

export interface DataMingguan {
  minggu: string; // tanggal Senin (awal minggu), format YYYY-MM-DD
  qty: number;
}

export interface DataHarian {
  tanggal: string;
  qty: number;
}

/** Konversi nama menu menjadi slug lowercase. */
export function keSlug(namaMenu: string): string {
  return namaMenu
    .toLowerCase()
    .replace(/\s+/g, '_')
    .replace(/[^a-z0-9_]/g, '');
}

/** Tanggal Senin dari sembarang tanggal. */
function seninDariTanggal(d: Date): Date {
  const result = new Date(d);
  const day = result.getDay(); // 0=Minggu, 1=Senin...
  const diff = day === 0 ? -6 : 1 - day;
  result.setDate(result.getDate() + diff);
  result.setHours(0, 0, 0, 0);
  return result;
}

function formatDate(d: Date): string {
  return d.toISOString().split('T')[0];
}

/**
 * Ambil deret qty MINGGUAN untuk satu menu, nMinggu minggu terakhir.
 * Minggu tanpa pesanan diisi 0.
 */
export async function getSeriMingguan(namaMenu: string, nMinggu: number = 10): Promise<DataMingguan[]> {
  // Hitung rentang: dari Senin nMinggu minggu lalu sampai Senin minggu ini
  const sekarang = new Date();
  const seninSekarang = seninDariTanggal(sekarang);
  const seninMulai = new Date(seninSekarang);
  seninMulai.setDate(seninSekarang.getDate() - (nMinggu - 1) * 7);

  const tglMulaiStr = formatDate(seninMulai);
  const tglAkhirStr = formatDate(sekarang);

  // Ambil semua pesanan dalam rentang
  const { data: pesananList, error } = await supabase
    .from('pesanan')
    .select('id, tanggal')
    .gte('tanggal', tglMulaiStr)
    .lte('tanggal', tglAkhirStr)
    .eq('is_dibatalkan', false);

  if (error || !pesananList || pesananList.length === 0) {
    return buatDeretKosong(seninMulai, seninSekarang);
  }

  const pesananIds = pesananList.map((p) => p.id);

  // Exact match dulu
  let { data: items, error: itemsError } = await supabase
    .from('pesanan_items')
    .select('pesanan_id, qty, nama_menu')
    .in('pesanan_id', pesananIds)
    .ilike('nama_menu', namaMenu);

  // Fallback partial match
  if (!itemsError && (!items || items.length === 0)) {
    const result = await supabase
      .from('pesanan_items')
      .select('pesanan_id, qty, nama_menu')
      .in('pesanan_id', pesananIds)
      .ilike('nama_menu', `%${namaMenu}%`);
    items = result.data;
    itemsError = result.error;
  }

  if (itemsError || !items) {
    return buatDeretKosong(seninMulai, seninSekarang);
  }

  // Buat map pesanan_id -> tanggal
  const tglMap: Record<string, string> = {};
  for (const p of pesananList) {
    if (p.tanggal) tglMap[p.id] = p.tanggal;
  }

  // Agregasi qty per minggu (kunci = tanggal Senin)
  const qtyPerMinggu: Record<string, number> = {};
  for (const item of items) {
    const tglStr = tglMap[item.pesanan_id];
    if (!tglStr) continue;
    const senin = formatDate(seninDariTanggal(new Date(tglStr)));
    qtyPerMinggu[senin] = (qtyPerMinggu[senin] ?? 0) + item.qty;
  }

  // Buat deret lengkap semua minggu
  return buatDeretMinggu(seninMulai, seninSekarang, qtyPerMinggu);
}

/**
 * Hitung jumlah minggu yang ada transaksi (qty > 0) dalam nMinggu minggu terakhir.
 */
export async function getJumlahMingguTransaksi(nMinggu: number = 10): Promise<number> {
  const sekarang = new Date();
  const seninSekarang = seninDariTanggal(sekarang);
  const seninMulai = new Date(seninSekarang);
  seninMulai.setDate(seninSekarang.getDate() - (nMinggu - 1) * 7);

  const { data, error } = await supabase
    .from('pesanan')
    .select('tanggal')
    .gte('tanggal', formatDate(seninMulai))
    .lte('tanggal', formatDate(sekarang))
    .eq('is_dibatalkan', false);

  if (error || !data) return 0;

  // Hitung minggu unik
  const mingguUnik = new Set(
    data
      .filter((p) => p.tanggal)
      .map((p) => formatDate(seninDariTanggal(new Date(p.tanggal!))))
  );
  return mingguUnik.size;
}

// Fungsi lama tetap ada untuk kompatibilitas
export async function getSeriHarian(namaMenu: string, nDays: number = 14): Promise<DataHarian[]> {
  const nMinggu = Math.ceil(nDays / 7);
  const seri = await getSeriMingguan(namaMenu, nMinggu);
  // Konversi ke format harian untuk kompatibilitas
  return seri.map((s) => ({ tanggal: s.minggu, qty: s.qty }));
}

export async function getJumlahHariTransaksi(nDays: number = 14): Promise<number> {
  const nMinggu = Math.ceil(nDays / 7);
  return getJumlahMingguTransaksi(nMinggu);
}

// ===== Helpers =====

function buatDeretKosong(seninMulai: Date, seninAkhir: Date): DataMingguan[] {
  return iterasiMinggu(seninMulai, seninAkhir).map((minggu) => ({ minggu, qty: 0 }));
}

function buatDeretMinggu(
  seninMulai: Date,
  seninAkhir: Date,
  qtyPerMinggu: Record<string, number>,
): DataMingguan[] {
  return iterasiMinggu(seninMulai, seninAkhir).map((minggu) => ({
    minggu,
    qty: qtyPerMinggu[minggu] ?? 0,
  }));
}

function iterasiMinggu(seninMulai: Date, seninAkhir: Date): string[] {
  const hasil: string[] = [];
  const d = new Date(seninMulai);
  while (d <= seninAkhir) {
    hasil.push(formatDate(d));
    d.setDate(d.getDate() + 7);
  }
  return hasil;
}
