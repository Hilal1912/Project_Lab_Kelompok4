import { getCurrentCustomerProfile } from './customer-profile';
import { supabase } from './supabase';

export function courierPhoneVariants(value: string): string[] {
  const phone = value.trim().replace(/[\s().-]/g, '');
  const match = /^(?:\+?62|0)?(8\d{7,12})$/.exec(phone);
  if (!match) return [];
  const local = match[1];
  return [...new Set([phone, '0' + local, '62' + local, '+62' + local, local])];
}

// Kedua RPC tim membandingkan no_hp persis. Coba format tersimpan sebelum
// meminta Supabase Auth memeriksa password, tanpa membaca tabel users saat anonim.
async function findAccount(numbers: string[], role: 'kurir' | 'pelanggan') {
  const rpc = role === 'kurir' ? 'get_email_by_kurir_no_hp' : 'get_email_by_no_hp';
  for (const number of numbers) {
    const { data, error } = await supabase.rpc(rpc, { no_hp_input: number });
    if (error) throw new Error('Nomor HP belum bisa diverifikasi. Periksa koneksi atau hubungi admin.');
    if (typeof data === 'string' && data.trim()) return { email: data.trim(), role };
  }
  return null;
}

export async function signInByPhone(phone: string, password: string, courierOnly = false) {
  const numbers = courierPhoneVariants(phone);
  if (!numbers.length) throw new Error('Masukkan nomor HP yang valid.');
  const invalid = 'Nomor HP atau password salah, atau akun tidak aktif.';
  const account = await findAccount(numbers, 'kurir') ??
    (courierOnly ? null : await findAccount(numbers, 'pelanggan'));
  if (!account) throw new Error(invalid);

  const { error } = await supabase.auth.signInWithPassword({ email: account.email, password });
  if (error) {
    if (error.status === 429) throw new Error('Terlalu banyak percobaan. Tunggu sebentar lalu coba lagi.');
    if (error.code === 'email_not_confirmed') throw new Error('Hubungi admin untuk konfirmasi akun.');
    throw new Error(invalid);
  }

  try {
    const current = await getCurrentCustomerProfile();
    if (!current.is_aktif || current.role !== account.role || !current.no_hp ||
        !numbers.includes(current.no_hp.trim().replace(/[\s().-]/g, ''))) {
      throw new Error(invalid);
    }
    return account.role;
  } catch (err) {
    await supabase.auth.signOut({ scope: 'local' });
    throw err;
  }
}
