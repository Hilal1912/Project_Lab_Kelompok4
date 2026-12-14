# User Guide — NasbakPintar

Versi: 1.0.0  
Tanggal: 11 November 2026  
Kelompok: Kelas C Kelompok 4  
Anggota:
- Rizki Aidil Fazri
- [isi — nama + NIM anggota lain]

Mata Kuliah: Pemrograman Mobile I  
Dosen: Mohamad Firdaus, M.Kom  
Universitas Islam Negeri Siber Syekh Nurjati Cirebon

> Panduan ini ditulis dari APK versi di atas. Bila versi aplikasi berubah,
> periksa kembali langkah dan screenshot di bawah — jangan mengikuti panduan
> dari versi lama. Screenshot di panduan ini diambil dari APK di perangkat,
> bukan dari mockup.

---

## Daftar Isi

1. [Pengantar](#1-pengantar)
2. [Cara Instalasi](#2-cara-instalasi)
3. [Akun & Peran](#3-akun--peran)
4. [Panduan per Fitur](#4-panduan-per-fitur)
   - [4.1 Dashboard](#41-dashboard)
   - [4.2 Menu](#42-menu)
   - [4.3 Pesanan](#43-pesanan)
   - [4.4 Laporan](#44-laporan)
   - [4.5 Prediksi Permintaan (Fitur AI)](#45-prediksi-permintaan-fitur-ai)
5. [Troubleshooting](#5-troubleshooting)
6. [FAQ](#6-faq)
7. [Changelog](#7-changelog)

---

## 1. Pengantar

NasbakPintar adalah aplikasi pencatatan dan manajemen penjualan untuk Warung Nasi Bakar Ibu Efri.
Aplikasi ini membantu admin warung mengelola menu, memantau pesanan yang masuk, melihat laporan
penjualan harian, serta mendapatkan prediksi permintaan besok menggunakan model AI on-device.
Pelanggan dapat memesan dari HP, dan kurir mengelola pengantaran pesanan.

**Pengguna panduan ini:** admin warung, pelanggan, kurir.

---

## 2. Cara Instalasi

1. Download file APK dari link yang diberikan (dashboard EAS atau dari dosen).
2. Transfer APK ke HP Android via USB, WhatsApp, atau Google Drive.
3. Buka file APK di HP — bila muncul peringatan "Install dari sumber tidak dikenal", ketuk **Pengaturan** lalu aktifkan izin instalasi untuk aplikasi tersebut.
4. Ketuk **Install**, tunggu hingga selesai, lalu ketuk **Buka**.
5. Layar "Masuk ke Akun Anda" tampil — aplikasi siap digunakan.

**File APK:** [isi — nama file + tanggal build]  
**Versi:** 1.0.0  
**Perangkat yang diuji:** [isi — HP Android / BlueStacks]

---

## 3. Akun & Peran

### Tiga peran aplikasi

| Peran | Akses |
|---|---|
| **Admin** | Dashboard, Menu, Pesanan, Laporan, Prediksi AI |
| **Pelanggan** | Halaman utama, Pesan, Keranjang, Riwayat Pesanan |
| **Kurir** | Daftar pesanan yang perlu diantar, update progres |

### Masuk (login)

1. Buka aplikasi dan ketuk **Mulai** untuk menuju layar **Masuk ke Akun Anda**.
2. Isi email dan password, lalu ketuk **Masuk**. Pelanggan dan kurir juga bisa memakai nomor HP yang terdaftar. Untuk akun kurir, ketuk **Masuk sebagai kurir**, masukkan nomor HP dan password, lalu ketuk **Login**. Awalan `08`, `628`, dan `+628` diterima.
3. Pelanggan dan admin dapat mengetuk **Masuk dengan Google**. Di APK Android, pilih akun sekali di pemilih akun Google. Jika dibatalkan, kamu tetap di layar masuk. Untuk versi web, ikuti langkah Google di browser.
4. Setelah berhasil masuk, aplikasi membuka halaman sesuai peran.
   - Admin → Dashboard admin
   - Pelanggan → Halaman utama
   - Kurir → Daftar pesanan kurir

> Bila lupa password atau nomor kurir belum terdaftar, hubungi pengelola. Jangan bagikan password.

### Mulai bekerja atau istirahat sebagai kurir

1. Ketuk **Profil → Status kurir**, pilih **Tersedia** atau **Tidak tersedia**, lalu ketuk **Simpan Status**.
2. Saat memilih **Tidak tersedia**, akun tetap aktif. Kamu bisa menyelesaikan pengantaran yang sudah diambil, memperbarui profil dan mengedit kendaraan. Antrean pesanan baru berhenti ditampilkan.
3. Untuk mulai bekerja lagi, ketuk **Ubah Status Kurir** di tab **Dalam Antrian**. Pilih **Tersedia** dan ketuk **Simpan Status**. Pilihan ini tetap tersimpan setelah keluar dan masuk lagi.

### Profil dan kendaraan kurir

1. Buka **Profil → Informasi Pribadi → Ubah**. Isi nama dan nomor HP, lalu ketuk **Simpan**.
2. Periksa nama dan nomor baru di layar konfirmasi. Nomor tersebut juga dipakai saat login berikutnya. Jika nomor tidak berubah, gunakan nomor lama seperti biasa.
3. Dari **Profil** atau **Detail Profil**, buka **Informasi Kendaraan → Tambah kendaraan**. Pilih **Motor**, **Mobil**, atau **Sepeda**. Isi merek dan tipe, warna, serta nomor polisi untuk motor atau mobil.
4. Setiap jenis punya isian sendiri. Misalnya, isi Motor, lalu pilih Mobil. Saat kembali ke Motor, isian tadi masih ada. Ketuk **Simpan kendaraan** untuk menyimpan jenis yang sedang terbuka. Draf jenis lain bisa dilanjutkan lewat **Tambah kendaraan** selama halaman ini masih terbuka. Simpan sebelum meninggalkan halaman.
5. Kendaraan pertama otomatis berlabel **Sedang dipakai**. Kamu bisa menambahkan kendaraan lain, termasuk beberapa motor. Ketuk **Gunakan** untuk mengganti kendaraan aktif. Profil akan menampilkan pilihan terbaru.
6. Ketuk **Ubah** pada kartu kendaraan untuk memperbarui datanya, lalu **Simpan perubahan**. Mengedit kendaraan cadangan tidak mengganti kendaraan yang sedang dipakai.

### Mengantar pesanan

1. Buka **Pesanan Saya → Dalam Antrian**. Ketuk **Lihat Detail & Tindakan** lalu **Ambil → Ya, Ambil**.
2. Setelah pesanan masuk ke **Dalam Proses**, buka detailnya dan ketuk **Mulai Antar** ketika pesanan siap dibawa.
3. Saat mengantar, pilih **Perbarui Progres** untuk mencatat perjalanan, kedatangan, atau kendala. Ketuk **Selesaikan** setelah pesanan diserahkan.
4. Jika kurir lain sudah mengambil pesanan, kembali ke daftar dan pilih pesanan lain. Bila muncul pemberitahuan akses kurir, hubungi pengelola untuk memeriksa akun.

### Keluar dari akun kurir

Di tab **Profil**, ketuk **Keluar** lalu konfirmasi dengan **Keluar**. Aplikasi kembali ke menu **NASBAK CIREBON** dengan tombol **Mulai**. Jika muncul peringatan bahwa proses keluar gagal, periksa koneksi dan coba lagi sebelum menyerahkan HP ke orang lain.

### Membuka rincian pengantaran

1. Buka **Pesanan Saya** dan ketuk **Lihat Detail & Tindakan** di kartu pesanan.
2. Cocokkan nomor pesanan dan alamat. Informasi dari kartu tampil sambil aplikasi memeriksa status terbaru di server.
3. Tunggu sampai tombol tindakan aktif. Jika koneksi terputus, sambungkan kembali dan ketuk **Muat ulang**.

### Mendaftar (pelanggan baru)

1. Dari layar login, ketuk **Register**.
2. Isi Nama Lengkap, No. HP, Email, Password, dan Konfirmasi Password.
3. Ketuk **Register** — akun dibuat dan langsung bisa login.

---

## 4. Panduan per Fitur

### 4.1 Dashboard

**Tujuan:** Melihat ringkasan penjualan hari ini dan prediksi permintaan besok.

**Prasyarat:** Masuk sebagai admin.

1. Setelah login sebagai admin, layar **Dashboard** tampil otomatis dengan tab bawah.
2. Layar menampilkan:
   - Sapaan "Selamat datang, [nama] 👋"
   - **Total Pesanan** hari ini
   - **Pendapatan Hari Ini** dalam format Rp
   - Tiga kartu: **Dine-in**, **Take Away**, **Delivery**
   - Seksi **Menu Terlaris**
   - Seksi **Prediksi Permintaan Besok** (Fitur AI — lihat 4.5)
3. Untuk memuat ulang data, tarik layar ke bawah (pull-to-refresh).
4. Untuk keluar, ketuk ikon keluar (↗) di pojok kanan atas → konfirmasi "Yakin ingin keluar?" → ketuk **Logout**.

**Bila gagal:** Bila Dashboard menampilkan 0 semua atau "Belum ada data hari ini" — itu bukan error, berarti belum ada pesanan hari ini. Periksa koneksi internet.

---

### 4.2 Menu

**Tujuan:** Melihat, menambah, mengedit, dan menghapus item menu.

**Prasyarat:** Masuk sebagai admin, ketuk tab **Menu** di navigasi bawah.

1. Layar **Kelola Menu** menampilkan daftar semua menu dengan nama, harga, kategori, dan status tersedia/tidak.
2. Untuk **menambah menu baru**: ketuk tombol **+ Tambah Menu** → isi form (nama, harga, kategori, deskripsi, gambar) → ketuk **Simpan**.
3. Untuk **melihat detail**: ketuk satu menu dari daftar → layar Detail Menu tampil.
4. Untuk **mengedit**: dari Detail Menu, ketuk **Edit** → ubah field yang perlu → ketuk **Simpan**.
5. Untuk **mengubah ketersediaan**: toggle status "Tersedia" di layar edit.

---

### 4.3 Pesanan

**Tujuan:** Melihat semua pesanan yang masuk dan memajukan statusnya.

**Prasyarat:** Masuk sebagai admin, ketuk tab **Pesanan**.

1. Layar **Kelola Pesanan** tampil dengan daftar semua pesanan.
2. Pilih filter di baris atas: **Semua**, **Dine-in**, **Take Away**, atau **Delivery**. Daftar berubah mengikuti filter aktif.
3. Tiap kartu pesanan menampilkan: nomor order, waktu, jenis order, badge status, dan total harga.
4. Ketuk satu kartu untuk membuka **Detail Pesanan**: nomor order, status, waktu, jenis, alamat (untuk Delivery), daftar item + harga, dan total.
5. Untuk **memajukan status**, ketuk tombol **Update → [status berikutnya]** → dialog konfirmasi muncul → ketuk **Update**.
6. Rantai status (satu langkah maju, tidak bisa lompat):
   **Dalam Antrian → Sedang Diproses → Siap Diambil → Dalam Pengiriman → Selesai**
7. Bila pesanan sudah **Selesai**, tombol update tidak muncul.
8. Untuk memuat ulang daftar, tarik ke bawah (pull-to-refresh).

**Bila gagal:** Bila daftar kosong dengan tulisan "Tidak ada pesanan" — coba ubah filter ke "Semua". Bila alert "Error" muncul, periksa koneksi internet.

---

### 4.4 Laporan

**Tujuan:** Melihat ringkasan penjualan per periode.

**Prasyarat:** Masuk sebagai admin, ketuk tab **Laporan**.

1. Layar **Laporan Penjualan** tampil dengan pemilih periode di bagian atas.
2. Ketuk pemilih periode untuk mengganti rentang waktu (4 minggu terakhir tersedia).
3. Layar menampilkan:
   - **Total Transaksi** dan **Total Pendapatan** periode terpilih
   - Seksi **Penjualan Berdasarkan Jenis Order** (batang + persentase)
   - Seksi **Menu Terlaris** periode terpilih
4. Bila tidak ada data pada periode itu, tampil "Belum ada data pada periode ini" — itu bukan error.

---

### 4.5 Prediksi Permintaan (Fitur AI)

**Tujuan:** Memperkirakan berapa porsi tiap menu yang akan terjual besok, untuk membantu persiapan stok.

**Prasyarat:** Masuk sebagai admin; data transaksi di Supabase sudah tercatat minimal 7 hari; APK yang dipakai adalah hasil build terbaru (bukan Expo Go).

**Cara membuka:** Ada dua cara:
- Dari **Dashboard** — scroll ke bawah seksi Menu Terlaris, seksi Prediksi tampil.
- Dari tab **Prediksi** di navigasi bawah (ikon analytics, setelah Laporan).

**Langkah penggunaan:**

1. Seksi/layar Prediksi tampil dengan chips nama menu di bagian atas.
2. Ketuk chip menu yang ingin dilihat prediksinya (mis. **Nasi Bakar Ayam**).
3. Angka prediksi tampil:
   - **Angka besar** di tengah = prediksi porsi besok (dibulatkan)
   - **Baseline MA7** = rata-rata 7 hari terakhir (pembanding)
   - **Selisih model (MAE)** = rata-rata selisih model pada data uji (±N porsi)
4. Baca baris **Sumber**:
   - **"Model TFLite (on-device)"** — prediksi dari model AI di perangkat ✅
   - **"Estimasi sementara — MA7 ..."** — model belum termuat, angka adalah rata-rata 7 hari ⚠️
5. Baca kotak hijau **Saran stok besok**: "siapkan N porsi [nama menu]".
6. Untuk menghitung ulang, ketuk tombol hijau **Hitung ulang**.

**Bila data belum cukup:** Bila transaksi menu baru tercatat < 7 hari, tampil "Belum cukup data untuk menu ini (baru N hari tercatat)...". Tambah data transaksi dulu.

**Bila label selalu MA7 di APK:** Model tidak termuat — normal di Expo Go. Di APK development build harusnya TFLite. Cek log Metro: cari baris `[forecast] model TFLite gagal dimuat:`.

---

## 5. Troubleshooting

| Gejala | Penyebab yang paling mungkin | Perbaikan |
|---|---|---|
| Login gagal: "Email atau password salah" | Salah ketik; akun dinonaktifkan | Periksa ejaan; bila dinonaktifkan hubungi pengelola |
| Google belum mengenali APK | Konfigurasi Google Cloud perlu diperiksa | Minta pemilik proyek mencocokkan paket Android dan SHA-1 sertifikat APK. Gunakan email selama pengecekan. |
| Dashboard/Laporan menampilkan 0 atau kosong | Belum ada transaksi pada hari/periode itu | Bukan error — normal bila memang belum ada pesanan |
| Label prediksi selalu "Estimasi sementara — MA7" | Expo Go tidak menjalankan TFLite; atau model tidak termuat di APK | Uji di APK development (bukan Expo Go). Cari log `[forecast] model TFLite gagal dimuat:` |
| "Belum cukup data untuk menu ini" | Transaksi menu < 7 hari tercatat | Tambah data transaksi; ketuk "Hitung ulang" setelah ada penjualan |
| Aplikasi tidak bisa dibuka (stuck loading) | Dev build tidak terhubung ke Metro | Jalankan `adb reverse tcp:8081 tcp:8081`, lalu reload aplikasi |
| Tombol "Lupa Password?" tidak merespons | Belum diimplementasi di versi ini | Hubungi pengelola untuk reset password |

---

## 6. FAQ

**Apakah aplikasi butuh internet?**  
Data pesanan, laporan, login, dan Google Sign-In butuh koneksi ke server (Supabase). Fitur prediksi on-device tetap jalan tanpa internet bila data 14 hari terakhir sudah tersimpan di perangkat.

**Siapa saja yang bisa memakai aplikasi ini?**  
Tiga peran: admin (mengelola menu, pesanan, laporan, prediksi), pelanggan (memesan dari HP), dan kurir (mengantar pesanan). Peran ditentukan saat akun dibuat.

**Di mana data saya disimpan?**  
Di Supabase (database + autentikasi cloud). Aplikasi tidak menyimpan password di perangkat.

**Bagaimana cara memperbarui aplikasi?**  
Instal APK/AAB versi baru. Versi terbaru selalu memiliki versionName lebih tinggi dari versi sebelumnya.

**Kenapa label prediksi beda antara Expo Go dan APK?**  
Model TFLite adalah modul native yang tidak bisa jalan di Expo Go. Di Expo Go prediksi menggunakan fallback MA7 (dengan label jujur). Di APK development/preview, model TFLite aktif dan label menampilkan "Model TFLite (on-device)".

---

## 7. Changelog

| Versi | Tanggal | Perubahan |
|---|---|---|
| 1.0.0 | 11 Nov 2026 | Rilis awal: Dashboard, Menu, Pesanan, Laporan, Google Login, tab Prediksi AI (MA7 fallback + TFLite on-device) |

> **Aturan:** setiap build baru (naik versi) wajib memeriksa ulang panduan ini
> — langkah, screenshot, dan changelog diperbarui bersamaan dengan rilis.
