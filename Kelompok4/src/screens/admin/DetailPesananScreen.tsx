import React, { useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet, Alert, ActivityIndicator } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { useOrderDetail } from '@/hooks/useOrderDetail';
import { getDetailPesananAdmin } from '@/lib/admin-service';
import ScreenWrapper from '../../components/layout/ScreenWrapper';
import { supabase } from '../../lib/supabase';
import { COLORS, SPACING } from '../../utils/constants';

const STATUS_LIST = ['Dalam Antrian', 'Sedang Diproses', 'Siap Diambil', 'Dalam Pengiriman', 'Selesai'];

function getNextStatus(order: { status: string; jenis_order: string; is_dibatalkan: boolean | null }) {
  if (order.is_dibatalkan || order.status === 'Dibatalkan' || order.status === 'Selesai') {
    return undefined;
  }

  const currentIndex = STATUS_LIST.indexOf(order.status);
  return currentIndex >= 0 ? STATUS_LIST[currentIndex + 1] : undefined;
}

function formatRupiah(angka: number) {
  return 'Rp ' + angka.toLocaleString('id-ID');
}

function getBadgeStyle(status: string) {
  switch (status) {
    case 'Dalam Pengiriman': return { bg: '#DFF1DE', text: '#155A3D' };
    case 'Siap Diambil':     return { bg: '#DFF1DE', text: '#155A3D' };
    case 'Sedang Diproses':  return { bg: '#FFF0CA', text: '#B5751D' };
    case 'Dalam Antrian':    return { bg: '#F5E4E0', text: '#905A54' };
    case 'Selesai':          return { bg: '#F1F5F9', text: '#475569' };
    default:                 return { bg: '#F1F5F9', text: '#475569' };
  }
}

export default function DetailPesananScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { order: pesanan, loading, error, refresh } = useOrderDetail(id, getDetailPesananAdmin);
  const [updating, setUpdating] = useState(false);

  const handleUpdateStatus = () => {
    if (!pesanan || loading || updating || error) return;
    const nextStatus = getNextStatus(pesanan);
    if (!nextStatus) return;

    Alert.alert('Update Status', `Ubah status ke "${nextStatus}"?`, [
      { text: 'Batal', style: 'cancel' },
      {
        text: 'Update', onPress: async () => {
          setUpdating(true);
          try {
            const { data, error } = await supabase
              .from('pesanan')
              .update({ status: nextStatus })
              .eq('id', id)
              .eq('status', pesanan.status)
              .eq('is_dibatalkan', false)
              .select('id')
              .maybeSingle();
            if (error) throw error;
            if (!data) {
              Alert.alert('Status berubah', 'Muat ulang detail pesanan sebelum mencoba lagi.');
              await refresh();
              return;
            }
            await refresh();
          } catch (error) {
            Alert.alert('Gagal memperbarui status', error instanceof Error ? error.message : 'Silakan coba lagi.');
          } finally {
            setUpdating(false);
          }
        }
      },
    ]);
  };

  if (loading && !pesanan) return <ScreenWrapper><View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}><ActivityIndicator size="large" color={COLORS.primary} /></View></ScreenWrapper>;
  if (!pesanan || error) {
    return (
      <ScreenWrapper>
        <View className="flex-1 items-center justify-center px-6">
          <Text className="text-center text-gray-600">{error ?? 'Pesanan tidak ditemukan.'}</Text>
          {id && <TouchableOpacity onPress={refresh} className="mt-4 rounded-lg bg-green-800 px-5 py-3">
            <Text className="font-semibold text-white">Muat ulang</Text>
          </TouchableOpacity>}
          <TouchableOpacity onPress={() => router.back()} className="p-4">
            <Text className="text-green-800">Kembali</Text>
          </TouchableOpacity>
        </View>
      </ScreenWrapper>
    );
  }

  const badge = getBadgeStyle(pesanan.status);
  const nextStatus = getNextStatus(pesanan);

  return (
    <ScreenWrapper>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color="#19231F" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Detail Pesanan</Text>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        {/* Info */}
        <View style={styles.section}>
          <View style={styles.row}>
            <Text style={styles.nomorOrder}>{pesanan.nomor_order}</Text>
            <View style={[styles.badge, { backgroundColor: badge.bg }]}>
              <Text style={[styles.badgeText, { color: badge.text }]}>{pesanan.status}</Text>
            </View>
          </View>
          <Text style={styles.detail}>{pesanan.waktu} · {pesanan.jenis_order}</Text>
          {pesanan.alamat && (
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
              <Ionicons name="location-outline" size={14} color="#9E9E9E" />
              <Text style={styles.detail}>{pesanan.alamat}</Text>
            </View>
          )}
        </View>

        {/* Items */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Item Pesanan</Text>
          {pesanan.pesanan_items.map((item: any) => (
            <View key={item.id} style={styles.itemRow}>
              <Text style={styles.itemQty}>{item.qty}x</Text>
              <Text style={styles.itemNama}>{item.nama_menu}</Text>
              <Text style={styles.itemHarga}>{formatRupiah(item.harga)}</Text>
            </View>
          ))}
          <View style={styles.divider} />
          <View style={styles.row}>
            <Text style={styles.totalLabel}>Total</Text>
            <Text style={styles.totalValue}>{formatRupiah(pesanan.total)}</Text>
          </View>
        </View>

        {/* Catatan pelanggan */}
        {!!pesanan.catatan && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Catatan dari Pelanggan</Text>
            <Text style={{ fontSize: 13, color: '#78716c', backgroundColor: '#fef9c3', borderRadius: 8, padding: 10, lineHeight: 19 }}>
              {pesanan.catatan}
            </Text>
          </View>
        )}

        {/* Tombol Update Status */}
        {nextStatus && (
          <TouchableOpacity
            style={styles.btnUpdate}
            onPress={handleUpdateStatus}
            activeOpacity={0.85}
            disabled={updating || loading}
          >
            {updating
              ? <ActivityIndicator color="white" />
              : <Text style={styles.btnUpdateText}>Update → {nextStatus}</Text>
            }
          </TouchableOpacity>
        )}
      </ScrollView>
    </ScreenWrapper>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: SPACING.lg, height: 62 },
  headerTitle: { fontSize: 20, fontWeight: '700', color: '#19231F' },
  content: { paddingHorizontal: SPACING.lg, paddingBottom: SPACING.xl, gap: SPACING.sm },
  section: { backgroundColor: COLORS.white, borderRadius: 12, padding: SPACING.md, elevation: 1, gap: 6 },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  nomorOrder: { fontSize: 16, fontWeight: '700', color: '#19231F' },
  detail: { fontSize: 13, color: '#79828A' },
  badge: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 10 },
  badgeText: { fontSize: 11, fontWeight: '500' },
  sectionTitle: { fontSize: 15, fontWeight: '700', color: '#19231F', marginBottom: 4 },
  itemRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 4 },
  itemQty: { fontSize: 13, color: '#9E9E9E', width: 28 },
  itemNama: { flex: 1, fontSize: 14, color: '#19231F' },
  itemHarga: { fontSize: 13, color: '#79828A' },
  divider: { height: 1, backgroundColor: '#F0EBE0', marginVertical: 8 },
  totalLabel: { fontSize: 15, fontWeight: '700', color: '#19231F' },
  totalValue: { fontSize: 15, fontWeight: '700', color: COLORS.primary },
  btnUpdate: { backgroundColor: COLORS.primary, borderRadius: 12, paddingVertical: 16, alignItems: 'center', marginTop: 4 },
  btnUpdateText: { color: COLORS.white, fontWeight: '700', fontSize: 15 },
});
