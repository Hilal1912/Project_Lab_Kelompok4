// Satu observasi = total satu menu pada satu hari Minggu, zona Asia/Jakarta.
export const WINDOW = 4;
const DAY = 86_400_000;
const iso = (ms: number) => new Date(ms).toISOString().slice(0, 10);

export function kalenderWib(now = Date.now()) {
  const hariIni = iso(now + 7 * 3_600_000);
  const tanggal = Date.parse(hariIni);
  // Pada hari Minggu, data hari itu masih berjalan. Prediksi untuk hari ini.
  const hari = new Date(tanggal).getUTCDay();
  return { hariIni, target: iso(tanggal + ((7 - hari) % 7) * DAY) };
}

export type OrderPenjualan = {
  tanggal: string | null;
  nomor_order: string;
  catatan: string | null;
  pesanan_items: { nama_menu: string; qty: number }[];
};

export function agregasiMinggu(rows: OrderPenjualan[], menu: string, hariIni: string) {
  const sales = new Map<string, number>();
  const imports = new Map<string, Map<number, number>>();
  const name = menu.trim().toLowerCase();
  for (const row of rows) {
    if (!row.tanggal || row.tanggal >= hariIni) continue;
    const items = row.pesanan_items.filter(item => item.nama_menu.trim().toLowerCase() === name);
    if (!items.length) continue;
    const qty = items.reduce((sum, item) => sum + item.qty, 0);
    if (!Number.isFinite(qty) || qty < 0) throw new Error('Jumlah penjualan tidak valid.');
    const t = Date.parse(row.tanggal);
    if (row.catatan === 'DATA REAL HARIAN') {
      // Impor lama memecah satu tanggal CSV menjadi tujuh pesanan NBYYYYMMDD00..06.
      // Rekonstruksi tanggal aslinya sebelum menyaring hari Minggu.
      const match = /^NB(\d{8})(0[0-6])$/.exec(row.nomor_order);
      if (!match || match[1] !== row.tanggal.replace(/-/g, '')) continue;
      const offset = Number(match[2]);
      const start = t - offset * DAY;
      if (new Date(start).getUTCDay() !== 0) continue;
      const key = iso(start);
      const parts = imports.get(key) ?? new Map<number, number>();
      parts.set(offset, qty);
      imports.set(key, parts);
    } else if (new Date(t).getUTCDay() === 0) {
      sales.set(row.tanggal, (sales.get(row.tanggal) ?? 0) + qty);
    }
  }
  for (const [key, parts] of imports) {
    if (parts.size !== 7) continue;
    const total = [...parts.values()].reduce((sum, value) => sum + value, 0);
    sales.set(key, (sales.get(key) ?? 0) + total);
  }
  return [...sales].sort(([a], [b]) => a.localeCompare(b)).map(([minggu, qty]) => ({ minggu, qty }));
}
