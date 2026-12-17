-- ============================================================
-- RESET TOTAL PESANAN + IMPORT DATA REAL HARIAN (NasbakPintar)
-- Sumber: data-nasbakpintar baru.csv
-- Data diimport sebagai HARIAN (1 pesanan per hari, bukan per minggu)
-- sehingga laporan mingguan dan prediksi MA7 bisa berjalan.
-- Jalankan di: Supabase Dashboard -> SQL Editor -> Run
-- ============================================================

-- ============================================================
-- LANGKAH 1: HAPUS SEMUA PESANAN LAMA
-- ============================================================
DELETE FROM public.pesanan_items;
DELETE FROM public.pesanan;

-- ============================================================
-- LANGKAH 2: HAPUS MENU DONUT JIKA ADA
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
-- LANGKAH 4: IMPORT DATA HARIAN
-- Data CSV punya 10 tanggal (1 per minggu). Kita jadikan harian
-- dengan menyebarkan ke 7 hari per minggu (Senin-Minggu).
-- Qty per hari = qty_mingguan / 7, dibulatkan (sisa ke hari pertama).
-- User ID demo: 9ae4f074-18f1-458f-b9eb-429325abd0d0
-- ============================================================

DO $$
DECLARE
  demo_user uuid := '9ae4f074-18f1-458f-b9eb-429325abd0d0'::uuid;

  -- Data mingguan dari CSV: (tanggal_senin, ayam, cumi, tongkol, esteh, gorengan)
  minggu_data record;
  tgl date;
  offset_hari int;
  pesanan_id uuid;
  nomor text;

  -- qty per hari (qty_minggu / 7, sisa ke hari pertama)
  q_ayam int; q_cumi int; q_tongkol int; q_esteh int; q_gorengan int;
  r_ayam int; r_cumi int; r_tongkol int; r_esteh int; r_gorengan int;
  d_ayam int; d_cumi int; d_tongkol int; d_esteh int; d_gorengan int;

  id_ayam uuid; id_cumi uuid; id_tongkol uuid; id_esteh uuid; id_gorengan uuid;
  total_pesanan int;

BEGIN
  -- Ambil id menu
  SELECT id INTO id_ayam    FROM public.menu WHERE nama = 'Nasi Bakar Ayam'    LIMIT 1;
  SELECT id INTO id_cumi    FROM public.menu WHERE nama = 'Nasi Bakar Cumi'    LIMIT 1;
  SELECT id INTO id_tongkol FROM public.menu WHERE nama = 'Nasi Bakar Tongkol' LIMIT 1;
  SELECT id INTO id_esteh   FROM public.menu WHERE nama = 'Es Teh Manis'       LIMIT 1;
  SELECT id INTO id_gorengan FROM public.menu WHERE nama = 'Gorengan'          LIMIT 1;

  FOR minggu_data IN (
    -- (tanggal_senin, ayam, cumi, tongkol, esteh, gorengan)
    SELECT '2026-10-04'::date AS tgl_mulai, 70 AS ayam, 59 AS cumi, 18 AS tongkol, 18 AS esteh, 48 AS gorengan UNION ALL
    SELECT '2026-10-11'::date,              70,          60,         18,            18,           48 UNION ALL
    SELECT '2026-10-18'::date,              69,          58,         18,            18,           49 UNION ALL
    SELECT '2026-10-25'::date,              68,          59,         20,            20,           48 UNION ALL
    SELECT '2026-10-31'::date,              70,          60,         19,            20,           49 UNION ALL
    SELECT '2026-11-01'::date,              68,          59,         20,            18,           49 UNION ALL
    SELECT '2026-11-08'::date,              69,          58,         19,            20,           48 UNION ALL
    SELECT '2026-11-15'::date,              70,          59,         18,            19,           50 UNION ALL
    SELECT '2026-11-22'::date,              68,          60,         19,            18,           49 UNION ALL
    SELECT '2026-11-28'::date,              69,          58,         18,            19,           48
  )
  LOOP
    -- Hitung qty dasar per hari dan sisa
    q_ayam     := minggu_data.ayam     / 7; r_ayam     := minggu_data.ayam     % 7;
    q_cumi     := minggu_data.cumi     / 7; r_cumi     := minggu_data.cumi     % 7;
    q_tongkol  := minggu_data.tongkol  / 7; r_tongkol  := minggu_data.tongkol  % 7;
    q_esteh    := minggu_data.esteh    / 7; r_esteh    := minggu_data.esteh    % 7;
    q_gorengan := minggu_data.gorengan / 7; r_gorengan := minggu_data.gorengan % 7;

    FOR offset_hari IN 0..6 LOOP
      tgl := minggu_data.tgl_mulai + offset_hari;

      -- Distribusi sisa ke hari pertama
      d_ayam     := q_ayam     + CASE WHEN offset_hari < r_ayam     THEN 1 ELSE 0 END;
      d_cumi     := q_cumi     + CASE WHEN offset_hari < r_cumi     THEN 1 ELSE 0 END;
      d_tongkol  := q_tongkol  + CASE WHEN offset_hari < r_tongkol  THEN 1 ELSE 0 END;
      d_esteh    := q_esteh    + CASE WHEN offset_hari < r_esteh    THEN 1 ELSE 0 END;
      d_gorengan := q_gorengan + CASE WHEN offset_hari < r_gorengan THEN 1 ELSE 0 END;

      -- Skip hari dengan semua qty 0
      CONTINUE WHEN d_ayam = 0 AND d_cumi = 0 AND d_tongkol = 0
                    AND d_esteh = 0 AND d_gorengan = 0;

      pesanan_id := gen_random_uuid();
      nomor      := 'NB' || to_char(tgl, 'YYYYMMDD') || lpad(offset_hari::text, 2, '0');
      total_pesanan :=
        (d_ayam * 9000) + (d_cumi * 9000) + (d_tongkol * 9000) +
        (d_esteh * 3000) + (d_gorengan * 1000);

      INSERT INTO public.pesanan (
        id, nomor_order, user_id, kurir_id, jenis_order, status,
        total, subtotal, ongkir, alamat, alamat_id, catatan,
        metode_bayar, tanggal, waktu, is_dibatalkan,
        progres_kurir, alasan_batal, catatan_batal, created_at, updated_at
      ) VALUES (
        pesanan_id, nomor, demo_user, NULL, 'Dine-in', 'Selesai',
        total_pesanan, total_pesanan, 0,
        NULL, NULL, 'DATA REAL HARIAN', 'Cash',
        tgl, '08:00:00', FALSE, NULL, NULL, NULL,
        (tgl + interval '8 hours') AT TIME ZONE 'Asia/Jakarta',
        (tgl + interval '8 hours') AT TIME ZONE 'Asia/Jakarta'
      );

      INSERT INTO public.pesanan_items
        (id, pesanan_id, menu_id, nama_menu, harga, qty, catatan, created_at)
      VALUES
        (gen_random_uuid(), pesanan_id, id_ayam,     'Nasi Bakar Ayam',    9000, d_ayam,     NULL,
         (tgl + interval '8 hours') AT TIME ZONE 'Asia/Jakarta'),
        (gen_random_uuid(), pesanan_id, id_cumi,     'Nasi Bakar Cumi',    9000, d_cumi,     NULL,
         (tgl + interval '8 hours') AT TIME ZONE 'Asia/Jakarta'),
        (gen_random_uuid(), pesanan_id, id_tongkol,  'Nasi Bakar Tongkol', 9000, d_tongkol,  NULL,
         (tgl + interval '8 hours') AT TIME ZONE 'Asia/Jakarta'),
        (gen_random_uuid(), pesanan_id, id_esteh,    'Es Teh Manis',       3000, d_esteh,    NULL,
         (tgl + interval '8 hours') AT TIME ZONE 'Asia/Jakarta'),
        (gen_random_uuid(), pesanan_id, id_gorengan, 'Gorengan',           1000, d_gorengan, NULL,
         (tgl + interval '8 hours') AT TIME ZONE 'Asia/Jakarta');
    END LOOP;
  END LOOP;
END $$;

-- ============================================================
-- VERIFIKASI
-- ============================================================
SELECT COUNT(*)                     AS total_pesanan       FROM public.pesanan;
SELECT COUNT(*)                     AS total_items          FROM public.pesanan_items;
SELECT tanggal, COUNT(*) AS pesanan FROM public.pesanan GROUP BY tanggal ORDER BY tanggal;
SELECT pi.nama_menu, SUM(pi.qty) AS total_qty
FROM public.pesanan_items pi GROUP BY pi.nama_menu ORDER BY total_qty DESC;
