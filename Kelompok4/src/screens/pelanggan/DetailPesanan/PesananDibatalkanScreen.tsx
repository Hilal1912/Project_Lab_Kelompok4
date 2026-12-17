/* eslint-disable react-hooks/set-state-in-effect */
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, ScrollView, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Feather, Ionicons } from '@expo/vector-icons';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { getDetailPesananPelanggan, type PesananPelanggan } from '@/lib/pelanggan-service';

export default function PesananDibatalkanScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const [pesanan, setPesanan] = useState<PesananPelanggan | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!id) return;
    getDetailPesananPelanggan(id)
      .then(setPesanan)
      .catch(() => null)
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return (
      <SafeAreaView className="flex-1 items-center justify-center bg-[#FAF8F1]">
        <ActivityIndicator size="large" color="#155A3D" />
      </SafeAreaView>
    );
  }

  const tanggal = pesanan?.tanggal
    ? new Date(pesanan.tanggal).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })
    : '-';

  return (
    <SafeAreaView className="flex-1 bg-[#FAF8F1]">
      <View className="flex-row items-center px-6 py-4">
        <TouchableOpacity onPress={() => router.push('/orders')} className="p-1 -ml-1">
          <Feather name="arrow-left" size={24} color="#19231F" />
        </TouchableOpacity>
        <Text className="flex-1 text-[#19231F] text-[22px] font-semibold ml-3">Detail Pesanan</Text>
      </View>

      <ScrollView className="flex-1 px-6" contentContainerStyle={{ paddingBottom: 40 }}>
        {/* Status dibatalkan */}
        <View className="items-center py-6">
          <View className="w-16 h-16 rounded-full bg-red-100 items-center justify-center mb-3">
            <Ionicons name="close-circle-outline" size={40} color="#EF4444" />
          </View>
          <Text className="text-[#19231F] text-[20px] font-semibold mb-1">Pesanan berhasil dibatalkan</Text>
          <Text className="text-[#79828A] text-[13px] text-center leading-5">
            Pesanan tidak dilanjutkan. Ringkasannya tetap tersimpan dalam riwayat pesanan.
          </Text>
        </View>

        {/* Info pesanan */}
        {pesanan && (
          <>
            <View className="flex-row justify-between items-center mb-2">
              <Text className="text-[#19231F] text-[18px] font-semibold">{pesanan.nomor_order}</Text>
              <Text className="text-[#79828A] text-[13px]">{tanggal}</Text>
            </View>
            <View className="bg-red-100 self-start px-2.5 py-1 rounded-lg mb-4">
              <Text className="text-red-700 text-[11px] font-medium">Dibatalkan</Text>
            </View>

            {/* Rincian */}
            <View className="bg-white/60 border border-[#E1E4E1] rounded-xl p-4 mb-4">
              <Text className="text-[#19231F] text-[16px] font-semibold mb-3">Rincian Pesanan</Text>
              {pesanan.pesanan_items.map((item) => (
                <View key={item.id} className="flex-row items-center mb-2">
                  <Text className="text-[#79828A] text-[13px] w-6">{item.qty}×</Text>
                  <Text className="flex-1 text-[#19231F] text-[13px]">{item.nama_menu}</Text>
                  <Text className="text-[#19231F] text-[13px]">
                    Rp {(item.harga * item.qty).toLocaleString('id-ID')}
                  </Text>
                </View>
              ))}
              <View className="h-[1px] bg-[#E1E4E1] my-3" />
              <View className="flex-row justify-between mb-1">
                <Text className="text-[#19231F] text-[14px]">Subtotal</Text>
                <Text className="text-[#19231F] text-[14px]">Rp {(pesanan.subtotal ?? 0).toLocaleString('id-ID')}</Text>
              </View>
              <View className="flex-row justify-between mb-1">
                <Text className="text-[#19231F] text-[14px]">Ongkir</Text>
                <Text className="text-[#19231F] text-[14px]">Rp {(pesanan.ongkir ?? 0).toLocaleString('id-ID')}</Text>
              </View>
              <View className="h-[1px] bg-[#E1E4E1] my-2" />
              <View className="flex-row justify-between">
                <Text className="text-[#19231F] text-[16px] font-semibold">Total</Text>
                <Text className="text-[#155A3D] text-[18px] font-semibold">
                  Rp {pesanan.total.toLocaleString('id-ID')}
                </Text>
              </View>
            </View>

            {/* Pengiriman & Pembayaran */}
            <View className="bg-white/60 border border-[#E1E4E1] rounded-xl p-4 mb-5">
              <Text className="text-[#19231F] text-[16px] font-semibold mb-3">Pengiriman & Pembayaran</Text>
              <View className="flex-row justify-between mb-2">
                <Text className="text-[#19231F] text-[14px]">Jenis order</Text>
                <Text className="text-[#19231F] text-[14px]">{pesanan.jenis_order}</Text>
              </View>
              {pesanan.alamat && (
                <View className="bg-[#F3F6EE] border border-[#E1E4E1] rounded-lg p-3 flex-row items-start mb-3">
                  <Feather name="map-pin" size={16} color="#155A3D" />
                  <Text className="flex-1 ml-2 text-[#79828A] text-[13px] leading-5">{pesanan.alamat}</Text>
                </View>
              )}
              <View className="flex-row justify-between">
                <Text className="text-[#19231F] text-[14px]">Pembayaran</Text>
                <Text className="text-[#19231F] text-[14px]">{pesanan.metode_bayar ?? '-'}</Text>
              </View>
              {pesanan.metode_bayar === 'Cash' && (
                <Text className="text-[#79828A] text-[12px] mt-1">Cash (bayar saat diterima)</Text>
              )}
            </View>
          </>
        )}

        {/* Tombol */}
        <TouchableOpacity
          className="w-full h-[56px] bg-[#155A3D] rounded-lg justify-center items-center mb-3"
          onPress={() => router.push('/orders')}>
          <Text className="text-white text-[16px] font-semibold">Kembali ke Pesanan</Text>
        </TouchableOpacity>

        <TouchableOpacity
          className="w-full h-[48px] bg-white/70 border border-[#E1E4E1] rounded-lg justify-center items-center"
          onPress={() => router.push('/menu')}>
          <Text className="text-[#155A3D] text-[14px] font-semibold">Pesan Lagi</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}
