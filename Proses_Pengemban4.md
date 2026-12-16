# Proses Pengembangan 4: Prediksi Permintaan On-Device (Fitur AI)

Dokumen ini mencatat pengembangan fitur prediksi permintaan harian pada aplikasi NasbakPintar. Fitur ini dipakai admin untuk memperkirakan jumlah porsi tiap menu yang terjual besok.

## Tujuan

Membantu admin warung menentukan jumlah stok yang disiapkan untuk hari berikutnya, sehingga stok tidak terlalu sedikit dan tidak banyak terbuang. Prediksi dijalankan langsung di perangkat memakai model TensorFlow Lite dari data penjualan di Supabase, dan hasilnya dibandingkan dengan baseline rata-rata 7 hari (MA7).

## Alur Pengembangan

1. Menyiapkan data deret penjualan harian per menu dari tabel `pesanan` dan `pesanan_items` di Supabase. Pesanan yang dibatalkan dikecualikan, dan hari tanpa penjualan diisi nol agar deret tidak berlubang.
2. Menetapkan pra-pemrosesan: jendela 14 hari dan normalisasi (x − μ) / σ dengan μ dan σ dari data latih. Nilai ini disimpan di `metrics.json` dan harus sama dengan yang dipakai saat pelatihan.
3. Melatih dan mengevaluasi model di luar aplikasi, lalu membandingkannya dengan baseline MA7 memakai MAE dan RMSE. Hasilnya, `model.tflite` dan `metrics.json`, disalin ke folder `assets/ai/`.
4. Menyiapkan lingkungan native: memasang `react-native-fast-tflite` dan `react-native-nitro-modules`, menambahkan ekstensi `tflite` pada `assetExts` di `metro.config.js`, lalu membangun APK lewat EAS Build karena modul ini tidak berjalan di Expo Go.
5. Membuat layanan inferensi (`forecast-service.ts`): model dimuat sekali saat dibutuhkan, bentuk masukan diperiksa ([1, 14, 1], float32), dan sumber prediksi dipilih bertahap:
   - kurang dari 7 hari bertransaksi: prediksi tidak dihitung, tampil "Belum cukup data";
   - 7–13 hari, atau model gagal dimuat: memakai MA7;
   - minimal 14 hari dan model termuat: memakai model TFLite.
6. Membuat tampilan (`ForecastSection.tsx`) yang dipakai di tab Prediksi dan di bawah Dashboard: chip pilihan menu, angka prediksi, Baseline MA7, Selisih model (MAE), keterangan sumber, dan Saran stok besok.
7. Memastikan keterangan sumber ditampilkan apa adanya, sehingga hasil MA7 tidak pernah ditampilkan sebagai hasil model.

## Alur Pengguna

1. Admin masuk ke aplikasi dan membuka tab Prediksi (atau menggulir ke bawah di Dashboard).
2. Admin memilih menu lewat chip di bagian atas.
3. Aplikasi mengambil data 14 hari terakhir dan menghitung prediksi.
4. Admin membaca angka prediksi, Baseline MA7, Selisih model (MAE), dan keterangan sumber.
5. Admin menyiapkan stok sesuai kotak Saran stok besok (dibulatkan ke atas).
6. Jika data belum cukup atau model tidak termuat, aplikasi tetap menampilkan hasil atau pesan yang sesuai, dan admin dapat mengetuk Hitung ulang.

## Pengujian

- Prediksi tampil untuk menu dengan data cukup, lengkap dengan Baseline MA7 dan Selisih model (MAE).
- Menu dengan kurang dari 7 hari data menampilkan "Belum cukup data untuk menu ini".
- Menu tanpa penjualan dalam 7 hari terakhir menampilkan pesan belum bisa dihitung, bukan angka 0 porsi.
- Di APK, keterangan sumber sesuai kondisi: "Model TFLite (on-device)" bila model termuat, atau "Estimasi sementara — MA7" bila tidak.
- Di Expo Go atau web, aplikasi tidak berhenti dan memakai MA7.
- Tombol Hitung ulang memuat ulang prediksi.
- Label sumber di video demo sama dengan label di APK yang sama.

## Evaluasi Model

| Metode | MAE (porsi) | RMSE (porsi) | n_test |
|---|---|---|---|
| Model TFLite | 7,246 | 11,653 | 100 |
| Baseline MA7 | 2,987 | 5,016 | 100 |

Sumber data: `data_real_combined.csv`, jendela 14 hari. Model belum mengalahkan baseline MA7: MAE-nya sekitar 2,4 kali dan RMSE-nya sekitar 2,3 kali milik MA7. Karena itu aplikasi tidak mengklaim akurasi model dan selalu menampilkan sumber angkanya.

## Video Demo

[Buka video lengkap]([isi — tautan video demo prediksi, mis. .../assets/Prediksi.mp4])

## Catatan Status

Dokumen ini mencatat alur pengembangan fitur prediksi. Fitur sudah ada di kode aplikasi (tab Prediksi, layanan inferensi, dan mekanisme cadangan MA7). Hasil evaluasi menunjukkan model belum mengungguli MA7, sehingga kontribusi fitur ini ada pada sistem prediksi on-device dengan cadangan berlabel jujur. Apakah model benar-benar termuat di perangkat dibuktikan oleh label sumber pada screenshot atau video APK, dan bukan dari keberadaan berkas `model.tflite` saja.
