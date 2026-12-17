import { supabase } from '../supabase';
import { agregasiMinggu, type OrderPenjualan, WINDOW } from './forecast-preprocess';

export async function getSeriMingguan(menu: string, hariIni: string) {
  const rows: OrderPenjualan[] = [];
  const pageSize = 200;
  // Cari hari jualan yang tercatat, termasuk jika ada minggu libur.
  for (let start = 0; ; start += pageSize) {
    const { data, error } = await supabase
      .from('pesanan')
      .select('tanggal, nomor_order, catatan, pesanan_items!inner(nama_menu, qty)')
      .eq('status', 'Selesai')
      .or('is_dibatalkan.eq.false,is_dibatalkan.is.null')
      .lt('tanggal', hariIni)
      .ilike('pesanan_items.nama_menu', menu)
      .order('tanggal', { ascending: false })
      .order('id')
      .range(start, start + pageSize - 1);
    if (error || !data) throw new Error('Riwayat penjualan gagal dimuat. Periksa koneksi lalu coba lagi.');
    rows.push(...data);
    const seri = agregasiMinggu(rows, menu, hariIni).slice(-WINDOW);
    // Jangan potong transaksi pada hari Minggu yang sama di batas halaman.
    const tanggalAkhir = data[data.length - 1]?.tanggal;
    if (data.length < pageSize || (seri.length === WINDOW && tanggalAkhir && tanggalAkhir < seri[0].minggu)) {
      return seri;
    }
  }
}
