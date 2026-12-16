/* eslint-disable react-hooks/set-state-in-effect */
import { Feather } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, ScrollView, Text, TextInput, TouchableOpacity, View } from 'react-native';
import ScreenWrapper from '../../components/layout/ScreenWrapper';
import CourierBottomTabs from '../../components/kurir/CourierBottomTabs';
import { supabase } from '../../lib/supabase';
import { updateKendaraanKurir, setKendaraanAktifCompat as setKendaraanAktif, getKendaraanKurir } from '../../lib/courier-service';
import type { DbKendaraan } from '../../lib/supabase-types';

const JENIS_OPTIONS = ['Motor', 'Mobil', 'Sepeda', 'Lainnya'];

export default function EditKendaraanScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const [kendaraan, setKendaraan] = useState<DbKendaraan | null>(null);
  const [jenis, setJenis] = useState('Motor');
  const [merekModel, setMerekModel] = useState('');
  const [warna, setWarna] = useState('');
  const [platNomor, setPlatNomor] = useState('');
  const [jadikanAktif, setJadikanAktif] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [kendaraanAktifInfo, setKendaraanAktifInfo] = useState<string | null>(null);
  const [kurirId, setKurirId] = useState('');

  useEffect(() => {
    const load = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user || !id) return;
      setKurirId(user.id);

      // Ambil data kendaraan yang mau diedit
      const { data, error } = await supabase.from('kendaraan').select('*').eq('id', id).maybeSingle();
      if (error || !data) { setLoading(false); return; }
      setKendaraan(data);
      setJenis(data.jenis);
      setMerekModel(data.merek_model);
      setWarna(data.warna);
      setPlatNomor(data.plat_nomor);
      setJadikanAktif(data.is_aktif ?? false);

      // Info kendaraan aktif saat ini
      const aktif = await getKendaraanKurir(user.id);
      if (aktif && aktif.id !== id) {
        setKendaraanAktifInfo(`${aktif.merek_model} · ${aktif.plat_nomor}`);
      }
      setLoading(false);
    };
    load().catch(() => setLoading(false));
  }, [id]);

  const handleSimpan = async () => {
    if (!merekModel.trim() || !warna.trim() || !platNomor.trim()) {
      Alert.alert('Lengkapi data', 'Semua field wajib diisi.');
      return;
    }
    if (!kendaraan) return;
    setSaving(true);
    try {
      await updateKendaraanKurir(kendaraan.id, {
        jenis,
        merek_model: merekModel.trim(),
        warna: warna.trim(),
        plat_nomor: platNomor.trim().toUpperCase(),
      });
      if (jadikanAktif && !kendaraan.is_aktif) {
        await setKendaraanAktif(kendaraan.id, kurirId);
      }
      Alert.alert('Berhasil', 'Data kendaraan berhasil disimpan.', [
        { text: 'OK', onPress: () => router.replace('/kendaraan-saya' as any) },
      ]);
    } catch (e: any) {
      Alert.alert('Error', e.message);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <ScreenWrapper className="flex-1 bg-[#fbf8f0]" style={{ width: '100%', maxWidth: 430, alignSelf: 'center' }}>
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator size="large" color="#176044" />
        </View>
      </ScreenWrapper>
    );
  }

  return (
    <ScreenWrapper className="flex-1 bg-[#fbf8f0]" style={{ width: '100%', maxWidth: 430, alignSelf: 'center' }}>
      <View className="h-14 flex-row items-center gap-3 px-5">
        <TouchableOpacity accessibilityRole="button" onPress={() => router.back()}>
          <Feather name="arrow-left" size={19} color="#202a27" />
        </TouchableOpacity>
        <Text className="text-[16px] font-semibold text-[#202a27]">Edit Kendaraan</Text>
      </View>

      <ScrollView className="flex-1 px-4 pt-2" contentContainerStyle={{ paddingBottom: 24 }}>
        {kendaraan && (
          <Text className="mb-4 text-[11px] leading-4 text-slate-500">
            Perbaiki informasi {kendaraan.merek_model}. Pastikan plat nomor sesuai dengan kendaraanmu.
          </Text>
        )}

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
              autoCapitalize="characters"
              placeholderTextColor="#9aa39e"
              className="rounded-lg border border-stone-200 bg-white px-3 py-3 text-[13px] text-[#202a27]"
            />
            <Text className="mt-1 text-[10px] text-slate-400">Plat nomor dapat diubah. Tulis sesuai plat yang terpasang pada kendaraan.</Text>
          </View>

          {/* Jadikan aktif */}
          {!kendaraan?.is_aktif && (
            <TouchableOpacity
              onPress={() => setJadikanAktif(!jadikanAktif)}
              className="flex-row items-center gap-3">
              <View className={`w-5 h-5 rounded border items-center justify-center ${jadikanAktif ? 'bg-emerald-800 border-emerald-800' : 'border-stone-300'}`}>
                {jadikanAktif && <Feather name="check" size={12} color="#fff" />}
              </View>
              <Text className="text-[13px] text-[#202a27]">Gunakan sebagai kendaraan aktif</Text>
            </TouchableOpacity>
          )}
        </View>

        {/* Info kendaraan aktif */}
        {kendaraanAktifInfo && (
          <View className="flex-row items-start gap-2 mt-3 px-1">
            <Feather name="check-circle" size={13} color="#176044" />
            <Text className="flex-1 text-[10px] leading-4 text-slate-500">
              Kendaraan aktif saat ini: {kendaraanAktifInfo}. Hanya satu kendaraan dapat aktif.
            </Text>
          </View>
        )}

        <TouchableOpacity
          onPress={handleSimpan}
          disabled={saving}
          className="mt-4 h-[52px] bg-[#155A3D] rounded-xl items-center justify-center">
          {saving
            ? <ActivityIndicator color="#fff" />
            : <Text className="text-white text-[14px] font-semibold">Simpan Perubahan</Text>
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
