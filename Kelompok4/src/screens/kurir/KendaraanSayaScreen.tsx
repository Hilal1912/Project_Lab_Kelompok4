/* eslint-disable react-hooks/set-state-in-effect */
import { Feather } from '@expo/vector-icons';
import { useFocusEffect, useRouter } from 'expo-router';
import { useCallback, useState } from 'react';
import { ActivityIndicator, Alert, Modal, ScrollView, Text, TouchableOpacity, View } from 'react-native';
import ScreenWrapper from '../../components/layout/ScreenWrapper';
import CourierBottomTabs from '../../components/kurir/CourierBottomTabs';
import { supabase } from '../../lib/supabase';
import { getAllKendaraanKurir, hapusKendaraan, setKendaraanAktifCompat as setKendaraanAktif } from '../../lib/courier-service';
import type { DbKendaraan } from '../../lib/supabase-types';

export default function KendaraanSayaScreen() {
  const router = useRouter();
  const [kendaraan, setKendaraan] = useState<DbKendaraan[]>([]);
  const [loading, setLoading] = useState(true);
  const [hapusTarget, setHapusTarget] = useState<DbKendaraan | null>(null);
  const [processing, setProcessing] = useState(false);
  const [kurirId, setKurirId] = useState('');

  useFocusEffect(
    useCallback(() => {
      const load = async () => {
        setLoading(true);
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) return;
        setKurirId(user.id);
        const data = await getAllKendaraanKurir(user.id);
        setKendaraan(data);
        setLoading(false);
      };
      load().catch(() => setLoading(false));
    }, [])
  );

  const handleGunakan = async (item: DbKendaraan) => {
    if (item.is_aktif) return;
    setProcessing(true);
    try {
      await setKendaraanAktif(item.id, kurirId);
      setKendaraan((prev) => prev.map((k) => ({ ...k, is_aktif: k.id === item.id })));
    } catch (e: any) {
      Alert.alert('Error', e.message);
    } finally {
      setProcessing(false);
    }
  };

  const handleHapus = async () => {
    if (!hapusTarget) return;
    setProcessing(true);
    try {
      await hapusKendaraan(hapusTarget.id);
      setKendaraan((prev) => prev.filter((k) => k.id !== hapusTarget.id));
      setHapusTarget(null);
    } catch (e: any) {
      Alert.alert('Error', e.message);
    } finally {
      setProcessing(false);
    }
  };

  const aktif = kendaraan.find((k) => k.is_aktif);

  return (
    <ScreenWrapper className="flex-1 bg-[#fbf8f0]" style={{ width: '100%', maxWidth: 430, alignSelf: 'center' }}>
      <View className="h-14 flex-row items-center gap-3 px-5">
        <TouchableOpacity accessibilityRole="button" onPress={() => router.back()}>
          <Feather name="arrow-left" size={19} color="#202a27" />
        </TouchableOpacity>
        <Text className="text-[16px] font-semibold text-[#202a27]">Kendaraan Saya</Text>
      </View>

      {loading ? (
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator size="large" color="#176044" />
        </View>
      ) : (
        <ScrollView className="flex-1 px-4 pt-2" contentContainerStyle={{ paddingBottom: 20 }}>
          <Text className="mb-4 text-[11px] leading-4 text-slate-500">
            Simpan beberapa kendaraanmu. Hanya satu kendaraan aktif yang digunakan untuk pengantaran.
          </Text>

          {kendaraan.map((item) => (
            <View key={item.id} className="mb-3 rounded-xl border border-stone-200 bg-white/80 p-4">
              {/* Header kendaraan */}
              <View className="flex-row items-center gap-3 mb-2">
                <Feather name="truck" size={20} color="#176044" />
                <View className="flex-1">
                  <Text className="text-[14px] font-semibold text-[#202a27]">{item.merek_model}</Text>
                  <Text className="text-[11px] text-slate-500">{item.jenis} · {item.warna}</Text>
                </View>
              </View>

              {/* Plat */}
              <View className="flex-row items-center justify-between mb-1">
                <Text className="text-[15px] font-bold text-[#202a27] tracking-wider">{item.plat_nomor}</Text>
                {item.is_aktif && (
                  <View className="bg-emerald-100 px-2.5 py-1 rounded-full">
                    <Text className="text-[10px] font-medium text-emerald-800">Aktif</Text>
                  </View>
                )}
              </View>

              <Text className="text-[11px] text-slate-400 mb-3">
                {item.is_aktif ? 'Digunakan untuk pengantaran' : 'Kendaraan cadangan · Tidak aktif'}
              </Text>

              <View className="h-[1px] bg-stone-200 mb-3" />

              {/* Aksi */}
              <View className="flex-row items-center gap-4">
                <TouchableOpacity
                  onPress={() => router.push({ pathname: '/edit-kendaraan', params: { id: item.id } } as any)}>
                  <Text className="text-emerald-800 text-[13px] font-semibold">Edit</Text>
                </TouchableOpacity>
                {!item.is_aktif && (
                  <>
                    <TouchableOpacity onPress={() => setHapusTarget(item)}>
                      <Text className="text-red-500 text-[13px] font-semibold">Hapus</Text>
                    </TouchableOpacity>
                    <View className="flex-1 items-end">
                      <TouchableOpacity
                        onPress={() => handleGunakan(item)}
                        disabled={processing}>
                        <Text className="text-emerald-800 text-[13px] font-semibold">Gunakan</Text>
                      </TouchableOpacity>
                    </View>
                  </>
                )}
              </View>
            </View>
          ))}

          {/* Tambah Kendaraan */}
          <TouchableOpacity
            className="h-[52px] bg-[#155A3D] rounded-xl items-center justify-center mt-2 mb-3"
            onPress={() => router.push('/tambah-kendaraan' as any)}>
            <Text className="text-white text-[14px] font-semibold">+ Tambah Kendaraan</Text>
          </TouchableOpacity>

          {aktif && (
            <View className="flex-row items-start gap-2 px-1">
              <Feather name="info" size={13} color="#9aa39e" />
              <Text className="flex-1 text-[10px] leading-4 text-slate-400">
                Kendaraan aktif tidak dapat dihapus saat digunakan mengantar pesanan.
              </Text>
            </View>
          )}
        </ScrollView>
      )}

      <CourierBottomTabs activeTab="profile" />

      {/* Modal Konfirmasi Hapus */}
      <Modal transparent visible={hapusTarget !== null} animationType="fade" onRequestClose={() => setHapusTarget(null)}>
        <View className="flex-1 justify-center bg-black/35 px-6">
          <View className="rounded-2xl bg-[#fbf8f0] p-5">
            <View className="w-11 h-11 bg-red-100 rounded-full items-center justify-center mb-4">
              <Feather name="alert-triangle" size={22} color="#EF4444" />
            </View>
            <Text className="text-[16px] font-semibold text-[#202a27] mb-1">Hapus kendaraan ini?</Text>
            <Text className="text-[13px] font-medium text-[#202a27] mb-1">
              {hapusTarget?.merek_model} · {hapusTarget?.plat_nomor}
            </Text>
            <Text className="text-[12px] leading-5 text-slate-500 mb-5">
              Kendaraan nonaktif ini akan dihapus dari daftar kendaraanmu.
              {aktif && ` ${aktif.merek_model} tetap menjadi kendaraan aktif untuk pengantaran.`}
            </Text>
            <View className="flex-row gap-3">
              <TouchableOpacity
                onPress={() => setHapusTarget(null)}
                className="flex-1 h-11 border border-emerald-800 rounded-lg items-center justify-center">
                <Text className="text-emerald-800 text-[13px] font-medium">Batal</Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={handleHapus}
                disabled={processing}
                className="flex-1 h-11 bg-red-500 rounded-lg items-center justify-center">
                {processing
                  ? <ActivityIndicator color="#fff" size="small" />
                  : <Text className="text-white text-[13px] font-semibold">Hapus</Text>
                }
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </ScreenWrapper>
  );
}
