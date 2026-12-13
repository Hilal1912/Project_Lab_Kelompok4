-- ============================================================
-- UPDATE MENU NasbakPintar (safe – tidak bisa duplikat)
-- Jalankan di: Supabase Dashboard -> SQL Editor -> Run
-- Aman dijalankan berulang.
-- ============================================================

-- 0. Lepas semua CHECK constraint lama (kalau masih ada)
do $$
declare c record;
begin
  for c in
    select conname from pg_catalog.pg_constraint
    where conrelid = 'public.menu'::regclass and contype = 'c'
  loop
    execute format('alter table public.menu drop constraint %I', c.conname);
  end loop;
end $$;

-- 1. Hapus SEMUA duplikat: sisakan satu baris per nama (yang created_at paling lama)
delete from public.menu
where id not in (
  select min(id::text)::uuid
  from   public.menu
  group  by nama
);

-- 2. Hapus menu yang memang sudah tidak dipakai
delete from public.menu
where nama in ('Nasi Bakar Madu', 'Nasi Bakar Teri', 'Es Jeruk', 'jhuyhguy');

-- 3. Normalisasi kategori
update public.menu set kategori = 'Nasi Bakar'
where kategori is null or kategori in ('Produk', '');

update public.menu set kategori = 'Tambahan'
where lower(nama) in ('gorengan','kerupuk','kerupuk udang','tahu','tempe','bakwan');

update public.menu set kategori = 'Minuman'
where kategori not in ('Nasi Bakar','Minuman','Tambahan')
  and lower(nama) like 'es %';

-- 4. Upsert menu wajib (tidak akan duplikat karena ON CONFLICT nama)
--    Syarat: kolom `nama` harus punya UNIQUE index.
--    Kalau belum ada, buat dulu (aman dijalankan berulang).
create unique index if not exists menu_nama_unique on public.menu (nama);

insert into public.menu (nama, harga, kategori, tersedia, deskripsi, gambar)
values
  ('Nasi Bakar Ayam',   9000, 'Nasi Bakar', true,
   'Nasi bakar dengan isian ayam berbumbu khas Cirebon, dibakar dengan daun pisang harum.',
   'https://images.unsplash.com/photo-1512058564366-18510be2db19?w=400'),

  ('Nasi Bakar Cumi',   9000, 'Nasi Bakar', true,
   'Nasi bakar dengan isian cumi segar bumbu hitam yang gurih dan nikmat.',
   'https://images.unsplash.com/photo-1512058564366-18510be2db19?w=400'),

  ('Nasi Bakar Tongkol',9000, 'Nasi Bakar', true,
   'Nasi bakar dengan isian ikan tongkol bumbu pedas khas warung Ibu Efri.',
   'https://images.unsplash.com/photo-1512058564366-18510be2db19?w=400'),

  ('Es Teh Manis',      3000, 'Minuman', true,
   'Es teh manis segar khas warung, cocok menemani nasi bakar panas.',
   'https://images.unsplash.com/photo-1556679343-c7306c1976bc?w=400'),

  ('Gorengan',          1000, 'Tambahan', true,
   'Gorengan crispy pilihan: tahu, tempe, atau bakwan — cocok untuk pelengkap.',
   'https://images.unsplash.com/photo-1512058564366-18510be2db19?w=400')

on conflict (nama) do update
  set harga    = excluded.harga,
      kategori = excluded.kategori,
      tersedia = excluded.tersedia,
      deskripsi= excluded.deskripsi,
      gambar   = excluded.gambar;

-- Verifikasi: harus muncul tepat 1 baris per nama, 15 baris → error.
-- Kalau bersih, hasilnya ≤ 5 baris.
select id, nama, harga, kategori, tersedia
from   public.menu
order  by kategori, nama;
