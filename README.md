# 🏍️ Bengkel Bintang Uli Motor — Digital Workshop Platform

Aplikasi web resmi **Bengkel Bintang Uli Motor** berbasis Next.js (App Router) + Prisma SQLite untuk manajemen layanan bengkel, katalog spare part per tipe motor, antrean booking servis, meja kasir & nota digital (PDF / QR Code), stok gudang, serta buku kinerja mingguan karyawan.

---

### ✨ Fitur Utama

1. **Pelanggan & Pengunjung:**
   * **Katalog Sparepart Interaktif:** Pemilihan bertahap (`Merek Motor` ➔ `Transmisi` ➔ `Tipe Motor` ➔ `Sparepart`), lengkap dengan informasi letak komponen pada motor (*"Bagian Mananya Motor?"*), estimasi pasang, dan interval ganti.
   * **Booking Servis & Peta Lokasi Bengkel:** Penjadwalan servis online, status antrean *real-time*, dan peta lokasi bengkel.
   * **Nota Digital & Masukan Pelanggan:** Akses nota transaksi lewat QR Code serta form masukan & rating layanan.

2. **Kasir Meja Depan (`/dashboard/cashier`):**
   * **Catat Transaksi & Nota (PDF / QR):** Mode terpadu **Belanja Barang** (margin `Umum +20%` vs `Sesama Bengkel +10%`) dan **Service & Pasang Barang** (otomatis masuk ke buku kinerja mekanik harian), pembayaran **Tunai** (kalkulator kembalian/kekurangan Rupiah) & **QRIS**, serta cetak PDF / scan QR nota.
   * **Stok Barang & History Penjualan 1 Hari:** Pemantauan stok fisik rak, laporan ke Admin, detail komponen motor, dan rekap penjualan harian.
   * **Buku Pekerjaan Harian & Mingguan Karyawan:** Pencatatan pekerjaan harian & barang terpasang per karyawan (aturan harian `Asia/Jakarta` — hari lewat tertutup otomatis, minggu di-ACC Admin terkunci).

3. **Pemilik / Admin (`/dashboard/admin`):**
   * **Kontrol Stok & Keranjang Restock:** Konfirmasi laporan stok kasir, manajemen daftar belanja restock (ekspor spreadsheet `.csv`), dan konfirmasi kedatangan barang.
   * **Buku Pekerjaan Mingguan (Senin–Minggu):** Menetapkan biaya jasa per pekerjaan, penyesuaian bonus/kasbon mingguan, dan **ACC & Bayar Gaji Mingguan** (penguncian per minggu).
   * **Rekap Shift & Masukan Pelanggan.**

---

### 🚀 Cara Menjalankan Website di Komputer Lokal

1. **Salin template environment:**
   ```bash
   cp .env.example .env
   ```
   *(Sesuaikan `JWT_SECRET` dan konfigurasi lokal Anda di `.env`.)*

2. **Install dependency:**
   ```bash
   npm install
   ```

3. **Siapkan database lokal (SQLite + data demo):**
   ```bash
   npx prisma generate
   npx prisma db push
   npx tsx prisma/seed.ts
   ```

4. **Jalankan server development:**
   ```bash
   npm run dev
   ```
   Buka `http://localhost:3000` di browser.

---

### 📂 Panduan & Arsip Konsep

Dokumen arsitektur dan catatan pengembangan tersimpan pada folder [`konsepMD/`](./konsepMD/README.md).
