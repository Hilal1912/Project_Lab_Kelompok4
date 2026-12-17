# Prediksi penjualan hari Minggu

Admin dapat melihat prediksi di **Dashboard** dan tab **Prediksi**. APK memakai `react-native-fast-tflite` dengan CPU. Browser memakai `@litertjs/core` dengan WebAssembly lokal. Keduanya memuat [model yang sama](../assets/ai/model.tflite) dan membaca [hasil evaluasi](../assets/ai/metrics.json).

## Sumber dan batasan data

Berkas sumber pelatihan adalah `data_nasbakpintar baru.csv`, dengan kolom `date,menu,stok,qty,sisa`. Targetnya jumlah porsi terjual (`qty`). Saat semua stok habis, data ini tidak mencatat calon pembeli yang kehabisan stok.

Dari sepuluh tanggal di berkas sumber, delapan merupakan hari Minggu dan dua merupakan hari Sabtu, yaitu 31 Oktober dan 28 November 2026. Kedua tanggal Sabtu dikecualikan. Semua 40 jumlah penjualan yang tersisa cocok dengan total per menu yang direkonstruksi dari data impor di Supabase.

| Minggu 2026 | Ayam | Cumi | Tongkol | Es Teh Manis | Gorengan |
|---|---:|---:|---:|---:|---:|
| 4 Okt | 70 | 59 | 18 | 18 | 48 |
| 11 Okt | 70 | 60 | 18 | 18 | 48 |
| 18 Okt | 69 | 58 | 18 | 18 | 49 |
| 25 Okt | 68 | 59 | 20 | 20 | 48 |
| 1 Nov | 68 | 59 | 20 | 18 | 49 |
| 8 Nov | 69 | 58 | 19 | 20 | 48 |
| 15 Nov | 70 | 59 | 18 | 19 | 50 |
| 22 Nov | 68 | 60 | 19 | 18 | 49 |

## Cara menghitung

- Untuk transaksi biasa, aplikasi menjumlahkan porsi per menu pada hari Minggu. Pesanan harus berstatus **Selesai**, tidak dibatalkan, dan bertanggal sebelum hari ini menurut WIB.
- Impor historis bertanda `DATA REAL HARIAN` menyebarkan satu tanggal sumber ke tujuh pesanan. Dua digit terakhir nomor `NBYYYYMMDD00` sampai `NBYYYYMMDD06` mencatat selisih hari terhadap tanggal sumber. Aplikasi menjumlahkan ketujuh bagian jika lengkap dan tanggal sumber jatuh pada hari Minggu. Proses ini tidak mengubah Supabase.
- Model regresi ridge menggunakan satu lapisan TFLite `FULLY_CONNECTED` untuk semua menu. Masukannya empat jumlah porsi berurutan, dari terlama ke terbaru, bertipe float32 dengan bentuk `[1,4]`. Hasilnya satu angka float32 berbentuk `[1,1]`. Aplikasi membatasi prediksi minimal nol dan membulatkannya ke porsi terdekat.
- Minggu tanpa catatan untuk menu tersebut dilewati. Catatan dengan nilai nol tetap dihitung. Jika ada jeda, tanggal penjualan terakhir tampil sebagai peringatan. Model tidak memperkirakan pengaruh lamanya jeda atau hari libur.

## Evaluasi berurutan

Model dilatih dengan enam tanggal pertama. Empat tanggal awal menjadi riwayat sehingga target latihnya 1 dan 8 November, masing-masing untuk lima menu. Bobot model dibekukan sebelum pengujian. Untuk memprediksi 15 November digunakan data 18 Oktober sampai 8 November. Untuk memprediksi 22 November dipakai data aktual 25 Oktober sampai 15 November.

| Metode | MAE dalam porsi | RMSE dalam porsi |
|---|---:|---:|
| TFLite | 1,29 | 1,47 |
| Rata-rata empat Minggu (MA4) | 0,85 | 1,01 |

Metrik dihitung atas sepuluh pasangan menu dan tanggal sebelum pembulatan. MA4 lebih akurat pada dua tanggal uji ini. Sampel tersebut terlalu kecil untuk menyimpulkan kinerja jangka panjang. Penjualan baru otomatis mengubah masukan prediksi. Pembaruan bobot membutuhkan pelatihan ulang.

## Melatih dan menguji ulang

Jalankan di folder aplikasi yang berisi `package.json` dengan CSV sumber dan `uv` yang terpasang.

```powershell
uv run --no-project --python 3.12 scripts/train-weekly.py "$HOME\Downloads\data_nasbakpintar baru.csv"
node --test scripts/forecast-weekly.test.cjs
npx tsc --noEmit
npx expo lint
```

Skrip memerlukan setidaknya tujuh tanggal Minggu dan menu yang tercatat lengkap. Interpreter LiteRT menjalankan hasil ekspor dan membandingkannya dengan perhitungan NumPy sebelum memperbarui kedua berkas di `assets/ai`. Konfigurasi Expo memeriksa SHA-256 agar berkas model dan metrik selalu berpasangan. Skrip lama `k4_forecast/train_numpy_only.py` menghasilkan berkas contoh yang tidak dapat digunakan untuk inferensi.

Untuk menjalankan versi web setelah pemasangan dependensi, gunakan `npx expo start --web --clear`. Metro menyiapkan berkas WASM di `public/litert`. Jika menerbitkan ekspor web, sertakan folder `litert` dalam hasil ekspor. Untuk memuat model baru di Android, buat APK baru.
