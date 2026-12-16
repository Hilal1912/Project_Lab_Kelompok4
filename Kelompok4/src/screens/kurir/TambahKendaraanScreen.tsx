/* eslint-disable react-hooks/set-state-in-effect */
import { Feather } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, Alert, ScrollView, Text, TextInput, TouchableOpacity, View } from 'react-native';
import ScreenWrapper from '../../components/layout/ScreenWrapper';
import CourierBottomTabs from '../../components/kurir/CourierBottomTabs';
import { supabase } from '../../lib/supabase';
import { tambahKendaraan, getKendaraanKurir } from '../../lib/courier-service';

const JENIS_OPTIONS = ['Motor', 'Mobil', 'Sepeda', 'Lainnya'];

export default function TambahKendaraanScreen() {
  const router = useRouter();
  const [jenis, setJenis] = useState('Motor');
  const [merekModel, setMerekModel] = useState('');
  const [warna, setWarna] = useState('');
  const [platNomor, setPlatNomor] = useState('');
  const [jadikanAktif, setJadikanAktif] = useState(false);
  const [saving, setSaving] = useState(false);
  const [kendaraanAktif, setKendaraanAktif] = useState<string | null>(null);

  // Ambil info kendaraan aktif saat ini
  useState(() => {
    supabase.auth.getUser().then(({ data: { user } }) => {
      if (!user) return;
      getKendaraanKurir(user.id).then((k) => {
        if (k) setKendaraanAktif(`${k.merek_model} · ${k.plat_nomor}`);
      });
    });
  });

  const handleSimpan = async () => {
    if (!merekModel.trim() || !warna.trim() || !platNomor.trim()) {
      Alert.alert('Lengkapi data', 'Semua field wajib diisi.');
      return;
    }
    setSaving(true);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('Tidak ada sesi aktif.');
      await tambahKendaraan(user.id, {
        jenis,
        merek_model: merekModel.trim(),
        warna: warna.trim(),
        plat_nomor: platNomor.trim().toUpperCase(),
      }, jadikanAktif);
      Alert.alert('Berhasil', 'Kendaraan berhasil ditambahkan.', [
        { text: 'OK', onPress: () => router.replace('/kendaraan-saya' as any) },
      ]);
    } catch (e: any) {
      Alert.alert('Error', e.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <ScreenWrapper className="flex-1 bg-[#fbf8f0]" style={{ width: '100%', maxWidth: 430, alignSelf: 'center' }}>
      <View className="h-14 flex-row items-center gap-3 px-5">
        <TouchableOpacity accessibilityRole="button" onPress={() => router.back()}>
          <Feather name="arrow-left" size={19} color="#202a27" />
        </TouchableOpacity>
        <Text className="text-[16px] font-semibold text-[#202a27]">Tambah Kendaraan</Text>
      </View>

      <ScrollView className="flex-1 px-4 pt-2" contentContainerStyle={{ paddingBottom: 24 }}>
        <Text className="mb-4 text-[11px] leading-4 text-slate-500">
          Tambahkan kendaraan lain untuk digunakan saat pengantaran.
        </Text>

        <View className="rounded-xl border border-stone-200 bg-white/80 p-4 gap-4">
          {/* Jenis Kendaraan */}
          <View>
            <Text className="mb-2 text-[12px] text-slate-500">Jenis kendaraan</Text>
            <View className="flex-row flex-wrap gap-2">
              {JENIS_OPTIONS.map((opt) => (
                <TouchableOpacity
                  key={opt}
                  onPress={() => setJenis(opt)}
                  className={`px-4 py-2 rounded-lg border ${jenis === opt ? 'bg-emerald-800 border-emerald-800' : 'bg-white border-stone-200'}`}>
                  <Text className={`text-[12px] font-medium ${jenis === opt ? 'text-white' : 'text-slate-500'}`}>{opt}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {/* Merek / Model */}
          <View>
            <Text className="mb-1.5 text-[12px] text-slate-500">Merek / Model</Text>
            <TextInput
              value={merekModel}
              onChangeText={setMerekModel}
              placeholder="Contoh: Honda Beat"
              placeholderTextColor="#9aa39e"
              className="rounded-lg border border-stone-200 bg-white px-3 py-3 text-[13px] text-[#202a27]"
            />
          </View>

          {/* Warna */}
          <View>
            <Text className="mb-1.5 text-[12px] text-slate-500">Warna</Text>
            <TextInput
              value={warna}
              onChangeText={setWarna}
              placeholder="Contoh: Putih"
              placeholderTextColor="#9aa39e"
              className="rounded-lg border border-stone-200 bg-white px-3 py-3 text-[13px] text-[#202a27]"
            />
          </View>

          {/* Plat Nomor */}
          <View>
            <Text className="mb-1.5 text-[12px] text-slate-500">Plat nomor</Text>
            <TextInput
              value={platNomor}
              onChangeText={setPlatNomor}
              placeholder="Contoh: E 9012 EF"
              placeholderTextColor="#9aa39e"
              autoCapitalize="characters"
              className="rounded-lg border border-stone-200 bg-white px-3 py-3 text-[13px] text-[#202a27]"
            />
            <Text className="mt-1 text-[10px] text-slate-400">Plat nomor dapat diubah. Tulis sesuai plat yang terpasang pada kendaraan.</Text>
          </View>

          {/* Jadikan aktif */}
          <TouchableOpacity
            onPress={() => setJadikanAktif(!jadikanAktif)}
            className="flex-row items-center gap-3">
            <View className={`w-5 h-5 rounded border items-center justify-center ${jadikanAktif ? 'bg-emerald-800 border-emerald-800' : 'border-stone-300'}`}>
              {jadikanAktif && <Feather name="check" size={12} color="#fff" />}
            </View>
            <Text className="text-[13px] text-[#202a27]">Gunakan sebagai kendaraan aktif</Text>
          </TouchableOpacity>
        </View>

        {/* Info kendaraan aktif */}
        {kendaraanAktif && (
          <View className="flex-row items-start gap-2 mt-3 px-1">
            <Feather name="check-circle" size={13} color="#176044" />
            <Text className="flex-1 text-[10px] leading-4 text-slate-500">
              Kendaraan aktif saat ini: {kendaraanAktif}. Hanya satu kendaraan dapat aktif.
            </Text>
          </View>
        )}

        <TouchableOpacity
          onPress={handleSimpan}
          disabled={saving}
          className="mt-4 h-[52px] bg-[#155A3D] rounded-xl items-center justify-center">
          {saving
            ? <ActivityIndicator color="#fff" />
            : <Text className="text-white text-[14px] font-semibold">Simpan Kendaraan</Text>
          }
        </TouchableOpacity>

        <TouchableOpacity
          onPress={() => router.back()}
          className="mt-3 h-[44px] border border-emerald-800 rounded-xl items-center justify-center">
          <Text className="text-emerald-800 text-[13px] font-medium">Batal</Text>
        </TouchableOpacity>
      </ScrollView>

      <CourierBottomTabs activeTab="profile" />
    </ScreenWrapper>
  );
}
