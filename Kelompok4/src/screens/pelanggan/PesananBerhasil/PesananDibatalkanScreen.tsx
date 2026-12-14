import { Feather, Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useOrderDetail } from '@/hooks/useOrderDetail';
import { ActivityIndicator, ScrollView, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { getDetailPesananPelanggan } from '../../../lib/pelanggan-service';

function formatRupiah(amount: number) {
  return `Rp ${amount.toLocaleString('id-ID')}`;
}

export default function PesananDibatalkanScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id?: string }>();
  const { order: pesanan, loading, error: errorMessage, refresh } =
    useOrderDetail(id, getDetailPesananPelanggan);

  if (!id) {
    return (
      <SafeAreaView className="flex-1 items-center justify-center bg-[#FAF8F1] px-6">
        <Text className="text-center text-[15px] font-semibold text-[#19231F]">Nomor pesanan tidak tersedia</Text>
        <TouchableOpacity className="mt-5 rounded-lg bg-[#155A3D] px-5 py-3" onPress={() => router.replace('/orders')}>
          <Text className="font-semibold text-white">Kembali ke Pesanan</Text>
        </TouchableOpacity>
      </SafeAreaView>
    );
  }

  if (loading) {
    return (
      <SafeAreaView className="flex-1 items-center justify-center bg-[#FAF8F1]">
        <ActivityIndicator size="large" color="#155A3D" />
      </SafeAreaView>
    );
  }

  if (!pesanan) {
    return (
      <SafeAreaView className="flex-1 items-center justify-center bg-[#FAF8F1] px-6">
        <Text className="text-center text-[15px] font-semibold text-[#19231F]">Pesanan tidak dapat ditampilkan</Text>
        <Text className="mt-2 text-center text-[13px] text-[#79828A]">
          {errorMessage ?? 'Silakan buka daftar pesanan untuk memeriksa statusnya.'}
        </Text>
        <TouchableOpacity onPress={refresh} className="mt-4 p-2">
          <Text className="font-semibold text-[#155A3D]">Muat ulang</Text>
        </TouchableOpacity>
        <TouchableOpacity className="mt-5 rounded-lg bg-[#155A3D] px-5 py-3" onPress={() => router.replace('/orders')}>
          <Text className="font-semibold text-white">Kembali ke Pesanan</Text>
        </TouchableOpacity>
      </SafeAreaView>
    );
  }

  const tanggal = pesanan.tanggal
    ? new Date(pesanan.tanggal).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })
    : '-';

  return (
    <SafeAreaView className="flex-1 bg-[#FAF8F1]">
      <View className="flex-row items-center px-6 py-4 gap-4">
        <TouchableOpacity accessibilityRole="button" onPress={() => router.replace('/orders')} className="p-2 -ml-2">
          <Feather name="arrow-left" size={24} color="#19231F" />
        </TouchableOpacity>
        <Text className="text-[#19231F] text-[22px] font-semibold flex-1">Pesanan Dibatalkan</Text>
      </View>

      <ScrollView className="flex-1 px-6 pt-2" showsVerticalScrollIndicator={false}>
        <View className="pt-2.5 pb-1 items-center mb-5">
          <View className="h-14 w-14 bg-[#FEE2E2] rounded-full justify-center items-center mb-3">
            <Ionicons name="close" size={32} color="#EF4444" />
          </View>
          <Text className="text-center text-[#19231F] text-[20px] font-semibold">
            Pesanan berhasil dibatalkan
          </Text>
          <Text className="text-center text-[#79828A] text-[13px] leading-5 px-4 mt-2">
            Pesanan tidak dilanjutkan. Ringkasannya tetap tersimpan di riwayat pesananmu.
          </Text>
        </View>

        <View className="mb-5">
          <View className="flex-row justify-between items-center mb-2">
            <Text className="text-[#19231F] text-[20px] font-semibold">#{pesanan.nomor_order}</Text>
            <Text className="text-[#79828A] text-[13px]">{tanggal}</Text>
          </View>
          <View className="self-start px-2.5 py-1 bg-[#FEE2E2] rounded-lg">
            <Text className="text-[#EF4444] text-[11px] font-medium">{pesanan.status}</Text>
          </View>
        </View>

        <View className="bg-white/60 border border-[#E1E4E1] rounded-xl p-4 mb-5">
          <Text className="text-[#19231F] text-[17px] font-semibold mb-4">Rincian Pesanan</Text>
          {pesanan.pesanan_items.map((item) => (
            <View key={item.id} className="flex-row items-center mb-3">
              <Text className="text-[#79828A] text-[13px] w-8">{item.qty}×</Text>
              <Text className="flex-1 text-[#19231F] text-[13px]">{item.nama_menu}</Text>
              <Text className="text-[#19231F] text-[13px]">{formatRupiah(item.harga * item.qty)}</Text>
            </View>
          ))}
          <View className="h-[1px] bg-[#E1E4E1] w-full mb-3" />
          <View className="flex-row justify-between mb-2">
            <Text className="text-[#19231F] text-[14px]">Subtotal</Text>
            <Text className="text-[#19231F] text-[14px]">{formatRupiah(pesanan.subtotal ?? 0)}</Text>
          </View>
          <View className="flex-row justify-between mb-3">
            <Text className="text-[#19231F] text-[14px]">Ongkir</Text>
            <Text className="text-[#19231F] text-[14px]">{formatRupiah(pesanan.ongkir ?? 0)}</Text>
          </View>
          <View className="h-[1px] bg-[#E1E4E1] w-full mb-3" />
          <View className="flex-row justify-between items-center">
            <Text className="text-[#19231F] text-[17px] font-semibold">Total</Text>
            <Text className="text-[#155A3D] text-[20px] font-semibold">{formatRupiah(pesanan.total)}</Text>
          </View>
        </View>

        <View className="bg-white/60 border border-[#E1E4E1] rounded-xl p-4 mb-5">
          <Text className="text-[#19231F] text-[17px] font-semibold mb-4">Pengiriman & Pembayaran</Text>
          <View className="flex-row justify-between mb-3">
            <Text className="text-[#19231F] text-[14px]">Jenis order</Text>
            <Text className="text-[#19231F] text-[14px]">{pesanan.jenis_order}</Text>
          </View>
          {pesanan.alamat && (
            <View className="bg-[#F3F6EE] border border-[#E1E4E1] rounded-lg p-3 flex-row items-start mb-4">
              <Feather name="map-pin" size={16} color="#155A3D" />
              <Text className="flex-1 ml-2.5 text-[#79828A] text-[13px] leading-5">{pesanan.alamat}</Text>
            </View>
          )}
          <View className="h-[1px] bg-[#E1E4E1] w-full mb-3" />
          <View className="flex-row justify-between mb-1">
            <Text className="text-[#19231F] text-[14px]">Pembayaran</Text>
            <Text className="text-[#19231F] text-[14px]">{pesanan.metode_bayar ?? '-'}</Text>
          </View>
          {pesanan.metode_bayar === 'Cash' && (
            <Text className="text-[#79828A] text-[13px]">Cash (bayar saat diterima)</Text>
          )}
        </View>

        <View className="mb-8">
          <TouchableOpacity
            className="w-full h-[56px] bg-[#155A3D] rounded-lg justify-center items-center mb-3"
            onPress={() => router.replace('/orders')}
          >
            <Text className="text-white text-[16px] font-semibold">Kembali ke Pesanan</Text>
          </TouchableOpacity>
          <TouchableOpacity
            className="w-full h-[56px] bg-white/70 border border-[#E1E4E1] rounded-lg justify-center items-center"
            onPress={() => router.replace('/home')}
          >
            <Text className="text-[#155A3D] text-[16px] font-semibold">Pesan Lagi</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
