// State layer kurir — semua data dari Supabase, bukan AsyncStorage
// File ini menggantikan implementasi lama yang pakai dummy data + AsyncStorage

import { useCallback, useState } from 'react';
import { useFocusEffect } from 'expo-router';
import { useAuth } from '../context/auth-context';
import { useOrderDetail } from '../hooks/useOrderDetail';
import {
  getDetailPesanan,
  getPesananAktifKurir,
  getPesananAntrian,
  getRiwayatPengantaran,
  applyDeliveryAction,
  type PesananKurir,
} from '../lib/courier-service';

export type CourierOrderStatus = 'antrian' | 'proses' | 'perjalanan' | 'selesai';

// Mapping status DB → status internal kurir
const dbToLocalStatus: Record<string, CourierOrderStatus> = {
  'Dalam Antrian':    'antrian',
  'Sedang Diproses':  'proses',
  'Siap Diambil':     'antrian',
  'Dalam Pengiriman': 'perjalanan',
  'Selesai':          'selesai',
};

// Mapping dengan fallback: status tak dikenal dianggap 'antrian'
function toLocalStatus(dbStatus: string): CourierOrderStatus {
  return dbToLocalStatus[dbStatus] ?? 'antrian';
}

export interface CourierOrderItem {
  name: string;
  quantity: number;
  unitPrice: number;
}

export interface CourierOrder {
  id: string;          // pesanan.id (uuid)
  nomor: string;       // pesanan.nomor_order
  time: string;        // jam dari pesanan.waktu
  dateTime: string;    // tanggal + jam
  customer: string;
  address: string;     // pesanan.alamat
  note?: string;       // pesanan.catatan
  status: CourierOrderStatus;
  items: CourierOrderItem[];
  deliveryFee: number;
  subtotal: number;
  total: number;
  metode_bayar: string | null;
}

export interface CourierProfile {
  isAvailable: boolean | null;
  name: string;
  courierId: string;
  phone: string;
  email: string;
  userId: string;
  region?: string;
  vehicleName?: string;
  plate?: string;
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

function mapPesananToOrder(p: PesananKurir): CourierOrder {
  const status = toLocalStatus(p.status);
  const waktu = p.waktu ? String(p.waktu).slice(0, 5) : '-';
  const tanggal = p.tanggal
    ? new Date(p.tanggal).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })
    : '-';
  const items: CourierOrderItem[] = (p.pesanan_items ?? []).map((item) => ({
    name: item.nama_menu,
    quantity: item.qty,
    unitPrice: item.harga,
  }));
  return {
    id: p.id,
    nomor: p.nomor_order,
    time: waktu,
    dateTime: `${tanggal} · ${waktu}`,
    customer: p.pelanggan?.nama ?? 'Penerima',
    address: p.alamat ?? '-',
    note: p.catatan ?? undefined,
    status,
    items,
    deliveryFee: p.ongkir ?? 0,
    subtotal: p.subtotal ?? 0,
    total: p.total,
    metode_bayar: p.metode_bayar,
  };
}

// ─── Hook utama kurir ─────────────────────────────────────────────────────────

interface CourierDataState {
  orders: CourierOrder[];
  history: CourierOrder[];
  profile: CourierProfile;
  isHydrated: boolean;
  persistenceError: string | null;
}

const defaultProfile: CourierProfile = {
  isAvailable: null,
  name: '',
  courierId: '',
  phone: '',
  email: '',
  userId: '',
};

export function useCourierProfile() {
  const { user, loading } = useAuth();
  const courier = user?.role === 'kurir' && user.is_aktif ? user : null;
  const profile = courier ? {
    isAvailable: courier.courierAvailable ?? null,
    name: courier.nama,
    courierId: courier.kurir_id ?? courier.id.slice(0, 8).toUpperCase(),
    phone: courier.no_hp ?? '',
    email: courier.email ?? '',
    userId: courier.id,
  } : defaultProfile;
  return {
    profile, isHydrated: !loading,
    persistenceError: !loading && !courier ? 'Sesi kurir tidak aktif. Silakan masuk ulang.' : null,
  };
}

export function useCourierData(): CourierDataState {
  const { profile, isHydrated: ready } = useCourierProfile();
  const courierId = profile.userId;
  const available = profile.isAvailable;
  const [orders, setOrders] = useState<CourierOrder[]>([]);
  const [history, setHistory] = useState<CourierOrder[]>([]);
  const [isHydrated, setIsHydrated] = useState(false);
  const [persistenceError, setPersistenceError] = useState<string | null>(null);
  useFocusEffect(useCallback(() => {
    let active = true;
    if (!ready) return;
    if (!courierId) {
      setOrders([]);
      setHistory([]);
      setPersistenceError('Sesi kurir tidak aktif. Silakan masuk ulang.');
      setIsHydrated(true);
      return;
    }
    setIsHydrated(false);
    setPersistenceError(null);
    Promise.all([
      getPesananAktifKurir(courierId),
      available ? getPesananAntrian() : Promise.resolve([]),
      getRiwayatPengantaran(courierId),
    ]).then(([assigned, queue, completed]) => {
      if (!active) return;
      const assignedIds = new Set(assigned.map(order => order.id));
      setOrders([...assigned, ...queue.filter(order => !assignedIds.has(order.id))].map(mapPesananToOrder));
      setHistory(completed.map(mapPesananToOrder));
    }).catch(() => {
      if (active) setPersistenceError('Gagal memuat data kurir. Silakan coba lagi.');
    }).finally(() => {
      if (active) setIsHydrated(true);
    });
    return () => { active = false; };
  }, [courierId, ready, available]));

  return { orders, history, profile, isHydrated: ready && isHydrated, persistenceError };
}

export function useCourierOrder(id: string | undefined) {
  const { user, loading: authLoading, selectedOrder } = useAuth();
  const courierId = user?.role === 'kurir' && user.is_aktif ? user.id : null;
  const load = useCallback(async (orderId: string, signal: AbortSignal) => {
    if (!courierId) return null;
    const data = await getDetailPesanan(orderId, courierId, signal);
    return data ? mapPesananToOrder(data) : null;
  }, [courierId]);
  const preview = selectedOrder && 'items' in selectedOrder ? selectedOrder : undefined;
  const { order, loading, error, refresh } = useOrderDetail(id, load, preview);
  return { order: courierId ? order : null, isHydrated: !loading && !authLoading, persistenceError: error, refresh };
}

// ─── Actions ─────────────────────────────────────────────────────────────────

export async function updateCourierOrderStatus(orderId: string, status: CourierOrderStatus) {
  if (status === 'selesai') throw new Error('Pesanan sudah selesai.');
  const actions = { antrian: 'ambil', proses: 'antar', perjalanan: 'selesai' } as const;
  await applyDeliveryAction(orderId, actions[status]);
}

export function courierStatusLabel(available: boolean | null) {
  if (available === null) return 'Status belum dimuat';
  return available ? 'Tersedia' : 'Tidak tersedia';
}
