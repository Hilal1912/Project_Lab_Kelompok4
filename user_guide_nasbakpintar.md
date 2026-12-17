# User Guide — NasbakPintar

Versi: 1.0.0  
Tanggal: 16 Desember 2026  
Kelompok: Kelas C Kelompok 4  
Anggota: Ibrahim Hilal 2488010030, Rizki Aidil Fazri 2488010021, Pasya Nur Rizki 2488010052, Nurkhotimah 2488010017  
Mata Kuliah: Pemrograman Mobile I  
Dosen: Mohamad Firdaus, M.Kom  
Universitas Islam Negeri Siber Syekh Nurjati Cirebon

## Daftar Isi

1. Pengantar
2. Cara Instalasi
3. Akun & Peran
4. Panduan per Fitur
   - 4.1 Dashboard
   - 4.2 Menu
   - 4.3 Pesanan
   - 4.4 Laporan
   - 4.5 Pelanggan
   - 4.6 Prediksi Permintaan (Fitur AI)
   - 4.7 Memesan (Peran Pelanggan)
   - 4.8 Mengantar (Peran Kurir)
5. Troubleshooting
6. FAQ
7. Changelog

## 1. Pengantar

NasbakPintar adalah aplikasi pencatatan dan penjualan nasi bakar untuk warung. Aplikasi ini membantu pemilik warung mengelola daftar menu, memantau pesanan masuk, melihat laporan penjualan, serta memperkirakan permintaan stok esok hari, sementara pelanggan dapat memesan langsung dari HP dan kurir mengantar pesanan delivery.

Pengguna panduan ini: admin warung, pelanggan, dan kurir.

## 2. Cara Instalasi

1. Unduh file APK dari tautan yang diberikan (dashboard EAS atau pengelola).
2. Buka file APK di HP Android.
3. Bila muncul peringatan "Install dari sumber tidak dikenal", ketuk **Pengaturan**, lalu aktifkan izin instalasi untuk sumber tersebut.
4. Ketuk **Install**, tunggu proses selesai, lalu ketuk **Buka**.
5. Layar pembuka tampil. Ketuk **Mulai** untuk menuju layar **Masuk ke Akun Anda**.

Izin yang diminta: akses galeri foto (hanya diminta saat admin memilih foto menu).

- File APK: Nasbak Pintar, 16 Desember 2026
- Versi: 1.0.0
- Perangkat yang diuji: HP Android

Screenshot: <img width="591" height="1280" alt="image" src="https://github.com/user-attachments/assets/7700d2d7-6e64-49e0-9907-b58911d7fab3" />


## 3. Akun & Peran

Aplikasi memiliki tiga peran pengguna yang ditentukan oleh data akun di server:

| Peran | Cara Mendaftar | Yang Bisa Dilakukan |
|---|---|---|
| **Admin** | Akun disiapkan oleh pengelola | Melihat Dashboard, mengelola Menu, memajukan status Pesanan, melihat Laporan, dan melihat Prediksi Permintaan (Fitur AI) |
| **Pelanggan** | Mendaftar langsung melalui layar **Register** di aplikasi | Melihat daftar menu, mengelola keranjang, membuat pesanan, memantau riwayat pesanan, serta mengatur profil dan alamat |
| **Kurir** | Akun disiapkan oleh pengelola | Mengambil dan mengantar pesanan delivery, melihat riwayat pengantaran, mengatur profil, dan mengubah status ketersediaan |

### Masuk (login)

1. Buka aplikasi dan ketuk **Mulai** — layar **Masuk ke Akun Anda** tampil.
2. Isi **Email / No. HP** dan **Password**.
3. Ketuk tombol **Masuk sebagai Pelanggan** (tombol utama untuk masuk semua peran).
4. Atau ketuk **Masuk dengan Google** untuk masuk memakai akun Google.
5. Aplikasi otomatis mengarahkan ke halaman sesuai peran: admin ke Dashboard, pelanggan ke Home, dan kurir ke Pesanan Saya.
6. Bila muncul kotak amber "Email belum dikonfirmasi", buka email konfirmasi dari Supabase (periksa juga folder spam) atau ketuk **Kirim ulang email konfirmasi** di kotak yang sama.

**Yang terlihat bila gagal:** Alert "Gagal masuk" dengan pesan "Email/No HP atau password salah.", "Nomor HP tidak terdaftar.", atau "Akun ini sedang dinonaktifkan. Hubungi pengelola.".

### Mendaftar (pelanggan baru)

1. Dari layar login, ketuk **Register**.
2. Isi **Nama Lengkap**.
3. Isi **No. HP** (8–15 angka).
4. Isi **Email**.
5. Isi **Password** (minimal 8 karakter) dan **Konfirmasi Password**.
6. Ketuk tombol daftar di bawah formulir.
7. Bila muncul pesan konfirmasi email diperlukan, buka tautan di email konfirmasi, lalu masuk kembali dari layar login.

## 4. Panduan per Fitur

Setiap panduan mengikuti pola yang sama: tujuan fitur, prasyarat, langkah bernomor (satu aksi per langkah), apa yang terlihat di layar, dan apa yang dilakukan bila gagal.

### 4.1 Dashboard

**Tujuan:** melihat ringkasan performa penjualan dan pesanan warung hari ini.  
**Prasyarat:** masuk sebagai admin.

1. Setelah berhasil masuk, layar **Dashboard** tampil secara otomatis.
2. Baca sapaan dan dua kartu ringkasan utama: **Total Pesanan** dan **Pendapatan Hari Ini**.
3. Baca tiga kartu rincian jenis order: **Dine-in**, **Take Away**, dan **Delivery**.
4. Baca seksi **Menu Terlaris** untuk melihat tiga menu dengan penjualan tertinggi hari ini.
5. Geser layar ke bawah untuk melihat seksi **Prediksi Permintaan Besok** (detail cara baca ada di sub-bagian 4.6).
6. Tarik layar ke bawah (*pull-to-refresh*) untuk memuat ulang data terbaru.
7. Untuk keluar akun, ketuk ikon keluar di kanan atas, lalu konfirmasi pada dialog **Yakin ingin keluar?**.

**Yang terlihat:** sapaan "Selamat datang, [nama]", dua kartu angka, tiga kartu jenis order, dan daftar menu terlaris.  
**Bila gagal:** bila belum ada transaksi hari ini, tampil tulisan "Belum ada data hari ini" (ini bukan error). Bila muncul Alert "Error", periksa koneksi internet perangkat.  
Screenshot: <img width="606" height="1081" alt="image" src="https://github.com/user-attachments/assets/70d801aa-ab78-48b8-9479-35ec0ace0350" />
 
<img width="606" height="1081" alt="image" src="https://github.com/user-attachments/assets/7bd8496e-9b59-4ce6-bafa-a08fde336c93" />

<img width="454" height="1077" alt="image" src="https://github.com/user-attachments/assets/ebc3bc51-4ab5-4291-a861-d3b11d159526" />

### 4.2 Menu

**Tujuan:** melihat daftar menu, mencari menu, menambah menu baru, mengubah data menu, serta menghapus atau menonaktifkan menu.  
**Prasyarat:** masuk sebagai admin.

**Melihat dan mencari menu:**
1. Ketuk tab **Menu** di bilah bawah — layar **Kelola Menu** tampil.
2. Ketik nama menu pada kolom **Cari menu...** untuk menyaring daftar.

**Menambah menu baru:**
1. Ketuk tombol **Tambah Menu**.
2. Isi **Nama Menu**.
3. Isi **Harga (Rp)** dengan angka (mis. `15000`).
4. Ketuk **Pilih foto dari galeri** (izinkan akses galeri bila diminta) atau tempel URL gambar.
5. Isi **Deskripsi** menu.
6. Pilih **Kategori**: **Produk**, **Minuman**, atau **Tambahan**.
7. Pilih **Ketersediaan**: **Tersedia** atau **Tidak Tersedia**.
8. Ketuk **Tambah Menu**, lalu ketuk **OK** pada pesan "Berhasil".

**Mengubah menu:**
1. Ketuk salah satu kartu menu pada daftar — layar **Detail Resep** tampil.
2. Ketuk baris **Nama Produk** atau **Harga Produk**.
3. Ubah isian sesuai kebutuhan, lalu ketuk **Simpan Perubahan**.
4. Untuk mengubah status stok, ketuk **Set Tidak Tersedia** atau **Set Tersedia**.

**Menghapus menu:**
1. Di layar **Detail Resep**, ketuk **Hapus Menu**, lalu ketuk **Hapus** pada dialog konfirmasi.
2. Bila muncul pesan "Tidak bisa dihapus" karena menu sudah pernah dipesan, ketuk **Nonaktifkan** untuk menyembunyikannya dari pelanggan.

**Yang terlihat:** daftar menu lengkap dengan gambar, nama, harga (format Rp), dan badge status **Tersedia** atau **Habis**.  
**Bila gagal:** pesan validasi "Nama menu wajib diisi", "Harga wajib diisi", atau "Harga harus berupa angka" — lengkapi formulir dengan benar. Tulisan "Belum ada menu" berarti tabel menu di database masih kosong.  
Screenshot: <img width="640" height="1386" alt="image" src="https://github.com/user-attachments/assets/8ce79c28-f123-433f-97b0-24fb4cfb14fc" />


### 4.3 Pesanan

**Tujuan:** melihat semua pesanan yang masuk, memeriksa isinya, dan memajukan status pesanan selangkah demi selangkah sampai selesai.  
**Prasyarat:** masuk sebagai admin; ada pesanan di tabel pesanan Supabase (bila belum ada, layar menampilkan "Tidak ada pesanan" — itu bukan error).

1. Ketuk tab **Pesanan** di bilah bawah (ikon `clipboard-outline`). Layar berjudul **Kelola Pesanan** tampil.
2. Pilih filter di baris atas: **Semua**, **Dine-in**, **Take Away**, atau **Delivery**. Daftar berubah mengikuti filter yang aktif (warna hijau gelap).
3. Baca tiap kartu pesanan: baris pertama nomor order (mis. `NBDUMMY20261105`), baris kedua waktu dan jenis order (mis. `08:00:00 • Delivery`), badge status di kanan (warna hijau muda untuk **Dalam Pengiriman** dan **Siap Diambil**, kuning untuk **Sedang Diproses**, merah muda untuk **Dalam Antrian**), dan total harga di kanan bawah (format Rp).
4. Ketuk satu kartu untuk membuka **Detail Pesanan**. Layar berjudul **Detail Pesanan** tampil: nomor order + badge status, waktu dan jenis order, alamat (dengan ikon lokasi, hanya bila pesanan Delivery), seksi **Item Pesanan** (tiap baris: `jumlah x`, nama menu, harga), dan baris **Total** di bawah garis pemisah.
5. Untuk memajukan status, ketuk tombol **Update → [status berikutnya]** di bawah. Muncul dialog **Update Status**: `Ubah status ke "[status berikutnya]"?` — ketuk **Update** untuk mengonfirmasi, atau **Batal** untuk membatalkan. Status di layar berubah setelah update berhasil.
6. Rantai status (selalu satu langkah maju, tidak bisa lompat): **Dalam Antrian → Sedang Diproses → Siap Diambil → Dalam Pengiriman → Selesai**. Bila pesanan sudah **Selesai**, tombol update tidak muncul — tidak ada status berikutnya.
7. Untuk memuat ulang daftar, tarik daftar ke bawah (*pull-to-refresh*).

**Yang terlihat:** badge status dan warna indikator berubah secara langsung setelah tombol Update dikonfirmasi.  
**Bila gagal:** (a) daftar kosong dengan tulisan "Tidak ada pesanan" — belum ada pesanan pada filter itu (coba filter **Semua**); (b) muncul Alert "Error" berisi pesan Supabase — periksa koneksi dan pastikan tabel pesanan bisa dibaca; (c) tombol update berputar lama — tunggu sampai selesai, jangan ketuk dua kali; bila gagal, Alert "Error" menampilkan pesannya.  
Screenshot: <img width="609" height="1072" alt="image" src="https://github.com/user-attachments/assets/0c7375a7-3a0e-4426-bda7-8225600e2145" />

<img width="609" height="1075" alt="image" src="https://github.com/user-attachments/assets/6ba9146a-e0e8-4cff-a696-66c57a0d95e8" />

### 4.4 Laporan

**Tujuan:** melihat rekapitulasi penjualan dan performa menu berdasarkan periode mingguan.  
**Prasyarat:** masuk sebagai admin.

1. Ketuk tab **Laporan** di bilah bawah — layar **Laporan Penjualan** tampil.
2. Ketuk kotak pemilih periode tanggal di bagian atas untuk berganti periode (berputar di antara 4 periode minggu terakhir).
3. Baca dua kartu ringkasan: **Total Transaksi** dan **Total Pendapatan**.
4. Baca seksi **Penjualan Berdasarkan Jenis Order** yang menampilkan grafik batang dan persentase masing-masing jenis order.
5. Geser ke bawah untuk membaca seksi **Menu Terlaris** pada periode yang dipilih.

**Yang terlihat:** pemilih tanggal periode aktif, dua kartu angka ringkasan, grafik batang jenis order, dan daftar menu terlaris.  
**Bila gagal:** tulisan "Belum ada data pada periode ini" berarti tidak ada transaksi yang tercatat pada rentang tanggal tersebut (bukan error). Bila muncul Alert "Error", periksa koneksi internet.  
Screenshot: <img width="607" height="1083" alt="image" src="https://github.com/user-attachments/assets/5cdbc2f7-f618-425f-8f63-1cd3702442e7" />


### 4.5 Pelanggan

**Tujuan:** melihat daftar data pelanggan yang terdaftar di aplikasi.  
**Prasyarat:** masuk sebagai admin.

Pada versi 1.0.0, layar daftar pelanggan (`KelolaPelangganScreen`) sudah tersedia di dalam proyek, namun tab **Pelanggan** disembunyikan dari bilah tab bawah admin (`href: null`). Layar ini **belum terjangkau dari navigasi aplikasi**.

### 4.6 Prediksi Permintaan (Fitur AI)

**Tujuan:** memperkirakan berapa porsi tiap menu yang akan terjual besok, supaya warung menyiapkan stok yang cukup tanpa banyak sisa.  
**Prasyarat:** tab Prediksi dari modul AI sudah diterapkan; data transaksi di Supabase sudah tercatat minimal 7 hari; APK yang dipakai adalah hasil build terbaru (bukan Expo Go).

1. Buka aplikasi dan masuk sebagai admin. Ketuk tab **Prediksi** di bilah bawah (ikon `analytics-outline`, di antara tab Laporan dan tab yang tersembunyi). Layar berjudul **Prediksi** tampil. (Seksi yang sama juga tampil di bagian bawah layar Dashboard.)
2. Pilih menu lewat chip di bagian atas. Daftar chip diambil dari tabel menu di Supabase (antara lain Nasi Bakar Teri, Es Teh Manis, Es Jeruk, dan Nasi Bakar Madu).
3. Baca angka prediksi: angka besar di tengah adalah prediksi besok dalam porsi (dibulatkan). Di bawahnya ada dua kotak statistik: **Baseline MA7** (rata-rata 7 hari terakhir, dalam porsi) dan **Selisih model (MAE)** (rata-rata selisih model pada data uji, dalam porsi, dibulatkan 1 desimal).
4. Baca baris **Sumber**: bila tertulis `Model TFLite (on-device)`, angka prediksi berasal dari model di perangkat. Bila tertulis `Estimasi sementara — MA7 (model TFLite tidak termuat di perangkat ini)`, angka yang ditampilkan adalah MA7 — model tidak termuat (di Expo Go/web, model tidak pernah termuat; di APK, model tidak termuat bila build-nya bermasalah).
5. Baca kotak hijau **Saran stok besok**: `"siapkan N porsi [nama menu]"` — `N` adalah prediksi yang dibulatkan ke atas.
6. Bila ingin memuat ulang, ketuk tombol hijau **Hitung ulang**.

**Yang terlihat bila data belum cukup:** bila transaksi menu itu baru tercatat kurang dari 7 hari, tampil pesan `"Belum cukup data untuk menu ini (baru N hari tercatat)..."` dan tombol **Hitung ulang**. Bila tidak ada penjualan menu itu dalam 7 hari terakhir, tampil `"Belum ada penjualan [nama menu] dalam 7 hari terakhir — prediksi belum bisa dihitung..."` (bukan angka 0 porsi).  
**Bila gagal:** (a) tab Prediksi tidak ada — file modul AI belum diterapkan pada build ini; (b) muncul pesan merah `"metrics.json belum ada di assets/ai/"` — file `metrics.json`/`model.tflite` tidak ditemukan di folder `assets/ai/` (periksa path: dari `src/lib/ai/`, yang benar adalah `../../../assets/ai/`); (c) label selalu `"Estimasi sementara — MA7"` di APK — model tidak termuat; periksa log dengan mencari baris `[forecast] model TFLite gagal dimuat:` dan pastikan `metro.config.js` memuat `assetExts: 'tflite'`.  
Screenshot: <img width="607" height="1083" alt="image" src="https://github.com/user-attachments/assets/5f669099-84e5-48c0-93db-d9ead847d971" />


### 4.7 Memesan (Peran Pelanggan)

**Tujuan:** memesan menu nasi bakar dari HP dan memantau status pengerjaan pesanan.  
**Prasyarat:** masuk menggunakan akun berstatus pelanggan.

1. Ketuk tab **Menu** di bilah bawah.
2. Ketuk tombol **Tambah** pada menu yang diinginkan, atau ketuk kartu menu lalu ketuk **Tambah ke Keranjang**.
3. Ketuk tab **Keranjang** di bilah bawah.
4. Atur jumlah porsi menggunakan tombol `+` / `-`, lalu isi **Catatan pesanan** bila diperlukan.
5. Ketuk **Lanjut ke Jenis Order**.
6. Pilih jenis order: **Dine-in**, **Take Away**, atau **Delivery**.
7. Bila memilih **Delivery**, ketuk **Pilih alamat pengiriman** untuk menentukan lokasi antar.
8. Pilih **Metode Pembayaran**: **Cash**, **Transfer Bank**, atau **QRIS**.
9. Ketuk **Buat Pesanan**, lalu ketuk **Ya, Buat Pesanan** pada dialog konfirmasi.
10. Untuk memantau status pesanan, ketuk tab **Pesanan** di bilah bawah, lalu ketuk kartu pesanan yang aktif.
11. Untuk membatalkan pesanan (hanya tersedia saat status masih **Dalam Antrian**), ketuk **Batalkan Pesanan**, pilih alasan pembatalan, lalu ketuk **Ya, Batalkan**.

**Yang terlihat:** rincian item di keranjang, ringkasan biaya pada layar checkout, dan kartu riwayat pesanan dengan badge status terkini.  
**Bila gagal:** pesan "Keranjang kosong" — pilih minimal satu menu terlebih dahulu. Alert "Gagal" saat membuat pesanan — periksa koneksi internet perangkat.  

### 4.8 Mengantar (Peran Kurir)

**Tujuan:** mengambil pesanan delivery yang siap kirim, memperbarui status pengantaran, dan mengatur ketersediaan kurir.  
**Prasyarat:** masuk menggunakan akun berstatus kurir.

1. Pada layar utama **Pesanan Saya**, pilih tab status: antrian, proses, atau **Dlm Perjalanan**.
2. Ketuk **Lihat Detail & Tindakan** pada kartu pesanan yang akan diambil.
3. Ketuk tombol **Ambil**, lalu konfirmasi pada dialog yang muncul.
4. Saat mulai menuju lokasi pelanggan, ketuk **Mulai Antar**, lalu konfirmasi.
5. Setelah pesanan diterima pelanggan, ketuk **Selesaikan**, lalu konfirmasi.
6. Ketuk tab **Riwayat** di bilah bawah untuk melihat daftar pengantaran yang telah selesai.
7. Untuk mengubah status aktif, ketuk tab **Profil**, ketuk **Status kurir**, pilih status ketersediaan, lalu ketuk **Simpan Status**.

**Yang terlihat:** daftar tugas pengantaran sesuai tab status dan riwayat pengantaran yang sudah selesai.  
**Bila gagal:** tulisan "Belum ada pesanan..." menandakan tidak ada tugas pengantaran pada tab tersebut (bukan error).  

## 5. Troubleshooting

Perbaikan yang belum dicoba langsung di perangkat ditandai "(belum teruji)".

| Gejala | Penyebab yang paling mungkin | Perbaikan |
|---|---|---|
| Login gagal: Alert "Gagal masuk" / "Email/No HP atau password salah." | Salah ketik; email belum dikonfirmasi; akun dinonaktifkan | Periksa ejaan email (huruf kecil) dan password; bila baru mendaftar, konfirmasi email dulu (cek inbox + spam); bila akun dinonaktifkan, hubungi pengelola — pesannya `"Akun ini sedang dinonaktifkan. Hubungi pengelola."` |
| Kotak amber "Email belum dikonfirmasi" di layar login | Akun dibuat tapi tautan konfirmasi belum diklik | Buka email konfirmasi dari Supabase (periksa folder spam) atau ketuk **Kirim ulang email konfirmasi** di kotak yang sama (belum teruji) |
| Label prediksi selalu "Estimasi sementara — MA7" | Expo Go/web tidak menjalankan TFLite; atau model tidak termuat di APK | Uji di development build / APK terbaru (bukan Expo Go). Diagnosis dari log: cari baris `[forecast] model TFLite gagal dimuat:`; periksa `metro.config.js` punya baris `assetExts` `'tflite'`. Jangan klaim TFLite bila labelnya MA7. |
| Pesan "Belum cukup data untuk menu ini (baru N hari tercatat)..." | Transaksi menu itu tercatat kurang dari 7 hari | Tambah transaksi (pesanan nyata atau import) sampai minimal 7 hari; lalu ketuk **Hitung ulang** |
| Pesan merah "metrics.json belum ada di assets/ai/" | File model/metrics tidak ditemukan (path salah atau belum disalin) | Periksa folder `assets/ai/` berisi `model.tflite` + `metrics.json`; path `require` yang benar dari `src/lib/ai/` adalah `../../../assets/ai/` |
| Aplikasi stuck / tidak bisa memuat (dev build, BlueStacks) | Metro tidak terjangkau dari emulator | Jalankan `adb reverse tcp:8081 tcp:8081`, lalu reload. Catatan: APK preview **TIDAK** butuh Metro — bila APK preview juga stuck, penyebabnya bukan Metro. |
| Dashboard/Laporan menampilkan 0 atau "Belum ada data hari ini" | Belum ada transaksi pada hari/periode itu — **BUKAN** error | Periksa tanggal + data di tabel pesanan Supabase. Jangan mengisi angka dummy untuk menutupi layar kosong. |
| Tombol "Demo Admin (tanpa autentikasi)" tidak ada di APK | Tombol itu hanya ada di development build (`__DEV__`) | Itu normal — tombol demo bukan bagian aplikasi rilis. Masuklah dengan email + password admin, atau Google. |
| "Profil akun tidak ditemukan." atau "Nomor HP tidak terdaftar." saat login | Data profil di database tidak cocok dengan akun autentikasi, atau akses tabel ditolak sebelum login | Masuk memakai **Email** dan password, atau hubungi pengelola untuk memeriksa data akun (belum teruji) |

## 6. FAQ

**Apakah aplikasi butuh internet?**  
Data pesanan, laporan, dan login butuh koneksi ke server (Supabase). Fitur prediksi *on-device* tetap jalan tanpa internet bila model sudah termuat — tapi angka prediksinya dihitung dari data transaksi yang diambil dari server.

**Siapa saja yang bisa memakai aplikasi ini?**  
Tiga peran: **admin** (mengelola menu, pesanan, laporan, prediksi), **pelanggan** (memesan dari HP), dan **kurir** (mengantar pesanan). Peran ditentukan saat akun dibuat; semua peran masuk lewat layar login yang sama, lalu diarahkan otomatis sesuai perannya.

**Di mana data saya disimpan?**  
Di Supabase (database dan autentikasi). Aplikasi tidak menyimpan password pengguna di perangkat.

**Bagaimana cara memperbarui aplikasi?**  
Instal APK/AAB versi baru (versi = `versionName` di `app.json`). Sampai panduan ini ditulis, belum ada pembaruan otomatis (*Over-The-Air* / EAS Update) yang disiapkan.

## 7. Changelog

| Versi | Tanggal | Perubahan |
|---|---|---|
| 1.0.0 | 11 Nov 2026 | Rilis awal: Dashboard, Menu, Pesanan, Laporan, login Google, dan tab Prediksi (Fitur AI) |
| 1.0.0 | 16 Des 2026 | Struktur user guide diselaraskan dengan template modul Pertemuan 13; melengkapi panduan fitur per peran, tabel troubleshooting, dan FAQ |
