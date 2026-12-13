/* eslint-disable react-hooks/set-state-in-effect */
import React, { useEffect, useState } from 'react';
import { View, Text, Image, TouchableOpacity, TextInput, ScrollView, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Feather } from '@expo/vector-icons';
import { useRouter, useLocalSearchParams } from 'expo-router';
import CustomerTabBar from '@/components/CustomerTabBar';
import { useCart } from '@/context/cart-context';
import { getDetailMenu } from '@/lib/pelanggan-service';
import { normalisasiKategori } from '@/utils/kategori';
import type { DbMenu } from '@/lib/supabase-types';

export default function DetailMenuScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id?: string }>();
  const { addItem, itemCount } = useCart();

  const [menu, setMenu] = useState<DbMenu | null>(null);
  const [loading, setLoading] = useState(true);
  const [quantity, setQuantity] = useState(1);
  const [note, setNote] = useState('');
  const [isAddedToCart, setIsAddedToCart] = useState(false);

  useEffect(() => {
    if (!id) {
      setLoading(false);
      return;
    }
    getDetailMenu(String(id))
      .then((data) => setMenu(data))
      .catch(() => setMenu(null))
      .finally(() => setLoading(false));
  }, [id]);

  const handleTambah = () => setQuantity((prev) => prev + 1);
  const handleKurang = () => {
    if (quantity > 1) setQuantity((prev) => prev - 1);
  };

  const totalHarga = (menu?.harga ?? 0) * quantity;

  const handleAddToCart = () => {
    if (!menu) return;
    addItem({
      id: menu.id,
      name: menu.nama,
      price: menu.harga,
      category: normalisasiKategori(menu.kategori),
      image: { uri: menu.gambar ?? '' },
    });
    // Tambahkan sisa qty kalau user memilih lebih dari 1.
    for (let i = 1; i < quantity; i += 1) {
      addItem({
        id: menu.id,
        name: menu.nama,
        price: menu.harga,
        category: normalisasiKategori(menu.kategori),
        image: { uri: menu.gambar ?? '' },
      });
    }
    setIsAddedToCart(true);
  };

  if (loading) {
    return (
      <SafeAreaView className="flex-1 items-center justify-center bg-[#FAF8F1]">
        <ActivityIndicator size="large" color="#155A3D" />
      </SafeAreaView>
    );
  }

  if (!menu) {
    return (
      <SafeAreaView className="flex-1 bg-[#FAF8F1]">
        <View className="flex-row justify-between items-center px-6 py-4">
          <TouchableOpacity onPress={() => router.back()} className="p-2 -ml-2">
            <Feather name="arrow-left" size={24} color="#19231F" />
          </TouchableOpacity>
          <Text className="text-[#19231F] text-[22px] font-semibold">Detail Menu</Text>
          <View className="w-10" />
        </View>
        <View className="flex-1 items-center justify-center px-6">
          <Text className="text-center text-gray-500">Menu tidak ditemukan.</Text>
          <TouchableOpacity
            className="mt-4 rounded-lg bg-[#155A3D] px-6 py-3"
            onPress={() => router.push('/menu')}>
            <Text className="font-semibold text-white">Lihat Semua Menu</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView className="flex-1 bg-[#FAF8F1]">
      <View className="flex-row justify-between items-center px-6 py-4">
        <TouchableOpacity onPress={() => router.back()} className="p-2 -ml-2">
          <Feather name="arrow-left" size={24} color="#19231F" />
        </TouchableOpacity>
        <Text className="text-[#19231F] text-[22px] font-semibold">Detail Menu</Text>
        <TouchableOpacity
          className="p-2 -mr-2"
          accessibilityLabel={`Buka keranjang, ${itemCount} item`}
          onPress={() => router.push('/keranjang')}>
          <Feather name="shopping-cart" size={24} color="#79828A" />
        </TouchableOpacity>
      </View>

      <ScrollView className="flex-1 px-6 pt-2" showsVerticalScrollIndicator={false}>
        <View className="w-full h-[218px] rounded-xl overflow-hidden mb-5 bg-[#E0DAD0]">
          {menu.gambar ? (
            <Image source={{ uri: menu.gambar }} className="w-full h-full" resizeMode="cover" />
          ) : (
            <View className="flex-1 items-center justify-center">
              <Feather name="image" size={40} color="#79828A" />
            </View>
          )}
        </View>

        <View className="mb-6">
          <View className="flex-row justify-between items-center mb-2">
            <Text className="text-[#19231F] text-[21px] font-semibold flex-1 mr-2">{menu.nama}</Text>
            <View className="bg-[#DFF1DE] px-2.5 py-1 rounded-lg">
              <Text className="text-[#155A3D] text-[11px] font-medium">
                {menu.tersedia === false ? 'Tidak Tersedia' : 'Tersedia'}
              </Text>
            </View>
          </View>
          <Text className="text-[#155A3D] text-xl font-semibold mb-2">
            Rp {menu.harga.toLocaleString('id-ID')}
          </Text>
          <View className="self-start bg-green-100 px-2 py-1 rounded-[10px] mb-3">
            <Text className="text-[10px] font-medium text-green-800">
              {normalisasiKategori(menu.kategori)}
            </Text>
          </View>
          <Text className="text-[#79828A] text-[14px] leading-[20px]">
            {menu.deskripsi ?? 'Belum ada deskripsi untuk menu ini.'}
          </Text>
        </View>

        {/* Jumlah */}
        <View className="flex-row justify-between items-center mb-6">
          <Text className="text-[#19231F] text-[17px]">Jumlah</Text>
          <View className="flex-row items-center gap-4">
            <TouchableOpacity
              onPress={handleKurang}
              disabled={quantity <= 1 || isAddedToCart}
              className={`w-8 h-8 rounded-lg items-center justify-center border ${
                (quantity > 1 && !isAddedToCart) ? 'border-[#155A3D] bg-white' : 'border-transparent bg-[#F3F6EE]'
              }`}>
              <Text className={`text-xl ${(quantity > 1 && !isAddedToCart) ? 'text-[#155A3D]' : 'text-[#B7BCBA]'}`}>−</Text>
            </TouchableOpacity>

            <Text className="text-[#19231F] text-[16px] w-4 text-center">{quantity}</Text>

            <TouchableOpacity
              onPress={handleTambah}
              disabled={isAddedToCart}
              className={`w-8 h-8 rounded-lg items-center justify-center border ${
                isAddedToCart ? 'border-transparent bg-[#F3F6EE]' : 'border-[#E1E4E1] bg-white'
              }`}>
              <Text className={`text-xl ${isAddedToCart ? 'text-[#B7BCBA]' : 'text-[#155A3D]'}`}>+</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Catatan */}
        <View className="mb-8">
          <Text className="text-[#19231F] text-[15px] mb-2.5">Catatan (opsional)</Text>
          <TextInput
            editable={!isAddedToCart}
            className={`w-full min-h-[64px] border rounded-lg p-3 text-[13px] text-[#19231F] ${
              isAddedToCart ? 'bg-[#F3F6EE] border-transparent' : 'bg-white/70 border-[#E1E4E1]'
            }`}
            placeholder="Contoh: tidak pedas, sambal terpisah."
            placeholderTextColor="#79828A"
            multiline
            textAlignVertical="top"
            value={note}
            onChangeText={setNote}
          />
        </View>

        {/* Notifikasi sukses */}
        {isAddedToCart && (
          <View className="p-4 bg-[#DFF1DE] rounded-xl border border-[#E1E4E1] mb-8">
            <View className="flex-row items-start mb-3">
              <View className="mt-0.5">
                <Feather name="check-circle" size={20} color="#155A3D" />
              </View>
              <View className="flex-1 ml-2">
                <Text className="text-[#155A3D] text-[15px] font-semibold mb-1">
                  Berhasil ditambahkan ke keranjang
                </Text>
                <Text className="text-[#19231F] text-[13px]">
                  {quantity} {menu.nama} · Rp {totalHarga.toLocaleString('id-ID')}
                </Text>
              </View>
            </View>

            <TouchableOpacity
              className="w-full h-12 bg-[#155A3D] rounded-lg justify-center items-center mb-3 active:bg-green-900"
              onPress={() => router.push('/keranjang')}>
              <Text className="text-white text-[15px] font-semibold">Lihat Keranjang</Text>
            </TouchableOpacity>

            <TouchableOpacity
              className="w-full h-12 bg-white/70 border border-[#E1E4E1] rounded-lg justify-center items-center"
              onPress={() => router.back()}>
              <Text className="text-[#155A3D] text-[15px] font-semibold">Lanjut Pilih Menu</Text>
            </TouchableOpacity>
          </View>
        )}
      </ScrollView>

      {/* Footer */}
      {!isAddedToCart && (
        <View className="px-6 py-4 bg-[#FAF8F1] border-t border-[#E1E4E1]/50">
          <View className="flex-row justify-between items-center mb-4">
            <Text className="text-[#19231F] text-[17px]">Total</Text>
            <Text className="text-[#155A3D] text-[21px] font-semibold">
              Rp {totalHarga.toLocaleString('id-ID')}
            </Text>
          </View>

          <TouchableOpacity
            className="w-full h-[60px] bg-[#155A3D] rounded-lg justify-center items-center active:bg-green-900"
            onPress={handleAddToCart}>
            <Text className="text-white text-[17px] font-semibold">Tambah ke Keranjang</Text>
          </TouchableOpacity>
        </View>
      )}
      <CustomerTabBar />
    </SafeAreaView>
  );
}
