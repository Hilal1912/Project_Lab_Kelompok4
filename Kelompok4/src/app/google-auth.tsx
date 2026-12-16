import { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Text, TouchableOpacity, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useGoogleDestination } from '@/hooks/useGoogleDestination';
import { supabase } from '@/lib/supabase';

async function exchange(code: string) {
  const { data, error } = await supabase.auth.exchangeCodeForSession(code);
  if (error || !data.user?.email) throw new Error('Sesi Google belum tersedia.');
  return data.user.email;
}

export default function GoogleAuthScreen() {
  const router = useRouter();
  const { code, error, error_code: errorCode } = useLocalSearchParams<{
    code?: string; error?: string; error_code?: string;
  }>();
  const pending = useRef<{ code: string; result: Promise<string> } | null>(null);
  const [email, setEmail] = useState<string>();
  const [failed, setFailed] = useState(false);
  const profileError = useGoogleDestination(email);

  useEffect(() => {
    if (error || errorCode || !code || typeof code !== 'string') return;
    let active = true;
    // Satu kode hanya boleh ditukarkan sekali, termasuk saat efek diulang.
    if (pending.current?.code !== code) pending.current = { code, result: exchange(code) };
    pending.current.result.then(
      value => { if (active) setEmail(value); },
      () => { if (active) setFailed(true); },
    );
    return () => { active = false; };
  }, [code, error, errorCode]);

  const message = error === 'access_denied' ? 'Login Google dibatalkan.'
    : (error || errorCode || failed || !code || typeof code !== 'string')
      ? 'Login Google gagal. Coba masuk lagi atau gunakan email.' : profileError;

  return (
    <View className="flex-1 items-center justify-center bg-orange-50 px-6">
      {message ? (
        <>
          <Text accessibilityRole="alert" className="mb-5 text-center text-base text-zinc-800">{message}</Text>
          <TouchableOpacity className="rounded-xl bg-green-800 px-6 py-4" onPress={() => router.dismissTo('/login')}>
            <Text className="font-semibold text-white">Kembali ke Login</Text>
          </TouchableOpacity>
        </>
      ) : <ActivityIndicator size="large" color="#166534" />}
    </View>
  );
}
