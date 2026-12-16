import { Feather } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, Alert, Text, TextInput, TouchableOpacity, View } from 'react-native';
import ScreenWrapper from '../../components/layout/ScreenWrapper';
import CourierPersistenceNotice from '../../components/kurir/CourierPersistenceNotice';
import { applyDeliveryAction } from '../../lib/courier-service';
import { useCourierOrder } from '../../state/courier-orders';

const PROGRESS_OPTIONS = [
  { action: 'jalan', label: 'Sedang menuju alamat pelanggan' },
  { action: 'tiba', label: 'Sudah tiba di lokasi pelanggan' },
  { action: 'kendala', label: 'Ada kendala dalam perjalanan' },
] as const;

export default function UpdateCourierProgressScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id?: string }>();
  const { order, isHydrated, persistenceError } = useCourierOrder(id);
  const [selectedProgress, setSelectedProgress] = useState<(typeof PROGRESS_OPTIONS)[number]['action']>(PROGRESS_OPTIONS[0].action);
  const [note, setNote] = useState('');
  const [saving, setSaving] = useState(false);

  async function handleSave() {
    if (order?.status !== 'perjalanan' || saving || !isHydrated || persistenceError) return;
    setSaving(true);
    try {
      await applyDeliveryAction(order.id, selectedProgress, note);
      Alert.alert('Berhasil', 'Progres pengantaran berhasil diperbarui.', [
        { text: 'OK', onPress: () => router.back() },
      ]);
    } catch (error) {
      Alert.alert(
        'Gagal memperbarui progres',
        error instanceof Error ? error.message : 'Silakan coba lagi.',
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <ScreenWrapper className="flex-1 bg-[#fbf8f0]" style={{ width: '100%', maxWidth: 430, alignSelf: 'center' }}>
      <View className="h-14 flex-row items-center gap-3 px-5">
        <TouchableOpacity accessibilityRole="button" accessibilityLabel="Kembali" onPress={() => router.back()}>
          <Feather name="arrow-left" size={20} color="#202a27" />
        </TouchableOpacity>
        <Text className="text-[16px] font-semibold text-[#202a27]">Perbarui Progres</Text>
      </View>

      <View className="flex-1 px-4 pt-3">
        <CourierPersistenceNotice isHydrated={isHydrated} error={persistenceError} />
        {order?.status === 'perjalanan' ? (
          <>
            <View className="mb-4 rounded-xl border border-stone-200 bg-white/80 p-4">
              <Text className="text-[13px] font-semibold text-[#202a27]">Pesanan #{order.nomor}</Text>
              <Text className="mt-1 text-[12px] text-slate-500">{order.address}</Text>
            </View>

            <Text className="mb-2 text-[13px] font-semibold text-[#202a27]">Pilih progres pengantaran</Text>
            {PROGRESS_OPTIONS.map(({ action: progress, label }) => (
              <TouchableOpacity
                key={progress}
                accessibilityRole="radio"
                accessibilityState={{ checked: selectedProgress === progress }}
                onPress={() => setSelectedProgress(progress)}
                className={`mb-2 flex-row items-center gap-3 rounded-lg border p-3 ${
                  selectedProgress === progress
                    ? 'border-emerald-800 bg-emerald-50'
                    : 'border-stone-200 bg-white/70'
                }`}
              >
                <View className={`h-4 w-4 items-center justify-center rounded-full border ${
                  selectedProgress === progress ? 'border-emerald-800' : 'border-slate-400'
                }`}>
                  {selectedProgress === progress && <View className="h-2 w-2 rounded-full bg-emerald-800" />}
                </View>
                <Text className="flex-1 text-[12px] text-[#202a27]">{label}</Text>
              </TouchableOpacity>
            ))}

            <Text className="mb-2 mt-3 text-[13px] font-semibold text-[#202a27]">Catatan tambahan (opsional)</Text>
            <TextInput
              value={note}
              onChangeText={setNote}
              multiline
              maxLength={300}
              textAlignVertical="top"
              placeholder="Contoh: jalan depan gang sedang ditutup."
              placeholderTextColor="#94a3b8"
              className="min-h-24 rounded-lg border border-stone-200 bg-white/80 p-3 text-[13px] text-[#202a27]"
            />
            <Text className="mt-1 text-right text-[10px] text-slate-400">{note.length}/300</Text>

            <TouchableOpacity
              accessibilityRole="button"
              disabled={!isHydrated || !!persistenceError || saving}
              onPress={handleSave}
              className="mt-5 h-12 items-center justify-center rounded-lg bg-emerald-800"
            >
              {saving ? <ActivityIndicator color="white" /> : <Text className="text-[14px] font-semibold text-white">Simpan Progres</Text>}
            </TouchableOpacity>
          </>
        ) : (
          <View className="flex-1 items-center justify-center">
            {!isHydrated ? (
              <ActivityIndicator color="#176044" />
            ) : (
              <Text className="text-center text-[13px] text-slate-500">
                Pesanan tidak ditemukan atau tidak sedang dalam pengantaran.
              </Text>
            )}
          </View>
        )}
      </View>
    </ScreenWrapper>
  );
}
