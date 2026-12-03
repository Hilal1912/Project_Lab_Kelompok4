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

1. Buka aplikasi — layar "Masuk ke Akun Anda" tampil.
2. Isi **Email** dan **Password**, lalu ketuk **Masuk**.
3. Atau ketuk **Masuk dengan Google** untuk masuk memakai akun Google — browser terbuka, pilih akun Google, lalu aplikasi otomatis masuk dan mengarahkan ke halaman sesuai peran.
4. Aplikasi otomatis mengarahkan ke halaman yang sesuai:
   - Admin → Dashboard admin
   - Pelanggan → Halaman utama
   - Kurir → Daftar pesanan kurir

> **Perhatian:** tombol "Lupa Password?" pada layar login saat ini belum berfungsi (versi 1.0.0).
> Bila lupa password, hubungi pengelola.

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
| Google Sign-In error / tidak bisa masuk | Koneksi internet terganggu | Coba lagi setelah koneksi stabil |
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
