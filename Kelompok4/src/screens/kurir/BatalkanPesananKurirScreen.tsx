/* eslint-disable react-hooks/set-state-in-effect */
import { Feather, Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, Modal, ScrollView, Text, TextInput, TouchableOpacity, View } from 'react-native';
import ScreenWrapper from '../../components/layout/ScreenWrapper';
import CourierBottomTabs from '../../components/kurir/CourierBottomTabs';
import { supabase } from '../../lib/supabase';
import { getDetailPesanan, batalkanPesananKurir } from '../../lib/courier-service';
// getDetailPesanan versi 1-arg
const _getDetail = (id: string) => import('../../lib/courier-service').then(m => m.getDetailPesananSimple(id));
import type { PesananKurir } from '../../lib/courier-service';

// Nilai alasan harus sesuai constraint DB: pembatalan_pesanan_alasan_check
const ALASAN_LIST = [
  'Kendaraan bermasalah',
  'Alamat tidak ditemukan',
  'Penerima tidak dapat dihubungi',
  'Lainnya',
];

export default function BatalkanPesananKurirScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const [pesanan, setPesanan] = useState<PesananKurir | null>(null);
  const [loading, setLoading] = useState(true);
  const [alasan, setAlasan] = useState('');
  const [catatan, setCatatan] = useState('');
  const [showKonfirmasi, setShowKonfirmasi] = useState(false);
  const [cancelling, setCancelling] = useState(false);
  const [kurirId, setKurirId] = useState('');

  useEffect(() => {
    const load = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user || !id) return;
      setKurirId(user.id);
      const data = await _getDetail(id);
      setPesanan(data);
      setLoading(false);
    };
    load().catch(() => setLoading(false));
  }, [id]);

  const handleTinjau = () => {
    if (!alasan) {
      Alert.alert('Pilih alasan', 'Pilih alasan pembatalan terlebih dahulu.');
      return;
    }
    if (!catatan.trim()) {
      Alert.alert('Catatan wajib', 'Isi catatan kendala sebelum melanjutkan.');
      return;
    }
    setShowKonfirmasi(true);
  };

  const handleKonfirmasiBatal = async () => {
    if (!pesanan) return;
    setCancelling(true);
    setShowKonfirmasi(false);
    try {
      await batalkanPesananKurir(pesanan.id, kurirId, alasan, catatan.trim());
      Alert.alert('Pesanan Dibatalkan', 'Status pesanan telah diperbarui.', [
        { text: 'OK', onPress: () => router.replace('/pesanan-kurir') },
      ]);
    } catch (e: any) {
      Alert.alert('Error', e.message);
    } finally {
      setCancelling(false);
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
        <Text className="text-[16px] font-semibold text-[#202a27]">Batalkan Pesanan</Text>
      </View>

      <ScrollView className="flex-1 px-4 pt-2" contentContainerStyle={{ paddingBottom: 24 }}>
        {/* Info pesanan */}
        {pesanan && (
          <View className="mb-4 rounded-xl border border-stone-200 bg-white/80 p-4">
            <View className="flex-row items-center justify-between mb-1">
              <Text className="text-[14px] font-semibold text-[#202a27]">#{pesanan.nomor_order}</Text>
              <Text className="text-[11px] text-slate-400">
                {pesanan.tanggal ? new Date(pesanan.tanggal).toLocaleDateString('id-ID', { day: 'numeric', month: 'short' }) : '-'}
              </Text>
            </View>
            <View className="bg-emerald-100 self-start px-2 py-0.5 rounded-full mb-2">
              <Text className="text-[10px] font-medium text-emerald-800">{pesanan.status}</Text>
            </View>
            {pesanan.alamat && (
              <Text className="text-[12px] text-slate-500">{pesanan.alamat}</Text>
            )}
          </View>
        )}

        {/* Pilih alasan */}
        <View className="mb-4 rounded-xl border border-stone-200 bg-white/80 p-4">
          <Text className="text-[14px] font-semibold text-[#202a27] mb-3">Alasan Pembatalan</Text>
          {ALASAN_LIST.map((item) => (
            <TouchableOpacity
              key={item}
              onPress={() => setAlasan(item)}
              className={`flex-row items-center gap-3 p-3 rounded-lg border mb-2 ${
                alasan === item ? 'bg-emerald-50 border-emerald-700' : 'bg-white border-stone-200'
              }`}>
              <Ionicons
                name={alasan === item ? 'radio-button-on' : 'ellipse-outline'}
                size={18}
                color={alasan === item ? '#176044' : '#c6ccc8'}
              />
              <Text className={`text-[13px] ${alasan === item ? 'font-medium text-[#202a27]' : 'text-slate-500'}`}>
                {item}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Catatan kendala */}
        <View className="mb-4 rounded-xl border border-stone-200 bg-white/80 p-4">
          <Text className="text-[13px] font-medium text-[#202a27] mb-2">Catatan kendala (wajib)</Text>
          <TextInput
            value={catatan}
            onChangeText={setCatatan}
            placeholder="Jelaskan kendala yang dialami..."
            placeholderTextColor="#9aa39e"
            multiline
            textAlignVertical="top"
            className="rounded-lg border border-stone-200 bg-white px-3 py-3 text-[13px] text-[#202a27] min-h-[80px]"
          />
          <View className="flex-row items-start gap-2 mt-2">
            <Ionicons name="information-circle-outline" size={13} color="#9aa39e" />
            <Text className="flex-1 text-[10px] leading-4 text-slate-400">
              Pembatalan memerlukan alasan dan catatan. Tinjau kembali sebelum mengonfirmasi pembatalan.
            </Text>
          </View>
        </View>

        <TouchableOpacity
          onPress={handleTinjau}
          disabled={cancelling}
          className="h-[52px] bg-[#155A3D] rounded-xl items-center justify-center mb-3">
          {cancelling
            ? <ActivityIndicator color="#fff" />
            : <Text className="text-white text-[14px] font-semibold">Tinjau Pembatalan</Text>
          }
        </TouchableOpacity>

        <TouchableOpacity
          onPress={() => router.back()}
          className="h-[44px] border border-stone-200 rounded-xl items-center justify-center">
          <Text className="text-slate-500 text-[13px] font-medium">Kembali</Text>
        </TouchableOpacity>
      </ScrollView>

      <CourierBottomTabs activeTab="orders" />

      {/* Modal Konfirmasi Pembatalan (screen 16) */}
      <Modal transparent visible={showKonfirmasi} animationType="fade" onRequestClose={() => setShowKonfirmasi(false)}>
        <View className="flex-1 justify-center bg-black/35 px-6">
          <View className="rounded-2xl bg-[#fbf8f0] p-5">
            <View className="w-10 h-10 bg-red-100 rounded-full items-center justify-center mb-4">
              <Feather name="alert-triangle" size={20} color="#EF4444" />
            </View>
            <Text className="text-[16px] font-semibold text-[#202a27] mb-1">
              Batalkan pesanan karena kendala?
            </Text>
            {pesanan && (
              <Text className="text-[13px] font-medium text-[#202a27] mb-1">#{pesanan.nomor_order}</Text>
            )}
            <Text className="text-[11px] text-slate-400 mb-1">
              Kurir · {pesanan?.nomor_order ?? '-'}
            </Text>
            <View className="bg-stone-100 rounded-lg p-3 mb-3">
              <Text className="text-[12px] font-medium text-[#202a27]">{alasan}</Text>
              <Text className="text-[11px] text-slate-500 mt-1 leading-4">{catatan}</Text>
            </View>
            <Text className="text-[11px] leading-4 text-slate-500 mb-4">
              Status pesanan akan ditandai dibatalkan karena kendala. Riwayat pesanan tetap tersimpan.
            </Text>
            <View className="flex-row gap-3 mb-3">
              <TouchableOpacity
                onPress={() => setShowKonfirmasi(false)}
                className="flex-1 h-11 border border-emerald-800 rounded-lg items-center justify-center">
                <Text className="text-emerald-800 text-[13px] font-medium">Kembali</Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={handleKonfirmasiBatal}
                className="flex-1 h-11 bg-red-500 rounded-lg items-center justify-center">
                <Text className="text-white text-[13px] font-semibold">Ya, Batalkan</Text>
              </TouchableOpacity>
            </View>
            <TouchableOpacity
              onPress={() => setShowKonfirmasi(false)}
              className="h-10 items-center justify-center">
              <Text className="text-slate-400 text-[12px]">Tinjau Pembatalan</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </ScreenWrapper>
  );
}
