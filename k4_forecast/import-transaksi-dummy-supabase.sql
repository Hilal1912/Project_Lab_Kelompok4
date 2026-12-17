-- ============================================================================
-- IMPORT TRANSAKSI DUMMY â€” NasbakPintar (Kelas C K4) -> Supabase
-- Cara pakai: Supabase Dashboard -> SQL Editor -> paste seluruh isi file ini
--             -> Run. Role postgres, jadi RLS tidak menghalangi.
-- Isi: 21 hari terakhir dari data_dummy_nasbakpintar.csv (4 menu/hari),
--      dipetakan ke 21 hari terakhir yang berakhir HARI INI (CURRENT_DATE).
--      21 baris pesanan + 84 baris pesanan_items. Satu pesanan per hari.
-- Hasil yang diharapkan: tab Prediksi / Dashboard menampilkan data 14 hari
--      penuh (nHari = 14). Di Expo Go labelnya MA7; di development build
--      (APK) labelnya "Model TFLite (on-device)".
-- PERINGATAN: ini DATA DUMMY untuk menguji pipeline. BUKAN bukti UAS
--      (bukti UAS wajib data penjualan nyata). Selama baris ini ada,
--      Dashboard dan Laporan ikut menampilkan angka dummy.
--      Baris dummy ditandai catatan = 'IMPORT DUMMY UJI' â€” hapus dengan
--      query cleanup di akhir file ini bila sudah selesai menguji.
-- Menu yang TIDAK ikut: Es Jeruk (tidak ada di data dummy) dan
--      'Nasi bakar madu' (tidak ada di data dummy) â€” keduanya tetap
--      menampilkan "Belum cukup data" sampai ada penjualan nyata.
-- Idempotent: id pesanan/item dibuat deterministik (uuid5 dari tanggal),
--      dan INSERT memakai ON CONFLICT DO NOTHING â€” run dua kali pun aman,
--      tidak menduplikasi baris.
-- ============================================================================

INSERT INTO public.pesanan (id, nomor_order, user_id, kurir_id, jenis_order, status, total, subtotal, ongkir, alamat, alamat_id, catatan, metode_bayar, tanggal, waktu, is_dibatalkan, progres_kurir, alasan_batal, catatan_batal, created_at, updated_at)
VALUES
    ('203258ca-72a8-52c5-b6ee-04954574e3d6', 'NBDUMMY' || to_char((CURRENT_DATE - 20), 'YYYYMMDD'), '9ae4f074-18f1-458f-b9eb-429325abd0d0', NULL, 'Dine-in', 'Dalam Antrian', 782000, 782000, 0, NULL, NULL, 'IMPORT DUMMY UJI', 'Cash', (CURRENT_DATE - 20), '08:00:00', FALSE, NULL, NULL, NULL, (((CURRENT_DATE - 20)) + TIME '01:00:00')::timestamptz, (((CURRENT_DATE - 20)) + TIME '01:00:00')::timestamptz),
    ('5b8904c1-cb17-5cf5-9394-eddaa68a5167', 'NBDUMMY' || to_char((CURRENT_DATE - 19), 'YYYYMMDD'), '9ae4f074-18f1-458f-b9eb-429325abd0d0', NULL, 'Take Away', 'Dalam Antrian', 596000, 596000, 0, NULL, NULL, 'IMPORT DUMMY UJI', 'Cash', (CURRENT_DATE - 19), '08:00:00', FALSE, NULL, NULL, NULL, (((CURRENT_DATE - 19)) + TIME '01:00:00')::timestamptz, (((CURRENT_DATE - 19)) + TIME '01:00:00')::timestamptz),
    ('e70d3a37-69a8-577b-b50a-2b03e8222002', 'NBDUMMY' || to_char((CURRENT_DATE - 18), 'YYYYMMDD'), '9ae4f074-18f1-458f-b9eb-429325abd0d0', NULL, 'Delivery', 'Dalam Antrian', 611000, 606000, 5000, 'pasya · jalan cirebon, cirebon, undefined, undefined', 'ea0ea315-9004-4a49-8513-b07920272797', 'IMPORT DUMMY UJI', 'Cash', (CURRENT_DATE - 18), '08:00:00', FALSE, NULL, NULL, NULL, (((CURRENT_DATE - 18)) + TIME '01:00:00')::timestamptz, (((CURRENT_DATE - 18)) + TIME '01:00:00')::timestamptz),
    ('f22f4792-669f-5ad3-ad26-677cabfe9016', 'NBDUMMY' || to_char((CURRENT_DATE - 17), 'YYYYMMDD'), '9ae4f074-18f1-458f-b9eb-429325abd0d0', NULL, 'Dine-in', 'Dalam Antrian', 598000, 598000, 0, NULL, NULL, 'IMPORT DUMMY UJI', 'Cash', (CURRENT_DATE - 17), '08:00:00', FALSE, NULL, NULL, NULL, (((CURRENT_DATE - 17)) + TIME '01:00:00')::timestamptz, (((CURRENT_DATE - 17)) + TIME '01:00:00')::timestamptz),
    ('ad431f40-77df-5042-afef-5370f334e375', 'NBDUMMY' || to_char((CURRENT_DATE - 16), 'YYYYMMDD'), '9ae4f074-18f1-458f-b9eb-429325abd0d0', NULL, 'Take Away', 'Dalam Antrian', 636000, 636000, 0, NULL, NULL, 'IMPORT DUMMY UJI', 'Cash', (CURRENT_DATE - 16), '08:00:00', FALSE, NULL, NULL, NULL, (((CURRENT_DATE - 16)) + TIME '01:00:00')::timestamptz, (((CURRENT_DATE - 16)) + TIME '01:00:00')::timestamptz),
    ('d021e231-d0a8-5608-8cfd-b90289d6be54', 'NBDUMMY' || to_char((CURRENT_DATE - 15), 'YYYYMMDD'), '9ae4f074-18f1-458f-b9eb-429325abd0d0', NULL, 'Delivery', 'Dalam Antrian', 659000, 654000, 5000, 'pasya · jalan cirebon, cirebon, undefined, undefined', 'ea0ea315-9004-4a49-8513-b07920272797', 'IMPORT DUMMY UJI', 'Cash', (CURRENT_DATE - 15), '08:00:00', FALSE, NULL, NULL, NULL, (((CURRENT_DATE - 15)) + TIME '01:00:00')::timestamptz, (((CURRENT_DATE - 15)) + TIME '01:00:00')::timestamptz),
    ('162a4b2f-2ecc-547f-b052-021917f694f2', 'NBDUMMY' || to_char((CURRENT_DATE - 14), 'YYYYMMDD'), '9ae4f074-18f1-458f-b9eb-429325abd0d0', NULL, 'Dine-in', 'Dalam Antrian', 852000, 852000, 0, NULL, NULL, 'IMPORT DUMMY UJI', 'Cash', (CURRENT_DATE - 14), '08:00:00', FALSE, NULL, NULL, NULL, (((CURRENT_DATE - 14)) + TIME '01:00:00')::timestamptz, (((CURRENT_DATE - 14)) + TIME '01:00:00')::timestamptz),
    ('dbd69df6-7c99-5bc7-8cdd-43e0631b7c37', 'NBDUMMY' || to_char((CURRENT_DATE - 13), 'YYYYMMDD'), '9ae4f074-18f1-458f-b9eb-429325abd0d0', NULL, 'Take Away', 'Dalam Antrian', 814000, 814000, 0, NULL, NULL, 'IMPORT DUMMY UJI', 'Cash', (CURRENT_DATE - 13), '08:00:00', FALSE, NULL, NULL, NULL, (((CURRENT_DATE - 13)) + TIME '01:00:00')::timestamptz, (((CURRENT_DATE - 13)) + TIME '01:00:00')::timestamptz),
    ('4622f054-ddb9-5a37-8731-df9de0f78151', 'NBDUMMY' || to_char((CURRENT_DATE - 12), 'YYYYMMDD'), '9ae4f074-18f1-458f-b9eb-429325abd0d0', NULL, 'Delivery', 'Dalam Antrian', 541000, 536000, 5000, 'pasya · jalan cirebon, cirebon, undefined, undefined', 'ea0ea315-9004-4a49-8513-b07920272797', 'IMPORT DUMMY UJI', 'Cash', (CURRENT_DATE - 12), '08:00:00', FALSE, NULL, NULL, NULL, (((CURRENT_DATE - 12)) + TIME '01:00:00')::timestamptz, (((CURRENT_DATE - 12)) + TIME '01:00:00')::timestamptz),
    ('192eea62-b308-5c3c-a898-324b00f5dd4d', 'NBDUMMY' || to_char((CURRENT_DATE - 11), 'YYYYMMDD'), '9ae4f074-18f1-458f-b9eb-429325abd0d0', NULL, 'Dine-in', 'Dalam Antrian', 663000, 663000, 0, NULL, NULL, 'IMPORT DUMMY UJI', 'Cash', (CURRENT_DATE - 11), '08:00:00', FALSE, NULL, NULL, NULL, (((CURRENT_DATE - 11)) + TIME '01:00:00')::timestamptz, (((CURRENT_DATE - 11)) + TIME '01:00:00')::timestamptz),
    ('1bb77334-4f15-5b2f-94c9-30baa98b4891', 'NBDUMMY' || to_char((CURRENT_DATE - 10), 'YYYYMMDD'), '9ae4f074-18f1-458f-b9eb-429325abd0d0', NULL, 'Take Away', 'Dalam Antrian', 700000, 700000, 0, NULL, NULL, 'IMPORT DUMMY UJI', 'Cash', (CURRENT_DATE - 10), '08:00:00', FALSE, NULL, NULL, NULL, (((CURRENT_DATE - 10)) + TIME '01:00:00')::timestamptz, (((CURRENT_DATE - 10)) + TIME '01:00:00')::timestamptz),
    ('1ae1987c-2771-5651-9e3f-4f8a39221675', 'NBDUMMY' || to_char((CURRENT_DATE - 9), 'YYYYMMDD'), '9ae4f074-18f1-458f-b9eb-429325abd0d0', NULL, 'Delivery', 'Dalam Antrian', 597000, 592000, 5000, 'pasya · jalan cirebon, cirebon, undefined, undefined', 'ea0ea315-9004-4a49-8513-b07920272797', 'IMPORT DUMMY UJI', 'Cash', (CURRENT_DATE - 9), '08:00:00', FALSE, NULL, NULL, NULL, (((CURRENT_DATE - 9)) + TIME '01:00:00')::timestamptz, (((CURRENT_DATE - 9)) + TIME '01:00:00')::timestamptz),
    ('5f613008-a692-5844-84ce-cf81c6abbcfa', 'NBDUMMY' || to_char((CURRENT_DATE - 8), 'YYYYMMDD'), '9ae4f074-18f1-458f-b9eb-429325abd0d0', NULL, 'Dine-in', 'Dalam Antrian', 665000, 665000, 0, NULL, NULL, 'IMPORT DUMMY UJI', 'Cash', (CURRENT_DATE - 8), '08:00:00', FALSE, NULL, NULL, NULL, (((CURRENT_DATE - 8)) + TIME '01:00:00')::timestamptz, (((CURRENT_DATE - 8)) + TIME '01:00:00')::timestamptz),
    ('0aa81355-9656-5c84-88a8-dcf12bdf77cf', 'NBDUMMY' || to_char((CURRENT_DATE - 7), 'YYYYMMDD'), '9ae4f074-18f1-458f-b9eb-429325abd0d0', NULL, 'Take Away', 'Dalam Antrian', 825000, 825000, 0, NULL, NULL, 'IMPORT DUMMY UJI', 'Cash', (CURRENT_DATE - 7), '08:00:00', FALSE, NULL, NULL, NULL, (((CURRENT_DATE - 7)) + TIME '01:00:00')::timestamptz, (((CURRENT_DATE - 7)) + TIME '01:00:00')::timestamptz),
    ('c11cdf31-88b1-51c8-a50c-272057892511', 'NBDUMMY' || to_char((CURRENT_DATE - 6), 'YYYYMMDD'), '9ae4f074-18f1-458f-b9eb-429325abd0d0', NULL, 'Delivery', 'Dalam Antrian', 760000, 755000, 5000, 'pasya · jalan cirebon, cirebon, undefined, undefined', 'ea0ea315-9004-4a49-8513-b07920272797', 'IMPORT DUMMY UJI', 'Cash', (CURRENT_DATE - 6), '08:00:00', FALSE, NULL, NULL, NULL, (((CURRENT_DATE - 6)) + TIME '01:00:00')::timestamptz, (((CURRENT_DATE - 6)) + TIME '01:00:00')::timestamptz),
    ('6441ef32-f053-5881-bb4c-8b336bace7e8', 'NBDUMMY' || to_char((CURRENT_DATE - 5), 'YYYYMMDD'), '9ae4f074-18f1-458f-b9eb-429325abd0d0', NULL, 'Dine-in', 'Dalam Antrian', 556000, 556000, 0, NULL, NULL, 'IMPORT DUMMY UJI', 'Cash', (CURRENT_DATE - 5), '08:00:00', FALSE, NULL, NULL, NULL, (((CURRENT_DATE - 5)) + TIME '01:00:00')::timestamptz, (((CURRENT_DATE - 5)) + TIME '01:00:00')::timestamptz),
    ('d7fa4746-4a73-5414-bbe4-f7a953a98b94', 'NBDUMMY' || to_char((CURRENT_DATE - 4), 'YYYYMMDD'), '9ae4f074-18f1-458f-b9eb-429325abd0d0', NULL, 'Take Away', 'Dalam Antrian', 647000, 647000, 0, NULL, NULL, 'IMPORT DUMMY UJI', 'Cash', (CURRENT_DATE - 4), '08:00:00', FALSE, NULL, NULL, NULL, (((CURRENT_DATE - 4)) + TIME '01:00:00')::timestamptz, (((CURRENT_DATE - 4)) + TIME '01:00:00')::timestamptz),
    ('ee3e4d78-4171-57b3-aa79-a0abbc6d0588', 'NBDUMMY' || to_char((CURRENT_DATE - 3), 'YYYYMMDD'), '9ae4f074-18f1-458f-b9eb-429325abd0d0', NULL, 'Delivery', 'Dalam Antrian', 619000, 614000, 5000, 'pasya · jalan cirebon, cirebon, undefined, undefined', 'ea0ea315-9004-4a49-8513-b07920272797', 'IMPORT DUMMY UJI', 'Cash', (CURRENT_DATE - 3), '08:00:00', FALSE, NULL, NULL, NULL, (((CURRENT_DATE - 3)) + TIME '01:00:00')::timestamptz, (((CURRENT_DATE - 3)) + TIME '01:00:00')::timestamptz),
    ('f21e8c1f-332e-55a1-bde1-21b2904f0374', 'NBDUMMY' || to_char((CURRENT_DATE - 2), 'YYYYMMDD'), '9ae4f074-18f1-458f-b9eb-429325abd0d0', NULL, 'Dine-in', 'Dalam Antrian', 555000, 555000, 0, NULL, NULL, 'IMPORT DUMMY UJI', 'Cash', (CURRENT_DATE - 2), '08:00:00', FALSE, NULL, NULL, NULL, (((CURRENT_DATE - 2)) + TIME '01:00:00')::timestamptz, (((CURRENT_DATE - 2)) + TIME '01:00:00')::timestamptz),
    ('18781a39-63af-52ce-b06c-8eacc3791937', 'NBDUMMY' || to_char((CURRENT_DATE - 1), 'YYYYMMDD'), '9ae4f074-18f1-458f-b9eb-429325abd0d0', NULL, 'Take Away', 'Dalam Antrian', 697000, 697000, 0, NULL, NULL, 'IMPORT DUMMY UJI', 'Cash', (CURRENT_DATE - 1), '08:00:00', FALSE, NULL, NULL, NULL, (((CURRENT_DATE - 1)) + TIME '01:00:00')::timestamptz, (((CURRENT_DATE - 1)) + TIME '01:00:00')::timestamptz),
    ('db56606b-0671-56df-af52-4ab074dffc43', 'NBDUMMY' || to_char((CURRENT_DATE - 0), 'YYYYMMDD'), '9ae4f074-18f1-458f-b9eb-429325abd0d0', NULL, 'Delivery', 'Dalam Antrian', 822000, 817000, 5000, 'pasya · jalan cirebon, cirebon, undefined, undefined', 'ea0ea315-9004-4a49-8513-b07920272797', 'IMPORT DUMMY UJI', 'Cash', (CURRENT_DATE - 0), '08:00:00', FALSE, NULL, NULL, NULL, (((CURRENT_DATE - 0)) + TIME '01:00:00')::timestamptz, (((CURRENT_DATE - 0)) + TIME '01:00:00')::timestamptz)
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.pesanan_items (id, pesanan_id, menu_id, nama_menu, harga, qty, catatan, created_at)
VALUES
    ('18b641e0-feaf-51fa-9bb8-5ed127ddb784', '203258ca-72a8-52c5-b6ee-04954574e3d6', NULL, 'Es Teh Manis', 5000, 1, NULL, (((CURRENT_DATE - 20)) + TIME '01:00:00')::timestamptz),
    ('9dbac3d1-24ab-5b35-b897-c31a712d9d0b', '203258ca-72a8-52c5-b6ee-04954574e3d6', NULL, 'Nasi Bakar Ayam', 15000, 11, NULL, (((CURRENT_DATE - 20)) + TIME '01:00:00')::timestamptz),
    ('62fd8e18-c869-54a9-8338-9aef2f0f109a', '203258ca-72a8-52c5-b6ee-04954574e3d6', NULL, 'Nasi Bakar Cumi', 17000, 10, NULL, (((CURRENT_DATE - 20)) + TIME '01:00:00')::timestamptz),
    ('4430fb3b-5fd1-5c75-8b78-2bc311057fdb', '203258ca-72a8-52c5-b6ee-04954574e3d6', NULL, 'Nasi Bakar Teri', 13000, 34, NULL, (((CURRENT_DATE - 20)) + TIME '01:00:00')::timestamptz),
    ('312bb8c0-573c-5311-9d27-6d67ce89cbd4', '5b8904c1-cb17-5cf5-9394-eddaa68a5167', NULL, 'Es Teh Manis', 5000, 3, NULL, (((CURRENT_DATE - 19)) + TIME '01:00:00')::timestamptz),
    ('bd229057-70d9-5229-803b-9b92a87d878d', '5b8904c1-cb17-5cf5-9394-eddaa68a5167', NULL, 'Nasi Bakar Ayam', 15000, 8, NULL, (((CURRENT_DATE - 19)) + TIME '01:00:00')::timestamptz),
    ('710dca67-8fa6-5c6b-bfea-a98deb871322', '5b8904c1-cb17-5cf5-9394-eddaa68a5167', NULL, 'Nasi Bakar Cumi', 17000, 8, NULL, (((CURRENT_DATE - 19)) + TIME '01:00:00')::timestamptz),
    ('320b9e58-791f-5254-9f36-55687f858b69', '5b8904c1-cb17-5cf5-9394-eddaa68a5167', NULL, 'Nasi Bakar Teri', 13000, 25, NULL, (((CURRENT_DATE - 19)) + TIME '01:00:00')::timestamptz),
    ('f31d9ad0-5b2c-5459-9566-2eaa6837d359', 'e70d3a37-69a8-577b-b50a-2b03e8222002', NULL, 'Es Teh Manis', 5000, 2, NULL, (((CURRENT_DATE - 18)) + TIME '01:00:00')::timestamptz),
    ('6da75229-9be5-5dce-b04e-f7927cd246a9', 'e70d3a37-69a8-577b-b50a-2b03e8222002', NULL, 'Nasi Bakar Ayam', 15000, 7, NULL, (((CURRENT_DATE - 18)) + TIME '01:00:00')::timestamptz),
    ('5c281d57-1437-5ed5-8b51-29d4adf42f0f', 'e70d3a37-69a8-577b-b50a-2b03e8222002', NULL, 'Nasi Bakar Cumi', 17000, 9, NULL, (((CURRENT_DATE - 18)) + TIME '01:00:00')::timestamptz),
    ('3c45f97d-68bb-5cda-9bd6-411df91fca67', 'e70d3a37-69a8-577b-b50a-2b03e8222002', NULL, 'Nasi Bakar Teri', 13000, 26, NULL, (((CURRENT_DATE - 18)) + TIME '01:00:00')::timestamptz),
    ('95146123-32d4-5297-aaa5-4bf7845a5102', 'f22f4792-669f-5ad3-ad26-677cabfe9016', NULL, 'Es Teh Manis', 5000, 3, NULL, (((CURRENT_DATE - 17)) + TIME '01:00:00')::timestamptz),
    ('e21f7f0d-bd8f-59c4-8578-ca7b276a6073', 'f22f4792-669f-5ad3-ad26-677cabfe9016', NULL, 'Nasi Bakar Ayam', 15000, 5, NULL, (((CURRENT_DATE - 17)) + TIME '01:00:00')::timestamptz),
    ('78030827-c72f-5da4-8aac-6671b9459e7b', 'f22f4792-669f-5ad3-ad26-677cabfe9016', NULL, 'Nasi Bakar Cumi', 17000, 10, NULL, (((CURRENT_DATE - 17)) + TIME '01:00:00')::timestamptz),
    ('d4de6f76-5d39-5649-b97e-225383f1acb2', 'f22f4792-669f-5ad3-ad26-677cabfe9016', NULL, 'Nasi Bakar Teri', 13000, 26, NULL, (((CURRENT_DATE - 17)) + TIME '01:00:00')::timestamptz),
    ('ff5b18cf-b1ce-5a28-b9fd-676dfb2c1363', 'ad431f40-77df-5042-afef-5370f334e375', NULL, 'Es Teh Manis', 5000, 1, NULL, (((CURRENT_DATE - 16)) + TIME '01:00:00')::timestamptz),
    ('366c0847-3708-58bd-9d2d-0a80c31ef9e2', 'ad431f40-77df-5042-afef-5370f334e375', NULL, 'Nasi Bakar Ayam', 15000, 9, NULL, (((CURRENT_DATE - 16)) + TIME '01:00:00')::timestamptz),
    ('3c8ed110-0047-56b8-92c0-7578c3c61b90', 'ad431f40-77df-5042-afef-5370f334e375', NULL, 'Nasi Bakar Cumi', 17000, 7, NULL, (((CURRENT_DATE - 16)) + TIME '01:00:00')::timestamptz),
    ('3f55f57c-40fb-50e7-8a2d-0bd359097d8b', 'ad431f40-77df-5042-afef-5370f334e375', NULL, 'Nasi Bakar Teri', 13000, 29, NULL, (((CURRENT_DATE - 16)) + TIME '01:00:00')::timestamptz),
    ('fa6b5d6c-e870-53a4-9c06-0f44243a6b2f', 'd021e231-d0a8-5608-8cfd-b90289d6be54', NULL, 'Es Teh Manis', 5000, 5, NULL, (((CURRENT_DATE - 15)) + TIME '01:00:00')::timestamptz),
    ('97bef223-9984-527b-b163-7f567747613d', 'd021e231-d0a8-5608-8cfd-b90289d6be54', NULL, 'Nasi Bakar Ayam', 15000, 8, NULL, (((CURRENT_DATE - 15)) + TIME '01:00:00')::timestamptz),
    ('79d33233-5e88-53e4-acff-c8fd2a670c5c', 'd021e231-d0a8-5608-8cfd-b90289d6be54', NULL, 'Nasi Bakar Cumi', 17000, 7, NULL, (((CURRENT_DATE - 15)) + TIME '01:00:00')::timestamptz),
    ('146925cb-82b8-5ec3-b48e-930901c21d1a', 'd021e231-d0a8-5608-8cfd-b90289d6be54', NULL, 'Nasi Bakar Teri', 13000, 30, NULL, (((CURRENT_DATE - 15)) + TIME '01:00:00')::timestamptz),
    ('d05ec638-7016-5410-aded-61d2e9acb17e', '162a4b2f-2ecc-547f-b052-021917f694f2', NULL, 'Es Teh Manis', 5000, 6, NULL, (((CURRENT_DATE - 14)) + TIME '01:00:00')::timestamptz),
    ('3ae186ad-e33a-52c9-b103-fce4319d3024', '162a4b2f-2ecc-547f-b052-021917f694f2', NULL, 'Nasi Bakar Ayam', 15000, 12, NULL, (((CURRENT_DATE - 14)) + TIME '01:00:00')::timestamptz),
    ('19154f48-12cb-553e-a9d1-20ce16538865', '162a4b2f-2ecc-547f-b052-021917f694f2', NULL, 'Nasi Bakar Cumi', 17000, 11, NULL, (((CURRENT_DATE - 14)) + TIME '01:00:00')::timestamptz),
    ('31775d7a-3d9c-534c-9bd2-dff84bfec50f', '162a4b2f-2ecc-547f-b052-021917f694f2', NULL, 'Nasi Bakar Teri', 13000, 35, NULL, (((CURRENT_DATE - 14)) + TIME '01:00:00')::timestamptz),
    ('d934201c-28d8-5bc5-bb9a-26156a7d5afb', 'dbd69df6-7c99-5bc7-8cdd-43e0631b7c37', NULL, 'Es Teh Manis', 5000, 1, NULL, (((CURRENT_DATE - 13)) + TIME '01:00:00')::timestamptz),
    ('75647b43-83d5-5c22-98be-49fe300fd6ce', 'dbd69df6-7c99-5bc7-8cdd-43e0631b7c37', NULL, 'Nasi Bakar Ayam', 15000, 14, NULL, (((CURRENT_DATE - 13)) + TIME '01:00:00')::timestamptz),
    ('de09cbf9-e677-5b09-8051-a320abdeff86', 'dbd69df6-7c99-5bc7-8cdd-43e0631b7c37', NULL, 'Nasi Bakar Cumi', 17000, 10, NULL, (((CURRENT_DATE - 13)) + TIME '01:00:00')::timestamptz),
    ('ca13d1b8-7d3b-5581-8f9d-22906ad017fe', 'dbd69df6-7c99-5bc7-8cdd-43e0631b7c37', NULL, 'Nasi Bakar Teri', 13000, 33, NULL, (((CURRENT_DATE - 13)) + TIME '01:00:00')::timestamptz),
    ('336cf836-12ff-57c2-aff3-188a1b972740', '4622f054-ddb9-5a37-8731-df9de0f78151', NULL, 'Es Teh Manis', 5000, 3, NULL, (((CURRENT_DATE - 12)) + TIME '01:00:00')::timestamptz),
    ('f0388217-94e2-538d-957a-83c779d31673', '4622f054-ddb9-5a37-8731-df9de0f78151', NULL, 'Nasi Bakar Ayam', 15000, 8, NULL, (((CURRENT_DATE - 12)) + TIME '01:00:00')::timestamptz),
    ('e173403e-40e6-5bab-954d-afa1876daf30', '4622f054-ddb9-5a37-8731-df9de0f78151', NULL, 'Nasi Bakar Cumi', 17000, 6, NULL, (((CURRENT_DATE - 12)) + TIME '01:00:00')::timestamptz),
    ('9a4af429-89ce-5d51-bf03-7e0351c21634', '4622f054-ddb9-5a37-8731-df9de0f78151', NULL, 'Nasi Bakar Teri', 13000, 23, NULL, (((CURRENT_DATE - 12)) + TIME '01:00:00')::timestamptz),
    ('ce9734bd-a498-5cf7-98cd-e982daa86281', '192eea62-b308-5c3c-a898-324b00f5dd4d', NULL, 'Es Teh Manis', 5000, 4, NULL, (((CURRENT_DATE - 11)) + TIME '01:00:00')::timestamptz),
    ('c6250520-e37e-5cd6-a93c-58eae5c997ec', '192eea62-b308-5c3c-a898-324b00f5dd4d', NULL, 'Nasi Bakar Ayam', 15000, 9, NULL, (((CURRENT_DATE - 11)) + TIME '01:00:00')::timestamptz),
    ('7e6f1cab-02c6-58f7-b3eb-96fba760cd1f', '192eea62-b308-5c3c-a898-324b00f5dd4d', NULL, 'Nasi Bakar Cumi', 17000, 10, NULL, (((CURRENT_DATE - 11)) + TIME '01:00:00')::timestamptz),
    ('46700d21-5454-5131-9b3a-4ae4b40593ee', '192eea62-b308-5c3c-a898-324b00f5dd4d', NULL, 'Nasi Bakar Teri', 13000, 26, NULL, (((CURRENT_DATE - 11)) + TIME '01:00:00')::timestamptz),
    ('68aeebf5-9613-5680-9930-f2456025de2d', '1bb77334-4f15-5b2f-94c9-30baa98b4891', NULL, 'Es Teh Manis', 5000, 4, NULL, (((CURRENT_DATE - 10)) + TIME '01:00:00')::timestamptz),
    ('ab1ca641-3674-5b1e-9011-d080c8a2ce84', '1bb77334-4f15-5b2f-94c9-30baa98b4891', NULL, 'Nasi Bakar Ayam', 15000, 10, NULL, (((CURRENT_DATE - 10)) + TIME '01:00:00')::timestamptz),
    ('8570857f-0488-5ee0-bd13-ef168351cbd9', '1bb77334-4f15-5b2f-94c9-30baa98b4891', NULL, 'Nasi Bakar Cumi', 17000, 9, NULL, (((CURRENT_DATE - 10)) + TIME '01:00:00')::timestamptz),
    ('9dcbeaba-b75e-5b21-8334-9a2396b5ae70', '1bb77334-4f15-5b2f-94c9-30baa98b4891', NULL, 'Nasi Bakar Teri', 13000, 29, NULL, (((CURRENT_DATE - 10)) + TIME '01:00:00')::timestamptz),
    ('422b2185-f6a3-56dc-bf39-81f2ce2b2a98', '1ae1987c-2771-5651-9e3f-4f8a39221675', NULL, 'Es Teh Manis', 5000, 3, NULL, (((CURRENT_DATE - 9)) + TIME '01:00:00')::timestamptz),
    ('970b4256-2267-5911-954e-429ed5d0a8b7', '1ae1987c-2771-5651-9e3f-4f8a39221675', NULL, 'Nasi Bakar Ayam', 15000, 8, NULL, (((CURRENT_DATE - 9)) + TIME '01:00:00')::timestamptz),
    ('6ae142c1-c338-5b6e-8991-dc3a34a7291a', '1ae1987c-2771-5651-9e3f-4f8a39221675', NULL, 'Nasi Bakar Cumi', 17000, 7, NULL, (((CURRENT_DATE - 9)) + TIME '01:00:00')::timestamptz),
    ('200e028c-6142-52ed-a3c5-f5395ef1637b', '1ae1987c-2771-5651-9e3f-4f8a39221675', NULL, 'Nasi Bakar Teri', 13000, 26, NULL, (((CURRENT_DATE - 9)) + TIME '01:00:00')::timestamptz),
    ('1cef1134-a90b-56e8-b363-f541b28f1288', '5f613008-a692-5844-84ce-cf81c6abbcfa', NULL, 'Es Teh Manis', 5000, 3, NULL, (((CURRENT_DATE - 8)) + TIME '01:00:00')::timestamptz),
    ('a84f9ad3-7953-50e6-a427-32ff60ca3ac9', '5f613008-a692-5844-84ce-cf81c6abbcfa', NULL, 'Nasi Bakar Ayam', 15000, 10, NULL, (((CURRENT_DATE - 8)) + TIME '01:00:00')::timestamptz),
    ('686295c1-825f-538b-9951-230ee4e306ad', '5f613008-a692-5844-84ce-cf81c6abbcfa', NULL, 'Nasi Bakar Cumi', 17000, 8, NULL, (((CURRENT_DATE - 8)) + TIME '01:00:00')::timestamptz),
    ('2c35f6ad-3a4e-56ec-98d4-51828020f4da', '5f613008-a692-5844-84ce-cf81c6abbcfa', NULL, 'Nasi Bakar Teri', 13000, 28, NULL, (((CURRENT_DATE - 8)) + TIME '01:00:00')::timestamptz),
    ('dd22825b-b4a3-5de9-9fa3-6419fbb68d72', '0aa81355-9656-5c84-88a8-dcf12bdf77cf', NULL, 'Es Teh Manis', 5000, 4, NULL, (((CURRENT_DATE - 7)) + TIME '01:00:00')::timestamptz),
    ('14d5a285-289b-5600-87d5-8adf9928732b', '0aa81355-9656-5c84-88a8-dcf12bdf77cf', NULL, 'Nasi Bakar Ayam', 15000, 10, NULL, (((CURRENT_DATE - 7)) + TIME '01:00:00')::timestamptz),
    ('b6c50a25-539b-56b5-8a0e-2c1e26cc771c', '0aa81355-9656-5c84-88a8-dcf12bdf77cf', NULL, 'Nasi Bakar Cumi', 17000, 11, NULL, (((CURRENT_DATE - 7)) + TIME '01:00:00')::timestamptz),
    ('3fd4100e-c473-5736-b91b-153657b75c54', '0aa81355-9656-5c84-88a8-dcf12bdf77cf', NULL, 'Nasi Bakar Teri', 13000, 36, NULL, (((CURRENT_DATE - 7)) + TIME '01:00:00')::timestamptz),
    ('2aaf6d66-8a45-55a4-9782-c82e2a55b851', 'c11cdf31-88b1-51c8-a50c-272057892511', NULL, 'Es Teh Manis', 5000, 3, NULL, (((CURRENT_DATE - 6)) + TIME '01:00:00')::timestamptz),
    ('df9efe8e-a47d-5115-b86d-d59609fba13b', 'c11cdf31-88b1-51c8-a50c-272057892511', NULL, 'Nasi Bakar Ayam', 15000, 10, NULL, (((CURRENT_DATE - 6)) + TIME '01:00:00')::timestamptz),
    ('e206f984-dfad-5d50-aa8d-43bb75df6c81', 'c11cdf31-88b1-51c8-a50c-272057892511', NULL, 'Nasi Bakar Cumi', 17000, 11, NULL, (((CURRENT_DATE - 6)) + TIME '01:00:00')::timestamptz),
    ('3c114c2b-b72d-515b-acf7-122e581c17f0', 'c11cdf31-88b1-51c8-a50c-272057892511', NULL, 'Nasi Bakar Teri', 13000, 31, NULL, (((CURRENT_DATE - 6)) + TIME '01:00:00')::timestamptz),
    ('2a0739c6-3a08-55dc-9832-8d5ef9d0d8cd', '6441ef32-f053-5881-bb4c-8b336bace7e8', NULL, 'Es Teh Manis', 5000, 1, NULL, (((CURRENT_DATE - 5)) + TIME '01:00:00')::timestamptz),
    ('fa81b36f-a1d3-5570-bad4-93ffcdfa26c5', '6441ef32-f053-5881-bb4c-8b336bace7e8', NULL, 'Nasi Bakar Ayam', 15000, 6, NULL, (((CURRENT_DATE - 5)) + TIME '01:00:00')::timestamptz),
    ('e43ac641-ef11-53f4-a307-82934e37bc29', '6441ef32-f053-5881-bb4c-8b336bace7e8', NULL, 'Nasi Bakar Cumi', 17000, 8, NULL, (((CURRENT_DATE - 5)) + TIME '01:00:00')::timestamptz),
    ('d5434e57-2cfe-550d-981a-5246f032c15e', '6441ef32-f053-5881-bb4c-8b336bace7e8', NULL, 'Nasi Bakar Teri', 13000, 25, NULL, (((CURRENT_DATE - 5)) + TIME '01:00:00')::timestamptz),
    ('940376cf-eca0-5910-8c23-8a619a83e1ab', 'd7fa4746-4a73-5414-bbe4-f7a953a98b94', NULL, 'Es Teh Manis', 5000, 2, NULL, (((CURRENT_DATE - 4)) + TIME '01:00:00')::timestamptz),
    ('e22d2757-df1b-509a-9b8d-bf4aa4cbacd0', 'd7fa4746-4a73-5414-bbe4-f7a953a98b94', NULL, 'Nasi Bakar Ayam', 15000, 10, NULL, (((CURRENT_DATE - 4)) + TIME '01:00:00')::timestamptz),
    ('d80b2feb-e5ab-572c-b839-cea36aaf6077', 'd7fa4746-4a73-5414-bbe4-f7a953a98b94', NULL, 'Nasi Bakar Cumi', 17000, 8, NULL, (((CURRENT_DATE - 4)) + TIME '01:00:00')::timestamptz),
    ('fa0fdd0c-650e-5c57-90d0-8aff37c12e5c', 'd7fa4746-4a73-5414-bbe4-f7a953a98b94', NULL, 'Nasi Bakar Teri', 13000, 27, NULL, (((CURRENT_DATE - 4)) + TIME '01:00:00')::timestamptz),
    ('260244b3-fdb3-55fe-9119-2ecd88dacd86', 'ee3e4d78-4171-57b3-aa79-a0abbc6d0588', NULL, 'Es Teh Manis', 5000, 3, NULL, (((CURRENT_DATE - 3)) + TIME '01:00:00')::timestamptz),
    ('74bf6ce4-2801-5855-9f8f-2a2f573d8eca', 'ee3e4d78-4171-57b3-aa79-a0abbc6d0588', NULL, 'Nasi Bakar Ayam', 15000, 10, NULL, (((CURRENT_DATE - 3)) + TIME '01:00:00')::timestamptz),
    ('9e44d7e7-0a47-5983-bf8c-077f74e05652', 'ee3e4d78-4171-57b3-aa79-a0abbc6d0588', NULL, 'Nasi Bakar Cumi', 17000, 5, NULL, (((CURRENT_DATE - 3)) + TIME '01:00:00')::timestamptz),
    ('bc447fd0-669f-5aac-9bce-237ac610aed2', 'ee3e4d78-4171-57b3-aa79-a0abbc6d0588', NULL, 'Nasi Bakar Teri', 13000, 28, NULL, (((CURRENT_DATE - 3)) + TIME '01:00:00')::timestamptz),
    ('07063e61-0fb1-54c2-88b2-01e94424206b', 'f21e8c1f-332e-55a1-bde1-21b2904f0374', NULL, 'Es Teh Manis', 5000, 5, NULL, (((CURRENT_DATE - 2)) + TIME '01:00:00')::timestamptz),
    ('9efbd22b-9056-5576-8b6d-d2631b375e40', 'f21e8c1f-332e-55a1-bde1-21b2904f0374', NULL, 'Nasi Bakar Ayam', 15000, 8, NULL, (((CURRENT_DATE - 2)) + TIME '01:00:00')::timestamptz),
    ('293e8710-388c-5ff0-8637-cf1c01262f2c', 'f21e8c1f-332e-55a1-bde1-21b2904f0374', NULL, 'Nasi Bakar Cumi', 17000, 5, NULL, (((CURRENT_DATE - 2)) + TIME '01:00:00')::timestamptz),
    ('bb5ae57b-90d9-5daa-b623-d50d99f7a486', 'f21e8c1f-332e-55a1-bde1-21b2904f0374', NULL, 'Nasi Bakar Teri', 13000, 25, NULL, (((CURRENT_DATE - 2)) + TIME '01:00:00')::timestamptz),
    ('e7c7c41d-22ee-58c3-b0db-2b5681b4b6d4', '18781a39-63af-52ce-b06c-8eacc3791937', NULL, 'Es Teh Manis', 5000, 3, NULL, (((CURRENT_DATE - 1)) + TIME '01:00:00')::timestamptz),
    ('8d706158-f0cc-5478-a319-f70eabf33862', '18781a39-63af-52ce-b06c-8eacc3791937', NULL, 'Nasi Bakar Ayam', 15000, 9, NULL, (((CURRENT_DATE - 1)) + TIME '01:00:00')::timestamptz),
    ('3d86b840-2c4d-5adc-bae0-c0a4dddfa3ff', '18781a39-63af-52ce-b06c-8eacc3791937', NULL, 'Nasi Bakar Cumi', 17000, 10, NULL, (((CURRENT_DATE - 1)) + TIME '01:00:00')::timestamptz),
    ('6ff8f1ba-07df-5065-96d4-bc8a83419bdc', '18781a39-63af-52ce-b06c-8eacc3791937', NULL, 'Nasi Bakar Teri', 13000, 29, NULL, (((CURRENT_DATE - 1)) + TIME '01:00:00')::timestamptz),
    ('90367007-4bf3-57a5-b2fa-29d2d02acb6f', 'db56606b-0671-56df-af52-4ab074dffc43', NULL, 'Es Teh Manis', 5000, 2, NULL, (((CURRENT_DATE - 0)) + TIME '01:00:00')::timestamptz),
    ('48da7fbf-1683-5466-b8aa-b69de66a0f34', 'db56606b-0671-56df-af52-4ab074dffc43', NULL, 'Nasi Bakar Ayam', 15000, 11, NULL, (((CURRENT_DATE - 0)) + TIME '01:00:00')::timestamptz),
    ('4f850778-e972-594d-9b08-c6129b597804', 'db56606b-0671-56df-af52-4ab074dffc43', NULL, 'Nasi Bakar Cumi', 17000, 11, NULL, (((CURRENT_DATE - 0)) + TIME '01:00:00')::timestamptz),
    ('41616e6e-91ff-5728-89ef-6fe866b32a98', 'db56606b-0671-56df-af52-4ab074dffc43', NULL, 'Nasi Bakar Teri', 13000, 35, NULL, (((CURRENT_DATE - 0)) + TIME '01:00:00')::timestamptz)
ON CONFLICT (id) DO NOTHING;

-- ============================================================================
-- CLEANUP (jalankan bila sudah selesai menguji â€” HAPUS baris dummy saja;
-- baris pesanan asli TIDAK ikut terhapus karena tidak memakai penanda ini):
--   DELETE FROM public.pesanan_items
--    WHERE pesanan_id IN (SELECT id FROM public.pesanan
--                          WHERE catatan = 'IMPORT DUMMY UJI');
--   DELETE FROM public.pesanan WHERE catatan = 'IMPORT DUMMY UJI';
-- ============================================================================
