// Taksonomi kategori menu yang dipakai di seluruh aplikasi (pelanggan, admin, keranjang).
export type MenuKategori = 'Nasi Bakar' | 'Minuman' | 'Tambahan';

export const MENU_KATEGORI: MenuKategori[] = ['Nasi Bakar', 'Minuman', 'Tambahan'];

// Nilai lama 'Produk' masih mungkin ada di database; anggap sebagai makanan (Nasi Bakar).
export function normalisasiKategori(kategori: string | null | undefined): MenuKategori {
  if (kategori === 'Minuman' || kategori === 'Tambahan') return kategori;
  return 'Nasi Bakar';
}

export function toCartCategory(kategori: string | null | undefined): MenuKategori {
  return normalisasiKategori(kategori);
}
