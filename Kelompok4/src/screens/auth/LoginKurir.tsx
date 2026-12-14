import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, ScrollView, ActivityIndicator } from 'react-native';
import { useRouter } from 'expo-router';
import { Feather } from '@expo/vector-icons';
import ScreenWrapper from '@/components/layout/ScreenWrapper';
import { courierPhoneVariants, signInByPhone } from '@/lib/courier-login';

const LoginKurir = () => {
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState<{ phone?: string; password?: string }>({});
  const [loading, setLoading] = useState(false);
  const [loginError, setLoginError] = useState('');
  const router = useRouter();

  const validatePhone = (value: string) => {
    if (!value.trim()) return 'No. HP wajib diisi';
    return courierPhoneVariants(value).length ? '' : 'Masukkan nomor HP kurir yang valid';
  };

  const validatePassword = (value: string) => (
    value.trim() ? '' : 'Password wajib diisi'
  );

  const handleLogin = async () => {
    const nextErrors = {
      phone: validatePhone(phone),
      password: validatePassword(password),
    };
    setErrors(nextErrors);
    if (nextErrors.phone || nextErrors.password || loading) return;

    setLoading(true);
    setLoginError('');
    try {
      await signInByPhone(phone, password, true);
      router.replace('/pesanan-kurir');
    } catch (error) {
      setLoginError(error instanceof Error ? error.message : 'Gagal masuk sebagai kurir.');
    } finally {
      setLoading(false);
    }
  };

  const handlePhoneChange = (value: string) => {
    setLoginError('');
    setPhone(value);
    setErrors((current) => ({ ...current, phone: validatePhone(value) }));
  };

  const handlePasswordChange = (value: string) => {
    setLoginError('');
    setPassword(value);
    setErrors((current) => ({ ...current, password: validatePassword(value) }));
  };

  return (
    <ScreenWrapper>
      <ScrollView contentContainerStyle={{ flexGrow: 1, justifyContent: 'center', padding: 24 }} keyboardShouldPersistTaps="handled">
        <TouchableOpacity
          accessibilityRole="button"
          accessibilityLabel="Kembali ke pilihan akun"
          className="absolute left-6 top-4 h-10 w-10 justify-center"
          onPress={() => router.canGoBack() ? router.back() : router.replace('/login')}
        >
          <Feather name="arrow-left" size={22} color="#202a27" />
        </TouchableOpacity>

        <View className="items-center mb-8">
          <View className="mb-4 h-20 w-20 items-center justify-center rounded-full bg-emerald-100">
            <Feather name="truck" size={36} color="#176044" />
          </View>
          <Text className="text-2xl font-bold text-gray-800">Masuk Kurir</Text>
          <Text className="text-sm text-gray-500 mt-1 text-center">
            Silakan login untuk mengakses pesanan pengantaran.
          </Text>
        </View>

        <View className="space-y-4">
          <View>
            <Text className="text-sm font-medium text-gray-700 mb-1">No. HP</Text>
            <TextInput
              className={`bg-white border rounded-xl px-4 py-3 text-gray-800 ${errors.phone ? 'border-red-500' : 'border-gray-200'}`}
              placeholder="08 atau +62"
              accessibilityLabel="Nomor HP kurir"
              autoComplete="tel"
              editable={!loading}
              value={phone}
              onChangeText={handlePhoneChange}
              keyboardType="phone-pad"
            />
            {!!errors.phone && <Text className="text-red-600 text-xs mt-1">{errors.phone}</Text>}
          </View>

          <View>
            <Text className="text-sm font-medium text-gray-700 mb-1">Password</Text>
            <TextInput
              className={`bg-white border rounded-xl px-4 py-3 text-gray-800 ${errors.password ? 'border-red-500' : 'border-gray-200'}`}
              placeholder="Masukkan password"
              accessibilityLabel="Password kurir"
              editable={!loading}
              onSubmitEditing={handleLogin}
              secureTextEntry
              value={password}
              onChangeText={handlePasswordChange}
            />
            {!!errors.password && <Text className="text-red-600 text-xs mt-1">{errors.password}</Text>}
          </View>

          <TouchableOpacity
            className="bg-emerald-800 py-3.5 rounded-xl items-center mt-4"
            onPress={handleLogin}
            disabled={loading}
          >
            {loading
              ? <ActivityIndicator color="#fff" />
              : <Text className="text-white font-bold text-base">Login</Text>
            }
          </TouchableOpacity>
          {!!loginError && <Text accessibilityRole="alert" className="mt-3 text-sm text-red-700">{loginError}</Text>}
        </View>
      </ScrollView>
    </ScreenWrapper>
  );
};

export default LoginKurir;
