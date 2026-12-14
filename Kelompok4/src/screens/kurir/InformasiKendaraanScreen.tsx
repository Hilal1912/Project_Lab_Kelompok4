import { Feather } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, ScrollView, Text, TouchableOpacity, View } from 'react-native';
import ScreenWrapper from '../../components/layout/ScreenWrapper';
import CourierBottomTabs from '../../components/kurir/CourierBottomTabs';
import CourierVehicleForm, { VehicleIcon, type VehicleDrafts } from '../../components/kurir/CourierVehicleForm';
import { useCourierProfile } from '../../state/courier-orders';
import { useCourierVehicle } from '../../hooks/useCourierVehicle';
import { setKendaraanAktif } from '../../lib/courier-service';
import type { DbKendaraan } from '../../lib/supabase-types';

export default function InformasiKendaraanScreen() {
  const router = useRouter();
  const { profile, isHydrated, persistenceError } = useCourierProfile();

  return (
    <ScreenWrapper className="flex-1 bg-[#fbf8f0]" style={{ width: '100%', maxWidth: 430, alignSelf: 'center' }}>
      <View className="h-14 flex-row items-center gap-3 px-5">
        <TouchableOpacity
          accessibilityRole="button" accessibilityLabel="Kembali" hitSlop={12}
          onPress={() => router.canGoBack() ? router.back() : router.replace('/detail-profil-kurir')}
        >
          <Feather name="arrow-left" size={20} color="#202a27" />
        </TouchableOpacity>
        <Text className="text-[17px] font-semibold text-[#202a27]">Informasi Kendaraan</Text>
      </View>
      {!isHydrated ? (
        <ActivityIndicator style={{ flex: 1 }} size="large" color="#176044" />
      ) : persistenceError || !profile.userId ? (
        <Text accessibilityRole="alert" className="flex-1 p-6 text-center text-slate-600">{persistenceError || 'Sesi kurir tidak aktif.'}</Text>
      ) : (
        <VehicleList key={profile.userId} courierId={profile.userId} />
      )}
      <CourierBottomTabs activeTab="profile" />
    </ScreenWrapper>
  );
}

function VehicleList({ courierId }: { courierId: string }) {
  const { vehicles, loading, loadError, retry } = useCourierVehicle(courierId, true);
  const [form, setForm] = useState<'add' | DbKendaraan | null>(null);
  const [pending, setPending] = useState<VehicleDrafts>({});
  const [switching, setSwitching] = useState('');
  const [error, setError] = useState('');

  const select = async (id: string) => {
    if (switching) return;
    setSwitching(id);
    setError('');
    try {
      await setKendaraanAktif(id);
      retry();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Pilihan kendaraan belum tersimpan.');
    } finally {
      setSwitching('');
    }
  };

  if (loading) return <ActivityIndicator style={{ flex: 1 }} size="large" color="#176044" />;
  if (loadError) return (
    <View className="flex-1 items-center justify-center px-6">
      <Text accessibilityRole="alert" className="mb-4 text-center text-slate-600">{loadError}</Text>
      <TouchableOpacity accessibilityRole="button" onPress={retry} className="rounded-lg bg-emerald-800 px-6 py-3">
        <Text className="font-semibold text-white">Muat ulang</Text>
      </TouchableOpacity>
    </View>
  );

  return (
    <>
      <ScrollView className="flex-1 px-4" contentContainerStyle={{ paddingTop: 12, paddingBottom: 20 }}>
        {vehicles.length === 0 ? (
          <View className="items-center rounded-2xl border border-stone-200 bg-white px-5 py-8">
            <View className="mb-4 rounded-full bg-emerald-50 p-4"><VehicleIcon type="Motor" selected /></View>
            <Text className="text-[16px] font-semibold text-[#202a27]">Belum ada kendaraan</Text>
            <Text className="mt-2 text-center text-[13px] leading-5 text-slate-600">Tambahkan kendaraan yang kamu pakai untuk mengantar pesanan.</Text>
          </View>
        ) : (
          <Text className="mb-4 text-[14px] leading-5 text-slate-600">Pilih satu kendaraan untuk mengantar pesanan.</Text>
        )}
        {vehicles.map(vehicle => {
          const active = !!vehicle.is_aktif;
          const name = vehicle.merek_model;
          return (
            <View
              key={vehicle.id}
              className={`mb-3 rounded-2xl border bg-white p-4 ${active ? 'border-emerald-700' : 'border-stone-200'}`}
            >
              <View className="flex-row items-center gap-3">
                <View className={`rounded-xl p-3 ${active ? 'bg-emerald-50' : 'bg-stone-100'}`}>
                  <VehicleIcon type={vehicle.jenis} selected={active} />
                </View>
                <View className="flex-1">
                  <Text className="text-[16px] font-bold text-[#202a27]">{name}</Text>
                  <Text className="mt-1 text-[13px] text-slate-600">{vehicle.jenis} · {vehicle.warna}</Text>
                  {vehicle.jenis !== 'Sepeda' && <Text className="mt-1 text-[13px] font-semibold text-slate-700">{vehicle.plat_nomor}</Text>}
                </View>
                <TouchableOpacity
                  accessibilityRole="button" accessibilityLabel={`Ubah ${name}`} disabled={!!switching}
                  onPress={() => { setError(''); setForm(vehicle); }}
                  className="flex-row items-center gap-1 py-3" hitSlop={6}
                >
                  <Feather name="edit-2" size={14} color="#065f46" />
                  <Text className="text-[13px] font-semibold text-emerald-800">Ubah</Text>
                </TouchableOpacity>
              </View>
              {active ? (
                <View className="mt-4 flex-row items-center gap-2 border-t border-emerald-100 pt-3">
                  <Feather name="check-circle" size={17} color="#047857" />
                  <Text className="text-[13px] font-semibold text-emerald-800">Sedang dipakai</Text>
                </View>
              ) : (
                <TouchableOpacity
                  accessibilityRole="button" accessibilityLabel={`Gunakan ${name}`} disabled={!!switching}
                  onPress={() => select(vehicle.id)}
                  className="mt-4 items-center rounded-xl border border-emerald-800 py-3"
                >
                  {switching === vehicle.id ? <ActivityIndicator color="#065f46" /> :
                    <Text className="text-[14px] font-semibold text-emerald-800">Gunakan</Text>}
                </TouchableOpacity>
              )}
            </View>
          );
        })}
      </ScrollView>
      <View className="px-4 pb-4 pt-2">
        {error ? (
          <View className="mb-3">
            <Text accessibilityRole="alert" className="text-[13px] text-red-700">{error}</Text>
            <TouchableOpacity accessibilityRole="button" onPress={() => { setError(''); retry(); }} className="py-2">
              <Text className="font-semibold text-emerald-800">Muat ulang</Text>
            </TouchableOpacity>
          </View>
        ) : null}
        <TouchableOpacity
          accessibilityRole="button" disabled={!!switching} onPress={() => { setError(''); setForm('add'); }}
          className="flex-row items-center justify-center gap-2 rounded-xl bg-emerald-800 py-3.5"
        >
          <Feather name="plus" size={19} color="white" />
          <Text className="text-[14px] font-semibold text-white">Tambah kendaraan</Text>
        </TouchableOpacity>
      </View>
      {form && (
        <CourierVehicleForm
          courierId={courierId}
          vehicles={vehicles}
          editing={form === 'add' ? null : form}
          pending={pending}
          onCancel={() => setForm(null)}
          onSaved={remaining => {
            setPending(remaining);
            setForm(null);
            retry();
          }}
        />
      )}
    </>
  );
}
