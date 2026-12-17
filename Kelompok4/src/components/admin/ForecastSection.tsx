import { Ionicons } from '@expo/vector-icons';
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { getAllMenu } from '../../lib/admin-service';
import { WINDOW } from '../../lib/ai/forecast-preprocess';
import { prediksiUntukMenu, type PrediksiMenu } from '../../lib/ai/forecast-service';
import { COLORS } from '../../utils/constants';
import ButtonPrimary from '../ui/ButtonPrimary';

const months = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
function tanggal(value: string) {
  const [year, month, day] = value.split('-').map(Number);
  return `${day} ${months[month - 1]} ${year}`;
}

const desimal = (value: number) => value.toFixed(2).replace('.', ',');

function HasilPrediksi({ hasil }: { hasil: PrediksiMenu }) {
  const { seri, menu, target } = hasil;
  if (hasil.sumber === 'kurang-data') {
    return <Text style={styles.infoText}>Baru ada {seri.length} dari {WINDOW} hari Minggu yang diperlukan untuk {menu}.</Text>;
  }
  if (hasil.sumber === 'gagal') {
    return (
      <View style={styles.hasil}>
        <Text accessibilityRole="alert" style={styles.galatText}>{hasil.reason}</Text>
        <Text style={styles.infoText}>Rata-rata MA4 sebagai pembanding saja sebesar {hasil.ma4} porsi.</Text>
      </View>
    );
  }

  const last = seri[seri.length - 1].minggu;
  const missing = Date.parse(target) - Date.parse(last) > 7 * 86400000;
  return (
    <View style={styles.hasil}>
      <View style={styles.sumberBox}>
        <Ionicons name="hardware-chip-outline" size={16} color="#155A3D" />
        <Text style={styles.sumberText}>Model TFLite · Minggu, {tanggal(target)}</Text>
      </View>
      <Text style={styles.angkaBesar}>{hasil.prediksi} porsi</Text>
      <Text style={styles.label}>{menu} · {WINDOW} hari Minggu terakhir yang tercatat</Text>
      <View style={styles.statGrid}>
        {seri.map(({ minggu, qty }) => (
          <View key={minggu} style={styles.day}>
            <Text style={styles.statLabel}>{tanggal(minggu).slice(0, -5)}</Text>
            <Text style={styles.statNilai}>{qty}</Text>
          </View>
        ))}
      </View>
      {missing && <Text style={styles.warning}>Data terakhir {tanggal(last)}. Minggu tanpa catatan dilewati.</Text>}
      <View style={styles.statGrid}>
        <View style={styles.statBox}>
          <Text style={styles.statLabel}>MAE TFLite</Text>
          <Text style={styles.statNilai}>{desimal(hasil.modelMae)}</Text>
          <Text style={styles.statSub}>porsi</Text>
        </View>
        <View style={styles.statBox}>
          <Text style={styles.statLabel}>MAE MA4</Text>
          <Text style={styles.statNilai}>{desimal(hasil.baselineMae)}</Text>
          <Text style={styles.statSub}>porsi</Text>
        </View>
      </View>
      <Text style={styles.label}>MAE menunjukkan rata-rata kesalahan pada {hasil.nTest} contoh uji dari lima menu. Semakin kecil semakin baik.</Text>
      <Text style={styles.infoText}>Rata-rata 4 hari Minggu (MA4) untuk {menu} adalah {String(hasil.ma4).replace('.', ',')} porsi.</Text>
      <View style={styles.saranBox}>
        <Ionicons name="cube-outline" size={18} color="#155A3D" />
        <Text style={styles.saran}>Siapkan {hasil.prediksi} porsi {menu} untuk Minggu, {tanggal(target)}.</Text>
      </View>
    </View>
  );
}

export default function ForecastSection() {
  const [daftarMenu, setDaftarMenu] = useState<string[]>([]);
  const [request, setRequest] = useState<{ menu?: string }>({});
  const menuAktif = request.menu ?? daftarMenu[0];
  const [hasil, setHasil] = useState<PrediksiMenu | null>(null);
  const [memuat, setMemuat] = useState(true);
  const [galat, setGalat] = useState('');
  const hitung = (menu?: string) => {
    setMemuat(true);
    setGalat('');
    setRequest({ menu });
  };

  useEffect(() => {
    let cancelled = false;
    async function load() {
      try {
        let nama = request.menu;
        if (!nama) {
          const menus = await getAllMenu();
          if (cancelled) return;
          const aktif = menus.filter(m => m.tersedia !== false).map(m => m.nama);
          setDaftarMenu(aktif);
          if (!aktif.length) throw new Error('Belum ada menu yang tersedia.');
          nama = aktif[0];
        }
        const result = await prediksiUntukMenu(nama);
        if (!cancelled) setHasil(result);
      } catch (e) {
        if (!cancelled) setGalat(e instanceof Error ? e.message : 'Gagal menghitung prediksi.');
      } finally {
        if (!cancelled) setMemuat(false);
      }
    }
    void load();
    return () => { cancelled = true; };
  }, [request]);

  return (
    <View style={styles.section}>
      <View style={styles.judulRow}>
        <Ionicons name="trending-up-outline" size={20} color={COLORS.primary} />
        <Text style={styles.sectionTitle}>Prediksi Hari Minggu</Text>
      </View>
      <Text style={styles.subJudul}>Perkiraan porsi per menu berdasarkan penjualan setiap hari Minggu.</Text>
      {daftarMenu.length > 0 && (
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chips}>
          {daftarMenu.map(nama => {
            const aktif = nama === menuAktif;
            return (
              <TouchableOpacity
                key={nama} accessibilityRole="button" accessibilityState={{ selected: aktif }}
                onPress={() => hitung(nama)}
                style={[styles.chip, aktif ? styles.chipAktif : styles.chipNonaktif]}
              >
                <Text style={[styles.chipText, aktif ? styles.chipTextAktif : styles.chipTextNonaktif]}>{nama}</Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      )}
      {memuat ? (
        <ActivityIndicator size="large" color={COLORS.primary} />
      ) : (
        <View style={styles.hasil}>
          {galat ? <Text accessibilityRole="alert" style={styles.galatText}>{galat}</Text>
            : hasil && <HasilPrediksi hasil={hasil} />}
          <ButtonPrimary title="Hitung ulang" onPress={() => hitung(menuAktif)} />
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  section: {
    backgroundColor: 'rgba(255,255,255,0.56)',
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: '#E1E4E1',
    gap: 12,
  },
  judulRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  sectionTitle: { flex: 1, fontSize: 18, fontWeight: '600', color: COLORS.textPrimary, lineHeight: 26.1 },
  subJudul: { fontSize: 13, fontWeight: '400', color: '#53616a', lineHeight: 18.85 },
  chips: { gap: 8, paddingVertical: 4 },
  chip: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 20, borderWidth: 1 },
  chipAktif: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  chipNonaktif: { backgroundColor: '#FFFFFF', borderColor: '#E1E4E1' },
  chipText: { fontSize: 14, fontWeight: '600' },
  chipTextAktif: { color: '#FFFFFF' },
  chipTextNonaktif: { color: COLORS.textPrimary },
  warning: { fontSize: 12, lineHeight: 18, color: '#854d0e' },
  day: { flex: 1, alignItems: 'center', backgroundColor: '#eff6ef', paddingVertical: 8, borderRadius: 8 },
  galatText: { fontSize: 14, color: '#ef4444' },
  hasil: { gap: 10 },
  angkaBesar: { fontSize: 34, fontWeight: '700', color: '#155A3D', lineHeight: 49.3 },
  label: { fontSize: 12, fontWeight: '400', color: '#53616a', lineHeight: 17.4 },
  statGrid: { flexDirection: 'row', gap: 10 },
  statBox: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#E1E4E1',
    padding: 12,
    gap: 2,
  },
  statLabel: { fontSize: 12, fontWeight: '400', color: '#53616a' },
  statNilai: { fontSize: 18, fontWeight: '700', color: COLORS.textPrimary },
  statSub: { fontSize: 11, fontWeight: '400', color: '#53616a' },
  sumberBox: { flexDirection: 'row', gap: 8, alignItems: 'flex-start' },
  sumberText: { flex: 1, fontSize: 13, fontWeight: '400', color: '#53616a', lineHeight: 18.85 },
  saranBox: {
    flexDirection: 'row',
    gap: 8,
    alignItems: 'center',
    backgroundColor: 'rgba(21,90,61,0.08)',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#E1E4E1',
    padding: 12,
  },
  saran: { flex: 1, fontSize: 14, fontWeight: '600', color: COLORS.textPrimary, lineHeight: 20.3 },
  infoText: { fontSize: 14, fontWeight: '400', color: COLORS.textPrimary, lineHeight: 20.3 },
});
