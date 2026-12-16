/* eslint-disable react-hooks/set-state-in-effect */
import { Feather, Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, ScrollView, Text, TextInput, TouchableOpacity, View } from 'react-native';
import ScreenWrapper from '../../components/layout/ScreenWrapper';
import CourierBottomTabs from '../../components/kurir/CourierBottomTabs';
import { supabase } from '../../lib/supabase';
import { getDetailPesananSimple, applyDeliveryAction } from '../../lib/courier-service';
import type { PesananKurir } from '../../lib/courier-service';

const PROGRES_LIST = [
  { key: 'Pesanan Diambil',    label: 'Pesanan Diambil',     desc: 'Kurir sudah mengambil pesanan dari dapur' },
  { key: 'Dalam Perjalanan',   label: 'Dalam Perjalanan',    desc: 'Kurir sedang menuju lokasi penerima' },
  { key: 'Sampai di Lokasi',   label: 'Sampai di Lokasi',    desc: 'Kurir sudah tiba di lokasi tujuan' },
  { key: 'Diserahkan / Selesai', label: 'Diserahkan / Selesai', desc: 'Pesanan sudah diterima penerima' },
];

const STATUS_DONE = ['Pesanan Diambil'];

export default function PerbaruiProgresScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const [pesanan, setPesanan] = useState<PesananKurir | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [progresBaruKey, setProgresBaruKey] = useState('Sampai di Lokasi');
  const [catatan, setCatatan] = useState('');
  const [kurirId, setKurirId] = useState('');

  useEffect(() => {
    const load = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user || !id) return;
      setKurirId(user.id);
      const data = await getDetailPesananSimple(id);
      setPesanan(data);
      setLoading(false);
    };
    load().catch(() => setLoading(false));
  }, [id]);

  const handleSimpan = async () => {
    if (!pesanan) return;
    setSaving(true);
    try {
      // Mapping pilihan progres → aksi RPC courier_delivery_action
      // Nilai progres yang diterima DB: 'Pesanan Diambil' | 'Dalam Perjalanan' |
      //   'Sampai di Lokasi' | 'Diserahkan / Selesai'
      // Aksi RPC: 'antar' | 'jalan' | 'tiba' | 'selesai'
      const aksiMap: Record<string, 'antar' | 'jalan' | 'tiba' | 'selesai'> = {
        'Dalam Perjalanan':   'jalan',
        'Sampai di Lokasi':   'tiba',
        'Diserahkan / Selesai': 'selesai',
      };
      const aksi = aksiMap[progresBaruKey];
      if (!aksi) {
        Alert.alert('Pilih progres', 'Pilih progres pengantaran terlebih dahulu.');
        setSaving(false);
        return;
      }
      await applyDeliveryAction(pesanan.id, aksi, catatan.trim() || undefined);
      Alert.alert('Berhasil', 'Progres pengantaran berhasil diperbarui.', [
        { text: 'OK', onPress: () => router.back() },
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
        <Text className="text-[16px] font-semibold text-[#202a27]">Perbarui Progres</Text>
      </View>

      <ScrollView className="flex-1 px-4 pt-2" contentContainerStyle={{ paddingBottom: 24 }}>
        {/* Info pesanan */}
        {pesanan && (
          <View className="mb-4 rounded-xl border border-stone-200 bg-white/80 p-4">
            <View className="flex-row items-center justify-between mb-2">
              <Text className="text-[14px] font-semibold text-[#202a27]">#{pesanan.nomor_order}</Text>
              <Text className="text-[11px] text-slate-400">
                {pesanan.tanggal ? new Date(pesanan.tanggal).toLocaleDateString('id-ID', { day: 'numeric', month: 'short' }) : '-'}
              </Text>
            </View>
            <View className="bg-emerald-100 self-start px-2 py-0.5 rounded-full mb-2">
              <Text className="text-[10px] font-medium text-emerald-800">{pesanan.status}</Text>
            </View>
            {pesanan.alamat && (
              <Text className="text-[12px] leading-4 text-slate-500">{pesanan.alamat}</Text>
            )}
          </View>
        )}

        {/* Timeline progres */}
        <View className="mb-4 rounded-xl border border-stone-200 bg-white/80 p-4">
          <Text className="text-[14px] font-semibold text-[#202a27] mb-3">Progres Pengantaran</Text>
          {PROGRES_LIST.map((item, index) => {
            const isDone = STATUS_DONE.includes(item.key);
            const isSelected = progresBaruKey === item.key;
            return (
              <View key={item.key} className="flex-row items-center gap-3 py-1.5">
                {isDone ? (
                  <Ionicons name="checkmark-circle" size={20} color="#176044" />
                ) : isSelected ? (
                  <Ionicons name="radio-button-on" size={20} color="#176044" />
                ) : (
                  <Ionicons name="ellipse-outline" size={20} color="#c6ccc8" />
                )}
                <View className="flex-1">
                  <Text className={`text-[13px] ${isDone || isSelected ? 'text-[#202a27] font-medium' : 'text-slate-400'}`}>
                    {item.label}
                  </Text>
                  {isSelected && (
                    <Text className="text-[10px] text-emerald-700">Saat ini</Text>
                  )}
                  {isDone && (
                    <Text className="text-[10px] text-slate-400">Selesai</Text>
                  )}
                  {!isDone && !isSelected && (
                    <Text className="text-[10px] text-slate-300">Berikutnya</Text>
                  )}
                </View>
              </View>
            );
          })}
        </View>

        {/* Pilih progres baru */}
        <View className="mb-4 rounded-xl border border-stone-200 bg-white/80 p-4">
          <Text className="text-[14px] font-semibold text-[#202a27] mb-3">Progres baru</Text>
          {PROGRES_LIST.filter((p) => !STATUS_DONE.includes(p.key)).map((item) => (
            <TouchableOpacity
              key={item.key}
              onPress={() => setProgresBaruKey(item.key)}
              className={`flex-row items-center gap-3 p-3 rounded-lg border mb-2 ${
                progresBaruKey === item.key ? 'bg-emerald-50 border-emerald-700' : 'bg-white border-stone-200'
              }`}>
              <Ionicons
                name={progresBaruKey === item.key ? 'radio-button-on' : 'ellipse-outline'}
                size={18}
                color={progresBaruKey === item.key ? '#176044' : '#c6ccc8'}
              />
              <Text className={`text-[13px] ${progresBaruKey === item.key ? 'font-medium text-[#202a27]' : 'text-slate-500'}`}>
                {item.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Catatan posisi */}
        <View className="mb-4 rounded-xl border border-stone-200 bg-white/80 p-4">
          <Text className="text-[13px] font-medium text-[#202a27] mb-2">Catatan posisi / patokan</Text>
          <TextInput
            value={catatan}
            onChangeText={setCatatan}
            placeholder="Contoh: Sudah di depan pagar hijau, dekat Masjid Al-Ikhlas."
            placeholderTextColor="#9aa39e"
            multiline
            textAlignVertical="top"
            className="rounded-lg border border-stone-200 bg-white px-3 py-3 text-[13px] text-[#202a27] min-h-[80px]"
          />
          <Text className="mt-2 text-[10px] leading-4 text-slate-400">
            Simpan setelah tiba di lokasi. Pesanan belum ditandai diserahkan kepada penerima.
          </Text>
        </View>

        <TouchableOpacity
          onPress={handleSimpan}
          disabled={saving}
          className="h-[52px] bg-[#155A3D] rounded-xl items-center justify-center mb-3">
          {saving
            ? <ActivityIndicator color="#fff" />
            : <Text className="text-white text-[14px] font-semibold">Simpan Progres</Text>
          }
        </TouchableOpacity>

        <TouchableOpacity
          onPress={() => router.push({ pathname: '/batalkan-pesanan-kurir', params: { id } } as any)}
          className="h-[44px] items-center justify-center">
          <Text className="text-red-500 text-[13px] font-medium">Laporkan Kendala / Batalkan Pesanan</Text>
        </TouchableOpacity>
      </ScrollView>

      <CourierBottomTabs activeTab="orders" />
    </ScreenWrapper>
  );
}
