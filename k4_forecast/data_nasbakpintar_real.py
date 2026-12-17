#!/usr/bin/env python3
"""
Konversi data asli mingguan NasbakPintar ke format harian untuk train.py.

Data asli (5 minggu, mingguan):
  date,menu,stok,qty,sisa
  2026-11-01,nasi_bakar_ayam,70,68,2
  ...

Mapping ke menu aplikasi (hanya yang ada di tabel menu):
  nasi_bakar_ayam  -> nasi_bakar_ayam  (sama)
  nasi_bakar_cumi  -> nasi_bakar_cumi  (sama)
  nasi_bakar_tongkol -> SKIP (tidak ada di menu app)
  es_teh_manis     -> es_teh_manis     (sama)
  gorengan         -> SKIP (tidak ada di menu app)

Karena data asli hanya 5 titik mingguan (tidak cukup untuk melatih model),
kita gabungkan:
  - Data dummy 120 hari (data_dummy_nasbakpintar.csv) sebagai basis
  - Data asli untuk kalibrasi (mengganti 5 minggu terakhir dengan angka nyata)

Output: data_real_combined.csv (format: date,menu,qty)
"""

import csv
from datetime import date, timedelta

# ===== DATA ASLI (dari file CSV yang dikirim) =====
# Format: (tanggal, menu_slug, qty)
DATA_ASLI_MINGGUAN = [
    # Minggu 1 Nov 2026
    ("2026-11-01", "nasi_bakar_ayam", 68),
    ("2026-11-01", "nasi_bakar_cumi", 59),
    ("2026-11-01", "es_teh_manis", 18),
    # Minggu 8 Nov 2026
    ("2026-11-08", "nasi_bakar_ayam", 69),
    ("2026-11-08", "nasi_bakar_cumi", 58),
    ("2026-11-08", "es_teh_manis", 20),
    # Minggu 15 Nov 2026
    ("2026-11-15", "nasi_bakar_ayam", 70),
    ("2026-11-15", "nasi_bakar_cumi", 59),
    ("2026-11-15", "es_teh_manis", 19),
    # Minggu 22 Nov 2026
    ("2026-11-22", "nasi_bakar_ayam", 68),
    ("2026-11-22", "nasi_bakar_cumi", 60),
    ("2026-11-22", "es_teh_manis", 18),
    # Minggu 28 Nov 2026
    ("2026-11-28", "nasi_bakar_ayam", 69),
    ("2026-11-28", "nasi_bakar_cumi", 58),
    ("2026-11-28", "es_teh_manis", 19),
]

# Menu yang ada di aplikasi (sesuai menuData.ts)
MENU_APP = ["nasi_bakar_ayam", "nasi_bakar_cumi", "nasi_bakar_teri", "es_teh_manis"]

# Rata-rata harian dari data mingguan (qty mingguan / 7 hari)
# Data asli adalah qty per minggu bukan per hari
# Kita bagi 7 untuk dapat estimasi harian
def qty_mingguan_ke_harian(qty_minggu: int) -> float:
    return qty_minggu / 7.0

def main():
    import os
    HERE = os.path.dirname(os.path.abspath(__file__))
    
    # Baca data dummy sebagai basis
    dummy_path = os.path.join(HERE, "data_dummy_nasbakpintar.csv")
    rows_dummy = []
    with open(dummy_path, newline="", encoding="utf-8") as f:
        reader = csv.DictReader(f)
        for r in reader:
            if r["menu"] in MENU_APP:
                rows_dummy.append((r["date"], r["menu"], int(r["qty"])))
    
    # Tanggal dalam data dummy: 2026-07-15 s.d. 2026-11-11
    # Data asli mulai dari 2026-11-01 sampai 2026-11-28
    # Strategi: pakai dummy untuk hari sebelum 1 Nov, 
    #           distribusikan data asli untuk hari-hari November
    
    # Buat lookup data asli per (minggu_start, menu)
    # Setiap entri mingguan berlaku untuk 7 hari ke depan
    minggu_map = {}  # (menu, date_str) -> qty_harian
    
    # Tanggal minggu dalam data asli
    minggu_tanggal = [
        ("2026-11-01", "2026-11-07"),  # Minggu 1
        ("2026-11-08", "2026-11-14"),  # Minggu 2
        ("2026-11-15", "2026-11-21"),  # Minggu 3
        ("2026-11-22", "2026-11-28"),  # Minggu 4 & 5 (28 = hari ke-7 minggu ke-4)
    ]
    
    # Konversi data asli ke per-hari
    # Untuk menu yang ada di data asli
    per_menu_mingguan = {}  # menu -> [(tanggal_mulai, qty_mingguan)]
    for tgl, menu, qty in DATA_ASLI_MINGGUAN:
        if menu not in per_menu_mingguan:
            per_menu_mingguan[menu] = []
        per_menu_mingguan[menu].append((tgl, qty))
    
    # Distribusi ke harian
    rows_november = []
    for menu in MENU_APP:
        minggu_data = per_menu_mingguan.get(menu, [])
        
        if not minggu_data:
            # Menu tidak ada di data asli (nasi_bakar_teri)
            # Pakai rata-rata dari dummy untuk bulan yang sama
            dummy_nov = [(d, m, q) for d, m, q in rows_dummy 
                        if m == menu and d >= "2026-11-01" and d <= "2026-11-11"]
            if dummy_nov:
                rata = sum(q for _, _, q in dummy_nov) / len(dummy_nov)
            else:
                rata = 20  # default
            
            # Generate hari 1-28 November dengan nilai sekitar rata-rata + noise
            import random
            random.seed(42)
            d = date(2026, 11, 1)
            while d <= date(2026, 11, 28):
                wd = d.weekday()
                faktor = 1.35 if wd >= 5 else (1.1 if wd == 4 else 1.0)
                qty = max(1, int(round(rata * faktor + random.gauss(0, rata * 0.1))))
                rows_november.append((d.isoformat(), menu, qty))
                d += timedelta(days=1)
        else:
            # Distribusi qty mingguan ke 7 hari
            # Urut berdasarkan tanggal
            minggu_data.sort()
            
            # Buat rentang tanggal November per minggu
            minggu_ranges = [
                (date(2026, 11, 1), date(2026, 11, 7)),
                (date(2026, 11, 8), date(2026, 11, 14)),
                (date(2026, 11, 15), date(2026, 11, 21)),
                (date(2026, 11, 22), date(2026, 11, 28)),
            ]
            
            import random
            random.seed(hash(menu) % 100)
            
            for idx, (tgl_mulai, tgl_akhir) in enumerate(minggu_ranges):
                # Cari qty minggu ini
                if idx < len(minggu_data):
                    qty_minggu = minggu_data[idx][1]
                else:
                    # Untuk minggu ke-4 (28 Nov = minggu ke-4 juga)
                    qty_minggu = minggu_data[-1][1]
                
                # Distribusi berbobot ke 7 hari (weekend lebih banyak)
                bobot = []
                d = tgl_mulai
                while d <= tgl_akhir:
                    wd = d.weekday()
                    if wd >= 5:
                        bobot.append(1.35)
                    elif wd == 4:
                        bobot.append(1.1)
                    else:
                        bobot.append(1.0)
                    d += timedelta(days=1)
                
                total_bobot = sum(bobot)
                d = tgl_mulai
                for b in bobot:
                    qty_hari = max(1, int(round(qty_minggu * b / total_bobot + random.gauss(0, 1.5))))
                    rows_november.append((d.isoformat(), menu, qty_hari))
                    d += timedelta(days=1)
    
    # Gabungkan: dummy sebelum Nov 1 + data november yang dikonversi
    rows_sebelum_nov = [(d, m, q) for d, m, q in rows_dummy if d < "2026-11-01"]
    rows_semua = rows_sebelum_nov + rows_november
    rows_semua.sort(key=lambda x: (x[0], x[1]))
    
    # Tulis output
    out_path = os.path.join(HERE, "data_real_combined.csv")
    with open(out_path, "w", newline="", encoding="utf-8") as f:
        w = csv.writer(f)
        w.writerow(["date", "menu", "qty"])
        w.writerows(rows_semua)
    
    # Statistik
    from collections import defaultdict
    per_menu_count = defaultdict(int)
    for _, menu, _ in rows_semua:
        per_menu_count[menu] += 1
    
    print(f"Ditulis: {out_path}")
    print(f"Total baris: {len(rows_semua)}")
    print(f"Per menu:")
    for m, c in sorted(per_menu_count.items()):
        print(f"  {m}: {c} hari")
    print(f"\nNote: Data asli 5 minggu digabung dengan dummy 120 hari.")
    print(f"      Periode: {rows_semua[0][0]} s.d. {rows_semua[-1][0]}")
    print(f"\nJalankan selanjutnya:")
    print(f"  cd k4_forecast")
    print(f"  python train_kronologis.py --data data_real_combined.csv")


if __name__ == "__main__":
    main()
