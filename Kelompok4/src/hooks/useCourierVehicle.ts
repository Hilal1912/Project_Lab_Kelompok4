import { useFocusEffect } from 'expo-router';
import { useCallback, useRef, useState } from 'react';
import { getAllKendaraanKurir, getKendaraanKurir } from '../lib/courier-service';
import type { DbKendaraan } from '../lib/supabase-types';

export function useCourierVehicle(courierId: string, includeInactive = false) {
  const [rows, setRows] = useState<DbKendaraan[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const latestRequest = useRef(0);

  const load = useCallback(() => {
    const request = ++latestRequest.current;
    setLoadError('');
    setLoading(!!courierId);
    if (!courierId) {
      setRows([]);
      return;
    }
    const query = includeInactive
      ? getAllKendaraanKurir(courierId)
      : getKendaraanKurir(courierId).then(row => row ? [row] : []);
    query
      .then(data => { if (request === latestRequest.current) setRows(data); })
      .catch(() => { if (request === latestRequest.current) setLoadError('Data kendaraan gagal dimuat.'); })
      .finally(() => { if (request === latestRequest.current) setLoading(false); });
  }, [courierId, includeInactive]);

  useFocusEffect(useCallback(() => {
    load();
    return () => { latestRequest.current++; };
  }, [load]));

  const vehicles = rows.filter(row => row.kurir_id === courierId);
  const kendaraan = vehicles.find(row => row.is_aktif) ?? null;
  const summary = kendaraan
    ? [kendaraan.jenis, kendaraan.merek_model, kendaraan.jenis === 'Sepeda' ? kendaraan.warna : kendaraan.plat_nomor].join(' · ')
    : 'Belum ada kendaraan aktif';
  return {
    kendaraan, vehicles, summary: loadError || (loading ? 'Memuat kendaraan…' : summary),
    loading, loadError, retry: load,
  };
}
