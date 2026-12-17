import os
#!/usr/bin/env python3
"""Generate file import transaksi dummy ke Supabase untuk NasbakPintar (Kelas C K4).

Sumber: data_dummy_nasbakpintar.csv (120 hari, format date,menu,qty).
Diambil 21 hari TERAKHIR dari CSV, lalu dipetakan ke 21 hari terakhir yang
berakhir HARI INI (CURRENT_DATE) â€” jadi file ini bisa di-run kapan saja dan
jendela forecast 14 hari selalu terisi penuh (nHari = 14).

Satu pesanan per hari (4 item: ayam/cumi/teri + es teh), mengikuti persis
format baris pesanan asli (kolom + konvensi nilai dari export Supabase).
File hasil: import-transaksi-dummy-supabase.sql â€” di-run lewat Supabase
Dashboard -> SQL Editor (role postgres, RLS tidak menghalangi).

Penanda dummy: kolom catatan pesanan = 'IMPORT DUMMY UJI'. Hapus kembali
dengan query cleanup di akhir file bila sudah selesai menguji.
PERINGATAN: ini DATA DUMMY untuk menguji pipeline (label TFLite). BUKAN
bukti UAS â€” bukti UAS wajib data penjualan nyata. Dashboard/Laporan ikut
menampilkan angka dummy ini selama barisnya ada di tabel.
"""
import csv
import uuid
from datetime import date

CSV = os.path.join(os.path.dirname(os.path.abspath(__file__)), "data_real_combined.csv")
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "import-transaksi-dummy-supabase.sql")

DISPLAY = {
    "nasi_bakar_ayam": ("Nasi Bakar Ayam", 15000),
    "nasi_bakar_cumi": ("Nasi Bakar Cumi", 17000),
    "nasi_bakar_teri": ("Nasi Bakar Teri", 13000),
    "es_teh_manis": ("Es Teh Manis", 5000),
}
JENIS = ["Dine-in", "Take Away", "Delivery"]  # digilir per hari
USER_ID = "9ae4f074-18f1-458f-b9eb-429325abd0d0"  # user uji dari baris asli
ALAMAT_DELIVERY = "pasya \u00b7 jalan cirebon, cirebon, undefined, undefined"
ALAMAT_ID_DELIVERY = "ea0ea315-9004-4a49-8513-b07920272797"
CATATAN_DUMMY = "IMPORT DUMMY UJI"
HARI = 21  # 14 hari jendela forecast + 7 hari cadangan


def esc(s: str) -> str:
    return s.replace("'", "''")


def main() -> None:
    rows = []
    with open(CSV, newline="", encoding="utf-8") as f:
        for r in csv.DictReader(f):
            rows.append((date.fromisoformat(r["date"]), r["menu"], int(r["qty"])))

    dates = sorted({d for d, _, _ in rows})
    pakai = dates[-HARI:]  # 21 hari terakhir dari CSV
    maks = pakai[-1]
    per_hari = {d: {} for d in pakai}
    for d, menu, qty in rows:
        if d in per_hari:
            per_hari[d][menu] = qty

    pesanan_vals = []
    item_vals = []
    for idx, d in enumerate(pakai):
        offset = (maks - d).days  # 0 = hari ini (CURRENT_DATE)
        pid = uuid.uuid5(uuid.NAMESPACE_URL, f"nasbak-dummy-{d.isoformat()}")
        jenis = JENIS[idx % 3]
        ongkir = 5000 if jenis == "Delivery" else 0
        subtotal = sum(
            qty * DISPLAY[m][1] for m, qty in per_hari[d].items()
        )
        total = subtotal + ongkir
        alamat = f"'{esc(ALAMAT_DELIVERY)}'" if jenis == "Delivery" else "NULL"
        alamat_id = (
            f"'{ALAMAT_ID_DELIVERY}'" if jenis == "Delivery" else "NULL"
        )
        tgl = f"(CURRENT_DATE - {offset})"
        ts = f"(({tgl}) + TIME '01:00:00')::timestamptz"
        pesanan_vals.append(
            "    ('%s', 'NBDUMMY' || to_char(%s, 'YYYYMMDD'), '%s', NULL, '%s', "
            "'Dalam Antrian', %d, %d, %d, %s, %s, '%s', 'Cash', %s, '08:00:00', "
            "FALSE, NULL, NULL, NULL, %s, %s)"
            % (
                pid, tgl, USER_ID, jenis, total, subtotal, ongkir,
                alamat, alamat_id, CATATAN_DUMMY, tgl, ts, ts,
            )
        )
        for menu, qty in per_hari[d].items():
            nama, harga = DISPLAY[menu]
            iid = uuid.uuid5(
                uuid.NAMESPACE_URL, f"nasbak-dummy-item-{d.isoformat()}-{menu}"
            )
            item_vals.append(
                "    ('%s', '%s', NULL, '%s', %d, %d, NULL, %s)"
                % (iid, pid, esc(nama), harga, qty, ts)
            )

    header = """-- ============================================================================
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

"""
    pesanan_sql = (
        "INSERT INTO public.pesanan (id, nomor_order, user_id, kurir_id, "
        "jenis_order, status, total, subtotal, ongkir, alamat, alamat_id, "
        "catatan, metode_bayar, tanggal, waktu, is_dibatalkan, progres_kurir, "
        "alasan_batal, catatan_batal, created_at, updated_at)\nVALUES\n"
        + ",\n".join(pesanan_vals)
        + "\nON CONFLICT (id) DO NOTHING;\n"
    )
    items_sql = (
        "\nINSERT INTO public.pesanan_items (id, pesanan_id, menu_id, nama_menu, "
        "harga, qty, catatan, created_at)\nVALUES\n"
        + ",\n".join(item_vals)
        + "\nON CONFLICT (id) DO NOTHING;\n"
    )
    cleanup = """
-- ============================================================================
-- CLEANUP (jalankan bila sudah selesai menguji â€” HAPUS baris dummy saja;
-- baris pesanan asli TIDAK ikut terhapus karena tidak memakai penanda ini):
--   DELETE FROM public.pesanan_items
--    WHERE pesanan_id IN (SELECT id FROM public.pesanan
--                          WHERE catatan = 'IMPORT DUMMY UJI');
--   DELETE FROM public.pesanan WHERE catatan = 'IMPORT DUMMY UJI';
-- ============================================================================
"""
    with open(OUT, "w", encoding="utf-8") as f:
        f.write(header + pesanan_sql + items_sql + cleanup)

    print(f"ditulis: {OUT}")
    print(f"pesanan: {len(pesanan_vals)} baris, items: {len(item_vals)} baris")
    print(f"rentang CSV dipakai: {pakai[0]} s.d. {pakai[-1]} (offset 20..0)")


if __name__ == "__main__":
    main()

