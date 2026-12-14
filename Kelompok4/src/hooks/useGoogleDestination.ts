import { useEffect } from 'react';
import { useRouter } from 'expo-router';
import { useAuth } from '@/context/auth-context';
import { supabase } from '@/lib/supabase';

// Tunggu profil dari AuthProvider untuk sesi Google yang baru selesai.
export function useGoogleDestination(email?: string) {
  const { user, loading } = useAuth();
  const router = useRouter();
  const ready = !!email && !loading;
  const matches = ready && user?.email?.toLowerCase() === email.toLowerCase();
  const destination = matches && user?.role === 'pelanggan' ? '/home'
    : matches && user?.role === 'admin' ? '/admin/dashboard' : null;
  const rejected = ready && !destination;

  useEffect(() => {
    if (destination) router.replace(destination);
    if (rejected) void supabase.auth.signOut({ scope: 'local' });
  }, [destination, rejected, router]);

  if (!rejected) return '';
  return 'Profil Google tidak tersedia atau tidak aktif. Untuk akun kurir, masuk dengan nomor HP.';
}
