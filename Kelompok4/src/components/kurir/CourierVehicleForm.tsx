import { Feather, MaterialCommunityIcons } from '@expo/vector-icons';
import { useState } from 'react';
import {
  ActivityIndicator, KeyboardAvoidingView, Modal, Platform, ScrollView,
  Text, TextInput, TouchableOpacity, View,
} from 'react-native';
import { saveKendaraanKurir } from '../../lib/courier-service';
import type { DbKendaraan } from '../../lib/supabase-types';

const types = ['Motor', 'Mobil', 'Sepeda'] as const;
type Draft = Pick<DbKendaraan, 'merek_model' | 'warna' | 'plat_nomor'>;
export type VehicleDrafts = Partial<Record<typeof types[number], Draft>>;
const empty: Draft = { merek_model: '', warna: '', plat_nomor: '' };
const fields = [
  { key: 'merek_model', label: 'Merek dan tipe', length: 100 },
  { key: 'warna', label: 'Warna', length: 50 },
  { key: 'plat_nomor', label: 'Nomor polisi', length: 20 },
] as const;

export function VehicleIcon({ type, selected }: { type: string; selected: boolean }) {
  return (
    <MaterialCommunityIcons
      name={type === 'Motor' ? 'motorbike' : type === 'Mobil' ? 'car-outline' : 'bicycle'}
      size={26}
      color={selected ? '#065f46' : '#475569'}
    />
  );
}

type Props = {
  courierId: string;
  vehicles: DbKendaraan[];
  editing: DbKendaraan | null;
  pending: VehicleDrafts;
  onCancel: () => void;
  onSaved: (remaining: VehicleDrafts) => void;
};

export default function CourierVehicleForm({ courierId, vehicles, editing, pending, onCancel, onSaved }: Props) {
  const [type, setType] = useState(() => types.find(t => t === editing?.jenis) ?? types.find(t => pending[t]) ?? 'Motor');
  // Isian ubah terpisah dari draf penambahan, termasuk saat jenisnya sama.
  const [drafts, setDrafts] = useState<VehicleDrafts>(() => editing ? { [type]: {
    merek_model: editing.merek_model, warna: editing.warna, plat_nomor: editing.plat_nomor,
  } } : pending);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const draft = drafts[type] ?? empty;
  const first = !vehicles.some(v => v.is_aktif);

  const save = async () => {
    if (saving) return;
    const plate = type === 'Sepeda' ? '-' : draft.plat_nomor.trim().toUpperCase();
    if (!draft.merek_model.trim() || !draft.warna.trim() || !plate) {
      setError('Lengkapi semua kolom kendaraan.');
      return;
    }
    if (type !== 'Sepeda' && vehicles.some(v => v.id !== editing?.id && v.jenis !== 'Sepeda'
      && v.plat_nomor.toUpperCase().replace(/\s/g, '') === plate.replace(/\s/g, ''))) {
      setError('Nomor polisi ini sudah ada di daftar kendaraanmu.');
      return;
    }
    setSaving(true);
    setError('');
    try {
      await saveKendaraanKurir(courierId, {
        jenis: type, merek_model: draft.merek_model.trim(), warna: draft.warna.trim(), plat_nomor: plate,
      }, editing ? { id: editing.id } : { first });
      onSaved(editing ? pending : { ...drafts, [type]: undefined });
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Data kendaraan belum tersimpan.');
      setSaving(false);
    }
  };

  return (
    <Modal transparent animationType="fade" onRequestClose={() => { if (!saving) onCancel(); }}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(13,30,25,0.52)', padding: 16 }}
      >
        <View className="w-full rounded-2xl bg-white" style={{ maxWidth: 400, maxHeight: '90%' }}>
          <View className="flex-row items-center justify-between border-b border-stone-100 px-5 py-3">
            <Text className="text-[17px] font-bold text-[#202a27]">{editing ? 'Ubah kendaraan' : 'Tambah kendaraan'}</Text>
            <TouchableOpacity accessibilityRole="button" accessibilityLabel="Tutup formulir" onPress={onCancel} disabled={saving} hitSlop={10} className="p-2">
              <Feather name="x" size={20} color="#475569" />
            </TouchableOpacity>
          </View>
          <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ padding: 18 }}>
            <Text className="mb-2 text-[13px] font-medium text-slate-600">Jenis kendaraan</Text>
            <View className="mb-4 flex-row gap-2" accessibilityRole="radiogroup">
              {types.map(option => (
                <TouchableOpacity
                  key={option}
                  accessibilityRole="radio"
                  accessibilityLabel={option}
                  accessibilityState={{ checked: type === option }}
                  disabled={saving}
                  onPress={() => { setType(option); setError(''); }}
                  className={`flex-1 items-center gap-1 rounded-xl border py-3 ${type === option
                    ? 'border-emerald-800 bg-emerald-50' : 'border-stone-200 bg-white'}`}
                >
                  <VehicleIcon type={option} selected={type === option} />
                  <Text className={`text-[13px] ${type === option ? 'font-semibold text-emerald-800' : 'text-slate-600'}`}>{option}</Text>
                </TouchableOpacity>
              ))}
            </View>
            {fields.map(({ key, label, length }) => type === 'Sepeda' && key === 'plat_nomor' ? null : (
              <View key={key} className="mb-3">
                <Text className="mb-1.5 text-[13px] text-slate-600">{label}</Text>
                <TextInput
                  accessibilityLabel={label}
                  editable={!saving}
                  value={draft[key]}
                  autoCapitalize={key === 'plat_nomor' ? 'characters' : 'words'}
                  autoCorrect={false}
                  maxLength={length}
                  onChangeText={value => {
                    setError('');
                    setDrafts(current => ({ ...current, [type]: { ...(current[type] ?? empty), [key]: value } }));
                  }}
                  className="rounded-lg border border-stone-200 bg-white px-3 py-3 text-[15px] text-[#202a27]"
                />
              </View>
            ))}
            <Text className="mb-4 text-[12px] leading-5 text-slate-600">
              {editing ? `Perubahan akan mengganti data ${editing.merek_model}.`
                : first ? 'Kendaraan pertama otomatis dipakai.'
                  : 'Setelah disimpan, ketuk Gunakan untuk beralih ke kendaraan ini.'}
            </Text>
            {error ? <Text accessibilityRole="alert" className="mb-3 text-[13px] text-red-700">{error}</Text> : null}
            <TouchableOpacity accessibilityRole="button" onPress={save} disabled={saving} className="items-center rounded-xl bg-emerald-800 py-3.5">
              {saving ? <ActivityIndicator color="#fff" /> : (
                <Text className="text-[14px] font-semibold text-white">{editing ? 'Simpan perubahan' : 'Simpan kendaraan'}</Text>
              )}
            </TouchableOpacity>
            <TouchableOpacity accessibilityRole="button" onPress={onCancel} disabled={saving} className="mt-1 items-center py-3">
              <Text className="text-[14px] font-semibold text-emerald-800">Batal</Text>
            </TouchableOpacity>
          </ScrollView>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}
