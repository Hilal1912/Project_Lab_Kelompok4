/* eslint-disable react-hooks/set-state-in-effect */
import React, { useEffect, useState } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity, StyleSheet,
  ActivityIndicator, Alert, Modal, FlatList,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import ScreenWrapper from '../../components/layout/ScreenWrapper';
import { formatRupiah } from '../../utils/formatRupiah';
import { COLORS, SPACING } from '../../utils/constants';
import { getLaporanPenjualan, type LaporanData } from '../../lib/admin-service';

// ─── Generate pilihan bulan dari data nyata (Okt – Des 2026) ─────────────────

interface PilihBulan { label: string; tahun: number; bulan: number }
interface PilihMinggu { label: string; mulai: string; selesai: string }

function generateBulan(): PilihBulan[] {
  // Mulai dari bulan data terlama hingga bulan sekarang
  const result: PilihBulan[] = [];
  const sekarang = new Date();
  // Data mulai Oktober 2026
  const mulai = new Date(2026, 9, 1); // Oktober 2026

  const d = new Date(mulai.getFullYear(), mulai.getMonth(), 1);
  while (d <= sekarang) {
    result.push({
      label: d.toLocaleDateString('id-ID', { month: 'long', year: 'numeric' }),
      tahun: d.getFullYear(),
      bulan: d.getMonth(), // 0-indexed
    });
    d.setMonth(d.getMonth() + 1);
  }
  return result.reverse(); // terbaru di atas
}

function generateMingguDalamBulan(tahun: number, bulan: number): PilihMinggu[] {
  const result: PilihMinggu[] = [];
  const tglPertama = new Date(tahun, bulan, 1);
  const tglTerakhir = new Date(tahun, bulan + 1, 0);
  const fmt = (d: Date) => d.toLocaleDateString('id-ID', { day: 'numeric', month: 'short' });

  let mingguKe = 1;
  let start = new Date(tglPertama);
  while (start <= tglTerakhir) {
    const end = new Date(start);
    end.setDate(start.getDate() + 6);
    if (end > tglTerakhir) end.setTime(tglTerakhir.getTime());
    result.push({
      label: `Minggu ${mingguKe} (${fmt(start)} – ${fmt(end)})`,
      mulai: start.toISOString().slice(0, 10),
      selesai: end.toISOString().slice(0, 10),
    });
    start = new Date(end);
    start.setDate(start.getDate() + 1);
    mingguKe++;
  }
  return result;
}

// ─── Komponen dropdown ────────────────────────────────────────────────────────

function Dropdown<T extends { label: string }>({
  value, options, onSelect, style,
}: {
  value: T;
  options: T[];
  onSelect: (item: T) => void;
  style?: object;
}) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <TouchableOpacity
        style={[styles.dropdownBtn, style]}
        onPress={() => setOpen(true)}
        activeOpacity={0.85}
      >
        <Text style={styles.dropdownText}>{value.label}</Text>
        <Ionicons name="chevron-down" size={18} color="#19231F" />
      </TouchableOpacity>
      <Modal visible={open} transparent animationType="fade" onRequestClose={() => setOpen(false)}>
        <TouchableOpacity style={styles.overlay} activeOpacity={1} onPress={() => setOpen(false)}>
          <View style={styles.dropdownList}>
            <FlatList
              data={options}
              keyExtractor={(_, i) => String(i)}
              renderItem={({ item }) => (
                <TouchableOpacity
                  style={[styles.dropdownItem, item.label === value.label && styles.dropdownItemActive]}
                  onPress={() => { onSelect(item); setOpen(false); }}
                >
                  <Text style={[styles.dropdownItemText, item.label === value.label && styles.dropdownItemTextActive]}>
                    {item.label}
                  </Text>
                </TouchableOpacity>
              )}
            />
          </View>
        </TouchableOpacity>
      </Modal>
    </>
  );
}

// ─── Screen utama ─────────────────────────────────────────────────────────────

export default function LaporanPenjualanScreen() {
  const router = useRouter();

  const daftarBulan = generateBulan();
  const [bulanDipilih, setBulanDipilih] = useState<PilihBulan>(daftarBulan[0]);
  const mingguDalamBulan = generateMingguDalamBulan(bulanDipilih.tahun, bulanDipilih.bulan);
  const [mingguDipilih, setMingguDipilih] = useState<PilihMinggu>(mingguDalamBulan[0]);

  const [laporan, setLaporan] = useState<LaporanData | null>(null);
  const [loading, setLoading] = useState(true);

  // Reset minggu saat bulan berubah
  useEffect(() => {
    const minggu = generateMingguDalamBulan(bulanDipilih.tahun, bulanDipilih.bulan);
    setMingguDipilih(minggu[0]);
  }, [bulanDipilih]);

  useEffect(() => {
    const fetchLaporan = async () => {
      setLoading(true);
      try {
        const data = await getLaporanPenjualan(mingguDipilih.mulai, mingguDipilih.selesai);
        setLaporan(data);
      } catch (e: any) {
        Alert.alert('Error', e.message ?? 'Gagal memuat laporan');
      } finally {
        setLoading(false);
      }
    };
    void fetchLaporan();
  }, [mingguDipilih]);

  const orderTypeData = [
    { label: 'Dine-in',   persen: laporan?.dineInPersen ?? 0,   warna: '#74AD86' },
    { label: 'Take Away', persen: laporan?.takeAwayPersen ?? 0, warna: '#65AB79' },
    { label: 'Delivery',  persen: laporan?.deliveryPersen ?? 0, warna: '#56A3C0' },
  ];

  return (
    <ScreenWrapper>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.push('/admin/dashboard' as any)}>
          <Ionicons name="menu-outline" size={22} color="#19231F" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Laporan Penjualan</Text>
        <View style={{ width: 22 }} />
      </View>

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>

        {/* Filter Bulan + Minggu */}
        <View style={styles.filterRow}>
          <Dropdown
            value={bulanDipilih}
            options={daftarBulan}
            onSelect={setBulanDipilih}
            style={{ flex: 1 }}
          />
          <Dropdown
            value={mingguDipilih}
            options={generateMingguDalamBulan(bulanDipilih.tahun, bulanDipilih.bulan)}
            onSelect={setMingguDipilih}
            style={{ flex: 1.4 }}
          />
        </View>

        {/* Label periode aktif */}
        <Text style={styles.periodeLabel}>
          {mingguDipilih.mulai} s.d. {mingguDipilih.selesai}
        </Text>

        {loading ? (
          <View style={{ alignItems: 'center', paddingTop: 40 }}>
            <ActivityIndicator size="large" color={COLORS.primary} />
          </View>
        ) : (
          <>
            {/* Stat Cards */}
            <View style={styles.row}>
              <View style={styles.statCard}>
                <Text style={styles.statLabel}>Total Transaksi</Text>
                <Text style={[styles.statValue, { fontSize: 25, lineHeight: 36.25 }]}>
                  {laporan?.totalTransaksi ?? 0}
                </Text>
              </View>
              <View style={styles.statCard}>
                <Text style={styles.statLabel}>Total Pendapatan</Text>
                <Text style={[styles.statValue, { fontSize: 19, lineHeight: 27.55 }]}>
                  {formatRupiah(laporan?.totalPendapatan ?? 0)}
                </Text>
              </View>
            </View>

            {/* Chart Jenis Order */}
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Penjualan Berdasarkan Jenis Order</Text>
              {orderTypeData.map((item) => (
                <View key={item.label} style={styles.chartRow}>
                  <Text style={styles.chartLabel}>{item.label}</Text>
                  <View style={styles.barTrack}>
                    <View style={[styles.barFill, { width: `${item.persen}%` as any, backgroundColor: item.warna }]} />
                  </View>
                  <Text style={styles.chartPersen}>{item.persen}%</Text>
                </View>
              ))}
            </View>

            {/* Menu Terlaris */}
            <View style={[styles.section, { gap: 20 }]}>
              <Text style={[styles.sectionTitle, { fontSize: 17, lineHeight: 24.65 }]}>Menu Terlaris</Text>
              {(laporan?.menuTerlaris?.length ?? 0) === 0 ? (
                <Text style={{ color: '#79828A', fontSize: 13 }}>Belum ada data pada periode ini</Text>
              ) : (
                laporan!.menuTerlaris.map((item) => (
                  <View key={item.nama} style={styles.menuRow}>
                    <Ionicons name="flame-outline" size={19} color="#CAA741" style={{ marginRight: 12 }} />
                    <Text style={styles.menuNama}>{item.nama}</Text>
                    <Text style={styles.menuJumlah}>{item.jumlah}</Text>
                  </View>
                ))
              )}
            </View>
          </>
        )}
      </ScrollView>
    </ScreenWrapper>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: SPACING.lg, height: 62,
  },
  headerTitle: { fontSize: 22, fontWeight: '600', color: '#19231F' },
  content: { paddingHorizontal: SPACING.lg, paddingTop: 12, paddingBottom: SPACING.xl, gap: 16 },
  filterRow: { flexDirection: 'row', gap: 10 },
  dropdownBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    backgroundColor: 'white', borderRadius: 8, borderWidth: 1, borderColor: '#E1E4E1',
    paddingHorizontal: 12, paddingVertical: 12,
  },
  dropdownText: { fontSize: 13, fontWeight: '500', color: '#19231F', flex: 1, marginRight: 4 },
  overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.3)', justifyContent: 'center', paddingHorizontal: 24 },
  dropdownList: {
    backgroundColor: 'white', borderRadius: 10, borderWidth: 1, borderColor: '#E1E4E1',
    maxHeight: 320, overflow: 'hidden',
  },
  dropdownItem: { paddingHorizontal: 16, paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: '#F0EBE0' },
  dropdownItemActive: { backgroundColor: '#DFF1DE' },
  dropdownItemText: { fontSize: 14, color: '#19231F' },
  dropdownItemTextActive: { color: '#155A3D', fontWeight: '600' },
  periodeLabel: { fontSize: 12, color: '#79828A', marginTop: -4 },
  row: { flexDirection: 'row', gap: 16 },
  statCard: {
    flex: 1, backgroundColor: 'rgba(255,255,255,0.56)', borderRadius: 12,
    padding: 14, borderWidth: 1, borderColor: '#E1E4E1', gap: 15, minHeight: 116,
  },
  statLabel: { fontSize: 12, fontWeight: '400', color: '#79828A', lineHeight: 17.4 },
  statValue: { fontWeight: '400', color: '#19231F' },
  section: {
    backgroundColor: 'rgba(255,255,255,0.56)', borderRadius: 12,
    padding: 20, borderWidth: 1, borderColor: '#E1E4E1', gap: 24,
  },
  sectionTitle: { fontSize: 16, fontWeight: '600', color: '#19231F', lineHeight: 23.2 },
  chartRow: { flexDirection: 'row', alignItems: 'center', gap: 13 },
  chartLabel: { width: 92, fontSize: 15, fontWeight: '400', color: 'black' },
  barTrack: { flex: 1, height: 17, backgroundColor: '#EFF4F5', overflow: 'hidden' },
  barFill: { height: 17 },
  chartPersen: { width: 38, fontSize: 15, fontWeight: '400', color: '#4284A4', textAlign: 'right' },
  menuRow: { flexDirection: 'row', alignItems: 'center' },
  menuNama: { flex: 1, fontSize: 15, fontWeight: '400', color: 'black' },
  menuJumlah: { fontSize: 15, fontWeight: '400', color: 'black' },
});
