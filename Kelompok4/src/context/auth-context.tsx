import React, { createContext, useContext, useEffect, useState, type PropsWithChildren } from 'react';
import { getCourierAvailability, setCourierAvailability, updateProfilKurir } from '@/lib/courier-service';
import { supabase } from '@/lib/supabase';
import type { DbUser } from '@/lib/supabase-types';
import type { Session } from '@supabase/supabase-js';
import type { PesananPelanggan } from '@/lib/pelanggan-service';
import type { CourierOrder } from '@/state/courier-orders';

type UserProfile = Omit<DbUser, 'password_hash'> & { courierAvailable?: boolean | null };

interface AuthContextValue {
  user: UserProfile | null;
  loading: boolean;
  saveCourierProfile: (name: string, phone: string) => Promise<void>;
  saveCourierAvailability: (available: boolean) => Promise<void>;
  signOut: () => Promise<void>;
  selectedOrder: PesananPelanggan | CourierOrder | null;
  selectOrder: (order: PesananPelanggan | CourierOrder) => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: PropsWithChildren) {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedOrder, selectOrder] = useState<PesananPelanggan | CourierOrder | null>(null);

  useEffect(() => {
    let latestRequest = 0;
    let pending: ReturnType<typeof setTimeout> | undefined;

    const loadProfile = async (session: Session, request: number) => {
      const email = session.user.email;
      if (!email) {
        setUser(null);
        setLoading(false);
        return;
      }

      const escapedEmail = email.replace(/[\\%_]/g, '\\$&');
      const columns = 'id, nama, email, no_hp, role, is_aktif, kurir_id, created_at';
      let { data, error } = await supabase
        .from('users')
        .select(columns)
        .ilike('email', escapedEmail)
        .maybeSingle();

      if (request !== latestRequest) return;
      if (!error && !data && session.user.app_metadata?.provider === 'google') {
        // Pertahankan pendaftaran pelanggan Google saat belum ada profil.
        const metadata = session.user.user_metadata;
        const result = await supabase.from('users').insert({
          id: session.user.id,
          nama: metadata?.full_name ?? metadata?.name ?? email.split('@')[0],
          email, no_hp: null, password_hash: '', role: 'pelanggan', is_aktif: true,
        }).select(columns).single();
        data = result.data;
        error = result.error;
      }
      if (request !== latestRequest) return;
      if (error) console.error('Gagal ambil profil user:', error.message);
      if (data?.role === 'kurir' && data.is_aktif) {
        const courierAvailable = await getCourierAvailability(data.id).catch(() => null);
        if (request !== latestRequest) return;
        setUser({ ...data, courierAvailable });
      } else {
        setUser(data?.is_aktif ? data : null);
      }
      setLoading(false);
    };

    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === 'TOKEN_REFRESHED') return;
      selectOrder(null);
      clearTimeout(pending);
      const request = ++latestRequest;

      if (!session) {
        setUser(null);
        setLoading(false);
        return;
      }

      // Tunggu callback Auth selesai sebelum menjalankan kueri Supabase.
      setLoading(true);
      pending = setTimeout(() => { void loadProfile(session, request); }, 0);
    });

    return () => {
      latestRequest++;
      clearTimeout(pending);
      subscription.unsubscribe();
    };
  }, []);

  const saveCourierProfile = async (name: string, phone: string) => {
    if (!user?.is_aktif || user.role !== 'kurir') throw new Error('Sesi kurir tidak aktif.');
    const saved = await updateProfilKurir(user.id, { nama: name, no_hp: phone });
    setUser(current => current?.id === saved.id
      ? { ...current, nama: saved.nama, no_hp: saved.no_hp }
      : current);
  };

  const saveCourierAvailability = async (available: boolean) => {
    if (!user?.is_aktif || user.role !== 'kurir') throw new Error('Sesi kurir tidak aktif.');
    await setCourierAvailability(user.id, available);
    setUser(current => current?.id === user.id ? { ...current, courierAvailable: available } : current);
  };

  const signOut = async () => {
    const { error } = await supabase.auth.signOut({ scope: 'local' });
    if (error) throw error;
    selectOrder(null);
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, loading, saveCourierProfile, saveCourierAvailability, signOut, selectedOrder, selectOrder }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth harus dipakai di dalam AuthProvider');
  }
  return context;
}
