import { useRef, useState } from 'react';
import { GoogleSignin, statusCodes } from '@react-native-google-signin/google-signin';
import { supabase } from '@/lib/supabase';

const WEB_CLIENT_ID = '410465239330-5v2igp12r0hrhmf28c69cna59656i5ri.apps.googleusercontent.com';

GoogleSignin.configure({ webClientId: WEB_CLIENT_ID, scopes: ['profile', 'email'] });

class GoogleLoginError extends Error {}

async function signIn() {
  // Metro memuat useGoogleAuth.web.ts secara terpisah untuk browser.
  let idToken: string | null | undefined;
  try {
    const available = await GoogleSignin.hasPlayServices({ showPlayServicesUpdateDialog: false });
    if (!available) throw new GoogleLoginError('Aktifkan atau perbarui Google Play Services, lalu coba lagi.');
    const result = await GoogleSignin.signIn();
    if (result.type === 'cancelled') return;
    idToken = result.data.idToken;
  } catch (err) {
    const code = String((err as { code?: unknown })?.code ?? '');
    if (code === statusCodes.SIGN_IN_CANCELLED || code === statusCodes.IN_PROGRESS) return;
    const incompatible = code === '10' || code === 'DEVELOPER_ERROR' ||
      (err instanceof Error && err.message.includes('DEVELOPER_ERROR'));
    if (incompatible) {
      throw new GoogleLoginError('Google belum mengenali APK ini. Minta admin memeriksa nama paket dan SHA-1 di Google Cloud. Untuk sementara, gunakan email.');
    }
    if (code === statusCodes.PLAY_SERVICES_NOT_AVAILABLE) {
      throw new GoogleLoginError('Aktifkan atau perbarui Google Play Services, lalu coba lagi.');
    }
    throw err;
  }
  if (!idToken) throw new Error('Google tidak mengembalikan token.');
  const { data, error } = await supabase.auth.signInWithIdToken({ provider: 'google', token: idToken });
  if (error || !data.user?.email) throw new GoogleLoginError('Supabase belum menerima login Google. Hubungi admin atau masuk dengan email.');
  return data.user.email.toLowerCase();
}

export function useGoogleAuth() {
  const pending = useRef(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const signInWithGoogle = async () => {
    if (pending.current) return;
    pending.current = true;
    setLoading(true);
    setError('');
    try {
      return await signIn();
    } catch (err) {
      setError(err instanceof GoogleLoginError ? err.message : 'Login Google belum berhasil. Periksa koneksi atau coba masuk dengan email.');
    } finally {
      pending.current = false;
      setLoading(false);
    }
  };
  return { signInWithGoogle, loading, error };
}
