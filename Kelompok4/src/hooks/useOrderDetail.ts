import { useFocusEffect } from 'expo-router';
import { useCallback, useRef, useState } from 'react';

type Order = { id: string };
type Loader<T> = (id: string, signal: AbortSignal) => Promise<T | null>;

// Tampilkan data dari kartu yang diketuk sambil mengambil status terbaru.
export function useOrderDetail<T extends Order>(id: string | undefined, load: Loader<T>, preview?: T) {
  const [order, setOrder] = useState<T | null>(preview ?? null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const request = useRef<AbortController | null>(null);

  const refresh = useCallback(async () => {
    request.current?.abort();
    if (!id) {
      setOrder(null);
      setError('Nomor pesanan tidak tersedia.');
      setLoading(false);
      return;
    }

    const controller = new AbortController();
    request.current = controller;
    setLoading(true);
    setError(null);
    const timeout = setTimeout(() => {
      controller.abort();
      setError('Koneksi terlalu lama. Periksa internet lalu muat ulang.');
      setLoading(false);
    }, 12000);
    controller.signal.addEventListener('abort', () => clearTimeout(timeout), { once: true });

    try {
      const latest = await load(id, controller.signal);
      if (controller.signal.aborted) return;
      setOrder(latest);
      if (!latest) setError('Pesanan tidak ditemukan atau sudah tidak tersedia.');
    } catch {
      if (!controller.signal.aborted) setError('Gagal memperbarui pesanan. Coba muat ulang.');
    } finally {
      clearTimeout(timeout);
      if (!controller.signal.aborted) setLoading(false);
    }
  }, [id, load]);

  useFocusEffect(useCallback(() => {
    void refresh();
    return () => request.current?.abort();
  }, [refresh]));

  return { order: order?.id === id ? order : null, loading, error, refresh };
}
