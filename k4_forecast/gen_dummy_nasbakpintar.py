#!/usr/bin/env python3
"""Generate data dummy latih untuk NasbakPintar (Kelas C K4) — forecasting permintaan.

Menu diambil dari repo asli (Kelompok4/src/data/menuData.ts, HEAD bd37b773):
  Nasi Bakar Ayam (base 42/hari), Nasi Bakar Cumi (28), Nasi Bakar Teri (22),
  Es Teh Manis (20). Es Jeruk TIDAK dibuatkan data: di app sedang tersedia=false.
Pola (disengaja supaya model bisa belajar, mirip generator sintetis train.py):
  - akhir pekan (Sabtu/Minggu) +35%, Jumat +10%
  - tren naik pelan +2% per 30 hari (usaha berkembang)
  - noise normal 12% dari base
  - 3 hari promo acak (+30%) dan 3 hari sepi acak (x0.45) — variasi dunia nyata
Periode: 120 hari, 2026-07-15 s.d. 2026-11-11 (4 bulan, di atas minimal 3 bulan).
Format: date,menu,qty — sama persis dengan data_template.csv train.py.
Pakai: python train.py --data data_dummy_nasbakpintar.csv   (dari folder k4_forecast)
"""
import csv
import random
from datetime import date, timedelta

random.seed(42)

MENUS = {
    "nasi_bakar_ayam": 42,   # menuTerlaris repo: 42
    "nasi_bakar_cumi": 28,   # menuTerlaris repo: 28
    "nasi_bakar_teri": 22,   # estimasi (harga termurah, Rp13.000)
    "es_teh_manis": 20,      # menuTerlaris repo: 20
}

START = date(2026, 7, 15)
DAYS = 120
END = START + timedelta(days=DAYS - 1)
assert END == date(2026, 11, 11), END

# hari promo / hari sepi (dipilih acak, tetap, seed 42)
all_days = list(range(DAYS))
promo_days = set(random.sample(all_days, 3))
sepi_days = set(random.sample([d for d in all_days if d not in promo_days], 3))

rows = []
for i in range(DAYS):
    d = START + timedelta(days=i)
    wd = d.weekday()  # 0=Senin .. 6=Minggu
    for menu, base in MENUS.items():
        faktor = 1.0
        if wd >= 5:      # Sabtu/Minggu
            faktor += 0.35
        elif wd == 4:    # Jumat
            faktor += 0.10
        faktor += 0.02 * (i / 30)  # tren naik
        if i in promo_days:
            faktor += 0.30
        if i in sepi_days:
            faktor *= 0.45
        qty = base * faktor + random.gauss(0, base * 0.12)
        rows.append((d.isoformat(), menu, max(1, int(round(qty)))))

OUT = "/home/hatch/workspace/ai-models/k4_forecast/data_dummy_nasbakpintar.csv"
with open(OUT, "w", newline="", encoding="utf-8") as f:
    w = csv.writer(f)
    w.writerow(["date", "menu", "qty"])
    w.writerows(rows)

print(f"ditulis: {OUT}")
print(f"periode: {START} s.d. {END} ({DAYS} hari)")
print(f"baris data: {len(rows)} (4 menu x {DAYS} hari)")
print(f"hari promo (idx): {sorted(promo_days)} | hari sepi (idx): {sorted(sepi_days)}")
