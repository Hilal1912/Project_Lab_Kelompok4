/* eslint-disable react-hooks/set-state-in-effect */
import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator, Alert, ScrollView, Text,
  TouchableOpacity, View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Feather, Ionicons } from '@expo/vector-icons';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { supabase } from '@/lib/supabase';
import { getDetailPesananPelanggan, getAlamatPelanggan, type PesananPelanggan } from '@/lib/pelanggan-service';
import type { DbAlamat, DbPesananItem } from '@/lib/supabase-types';

interface ItemDraft extends DbPesananItem {
  qty_draft: number;
  dihapus: boolean;
}

export default function UbahPesananScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();

  const [pesanan, setPesanan] = useState<PesananPelanggan | null>(null);
  const [alamatList, setAlamatList] = useState<DbAlamat[]>([]);
  const [selectedAlamatId, setSelectedAlamatId] = useState<string | null>(null);
  const [itemsDraft, setItemsDraft] = useState<ItemDraft[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const load = async () => {
      if (!id) return;
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;
      const [p, alamat] = await Promise.all([
        getDetailPesananPelanggan(id),
        getAlamatPelanggan(user.id),
      ]);
      setPesanan(p);
      setAlamatList(alamat);
      setSelectedAlamatId(p?.alamat_id ?? null);
      setItemsDraft((p?.pesanan_items ?? []).map((item) => ({
        ...item,
        qty_draft: item.qty,
        dihapus: false,
      })));
      setLoading(false);
    };
    load().catch(() => setLoading(false));
  }, [id]);

  const updateQty = (itemId: string, delta: number) => {
    setItemsDraft((prev) => prev.map((item) => {
      if (item.id !== itemId) return item;
      const newQty = item.qty_draft + delta;
      if (newQty <= 0) return { ...item, dihapus: true, qty_draft: 0 };
      return { ...item, qty_draft: newQty, dihapus: false };
    }));
  };

  const hapusItem = (itemId: string) => {
    setItemsDraft((prev) => prev.map((item) =>
      item.id === itemId ? { ...item, dihapus: true, qty_draft: 0 } : item
    ));
  };

  const activeItems = itemsDraft.filter((i) => !i.dihapus);
  const subtotalDraft = activeItems.reduce((sum, i) => sum + i.harga * i.qty_draft, 0);
  const ongkir = pesanan?.ongkir ?? 0;
  const totalDraft = subtotalDraft + ongkir;

  const handleSimpan = async () => {
    if (!pesanan) return;
    if (activeItems.length === 0) {
      Alert.alert('Tidak bisa disimpan', 'Pesanan harus memiliki minimal 1 item.');
      return;
    }
    setSaving(true);
    try {
      const alamat = alamatList.find((a) => a.id === selectedAlamatId);
      const alamatTeks = alamat
        ? `${alamat.nama_penerima} (${alamat.no_hp}) · ${alamat.alamat_lengkap}, ${alamat.kecamatan_kota}`
        : pesanan.alamat;

      // Update qty item yang berubah
      for (const item of itemsDraft) {
        if (item.dihapus) {
          await supabase.from('pesanan_items').delete().eq('id', item.id);
        } else if (item.qty_draft !== item.qty) {
          await supabase.from('pesanan_items').update({ qty: item.qty_draft }).eq('id', item.id);
        }
      }

      // Update pesanan
      const { error } = await supabase
        .from('pesanan')
        .update({
          alamat_id: selectedAlamatId,
          alamat: alamatTeks,
          subtotal: subtotalDraft,
          total: totalDraft,
        })
        .eq('id', pesanan.id);

      if (error) throw error;
      Alert.alert('Berhasil', 'Pesanan berhasil diperbarui.', [
        { text: 'OK', onPress: () => router.back() },
      ]);
    } catch (e: any) {
      Alert.alert('Error', e.message ?? 'Gagal menyimpan perubahan.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <SafeAreaView className="flex-1 items-center justify-center bg-[#FAF8F1]">
        <ActivityIndicator size="large" color="#155A3D" />
      </SafeAreaView>
    );
  }

  if (!pesanan) return null;

  return (
    <SafeAreaView className="flex-1 bg-[#FAF8F1]">
      {/* Header */}
      <View className="flex-row items-center px-6 py-4">
        <TouchableOpacity onPress={() => router.back()} className="p-1 -ml-1">
          <Feather name="arrow-left" size={24} color="#19231F" />
        </TouchableOpacity>
        <Text className="flex-1 text-[#19231F] text-[22px] font-semibold ml-3">Ubah Pesanan</Text>
      </View>

      <ScrollView className="flex-1 px-6" contentContainerStyle={{ paddingBottom: 40 }}>
        {/* Info header */}
        <View className="flex-row justify-between items-center mb-2">
          <Text className="text-[#19231F] text-[18px] font-semibold">{pesanan.nomor_order}</Text>
          <Text className="text-[#79828A] text-[13px]">
            {pesanan.tanggal ? new Date(pesanan.tanggal).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' }) : '-'}
          </Text>
        </View>
        <View className="bg-[#DFF1DE] self-start px-2.5 py-1 rounded-lg mb-4">
          <Text className="text-[#155A3D] text-[11px] font-medium">{pesanan.status}</Text>
        </View>

        {/* Info note */}
        <View className="bg-amber-50 border border-amber-200 rounded-lg p-3 flex-row items-start mb-5">
          <Ionicons name="information-circle-outline" size={18} color="#B5751D" />
          <Text className="flex-1 ml-2 text-[#B5751D] text-[12px] leading-5">
            Perubahan hanya dapat dilakukan sebelum pesanan diproses. Perubahan di bawah belum disimpan.
          </Text>
        </View>

        {/* Menu Pesanan */}
        <View className="bg-white/60 border border-[#E1E4E1] rounded-xl p-4 mb-4">
          <Text className="text-[#19231F] text-[16px] font-semibold mb-3">Menu Pesanan</Text>
          {itemsDraft.map((item) => {
            if (item.dihapus) return null;
            return (
              <View key={item.id} className="flex-row items-center justify-between mb-3">
                <View className="flex-1 mr-3">
                  <Text className="text-[#19231F] text-[14px] font-medium">{item.nama_menu}</Text>
                  <Text className="text-[#79828A] text-[12px]">@Rp {item.harga.toLocaleString('id-ID')}</Text>
                </View>
                {/* Kontrol qty */}
                <View className="flex-row items-center gap-2 mr-2">
                  <TouchableOpacity
                    onPress={() => updateQty(item.id, -1)}
                    className="w-7 h-7 rounded-full border border-[#E1E4E1] items-center justify-center">
                    <Feather name="minus" size={12} color="#155A3D" />
                  </TouchableOpacity>
                  <Text className="text-[#19231F] text-[14px] font-semibold w-5 text-center">{item.qty_draft}</Text>
                  <TouchableOpacity
                    onPress={() => updateQty(item.id, 1)}
                    className="w-7 h-7 rounded-full border border-[#E1E4E1] items-center justify-center">
                    <Feather name="plus" size={12} color="#155A3D" />
                  </TouchableOpacity>
                </View>
                {/* Hapus item */}
                <TouchableOpacity onPress={() => hapusItem(item.id)}>
                  <Feather name="trash-2" size={16} color="#EF4444" />
                </TouchableOpacity>
              </View>
            );
          })}

          {/* Ganti Menu & Tambah Menu */}
          <View className="flex-row items-center justify-between mt-2 pt-3 border-t border-[#E1E4E1]">
            <TouchableOpacity onPress={() => router.push('/menu')}>
              <Text className="text-[#155A3D] text-[13px] font-medium">Ganti Menu</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={() => router.push('/menu')}>
              <Text className="text-[#155A3D] text-[13px] font-medium">+ Tambah Menu</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Alamat Pengiriman */}
        {pesanan.jenis_order === 'Delivery' && (
          <View className="bg-white/60 border border-[#E1E4E1] rounded-xl p-4 mb-4">
            <Text className="text-[#19231F] text-[16px] font-semibold mb-3">Alamat Pengiriman</Text>
            {alamatList.map((alamat) => {
              const isSelected = alamat.id === selectedAlamatId;
              return (
                <TouchableOpacity
                  key={alamat.id}
                  onPress={() => setSelectedAlamatId(alamat.id)}
                  className={`p-3 rounded-lg border mb-2 ${isSelected ? 'bg-[#F3F6EE] border-[#155A3D]' : 'bg-white/70 border-[#E1E4E1]'}`}>
                  <View className="flex-row items-center justify-between mb-1">
                    <View className="flex-row items-center gap-2 flex-1">
                      {isSelected && <Feather name="map-pin" size={14} color="#155A3D" />}
                      <Text className="text-[#19231F] text-[13px] font-semibold flex-1">
                        {alamat.nama_penerima} · {alamat.label === 'Lainnya' ? (alamat.label_custom || 'Lainnya') : alamat.label}
                      </Text>
                    </View>
                    {isSelected && alamat.is_utama && (
                      <View className="bg-[#DFF1DE] px-2 py-0.5 rounded-full ml-2">
                        <Text className="text-[#155A3D] text-[10px] font-medium">Alamat Utama · Dipilih</Text>
                      </View>
                    )}
                  </View>
                  <Text className="text-[#79828A] text-[12px] leading-4">
                    {alamat.alamat_lengkap}, {alamat.kecamatan_kota}
                  </Text>
                </TouchableOpacity>
              );
            })}
            <Text className="text-[#79828A] text-[11px] mt-1">
              Gunakan alamat tersimpan tanpa mengetik ulang.
            </Text>
          </View>
        )}

        {/* Ringkasan */}
        <View className="bg-white/60 border border-[#E1E4E1] rounded-xl p-4 mb-5">
          <View className="flex-row justify-between mb-2">
            <Text className="text-[#19231F] text-[14px]">Subtotal</Text>
            <Text className="text-[#19231F] text-[14px]">Rp {subtotalDraft.toLocaleString('id-ID')}</Text>
          </View>
          <View className="flex-row justify-between mb-2">
            <Text className="text-[#19231F] text-[14px]">Ongkir</Text>
            <Text className="text-[#19231F] text-[14px]">Rp {ongkir.toLocaleString('id-ID')}</Text>
          </View>
          <View className="h-[1px] bg-[#E1E4E1] my-2" />
          <View className="flex-row justify-between">
            <Text className="text-[#19231F] text-[16px] font-semibold">Total</Text>
            <Text className="text-[#155A3D] text-[18px] font-semibold">
              Rp {totalDraft.toLocaleString('id-ID')}
            </Text>
          </View>
          <Text className="text-[#79828A] text-[12px] mt-1">
            {pesanan.jenis_order} · {pesanan.metode_bayar ?? '-'} (bayar saat diterima)
          </Text>
        </View>

        {/* Tombol */}
        <TouchableOpacity
          className={`w-full h-[56px] rounded-lg justify-center items-center mb-3 ${saving ? 'bg-gray-400' : 'bg-[#155A3D]'}`}
          onPress={handleSimpan}
          disabled={saving}>
          {saving
            ? <ActivityIndicator color="#fff" />
            : <Text className="text-white text-[16px] font-semibold">Simpan Perubahan</Text>
          }
        </TouchableOpacity>

        <TouchableOpacity
          className="w-full h-[48px] bg-white/70 border border-[#E1E4E1] rounded-lg justify-center items-center"
          onPress={() => router.back()}>
          <Text className="text-[#155A3D] text-[14px] font-semibold">Batal</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}
