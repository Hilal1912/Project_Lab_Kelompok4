# Skrip Video Demo — NasbakPintar

Versi aplikasi: 1.0.0 (sama dengan versionName di app.json)
Tanggal build APK: 16 Desember 2026
Profil build: preview
Durasi target: 5–10 menit (rekomendasi pengajaran; yang dinilai adalah kelengkapan alur dan kejelasan narasi). Skrip di bawah berdurasi ±8 menit.
Perangkat rekam: HP Android
Perekam layar: Perekam layar Android

> Video mengikuti user guide (docs/USER-GUIDE.md) — urutan adegan sama dengan urutan panduan, supaya penonton bisa mengikuti panduan sambil menonton.
> Rekam dari APK terbaru di perangkat, bukan dari Expo Go: perilaku rilis (termasuk label prediksi) hanya terlihat di APK.
> Kolom "Aksi di layar" tidak diucapkan. Kolom "Narasi" adalah kalimat yang diucapkan.

## Checklist sebelum merekam

- [x] APK yang terinstal adalah hasil build TERBARU (catat tanggal build di atas)
- [x] Data yang tampil adalah data REAL dari Supabase, bukan data dummy
- [x] Akun demo siap: admin dan pelanggan [isi — nama peran saja, JANGAN tulis password]
- [x] Ada minimal satu pesanan berstatus "Dalam Antrian" untuk diubah statusnya
- [x] Notifikasi dimatikan; tidak ada data pribadi (email/nama pelanggan asli) di layar
- [x] Suara jelas; bila merekam perangkat fisik, cahaya cukup
- [x] Tab Prediksi sudah dicoba sekali sebelum merekam (tahu label apa yang tampil)

## Adegan

### Adegan 1 — Pembuka & Login (0:00–1:15) — Panduan 1, 2, dan 3

| No | Waktu | Aksi di layar | Narasi (yang diucapkan) |
| -- | ----- | ------------- | ----------------------- |
| 1.1 | 0:00–0:30 | Tampilkan layar pembuka aplikasi | "Halo, ini NasbakPintar — aplikasi pencatatan dan penjualan nasi bakar untuk warung. Admin mengelola menu, pesanan, dan laporan; pelanggan memesan dari HP; kurir mengantar pesanan. Video ini mendemokan aplikasi versi 1.0.0 di perangkat dan mengikuti urutan user guide." |
| 1.2 | 0:30–0:45 | Ketuk **Mulai** | "Saya ketuk Mulai untuk menuju layar Masuk ke Akun Anda." |
| 1.3 | 0:45–1:00 | Isi **Email / No. HP** dan **Password**, ketuk **Masuk** | "Saya isi email dan password, lalu ketuk Masuk. Aplikasi mengarahkan saya ke halaman sesuai peran, yaitu Dashboard admin." |
| 1.4 | 1:00–1:15 | (Opsional) tunjukkan layar masuk sebelum login: tombol **Masuk dengan Google** dan **Lupa Password?** | "Pengguna juga bisa masuk dengan Google, dan bila lupa password dapat memakai fitur Lupa Password. [isi — satu kalimat tentang alur reset password yang sudah dicoba]" |

### Adegan 2 — Dashboard & Menu (1:15–3:00) — Panduan 4.1 dan 4.2

| No | Waktu | Aksi di layar | Narasi (yang diucapkan) |
| -- | ----- | ------------- | ----------------------- |
| 2.1 | 1:15–1:50 | Tunjukkan Dashboard, arahkan ke kartu satu per satu | "Ini Dashboard. Di atas ada Total Pesanan dan Pendapatan Hari Ini. Di bawahnya pembagian pesanan Dine-in, Take Away, dan Delivery, lalu Menu Terlaris hari ini." |
| 2.2 | 1:50–2:00 | Tarik layar ke bawah | "Tarik layar ke bawah untuk memuat ulang data." |
| 2.3 | 2:00–2:20 | Ketuk tab **Menu**, ketik sebagian nama di **Cari menu...** | "Di tab Menu, Kelola Menu menampilkan semua menu beserta harga dan ketersediaannya. Kolom pencarian dipakai untuk menyaring menu." |
| 2.4 | 2:20–2:45 | Ketuk **Tambah Menu**, tunjukkan isian nama, harga, kategori, ketersediaan | "Untuk menambah menu, ketuk Tambah Menu, lalu isi nama, harga, kategori, dan ketersediaan, kemudian ketuk Tambah Menu." |
| 2.5 | 2:45–3:00 | Buka satu menu, tunjukkan **Nama Produk**, **Harga Produk**, dan tombol ketersediaan | "Untuk mengubah, ketuk satu menu lalu ketuk Nama Produk atau Harga Produk. Ketersediaan diatur dengan tombol Set Tidak Tersedia atau Set Tersedia." |

### Adegan 3 — Pesanan & Laporan (3:00–5:00) — Panduan 4.3 dan 4.4

| No | Waktu | Aksi di layar | Narasi (yang diucapkan) |
| -- | ----- | ------------- | ----------------------- |
| 3.1 | 3:00–3:25 | Ketuk tab **Pesanan**, pilih filter **Delivery** | "Di tab Pesanan ada daftar semua pesanan. Saya pilih filter Delivery. Setiap kartu memuat nomor order, waktu, jenis order, status, dan total." |
| 3.2 | 3:25–3:50 | Ketuk satu kartu pesanan | "Saya buka satu pesanan. Detail Pesanan menampilkan item yang dipesan, alamat untuk Delivery, dan total." |
| 3.3 | 3:50–4:20 | Ketuk **Update → ...**, tunjukkan dialog, ketuk **Update** | "Status dimajukan satu langkah dengan tombol Update. Urutannya: Dalam Antrian, Sedang Diproses, Siap Diambil, Dalam Pengiriman, lalu Selesai. Setelah dikonfirmasi, status berubah." |
| 3.4 | 4:20–5:00 | Ketuk tab **Laporan**, ketuk kotak periode sekali | "Di tab Laporan, saya lihat Total Transaksi dan Total Pendapatan pada periode terpilih, penjualan berdasarkan jenis order, dan menu terlaris. Dengan mengetuk kotak tanggal, periode berganti." |

### Adegan 4 — Prediksi / Fitur AI (5:00–6:30) — Panduan 4.6

| No | Waktu | Aksi di layar | Narasi (yang diucapkan) |
| -- | ----- | ------------- | ----------------------- |
| 4.1 | 5:00–5:20 | Ketuk tab **Prediksi**, pilih chip menu | "Di tab Prediksi, saya pilih menu [isi nama menu]. Aplikasi menghitung perkiraan penjualan besok dari data 14 hari terakhir." |
| 4.2 | 5:20–5:50 | Arahkan ke angka besar, **Baseline MA7**, dan **Selisih model (MAE)** | "Prediksinya [isi] porsi. Baseline MA7, yaitu rata-rata tujuh hari terakhir, adalah [isi] porsi. Selisih model atau MAE sekitar [isi] porsi." |
| 4.3 | 5:50–6:10 | Arahkan ke baris keterangan sumber | "Keterangan sumber yang tampil adalah: [isi — bacakan PERSIS seperti di layar]. Artinya [isi — 'angka ini berasal dari model di perangkat' ATAU 'angka ini dari rata-rata tujuh hari, bukan dari model']." |
| 4.4 | 6:10–6:30 | Arahkan ke kotak **Saran stok besok** | "Saran stoknya: siapkan [isi] porsi. Dalam evaluasi, model kami belum mengalahkan baseline MA7, karena itu aplikasi selalu menampilkan sumber angkanya dengan jujur." |

> Bacakan label APA ADANYA — jangan menyebut TFLite bila labelnya MA7.

### Adegan 5 — Pelanggan & Penutup (6:30–8:00) — Panduan 4.7

| No | Waktu | Aksi di layar | Narasi (yang diucapkan) |
| -- | ----- | ------------- | ----------------------- |
| 5.1 | 6:30–6:45 | Keluar dari admin, masuk dengan akun pelanggan | "Sekarang dari sisi pelanggan. Saya keluar dari akun admin dan masuk sebagai pelanggan." |
| 5.2 | 6:45–7:05 | Ketuk **Menu**, tambahkan menu ke keranjang, ketuk **Keranjang** | "Saya pilih menu dan tambahkan ke keranjang. Di Keranjang, jumlah bisa diatur dan catatan pesanan bisa ditambahkan." |
| 5.3 | 7:05–7:35 | Ketuk **Lanjut ke Jenis Order**, pilih jenis order dan pembayaran, ketuk **Buat Pesanan** lalu **Ya, Buat Pesanan** | "Saya lanjut ke Jenis Order, memilih jenis order dan metode pembayaran, lalu membuat pesanan. Pesanan masuk dan statusnya bisa dipantau di tab Pesanan." |
| 5.4 | 7:35–8:00 | Tunjukkan tab **Pesanan** pelanggan, lalu tampilan penutup | "Itu demo NasbakPintar versi 1.0.0. Yang masih perlu diperbaiki: model prediksi belum mengalahkan baseline MA7, [isi — satu keterbatasan lain yang jujur]. Terima kasih." |

## Setelah merekam

- [x] Tonton ulang seluruh video sebelum dikirim
- [x] Cek audio: narasi terdengar jelas, tidak ada suara lain yang mengganggu
- [x] Potong bagian mati / salah ketik yang lama; beri judul tiap adegan bila perlu
- [x] Nama file: video-demo-nasbakpintar-v1.0.0.mp4 (versi = versionName app.json)
- [x] Periksa sekali lagi: label prediksi di video cocok dengan label di APK
      yang sama (bila tidak cocok, video direkam dari build lama — rekam ulang)
- [x] Isi durasi dan tautan video di Lampiran C laporan

## Cara merekam layar

- BlueStacks: pakai perekam bawaan BlueStacks, atau OBS di laptop (tangkap jendela BlueStacks).
- HP Android: pakai perekam layar bawaan (biasanya di panel cepat).
- Rekam dari APK terbaru di perangkat, BUKAN dari Expo Go.
