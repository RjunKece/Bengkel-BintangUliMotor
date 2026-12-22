# 🏗️ 01. ARSITEKTUR & PANDUAN SISTEM
## Penjelasan Struktur Website Versi Ramah Pemula

Dokumen ini menjelaskan "jeroan" website ini dengan bahasa sederhana, agar kamu tahu letak dan fungsi masing-masing komponen tanpa harus pusing dengan istilah teknis.

---

### 1. Anatomi Sederhana Proyek Ini

Jika dianalogikan dengan bangunan bengkel fisik:
* **Frontend (`src/app/` & `src/components/`)** = **Ruang Depan & Showroom Bengkel**.  
  Ini bagian yang dilihat, disentuh, dan dinikmati pelanggan (etalase sparepart, meja resepsionis untuk booking servis, tombol ganti tema klasik/modern).
* **Backend API (`src/app/api/`)** = **Mekanisme Pelayanan di Belakang Layar**.  
  Ini pipa yang memproses pesanan, menghitung total belanjaan, mengecek kecocokan sparepart dengan tipe motor, dan mengamankan kunci login.
* **Database (`prisma/` & SQLite)** = **Buku Catatan & Lemari Arsip Bengkel**.  
  Tempat menyimpan data siapa saja pembelinya, berapa sisa oli dan kampas rem di gudang, motor apa saja yang sedang diservis, serta riwayat pembayaran.
* **Middleware (`src/middleware.ts`)** = **Satpam Pintu Masuk**.  
  Memastikan hanya Mekanik yang bisa masuk ke ruang kerja mekanik, dan hanya Admin/Bapak yang bisa membuka laci kasir & laporan keuangan bengkel.

---

### 2. Tiga Peran Pengguna (Role) di Website Ini

Sistem ini membedakan hak akses menjadi 3 orang:

```text
               ┌────────────────────────────────────────────────────────┐
               │           BINTANG ULI MOTOR DIGITAL PLATFORM           │
               └────────────────────────────────────────────────────────┘
                                           │
         ┌─────────────────────────────────┼─────────────────────────────────┐
         ▼                                 ▼                                 ▼
   [ 1. PELANGGAN / BUYER ]       [ 2. MEKANIK / WORKER ]           [ 3. ADMIN / KASIR ]
   - Lihat & Beli Sparepart       - Cek Antrean Servis Motor        - Lihat Rekap Omzet Bengkel
   - Booking Waktu Servis         - Catat Pengerjaan Servis         - Atur Stok Suku Cadang
   - Cek Riwayat Motor Sendiri    - Buat Laporan Fisik Motor        - Tambah/Hapus Data User
   - Mode Tampilan Ramah Lansia   - Ajukan Kebutuhan Onderdil       - Kasir Pesanan Langsung (Offline)
```

---

### 3. Alur Bisnis Nyata yang Terhubung di Web Ini

#### A. Alur Pemilihan Sparepart (Anti Salah Beli)
Biar pembeli tidak salah beli onderdil yang tidak cocok dengan motornya:
1. Pembeli memilih **Merek Motor** (contoh: Honda).
2. Pembeli memilih **Transmisi** (contoh: Matic).
3. Pembeli memilih **Tipe Motor** (contoh: Beat FI).
4. Website **hanya menampilkan sparepart yang cocok** untuk motor tersebut.

#### B. Alur Booking Servis
1. Pembeli mengisi nama, motor, keluhan, dan tanggal booking di web.
2. Data tersimpan ke sistem.
3. Mekanik melihat antrean servis di dashboard-nya.
4. Mekanik mengerjakan servis dan menginput laporan pekerjaan digital.

---

### 4. Peta Folder Kodingan Utama

| Folder / File | Fungsi Sederhana |
| :--- | :--- |
| `src/app/` | Seluruh halaman website (halaman depan, booking, katalog, login, dll.) |
| `src/app/(auth)/` | Halaman login dan register akun |
| `src/app/dashboard/` | Halaman khusus Admin dan Mekanik |
| `src/components/` | Potongan komponen yang dipakai berulang kali (Navbar, Footer, Peta Bengkel, Tombol) |
| `src/context/` | Memori sementara website (misal: isi keranjang belanjaan, tema gelap/terang/klasik) |
| `prisma/schema.prisma` | Cetak biru bentuk tabel database (User, Produk, Booking, Order) |
| `konsepMD/` | Tempat semua catatan, panduan, dan rencana kerja kita tersimpan rapi |

