import { useRef, useState } from 'react';
import { supabase } from '@/lib/supabase';

// Hanya versi web yang melakukan pengalihan OAuth ke Google.
export function useGoogleAuth() {
  const pending = useRef(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function signInWithGoogle(): Promise<undefined> {
    if (pending.current) return;
    pending.current = true;
    setLoading(true);
    setError('');
    try {
      const { error: oauthError } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: { redirectTo: window.location.origin + '/google-auth' },
      });
      if (oauthError) throw oauthError;
    } catch {
      setError('Login Google belum berhasil. Periksa koneksi atau coba masuk dengan email.');
    } finally {
      pending.current = false;
      setLoading(false);
    }
  }

  return { signInWithGoogle, loading, error };
}
