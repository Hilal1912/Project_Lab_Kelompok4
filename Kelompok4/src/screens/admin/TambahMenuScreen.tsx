import React, { useEffect, useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, TextInput, Alert, StyleSheet, ActivityIndicator, Image } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter, useLocalSearchParams } from 'expo-router';
import Constants, { ExecutionEnvironment } from 'expo-constants';
import ScreenWrapper from '../../components/layout/ScreenWrapper';
import { supabase } from '../../lib/supabase';
import { COLORS, SPACING } from '../../utils/constants';
import { MENU_KATEGORI, normalisasiKategori, type MenuKategori } from '../../utils/kategori';

export default function TambahMenuScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id?: string }>();
  const isEdit = !!id;

  const [nama, setNama] = useState('');
  const [harga, setHarga] = useState('');
  const [deskripsi, setDeskripsi] = useState('');
  const [gambar, setGambar] = useState('');
  const [uploadingGambar, setUploadingGambar] = useState(false);

  // Cek apakah berjalan di Expo Go (modul native tidak tersedia)
  const isExpoGo =
    Constants.executionEnvironment === ExecutionEnvironment.StoreClient ||
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    (Constants as any).appOwnership === 'expo';

  const handlePilihFoto = async () => {
    if (isExpoGo) {
      Alert.alert(
        'Gunakan APK',
        'Upload foto dari galeri hanya tersedia di APK development/standalone. Di Expo Go, gunakan input URL di bawah.',
        [{ text: 'OK' }]
      );
      return;
    }

    setUploadingGambar(true);
    try {
      // eslint-disable-next-line @typescript-eslint/no-require-imports
      const ImagePicker = require('expo-image-picker');
      const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Izin diperlukan', 'Izinkan akses galeri foto untuk mengunggah gambar menu.');
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsEditing: true,
        aspect: [4, 3],
        quality: 0.7,
        base64: true,
      });

      if (result.canceled || !result.assets[0]) return;

      const asset = result.assets[0];
      if (!asset.base64) { Alert.alert('Error', 'Gagal membaca file gambar.'); return; }

      // Upload ke Supabase Storage
      const fileName = `menu_${Date.now()}.jpg`;
      const binary = atob(asset.base64);
      const bytes = new Uint8Array(binary.length);
      for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);

      const { data, error } = await supabase.storage
        .from('menu-images')
        .upload(fileName, bytes, { contentType: 'image/jpeg', upsert: true });

      if (error) {
        // Fallback: pakai URI lokal
        setGambar(asset.uri);
        return;
      }

      const { data: urlData } = supabase.storage.from('menu-images').getPublicUrl(data.path);
      setGambar(urlData.publicUrl);
    } catch {
      Alert.alert('Error', 'Gagal memilih foto.');
    } finally {
      setUploadingGambar(false);
    }
  };
  const [kategori, setKategori] = useState<MenuKategori>('Nasi Bakar');
  const [tersedia, setTersedia] = useState(true);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  // Saat mode edit (ada param id), muat data menu yang ada supaya form terisi.
  useEffect(() => {
    if (!id) return;
    let active = true;

    const loadMenu = async () => {
      try {
        const { data, error } = await supabase
          .from('menu')
          .select('*')
          .eq('id', id)
          .maybeSingle();
        if (!active) return;
        if (error || !data) {
          Alert.alert('Error', error?.message ?? 'Menu tidak ditemukan.');
          return;
        }
        setNama(data.nama ?? '');
        setHarga(String(data.harga ?? ''));
        setDeskripsi(data.deskripsi ?? '');
        setGambar(data.gambar ?? '');
        setKategori(normalisasiKategori(data.kategori));
        setTersedia(data.tersedia !== false);
      } catch (e) {
        if (active && e instanceof Error) Alert.alert('Error', e.message);
      }
    };

    void loadMenu();
    return () => { active = false; };
  }, [id]);

  const validate = () => {
    const e: Record<string, string> = {};
    if (!nama.trim()) e.nama = 'Nama menu wajib diisi';
    if (!harga.trim()) e.harga = 'Harga wajib diisi';
    else if (isNaN(Number(harga))) e.harga = 'Harga harus berupa angka';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSimpan = async () => {
    if (!validate()) return;
    setLoading(true);

    const payload = {
      nama: nama.trim(),
      harga: Number(harga),
      deskripsi: deskripsi.trim(),
      gambar: gambar.trim() || 'https://images.unsplash.com/photo-1512058564366-18510be2db19?w=400',
      kategori,
      tersedia,
    };

    const { error } = isEdit
      ? await supabase.from('menu').update(payload).eq('id', id)
      : await supabase.from('menu').insert(payload);

    setLoading(false);
    if (error) {
      Alert.alert('Error', error.message);
    } else {
      Alert.alert('Berhasil', `Menu berhasil ${isEdit ? 'diperbarui' : 'ditambahkan'}!`, [
        { text: 'OK', onPress: () => router.back() },
      ]);
    }
  };

  return (
    <ScreenWrapper>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color="#19231F" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>{isEdit ? 'Edit Menu' : 'Tambah Menu'}</Text>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        {/* Nama */}
        <Text style={styles.label}>Nama Menu</Text>
        <TextInput
          style={[styles.input, errors.nama ? styles.inputErr : null]}
          placeholder="Contoh: Nasi Bakar Ayam"
          placeholderTextColor="#9E9E9E"
          value={nama}
          onChangeText={(t) => { setNama(t); setErrors((e) => ({ ...e, nama: '' })); }}
        />
        {!!errors.nama && <Text style={styles.errText}>{errors.nama}</Text>}

        {/* Harga */}
        <Text style={[styles.label, { marginTop: 12 }]}>Harga (Rp)</Text>
        <TextInput
          style={[styles.input, errors.harga ? styles.inputErr : null]}
          placeholder="Contoh: 15000"
          placeholderTextColor="#9E9E9E"
          value={harga}
          onChangeText={(t) => { setHarga(t); setErrors((e) => ({ ...e, harga: '' })); }}
          keyboardType="numeric"
        />
        {!!errors.harga && <Text style={styles.errText}>{errors.harga}</Text>}

        {/* Foto Menu */}
        <Text style={[styles.label, { marginTop: 12 }]}>Foto Menu</Text>

        {/* Preview foto bila sudah dipilih */}
        {gambar ? (
          <View style={{ gap: 8, marginBottom: 8 }}>
            <Image source={{ uri: gambar }} style={styles.previewImg} resizeMode="cover" />
            <TouchableOpacity onPress={() => setGambar('')} style={styles.hapusFotoBtn}>
              <Ionicons name="trash-outline" size={16} color="#ef4444" />
              <Text style={styles.hapusFotoText}>Hapus foto</Text>
            </TouchableOpacity>
          </View>
        ) : null}

        {/* Tombol upload dari galeri */}
        <TouchableOpacity
          style={styles.uploadBtn}
          onPress={handlePilihFoto}
          disabled={uploadingGambar}
          activeOpacity={0.8}
        >
          {uploadingGambar ? (
            <ActivityIndicator color={COLORS.primary} />
          ) : (
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
              <Ionicons name="camera-outline" size={20} color={COLORS.primary} />
              <Text style={styles.uploadText}>
                {isExpoGo ? 'Upload foto (hanya di APK)' : gambar ? 'Ganti foto dari galeri' : 'Pilih foto dari galeri'}
              </Text>
            </View>
          )}
        </TouchableOpacity>

        {/* Input URL sebagai alternatif */}
        <Text style={styles.orText}>atau tempel URL gambar</Text>
        <TextInput
          style={styles.input}
          placeholder="https://..."
          placeholderTextColor="#9E9E9E"
          value={gambar}
          onChangeText={setGambar}
          autoCapitalize="none"
        />

        {/* Deskripsi */}
        <Text style={[styles.label, { marginTop: 12 }]}>Deskripsi</Text>
        <TextInput
          style={[styles.input, { height: 80, textAlignVertical: 'top' }]}
          placeholder="Deskripsi singkat menu..."
          placeholderTextColor="#9E9E9E"
          value={deskripsi}
          onChangeText={setDeskripsi}
          multiline
          numberOfLines={3}
        />

        {/* Kategori */}
        <Text style={[styles.label, { marginTop: 12 }]}>Kategori Menu</Text>
        <View style={styles.kategoriRow}>
          {MENU_KATEGORI.map((k) => (
            <TouchableOpacity
              key={k}
              style={[styles.kategoriBtn, kategori === k && styles.kategoriBtnActive]}
              onPress={() => setKategori(k)}
            >
              <Text style={[styles.kategoriBtnText, kategori === k && styles.kategoriBtnTextActive]}>{k}</Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Tersedia */}
        <Text style={[styles.label, { marginTop: 12 }]}>Ketersediaan</Text>
        <View style={styles.kategoriRow}>
          {[true, false].map((val) => (
            <TouchableOpacity
              key={String(val)}
              style={[styles.kategoriBtn, tersedia === val && styles.kategoriBtnActive]}
              onPress={() => setTersedia(val)}
            >
              <Text style={[styles.kategoriBtnText, tersedia === val && styles.kategoriBtnTextActive]}>
                {val ? 'Tersedia' : 'Tidak Tersedia'}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Tombol Simpan */}
        <TouchableOpacity style={styles.btnSimpan} onPress={handleSimpan} activeOpacity={0.85} disabled={loading}>
          {loading
            ? <ActivityIndicator color="white" />
            : <Text style={styles.btnSimpanText}>{isEdit ? 'Simpan Perubahan' : 'Tambah Menu'}</Text>
          }
        </TouchableOpacity>
      </ScrollView>
    </ScreenWrapper>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: SPACING.lg, height: 62 },
  headerTitle: { fontSize: 22, fontWeight: '600', color: '#19231F' },
  content: { paddingHorizontal: SPACING.lg, paddingBottom: SPACING.xl },
  label: { fontSize: 14, fontWeight: '600', color: '#334155', marginBottom: 8 },
  input: { backgroundColor: COLORS.white, borderWidth: 1.5, borderColor: COLORS.border, borderRadius: 12, paddingHorizontal: 14, paddingVertical: 12, fontSize: 14, color: '#0f172a', marginBottom: 4 },
  inputErr: { borderColor: COLORS.error },
  errText: { fontSize: 12, color: COLORS.error, marginBottom: 8, marginLeft: 4 },
  kategoriRow: { flexDirection: 'row', gap: SPACING.sm, marginBottom: SPACING.md },
  kategoriBtn: { flex: 1, paddingVertical: 10, borderRadius: 8, borderWidth: 1.5, borderColor: COLORS.border, alignItems: 'center', backgroundColor: COLORS.white },
  kategoriBtnActive: { borderColor: COLORS.primary, backgroundColor: '#EBF3E8' },
  kategoriBtnText: { fontSize: 13, color: COLORS.textSecondary, fontWeight: '500' },
  kategoriBtnTextActive: { color: COLORS.primary, fontWeight: '700' },
  btnSimpan: { backgroundColor: COLORS.primary, borderRadius: 12, paddingVertical: 16, alignItems: 'center', marginTop: 8 },
  btnSimpanText: { color: COLORS.white, fontWeight: '700', fontSize: 16 },
  previewImg: { width: '100%', height: 160, borderRadius: 10 },
  hapusFotoBtn: { flexDirection: 'row', alignItems: 'center', gap: 4, alignSelf: 'flex-start' },
  hapusFotoText: { fontSize: 13, color: '#ef4444', fontWeight: '500' },
  uploadBtn: {
    borderWidth: 1.5, borderColor: COLORS.primary, borderRadius: 10,
    paddingVertical: 12, alignItems: 'center', backgroundColor: '#F0F7ED',
  },
  uploadText: { fontSize: 14, fontWeight: '600', color: COLORS.primary },
  orText: { fontSize: 12, color: '#9E9E9E', textAlign: 'center', marginVertical: 8 },
});
