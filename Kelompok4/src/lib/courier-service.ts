// Service layer untuk semua operasi kurir ke Supabase
import { supabase } from './supabase';
import type { DbPesanan, DbPesananItem, DbKendaraan, DbUser } from './supabase-types';

export interface PesananKurir extends DbPesanan {
  pesanan_items: DbPesananItem[];
  pelanggan?: { nama: string; no_hp: string | null } | null;
}

// Tanpa preferensi tersimpan, kurir aktif dapat menerima pesanan seperti semula.
export async function getCourierAvailability(courierId: string): Promise<boolean | null> {
  const { data, error } = await supabase.from('kurir_ketersediaan')
    .select('tersedia').eq('kurir_id', courierId).maybeSingle();
  if (error) return null;
  return data?.tersedia ?? true;
}

export async function setCourierAvailability(courierId: string, available: boolean): Promise<void> {
  const { data, error } = await supabase.from('kurir_ketersediaan')
    .upsert({ kurir_id: courierId, tersedia: available }, { onConflict: 'kurir_id' })
    .select('tersedia').single();
  if (error?.code === '42501') throw new Error('Akses akun kurir dibatasi. Hubungi pengelola.');
  if (error || data?.tersedia !== available) throw new Error('Status belum tersimpan. Periksa koneksi lalu coba lagi.');
}

// Ambil profil kurir dari tabel users
export async function getProfilKurir(userId: string): Promise<DbUser | null> {
  const { data, error } = await supabase
    .from('users')
    .select('*')
    .eq('id', userId)
    .eq('role', 'kurir')
    .maybeSingle();
  if (error) throw error;
  return data;
}

// Ambil pesanan aktif kurir (bukan selesai/dibatalkan) berdasarkan kurir_id
export async function getPesananAktifKurir(kurirId: string): Promise<PesananKurir[]> {
  const { data, error } = await supabase
    .from('pesanan')
    .select('*, pesanan_items(*)')
    .eq('kurir_id', kurirId)
    .eq('jenis_order', 'Delivery')
    .eq('is_dibatalkan', false)
    .not('status', 'eq', 'Selesai')
    .order('created_at', { ascending: false });
  if (error) throw error;
  return (data ?? []) as PesananKurir[];
}

// Antrean awal dan pesanan yang sudah disiapkan admin.
// Mencakup SEMUA pesanan Delivery yang belum ada kurirnya (berapapun statusnya),
// supaya pesanan yang statusnya sudah diubah admin tetap terlihat kurir.
export async function getPesananAntrian(): Promise<PesananKurir[]> {
  const { data, error } = await supabase
    .from('pesanan')
    .select('*, pesanan_items(*)')
    .eq('jenis_order', 'Delivery')
    .is('kurir_id', null)
    .eq('is_dibatalkan', false)
    .not('status', 'eq', 'Selesai')
    .not('status', 'eq', 'Dibatalkan')
    .order('created_at', { ascending: false });
  if (error) throw error;
  return (data ?? []) as PesananKurir[];
}

// Ambil riwayat pengantaran selesai oleh kurir
export async function getRiwayatPengantaran(kurirId: string): Promise<PesananKurir[]> {
  const { data, error } = await supabase
    .from('pesanan')
    .select('*, pesanan_items(*)')
    .eq('kurir_id', kurirId)
    .eq('status', 'Selesai')
    .order('updated_at', { ascending: false });
  if (error) throw error;
  return (data ?? []) as PesananKurir[];
}

// Ambil detail satu pesanan
export async function getDetailPesanan(
  pesananId: string,
  kurirId: string,
  signal: AbortSignal,
): Promise<PesananKurir | null> {
  const { data, error } = await supabase
    .from('pesanan')
    .select('*, pesanan_items(*)')
    .eq('id', pesananId)
    .eq('jenis_order', 'Delivery')
    .eq('is_dibatalkan', false)
    .or(`kurir_id.eq.${kurirId},and(kurir_id.is.null,status.in.(Dalam Antrian,Siap Diambil))`)
    .abortSignal(signal)
    .maybeSingle();
  if (error) throw error;
  return data as PesananKurir | null;
}

export type DeliveryAction = 'ambil' | 'antar' | 'selesai' | 'jalan' | 'tiba' | 'kendala';

export async function applyDeliveryAction(orderId: string, action: DeliveryAction, note?: string) {
  // Server memeriksa pemilik, mengunci pesanan dan mencatat progres sekaligus.
  const { data, error } = await supabase.rpc('courier_delivery_action', {
    p_order_id: orderId, p_action: action, p_note: note?.trim() || null,
  });
  if (error?.code === '42501' || error?.code === 'PGRST202' || data === 'forbidden') {
    throw new Error('Akses kurir belum tersedia. Hubungi admin untuk memeriksa akun dan izin pesanan.');
  }
  if (error) throw new Error('Pembaruan belum dapat dikonfirmasi. Periksa koneksi dan muat ulang pesanan.');
  if (data === 'taken') throw new Error('Pesanan ini sudah diambil kurir lain.');
  if (data === 'unavailable_courier') throw new Error('Ubah Status Kurir menjadi Tersedia untuk mengambil pesanan baru.');
  if (data === 'unavailable') throw new Error('Pesanan dibatalkan atau sudah tidak tersedia.');
  if (data !== 'ok') throw new Error('Status pesanan berubah. Periksa kembali detail pesanan.');
}

// Ambil kendaraan kurir
export async function getKendaraanKurir(kurirId: string): Promise<DbKendaraan | null> {
  const { data, error } = await supabase
    .from('kendaraan')
    .select('*')
    .eq('kurir_id', kurirId)
    .eq('is_aktif', true)
    .maybeSingle();
  if (error) throw error;
  return data;
}

// Hanya pendaftaran pertama yang langsung aktif. Edit tidak mengubah pilihan.
export async function saveKendaraanKurir(
  kurirId: string,
  payload: Pick<DbKendaraan, 'jenis' | 'merek_model' | 'warna' | 'plat_nomor'>,
  target: { id: string } | { first: boolean },
): Promise<void> {
  const table = supabase.from('kendaraan');
  const query = 'id' in target
    ? table.update(payload).eq('id', target.id).eq('kurir_id', kurirId)
    : table.insert({ ...payload, kurir_id: kurirId, is_aktif: target.first });
  const { data, error } = await query.select('id').maybeSingle();
  if (error?.code === '23505') throw new Error('Daftar kendaraan berubah. Muat ulang sebelum menyimpan lagi.');
  if (error?.code === '42501') throw new Error('Akses kendaraan dibatasi. Periksa akun kurir dengan pengelola.');
  if (error || !data) throw new Error('Kendaraan belum tersimpan. Periksa data atau hubungi admin.');
}

// Update profil kurir (nama, no_hp)
export async function updateProfilKurir(
  userId: string,
  payload: Pick<DbUser, 'nama' | 'no_hp'>,
): Promise<Pick<DbUser, 'id' | 'nama' | 'no_hp'>> {
  const { data, error } = await supabase
    .from('users')
    .update(payload)
    .eq('id', userId)
    .eq('role', 'kurir')
    .eq('is_aktif', true)
    .select('id, nama, no_hp')
    .maybeSingle();
  if (error?.code === '23505') throw new Error('Nomor HP sudah digunakan akun lain.');
  if (error?.code === '42501' || (!error && !data)) throw new Error('Profil kurir tidak dapat diubah. Periksa status akun dengan pengelola.');
  if (error || !data || data.id !== userId) throw new Error('Profil belum tersimpan. Periksa koneksi atau hubungi admin untuk memeriksa izin profil.');
  return data;
}

// Ambil semua kendaraan kurir (aktif dan tidak aktif)
export async function getAllKendaraanKurir(kurirId: string): Promise<DbKendaraan[]> {
  const { data, error } = await supabase
    .from('kendaraan')
    .select('*')
    .eq('kurir_id', kurirId)
    .order('is_aktif', { ascending: false, nullsFirst: false })
    .order('created_at', { ascending: false })
    .order('id');
  if (error) throw error;
  return data ?? [];
}

export async function setKendaraanAktif(kendaraanId: string): Promise<void> {
  const { data, error } = await supabase.rpc('set_kendaraan_aktif', { p_kendaraan_id: kendaraanId });
  if (error) throw new Error('Pilihan kendaraan belum dapat dikonfirmasi. Periksa koneksi dan coba lagi.');
  if (data !== true) throw new Error('Kendaraan ini tidak ditemukan. Muat ulang daftar kendaraan.');
}

// Hapus kendaraan
export async function hapusKendaraan(kendaraanId: string): Promise<void> {
  const { error } = await supabase.from('kendaraan').delete().eq('id', kendaraanId);
  if (error) throw error;
}

// Batalkan pesanan oleh kurir
export async function batalkanPesananKurir(
  pesananId: string,
  kurirId: string,
  alasan: string,
  catatan: string,
): Promise<void> {
  const { error: pesananError } = await supabase
    .from('pesanan')
    .update({ is_dibatalkan: true, status: 'Dibatalkan', alasan_batal: alasan, catatan_batal: catatan })
    .eq('id', pesananId);
  if (pesananError) throw pesananError;

  const { error: batalError } = await supabase
    .from('pembatalan_pesanan')
    .insert({
      pesanan_id: pesananId,
      dibatalkan_oleh: kurirId,
      role_pembatal: 'kurir',
      alasan,
      catatan_kendala: catatan,
    });
  if (batalError) throw batalError;
}

// ─── Compatibility wrappers (screen kurir memakai API lama) ──────────────────

// getDetailPesanan versi 1-arg (tanpa kurirId & signal)
export async function getDetailPesananSimple(pesananId: string): Promise<PesananKurir | null> {
  const { data, error } = await supabase
    .from('pesanan')
    .select('*, pesanan_items(*)')
    .eq('id', pesananId)
    .maybeSingle();
  if (error) throw error;
  return data as PesananKurir | null;
}

// updateKendaraanKurir — versi 2-arg (kendaraanId, payload)
export async function updateKendaraanKurir(
  kendaraanId: string,
  payload: Partial<Pick<DbKendaraan, 'jenis' | 'merek_model' | 'warna' | 'plat_nomor'>>,
): Promise<void> {
  const { error } = await supabase.from('kendaraan').update(payload).eq('id', kendaraanId);
  if (error) throw error;
}

// setKendaraanAktif versi 2-arg (kendaraanId, kurirId) — kurirId diabaikan, pakai RPC
export async function setKendaraanAktifCompat(kendaraanId: string, _kurirId?: string): Promise<void> {
  return setKendaraanAktif(kendaraanId);
}

// tambahKendaraan — versi 3-arg (kurirId, payload, jadikanAktif)
export async function tambahKendaraan(
  kurirId: string,
  payload: Pick<DbKendaraan, 'jenis' | 'merek_model' | 'warna' | 'plat_nomor'>,
  jadikanAktif: boolean,
): Promise<void> {
  if (jadikanAktif) {
    // Nonaktifkan kendaraan lain dulu
    await supabase.from('kendaraan').update({ is_aktif: false }).eq('kurir_id', kurirId);
  }
  const { error } = await supabase.from('kendaraan').insert({
    ...payload,
    kurir_id: kurirId,
    is_aktif: jadikanAktif,
  });
  if (error) throw error;
}

// updateStatusPesanan versi 4-arg (pesananId, kurirId, statusBaru, catatan?)
export async function updateStatusPesanan(
  pesananId: string,
  kurirId: string,
  statusBaru: string,
  catatan?: string,
): Promise<void> {
  const { error: pesananError } = await supabase
    .from('pesanan')
    .update({ status: statusBaru, progres_kurir: statusBaru })
    .eq('id', pesananId);
  if (pesananError) throw pesananError;

  const { error: progresError } = await supabase
    .from('progres_pengantaran')
    .insert({
      pesanan_id: pesananId,
      kurir_id: kurirId,
      progres: statusBaru,
      catatan: catatan ?? null,
      waktu: new Date().toISOString(),
    });
  if (progresError) throw progresError;
}
