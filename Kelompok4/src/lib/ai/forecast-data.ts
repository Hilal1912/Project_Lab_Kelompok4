// Mengambil data deret penjualan harian dari Supabase.
// Sumber: tabel pesanan + pesanan_items (kolom tanggal, filter is_dibatalkan = false)
// Sama dengan getLaporanPenjualan di admin-service.ts.

import { supabase } from '../supabase';
import { WINDOW } from './forecast-preprocess';

export interface DataHarian {
  tanggal: string;
  qty: number;
}

/** Konversi nama menu menjadi slug lowercase untuk data CSV. */
export function keSlug(namaMenu: string): string {
  return namaMenu
    .toLowerCase()
    .replace(/\s+/g, '_')
    .replace(/[^a-z0-9_]/g, '');
}

/**
 * Ambil deret qty harian untuk satu menu, nDays hari terakhir.
 * Hari tanpa pesanan diisi 0 (diperlukan model — deret tidak boleh berlubang).
 */
export async function getSeriHarian(namaMenu: string, nDays: number = WINDOW): Promise<DataHarian[]> {
  // Hitung tanggal mulai
  const tglAkhir = new Date();
  const tglMulai = new Date();
  tglMulai.setDate(tglAkhir.getDate() - nDays + 1);

  const tglMulaiStr = tglMulai.toISOString().split('T')[0];
  const tglAkhirStr = tglAkhir.toISOString().split('T')[0];

  // Query pesanan yang tidak dibatalkan dalam rentang tanggal
  const { data: pesananList, error } = await supabase
    .from('pesanan')
    .select('id, tanggal')
    .gte('tanggal', tglMulaiStr)
    .lte('tanggal', tglAkhirStr)
    .eq('is_dibatalkan', false);

  if (error) {
    console.error('[forecast-data] Error mengambil pesanan:', error.message);
    return buatDeretKosong(tglMulaiStr, tglAkhirStr);
  }

  if (!pesananList || pesananList.length === 0) {
    return buatDeretKosong(tglMulaiStr, tglAkhirStr);
  }

  // Ambil items dari pesanan tersebut untuk menu yang diminta.
  // Pakai ilike dengan wildcard agar tetap ketemu walau ada perbedaan
  // spasi/kapitalisasi kecil, tapi juga coba exact match dulu agar tidak
  // salah ambil menu lain yang namanya mirip.
  const pesananIds = pesananList.map((p) => p.id);

  // Coba exact match dulu
  let { data: items, error: itemsError } = await supabase
    .from('pesanan_items')
    .select('pesanan_id, qty, nama_menu')
    .in('pesanan_id', pesananIds)
    .ilike('nama_menu', namaMenu);

  // Jika tidak ada hasil, coba partial match (menu dengan kata kunci utama)
  if ((!itemsError && (!items || items.length === 0))) {
    const result = await supabase
      .from('pesanan_items')
      .select('pesanan_id, qty, nama_menu')
      .in('pesanan_id', pesananIds)
      .ilike('nama_menu', `%${namaMenu}%`);
    items = result.data;
    itemsError = result.error;
  }

  if (itemsError || !items) {
    return buatDeretKosong(tglMulaiStr, tglAkhirStr);
  }

  // Buat map pesanan_id -> tanggal
  const tglMap: Record<string, string> = {};
  for (const p of pesananList) {
    if (p.tanggal) tglMap[p.id] = p.tanggal;
  }

  // Agregasi qty per tanggal
  const qtyPerTgl: Record<string, number> = {};
  for (const item of items) {
    const tgl = tglMap[item.pesanan_id];
    if (tgl) {
      qtyPerTgl[tgl] = (qtyPerTgl[tgl] ?? 0) + item.qty;
    }
  }

  // Buat deret lengkap (hari tanpa penjualan = 0)
  return buatDeretDenganData(tglMulaiStr, tglAkhirStr, qtyPerTgl);
}

/**
 * Hitung jumlah hari yang ada transaksi (qty > 0) dalam nDays hari terakhir.
 * Ini yang menentukan tangga fallback: <7 hari = kurang data, 7-13 = MA7, >=14 = TFLite.
 */
export async function getJumlahHariTransaksi(nDays: number = WINDOW): Promise<number> {
  const tglAkhir = new Date();
  const tglMulai = new Date();
  tglMulai.setDate(tglAkhir.getDate() - nDays + 1);

  const tglMulaiStr = tglMulai.toISOString().split('T')[0];
  const tglAkhirStr = tglAkhir.toISOString().split('T')[0];

  const { data, error } = await supabase
    .from('pesanan')
    .select('tanggal')
    .gte('tanggal', tglMulaiStr)
    .lte('tanggal', tglAkhirStr)
    .eq('is_dibatalkan', false);

  if (error || !data) return 0;

  const tglUnik = new Set(data.map((p) => p.tanggal).filter(Boolean));
  return tglUnik.size;
}

// ===== Helper =====

function buatDeretKosong(tglMulai: string, tglAkhir: string): DataHarian[] {
  return iterasiHari(tglMulai, tglAkhir).map((tgl) => ({ tanggal: tgl, qty: 0 }));
}

function buatDeretDenganData(
  tglMulai: string,
  tglAkhir: string,
  qtyPerTgl: Record<string, number>,
): DataHarian[] {
  return iterasiHari(tglMulai, tglAkhir).map((tgl) => ({
    tanggal: tgl,
    qty: qtyPerTgl[tgl] ?? 0,
  }));
}

function iterasiHari(tglMulai: string, tglAkhir: string): string[] {
  const hasil: string[] = [];
  const d = new Date(tglMulai);
  const akhir = new Date(tglAkhir);
  while (d <= akhir) {
    hasil.push(d.toISOString().split('T')[0]);
    d.setDate(d.getDate() + 1);
  }
  return hasil;
}
