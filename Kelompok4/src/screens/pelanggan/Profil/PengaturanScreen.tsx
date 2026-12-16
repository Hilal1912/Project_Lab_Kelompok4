import React, { useState } from 'react';
import {
  Alert,
  ScrollView,
  Switch,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { supabase } from '@/lib/supabase';

export default function PengaturanScreen() {
  const router = useRouter();

  const [notifPesanan, setNotifPesanan] = useState(true);
  const [notifPromo, setNotifPromo] = useState(false);

  const handleHapusAkun = () => {
    Alert.alert(
      'Hapus Akun',
      'Apakah kamu yakin ingin menghapus akun? Semua data akan hilang secara permanen dan tidak bisa dipulihkan.',
      [
        { text: 'Batal', style: 'cancel' },
        {
          text: 'Hapus',
          style: 'destructive',
          onPress: async () => {
            try {
              await supabase.auth.signOut();
              router.replace('/login');
            } catch {
              Alert.alert('Error', 'Gagal menghapus akun. Hubungi admin.');
            }
          },
        },
      ]
    );
  };

  return (
    <SafeAreaView className="flex-1 bg-[#FAF8F1]">
      {/* Header */}
      <View className="h-[56px] px-5 flex-row items-center gap-3">
        <TouchableOpacity onPress={() => router.back()} className="p-1 -ml-1">
          <Ionicons name="arrow-back" size={22} color="#19231F" />
        </TouchableOpacity>
        <Text className="flex-1 text-[#19231F] text-[17px] font-semibold">Pengaturan</Text>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        className="flex-1 px-5"
        contentContainerStyle={{ paddingBottom: 40 }}
      >
        {/* Notifikasi */}
        <Text className="text-[#79828A] text-[11px] font-semibold uppercase tracking-wider mb-2 mt-4">
          Notifikasi
        </Text>
        <View className="bg-white rounded-[9px] border border-[#E1E4E1] px-[11px] mb-5">
          <View className="min-h-[46px] border-b border-[#EEF0EC] flex-row items-center gap-[9px]">
            <Ionicons name="notifications-outline" size={17} color="#68736E" />
            <Text className="flex-1 text-[#19231F] text-[12px]">Notifikasi status pesanan</Text>
            <Switch
              value={notifPesanan}
              onValueChange={setNotifPesanan}
              trackColor={{ false: '#E1E4E1', true: '#155A3D' }}
              thumbColor="white"
            />
          </View>
          <View className="min-h-[46px] flex-row items-center gap-[9px]">
            <Ionicons name="pricetag-outline" size={17} color="#68736E" />
            <Text className="flex-1 text-[#19231F] text-[12px]">Notifikasi promo & penawaran</Text>
            <Switch
              value={notifPromo}
              onValueChange={setNotifPromo}
              trackColor={{ false: '#E1E4E1', true: '#155A3D' }}
              thumbColor="white"
            />
          </View>
        </View>

        {/* Akun */}
        <Text className="text-[#79828A] text-[11px] font-semibold uppercase tracking-wider mb-2">
          Akun
        </Text>
        <View className="bg-white rounded-[9px] border border-[#E1E4E1] px-[11px] mb-5">
          <TouchableOpacity
            className="min-h-[46px] border-b border-[#EEF0EC] flex-row items-center gap-[9px] active:opacity-70"
            onPress={() => router.push('/edit-profil')}
          >
            <Ionicons name="person-outline" size={17} color="#68736E" />
            <Text className="flex-1 text-[#19231F] text-[12px]">Ubah Nama</Text>
            <Ionicons name="chevron-forward" size={16} color="#A9B0AC" />
          </TouchableOpacity>

          <TouchableOpacity
            className="min-h-[46px] flex-row items-center gap-[9px] active:opacity-70"
            onPress={handleHapusAkun}
          >
            <Ionicons name="trash-outline" size={17} color="#D65A55" />
            <Text className="flex-1 text-[#D65A55] text-[12px]">Hapus Akun</Text>
            <Ionicons name="chevron-forward" size={16} color="#A9B0AC" />
          </TouchableOpacity>
        </View>

        {/* Tentang */}
        <Text className="text-[#79828A] text-[11px] font-semibold uppercase tracking-wider mb-2">
          Tentang Aplikasi
        </Text>
        <View className="bg-white rounded-[9px] border border-[#E1E4E1] px-[11px] mb-5">
          <View className="min-h-[46px] border-b border-[#EEF0EC] flex-row items-center gap-[9px]">
            <Ionicons name="information-circle-outline" size={17} color="#68736E" />
            <Text className="flex-1 text-[#19231F] text-[12px]">Versi Aplikasi</Text>
            <Text className="text-[#79828A] text-[12px]">1.0.0</Text>
          </View>
          <View className="min-h-[46px] flex-row items-center gap-[9px]">
            <Ionicons name="storefront-outline" size={17} color="#68736E" />
            <Text className="flex-1 text-[#19231F] text-[12px]">NasbakPintar — Nasi Bakar Ibu Efri</Text>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
