import { Feather } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useOrderDetail } from '@/hooks/useOrderDetail';
import { ActivityIndicator, Text, TouchableOpacity, View, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuth } from '@/context/auth-context';
import { getDetailPesananPelanggan } from '../../../lib/pelanggan-service';

function formatRupiah(amount: number) {
  return `Rp ${amount.toLocaleString('id-ID')}`;
}

export default function PesananBerhasilScreen() {
  const router = useRouter();
  const { selectOrder } = useAuth();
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
      <View className="flex-row justify-between items-center px-6 py-4">
        <TouchableOpacity accessibilityRole="button" onPress={() => router.replace('/home')} className="p-2 -ml-2">
          <Feather name="arrow-left" size={24} color="#19231F" />
        </TouchableOpacity>
        <Text className="text-[#19231F] text-[20px] font-semibold">Pesanan Berhasil</Text>
        <TouchableOpacity accessibilityRole="button" onPress={() => router.push('/keranjang')} className="p-2 -mr-2">
          <Feather name="shopping-cart" size={22} color="#79828A" />
        </TouchableOpacity>
      </View>

      <ScrollView className="flex-1 px-6 pt-2" showsVerticalScrollIndicator={false}>
        <View className="items-center py-6">
          <View className="w-[88px] h-[88px] bg-[#DFF1DE] rounded-full justify-center items-center mb-4">
            <Feather name="check" size={40} color="#155A3D" />
          </View>
          <Text className="text-[#19231F] text-[22px] font-semibold mb-2">Pesanan Berhasil Dibuat</Text>
          <Text className="text-[#79828A] text-[14px] text-center leading-[20px] mb-4">
            Terima kasih! Pesananmu sudah diterima dan menunggu konfirmasi dari Nasi Bakar Ibu Efri.
          </Text>
          <Text className="text-[#19231F] text-[18px] font-semibold mb-2">#{pesanan.nomor_order}</Text>
          <View className="bg-[#DFF1DE] px-2.5 py-1 rounded-lg">
            <Text className="text-[#155A3D] text-[11px] font-medium">{pesanan.status}</Text>
          </View>
          <Text className="mt-2 text-[12px] text-[#79828A]">{tanggal}</Text>
        </View>

        <View className="bg-white/60 border border-[#E1E4E1] rounded-xl p-4 mb-6">
          <Text className="text-[#19231F] text-[17px] font-semibold mb-4">Ringkasan Pesanan</Text>
          {pesanan.pesanan_items.map((item) => (
            <View key={item.id} className="flex-row items-center mb-3">
              <Text className="text-[#79828A] text-[13px] w-8">{item.qty}×</Text>
              <Text className="flex-1 text-[#19231F] text-[13px]">{item.nama_menu}</Text>
              <Text className="text-[#19231F] text-[13px]">{formatRupiah(item.harga * item.qty)}</Text>
            </View>
          ))}
          <View className="h-[1px] bg-[#E1E4E1] w-full mb-3" />
          <View className="flex-row justify-between mb-2">
            <Text className="text-[#19231F] text-[14px]">Jenis order</Text>
            <Text className="text-[#19231F] text-[14px]">{pesanan.jenis_order}</Text>
          </View>
          <View className="flex-row justify-between mb-1">
            <Text className="text-[#19231F] text-[14px]">Pembayaran</Text>
            <Text className="text-[#19231F] text-[14px]">{pesanan.metode_bayar ?? '-'}</Text>
          </View>
          {pesanan.metode_bayar === 'Cash' && (
            <Text className="text-[#79828A] text-[12px] mb-3">Bayar saat pesanan diterima.</Text>
          )}
          {pesanan.alamat && (
            <Text className="text-[#79828A] text-[12px] mb-3">{pesanan.alamat}</Text>
          )}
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

        <View className="mb-8">
          <TouchableOpacity
            className="w-full h-[56px] bg-[#155A3D] rounded-lg justify-center items-center mb-3"
            onPress={() => {
              selectOrder(pesanan);
              router.push({ pathname: '/detail-pesanan', params: { id: pesanan.id } });
            }}
          >
            <Text className="text-white text-[16px] font-semibold">Lihat Detail Pesanan</Text>
          </TouchableOpacity>
          <TouchableOpacity
            className="w-full h-[56px] bg-white/70 border border-[#E1E4E1] rounded-lg justify-center items-center"
            onPress={() => router.replace('/home')}
          >
            <Text className="text-[#155A3D] text-[16px] font-semibold">Kembali ke Menu</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
