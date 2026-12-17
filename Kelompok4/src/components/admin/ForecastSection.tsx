/* eslint-disable react-hooks/set-state-in-effect */
import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS } from '../../utils/constants';
import ButtonPrimary from '../ui/ButtonPrimary';
import { getAllMenu } from '../../lib/admin-service';
import { prediksiUntukMenu, type PrediksiMenu } from '../../lib/ai/forecast-service';
import { saranStok } from '../../lib/ai/forecast-preprocess';

// Penjelasan sumber ditulis oleh forecast-service (tangga fallback jujur:
// TFLite / MA7 / kurang-data) dan ditampilkan apa adanya — UI tidak boleh
// mengubah labelnya supaya demo tidak mengklaim model padahal memakai MA7.
function labelSumber(hasil: PrediksiMenu): string {
  return hasil.catatan;
}

export default function ForecastSection() {
  const [daftarMenu, setDaftarMenu] = useState<string[]>([]);
  const [menuAktif, setMenuAktif] = useState<string | null>(null);
  const [hasil, setHasil] = useState<PrediksiMenu | null>(null);
  const [memuatMenu, setMemuatMenu] = useState(true);
  const [memuatPrediksi, setMemuatPrediksi] = useState(false);
  const [galat, setGalat] = useState<string | null>(null);

  const hitung = async (namaMenu: string) => {
    setMemuatPrediksi(true);
    setGalat(null);
    try {
      const h = await prediksiUntukMenu(namaMenu);
      setHasil(h);
    } catch (e: unknown) {
      setGalat(e instanceof Error ? e.message : 'Gagal menghitung prediksi');
    } finally {
      setMemuatPrediksi(false);
    }
  };

  const muatMenu = async () => {
    setMemuatMenu(true);
    try {
      const menus = await getAllMenu();
      // Hanya tampilkan menu yang tersedia (tersedia = true)
      const nama = menus
        .filter((m) => m.tersedia !== false)
        .map((m) => m.nama);
      setDaftarMenu(nama);
      if (nama.length > 0) {
        setMenuAktif(nama[0]);
        await hitung(nama[0]);
      }
    } catch (e: unknown) {
      Alert.alert('Error', e instanceof Error ? e.message : 'Gagal memuat daftar menu');
    } finally {
      setMemuatMenu(false);
    }
  };

  useEffect(() => {
    void muatMenu();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const pilihMenu = (nama: string) => {
    setMenuAktif(nama);
    void hitung(nama);
  };

  return (
    <View style={styles.section}>
      <View style={styles.judulRow}>
        <Ionicons name="trending-up-outline" size={20} color={COLORS.primary} />
        <Text style={styles.sectionTitle}>Prediksi Permintaan Besok</Text>
      </View>
      <Text style={styles.subJudul}>
        Perkiraan jumlah porsi yang terjual minggu depan, per menu — dari data mingguan.
      </Text>

      {memuatMenu ? (
        <ActivityIndicator size="large" color={COLORS.primary} />
      ) : daftarMenu.length === 0 ? (
        <Text style={{ color: '#79828A', fontSize: 13 }}>Belum ada menu di tabel menu</Text>
      ) : (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.chips}
        >
          {daftarMenu.map((nama) => {
            const aktif = nama === menuAktif;
            return (
              <TouchableOpacity
                key={nama}
                onPress={() => pilihMenu(nama)}
                style={[styles.chip, aktif ? styles.chipAktif : styles.chipNonaktif]}
              >
                <Text
                  style={[
                    styles.chipText,
                    aktif ? styles.chipTextAktif : styles.chipTextNonaktif,
                  ]}
                >
                  {nama}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      )}

      {memuatPrediksi ? (
        <View style={{ alignItems: 'center', paddingVertical: 16 }}>
          <ActivityIndicator size="large" color={COLORS.primary} />
          <Text style={styles.memuatText}>Menghitung prediksi…</Text>
        </View>
      ) : galat ? (
        <Text style={styles.galatText}>{galat}</Text>
      ) : hasil ? (
        <View style={styles.hasil}>
          {hasil.prediksi !== null ? (
            <>
              {hasil.prediksi === 0 && hasil.nHari < 4 ? (
                <Text style={styles.infoText}>
                  Belum ada penjualan {hasil.menu} dalam 4 minggu terakhir — prediksi belum bisa
                  dihitung. Coba lagi setelah ada penjualan, atau pilih menu lain.
                </Text>
              ) : (
                <>
                  <Text style={styles.angkaBesar}>{hasil.prediksi} porsi</Text>
                  <Text style={styles.label}>Prediksi penjualan minggu depan ({hasil.menu})</Text>
                  <View style={styles.statGrid}>
                    <View style={styles.statBox}>
                      <Text style={styles.statLabel}>Baseline MA4</Text>
                      <Text style={styles.statNilai}>
                        {hasil.ma7 !== null ? `${hasil.ma7} porsi` : '—'}
                      </Text>
                      <Text style={styles.statSub}>4 minggu terakhir</Text>
                    </View>
                    <View style={styles.statBox}>
                      <Text style={styles.statLabel}>Selisih model (MAE)</Text>
                      <Text style={styles.statNilai}>
                        {hasil.modelMae !== null
                          ? `±${(Math.round(hasil.modelMae * 10) / 10).toFixed(1)}`
                          : '—'}
                      </Text>
                      <Text style={styles.statSub}>porsi, data uji</Text>
                    </View>
                  </View>
                  <View style={styles.sumberBox}>
                    <Ionicons
                      name="information-circle-outline"
                      size={16}
                      color={COLORS.textPrimary}
                    />
                    <Text style={styles.sumberText}>{labelSumber(hasil)}</Text>
                  </View>
                  <View style={styles.saranBox}>
                    <Ionicons name="cube-outline" size={18} color="#155A3D" />
                    <Text style={styles.saran}>
                      Saran stok minggu depan: siapkan {saranStok(hasil.prediksi)} porsi {hasil.menu}.
                    </Text>
                  </View>
                </>
              )}
            </>
          ) : (
            <Text style={styles.infoText}>
              Belum cukup data untuk menu ini (baru {hasil.nHari} minggu tercatat). Butuh minimal
              4 minggu untuk estimasi MA4, dan 10 minggu untuk model TFLite.
            </Text>
          )}
          <ButtonPrimary
            title="Hitung ulang"
            onPress={() => {
              if (menuAktif) void hitung(menuAktif);
            }}
          />
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  section: {
    backgroundColor: 'rgba(255,255,255,0.56)',
    borderRadius: 12,
    padding: 22,
    borderWidth: 1,
    borderColor: '#E1E4E1',
    gap: 12,
  },
  judulRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  sectionTitle: { fontSize: 18, fontWeight: '600', color: COLORS.textPrimary, lineHeight: 26.1 },
  subJudul: { fontSize: 13, fontWeight: '400', color: '#79828A', lineHeight: 18.85 },
  chips: { gap: 8, paddingVertical: 4 },
  chip: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 20, borderWidth: 1 },
  chipAktif: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  chipNonaktif: { backgroundColor: '#FFFFFF', borderColor: '#E1E4E1' },
  chipText: { fontSize: 14, fontWeight: '600' },
  chipTextAktif: { color: '#FFFFFF' },
  chipTextNonaktif: { color: COLORS.textPrimary },
  memuatText: { marginTop: 8, fontSize: 13, color: '#79828A' },
  galatText: { fontSize: 14, color: '#ef4444' },
  hasil: { gap: 10 },
  angkaBesar: { fontSize: 34, fontWeight: '700', color: '#155A3D', lineHeight: 49.3 },
  label: { fontSize: 12, fontWeight: '400', color: '#79828A', lineHeight: 17.4 },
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
  statLabel: { fontSize: 12, fontWeight: '400', color: '#79828A' },
  statNilai: { fontSize: 18, fontWeight: '700', color: COLORS.textPrimary },
  statSub: { fontSize: 11, fontWeight: '400', color: '#79828A' },
  sumberBox: { flexDirection: 'row', gap: 8, alignItems: 'flex-start' },
  sumberText: { flex: 1, fontSize: 13, fontWeight: '400', color: '#79828A', lineHeight: 18.85 },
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
