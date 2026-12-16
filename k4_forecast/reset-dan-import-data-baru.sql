-- ============================================================
-- RESET TOTAL PESANAN + IMPORT DATA REAL BARU (NasbakPintar)
-- Sumber: data-nasbakpintar baru.csv (10 minggu, 5 menu)
-- Jalankan di: Supabase Dashboard -> SQL Editor -> Run
-- ============================================================

-- ============================================================
-- LANGKAH 1: HAPUS SEMUA PESANAN LAMA
-- ============================================================
DELETE FROM public.pesanan_items;
DELETE FROM public.pesanan;

-- Verifikasi hapus
SELECT COUNT(*) AS sisa_pesanan FROM public.pesanan;
SELECT COUNT(*) AS sisa_items FROM public.pesanan_items;

-- ============================================================
-- LANGKAH 2: HAPUS MENU "DONUT" JIKA ADA
-- ============================================================
DELETE FROM public.menu WHERE lower(nama) LIKE '%donut%' OR lower(nama) LIKE '%donat%';

-- ============================================================
-- LANGKAH 3: PASTIKAN 5 MENU UTAMA ADA DAN TERSEDIA
-- ============================================================
INSERT INTO public.menu (nama, harga, kategori, tersedia, deskripsi, gambar)
VALUES
  ('Nasi Bakar Ayam',    9000, 'Nasi Bakar', true,
   'Nasi bakar dengan isian ayam berbumbu khas Cirebon.',
   'https://images.unsplash.com/photo-1512058564366-18510be2db19?w=400'),
  ('Nasi Bakar Cumi',    9000, 'Nasi Bakar', true,
   'Nasi bakar dengan isian cumi segar bumbu hitam.',
   'https://images.unsplash.com/photo-1512058564366-18510be2db19?w=400'),
  ('Nasi Bakar Tongkol', 9000, 'Nasi Bakar', true,
   'Nasi bakar dengan isian ikan tongkol bumbu pedas.',
   'https://images.unsplash.com/photo-1512058564366-18510be2db19?w=400'),
  ('Es Teh Manis',       3000, 'Minuman',    true,
   'Es teh manis segar khas warung.',
   'https://images.unsplash.com/photo-1556679343-c7306c1976bc?w=400'),
  ('Gorengan',           1000, 'Tambahan',   true,
   'Gorengan crispy: tahu, tempe, atau bakwan.',
   'https://images.unsplash.com/photo-1512058564366-18510be2db19?w=400')
ON CONFLICT (nama) DO UPDATE
  SET harga    = excluded.harga,
      kategori = excluded.kategori,
      tersedia = true;

-- ============================================================
-- LANGKAH 4: IMPORT DATA REAL 10 MINGGU
-- User ID demo: 9ae4f074-18f1-458f-b9eb-429325abd0d0
-- Setiap minggu = 1 pesanan agregat (total semua menu hari itu)
-- ============================================================

INSERT INTO public.pesanan (
  id, nomor_order, user_id, kurir_id, jenis_order, status,
  total, subtotal, ongkir, alamat, alamat_id, catatan,
  metode_bayar, tanggal, waktu, is_dibatalkan,
  progres_kurir, alasan_batal, catatan_batal, created_at, updated_at
) VALUES
-- Minggu 1: 2026-10-04 | ayam=70, cumi=59, tongkol=18, esteh=18, gorengan=48
('c1000001-0000-0000-0000-000000000001','NB20261004',
 '9ae4f074-18f1-458f-b9eb-429325abd0d0',NULL,'Dine-in','Selesai',
 (70*9000)+(59*9000)+(18*9000)+(18*3000)+(48*1000),
 (70*9000)+(59*9000)+(18*9000)+(18*3000)+(48*1000),
 0,NULL,NULL,'DATA REAL','Cash','2026-10-04','08:00:00',FALSE,NULL,NULL,NULL,
 '2026-10-04T08:00:00+07:00','2026-10-04T08:00:00+07:00'),

-- Minggu 2: 2026-10-11 | ayam=70, cumi=60, tongkol=18, esteh=18, gorengan=48
('c1000002-0000-0000-0000-000000000002','NB20261011',
 '9ae4f074-18f1-458f-b9eb-429325abd0d0',NULL,'Dine-in','Selesai',
 (70*9000)+(60*9000)+(18*9000)+(18*3000)+(48*1000),
 (70*9000)+(60*9000)+(18*9000)+(18*3000)+(48*1000),
 0,NULL,NULL,'DATA REAL','Cash','2026-10-11','08:00:00',FALSE,NULL,NULL,NULL,
 '2026-10-11T08:00:00+07:00','2026-10-11T08:00:00+07:00'),

-- Minggu 3: 2026-10-18 | ayam=69, cumi=58, tongkol=18, esteh=18, gorengan=49
('c1000003-0000-0000-0000-000000000003','NB20261018',
 '9ae4f074-18f1-458f-b9eb-429325abd0d0',NULL,'Dine-in','Selesai',
 (69*9000)+(58*9000)+(18*9000)+(18*3000)+(49*1000),
 (69*9000)+(58*9000)+(18*9000)+(18*3000)+(49*1000),
 0,NULL,NULL,'DATA REAL','Cash','2026-10-18','08:00:00',FALSE,NULL,NULL,NULL,
 '2026-10-18T08:00:00+07:00','2026-10-18T08:00:00+07:00'),

-- Minggu 4: 2026-10-25 | ayam=68, cumi=59, tongkol=20, esteh=20, gorengan=48
('c1000004-0000-0000-0000-000000000004','NB20261025',
 '9ae4f074-18f1-458f-b9eb-429325abd0d0',NULL,'Dine-in','Selesai',
 (68*9000)+(59*9000)+(20*9000)+(20*3000)+(48*1000),
 (68*9000)+(59*9000)+(20*9000)+(20*3000)+(48*1000),
 0,NULL,NULL,'DATA REAL','Cash','2026-10-25','08:00:00',FALSE,NULL,NULL,NULL,
 '2026-10-25T08:00:00+07:00','2026-10-25T08:00:00+07:00'),

-- Minggu 5: 2026-10-31 | ayam=70, cumi=60, tongkol=19, esteh=20, gorengan=49
('c1000005-0000-0000-0000-000000000005','NB20261031',
 '9ae4f074-18f1-458f-b9eb-429325abd0d0',NULL,'Dine-in','Selesai',
 (70*9000)+(60*9000)+(19*9000)+(20*3000)+(49*1000),
 (70*9000)+(60*9000)+(19*9000)+(20*3000)+(49*1000),
 0,NULL,NULL,'DATA REAL','Cash','2026-10-31','08:00:00',FALSE,NULL,NULL,NULL,
 '2026-10-31T08:00:00+07:00','2026-10-31T08:00:00+07:00'),

-- Minggu 6: 2026-11-01 | ayam=68, cumi=59, tongkol=20, esteh=18, gorengan=49
('c1000006-0000-0000-0000-000000000006','NB20261101',
 '9ae4f074-18f1-458f-b9eb-429325abd0d0',NULL,'Dine-in','Selesai',
 (68*9000)+(59*9000)+(20*9000)+(18*3000)+(49*1000),
 (68*9000)+(59*9000)+(20*9000)+(18*3000)+(49*1000),
 0,NULL,NULL,'DATA REAL','Cash','2026-11-01','08:00:00',FALSE,NULL,NULL,NULL,
 '2026-11-01T08:00:00+07:00','2026-11-01T08:00:00+07:00'),

-- Minggu 7: 2026-11-08 | ayam=69, cumi=58, tongkol=19, esteh=20, gorengan=48
('c1000007-0000-0000-0000-000000000007','NB20261108',
 '9ae4f074-18f1-458f-b9eb-429325abd0d0',NULL,'Dine-in','Selesai',
 (69*9000)+(58*9000)+(19*9000)+(20*3000)+(48*1000),
 (69*9000)+(58*9000)+(19*9000)+(20*3000)+(48*1000),
 0,NULL,NULL,'DATA REAL','Cash','2026-11-08','08:00:00',FALSE,NULL,NULL,NULL,
 '2026-11-08T08:00:00+07:00','2026-11-08T08:00:00+07:00'),

-- Minggu 8: 2026-11-15 | ayam=70, cumi=59, tongkol=18, esteh=19, gorengan=50
('c1000008-0000-0000-0000-000000000008','NB20261115',
 '9ae4f074-18f1-458f-b9eb-429325abd0d0',NULL,'Dine-in','Selesai',
 (70*9000)+(59*9000)+(18*9000)+(19*3000)+(50*1000),
 (70*9000)+(59*9000)+(18*9000)+(19*3000)+(50*1000),
 0,NULL,NULL,'DATA REAL','Cash','2026-11-15','08:00:00',FALSE,NULL,NULL,NULL,
 '2026-11-15T08:00:00+07:00','2026-11-15T08:00:00+07:00'),

-- Minggu 9: 2026-11-22 | ayam=68, cumi=60, tongkol=19, esteh=18, gorengan=49
('c1000009-0000-0000-0000-000000000009','NB20261122',
 '9ae4f074-18f1-458f-b9eb-429325abd0d0',NULL,'Dine-in','Selesai',
 (68*9000)+(60*9000)+(19*9000)+(18*3000)+(49*1000),
 (68*9000)+(60*9000)+(19*9000)+(18*3000)+(49*1000),
 0,NULL,NULL,'DATA REAL','Cash','2026-11-22','08:00:00',FALSE,NULL,NULL,NULL,
 '2026-11-22T08:00:00+07:00','2026-11-22T08:00:00+07:00'),

-- Minggu 10: 2026-11-28 | ayam=69, cumi=58, tongkol=18, esteh=19, gorengan=48
('c1000010-0000-0000-0000-000000000010','NB20261128',
 '9ae4f074-18f1-458f-b9eb-429325abd0d0',NULL,'Dine-in','Selesai',
 (69*9000)+(58*9000)+(18*9000)+(19*3000)+(48*1000),
 (69*9000)+(58*9000)+(18*9000)+(19*3000)+(48*1000),
 0,NULL,NULL,'DATA REAL','Cash','2026-11-28','08:00:00',FALSE,NULL,NULL,NULL,
 '2026-11-28T08:00:00+07:00','2026-11-28T08:00:00+07:00');

-- ============================================================
-- LANGKAH 5: IMPORT PESANAN_ITEMS (detail per menu per minggu)
-- nama_menu harus PERSIS sama dengan kolom nama di tabel menu
-- ============================================================
INSERT INTO public.pesanan_items (id, pesanan_id, menu_id, nama_menu, harga, qty, catatan, created_at)
SELECT
  gen_random_uuid(),
  p.id,
  m.id,
  m.nama,
  m.harga,
  v.qty,
  NULL,
  p.created_at
FROM (VALUES
  -- Minggu 1
  ('c1000001-0000-0000-0000-000000000001'::uuid, 'Nasi Bakar Ayam',    70),
  ('c1000001-0000-0000-0000-000000000001'::uuid, 'Nasi Bakar Cumi',    59),
  ('c1000001-0000-0000-0000-000000000001'::uuid, 'Nasi Bakar Tongkol', 18),
  ('c1000001-0000-0000-0000-000000000001'::uuid, 'Es Teh Manis',       18),
  ('c1000001-0000-0000-0000-000000000001'::uuid, 'Gorengan',           48),
  -- Minggu 2
  ('c1000002-0000-0000-0000-000000000002'::uuid, 'Nasi Bakar Ayam',    70),
  ('c1000002-0000-0000-0000-000000000002'::uuid, 'Nasi Bakar Cumi',    60),
  ('c1000002-0000-0000-0000-000000000002'::uuid, 'Nasi Bakar Tongkol', 18),
  ('c1000002-0000-0000-0000-000000000002'::uuid, 'Es Teh Manis',       18),
  ('c1000002-0000-0000-0000-000000000002'::uuid, 'Gorengan',           48),
  -- Minggu 3
  ('c1000003-0000-0000-0000-000000000003'::uuid, 'Nasi Bakar Ayam',    69),
  ('c1000003-0000-0000-0000-000000000003'::uuid, 'Nasi Bakar Cumi',    58),
  ('c1000003-0000-0000-0000-000000000003'::uuid, 'Nasi Bakar Tongkol', 18),
  ('c1000003-0000-0000-0000-000000000003'::uuid, 'Es Teh Manis',       18),
  ('c1000003-0000-0000-0000-000000000003'::uuid, 'Gorengan',           49),
  -- Minggu 4
  ('c1000004-0000-0000-0000-000000000004'::uuid, 'Nasi Bakar Ayam',    68),
  ('c1000004-0000-0000-0000-000000000004'::uuid, 'Nasi Bakar Cumi',    59),
  ('c1000004-0000-0000-0000-000000000004'::uuid, 'Nasi Bakar Tongkol', 20),
  ('c1000004-0000-0000-0000-000000000004'::uuid, 'Es Teh Manis',       20),
  ('c1000004-0000-0000-0000-000000000004'::uuid, 'Gorengan',           48),
  -- Minggu 5
  ('c1000005-0000-0000-0000-000000000005'::uuid, 'Nasi Bakar Ayam',    70),
  ('c1000005-0000-0000-0000-000000000005'::uuid, 'Nasi Bakar Cumi',    60),
  ('c1000005-0000-0000-0000-000000000005'::uuid, 'Nasi Bakar Tongkol', 19),
  ('c1000005-0000-0000-0000-000000000005'::uuid, 'Es Teh Manis',       20),
  ('c1000005-0000-0000-0000-000000000005'::uuid, 'Gorengan',           49),
  -- Minggu 6
  ('c1000006-0000-0000-0000-000000000006'::uuid, 'Nasi Bakar Ayam',    68),
  ('c1000006-0000-0000-0000-000000000006'::uuid, 'Nasi Bakar Cumi',    59),
  ('c1000006-0000-0000-0000-000000000006'::uuid, 'Nasi Bakar Tongkol', 20),
  ('c1000006-0000-0000-0000-000000000006'::uuid, 'Es Teh Manis',       18),
  ('c1000006-0000-0000-0000-000000000006'::uuid, 'Gorengan',           49),
  -- Minggu 7
  ('c1000007-0000-0000-0000-000000000007'::uuid, 'Nasi Bakar Ayam',    69),
  ('c1000007-0000-0000-0000-000000000007'::uuid, 'Nasi Bakar Cumi',    58),
  ('c1000007-0000-0000-0000-000000000007'::uuid, 'Nasi Bakar Tongkol', 19),
  ('c1000007-0000-0000-0000-000000000007'::uuid, 'Es Teh Manis',       20),
  ('c1000007-0000-0000-0000-000000000007'::uuid, 'Gorengan',           48),
  -- Minggu 8
  ('c1000008-0000-0000-0000-000000000008'::uuid, 'Nasi Bakar Ayam',    70),
  ('c1000008-0000-0000-0000-000000000008'::uuid, 'Nasi Bakar Cumi',    59),
  ('c1000008-0000-0000-0000-000000000008'::uuid, 'Nasi Bakar Tongkol', 18),
  ('c1000008-0000-0000-0000-000000000008'::uuid, 'Es Teh Manis',       19),
  ('c1000008-0000-0000-0000-000000000008'::uuid, 'Gorengan',           50),
  -- Minggu 9
  ('c1000009-0000-0000-0000-000000000009'::uuid, 'Nasi Bakar Ayam',    68),
  ('c1000009-0000-0000-0000-000000000009'::uuid, 'Nasi Bakar Cumi',    60),
  ('c1000009-0000-0000-0000-000000000009'::uuid, 'Nasi Bakar Tongkol', 19),
  ('c1000009-0000-0000-0000-000000000009'::uuid, 'Es Teh Manis',       18),
  ('c1000009-0000-0000-0000-000000000009'::uuid, 'Gorengan',           49),
  -- Minggu 10
  ('c1000010-0000-0000-0000-000000000010'::uuid, 'Nasi Bakar Ayam',    69),
  ('c1000010-0000-0000-0000-000000000010'::uuid, 'Nasi Bakar Cumi',    58),
  ('c1000010-0000-0000-0000-000000000010'::uuid, 'Nasi Bakar Tongkol', 18),
  ('c1000010-0000-0000-0000-000000000010'::uuid, 'Es Teh Manis',       19),
  ('c1000010-0000-0000-0000-000000000010'::uuid, 'Gorengan',           48)
) AS v(pesanan_id, nama_menu, qty)
JOIN public.pesanan p ON p.id = v.pesanan_id
JOIN public.menu    m ON m.nama = v.nama_menu;

-- ============================================================
-- VERIFIKASI
-- ============================================================
SELECT
  p.tanggal,
  pi.nama_menu,
  pi.qty
FROM public.pesanan p
JOIN public.pesanan_items pi ON pi.pesanan_id = p.id
ORDER BY p.tanggal, pi.nama_menu;

SELECT COUNT(*) AS total_pesanan      FROM public.pesanan;
SELECT COUNT(*) AS total_pesanan_items FROM public.pesanan_items;
SELECT id, nama, kategori, tersedia   FROM public.menu ORDER BY kategori, nama;
