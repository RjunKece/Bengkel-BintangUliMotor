# 🛠️ 05. TATA PENGERJAAN HARIAN (SOP), STANDAR UI/UX, & MAINTENANCE SISTEM
## Bengkel Bintang Uli Motor (Pelanggan • Kasir • Mekanik • Admin/Pemilik)

> **Rujukan Pondasi:** [00_KESEPAKATAN_KERJA.md](file:///d:/laragon/www/WebsiteBengkel/konsepMD/00_KESEPAKATAN_KERJA.md) • [12_EKSEKUSI_AKTOR_KASIR_TERPADU.md](file:///d:/laragon/www/WebsiteBengkel/konsepMD/12_EKSEKUSI_AKTOR_KASIR_TERPADU.md) • [README Folder](file:///d:/laragon/www/WebsiteBengkel/konsepMD/Alur_Fitur_Logika_dan_Tata_Pengerjaan/README.md)

---

## 1. Tata Pengerjaan Operasional Bengkel Harian (SOP Jam 08.00 – 17.00 WIB)

### 🌅 Pagi Hari — Persiapan Buka Bengkel (08.00 WIB)
1. **Kasir (Meja Depan):**
   - Login ke `/dashboard/cashier`, cek notifikasi pesanan onderdil (`NEW_ORDER`) dan booking pagi (`NEW_BOOKING`).
   - Konfirmasi jadwal booking pelanggan (`requested` → `confirmed`) dan tugaskan ke **Mekanik** yang siap (`workerId`).
2. **Mekanik (Area Pit Stop):**
   - Login ke `/dashboard/worker`, periksa antrean SPK masuk di `/dashboard/worker/bookings`.
   - Aktifkan status lift hidrolik di `WorkerPitControl`.
3. **Admin / Pemilik (Bapak):**
   - Login ke `/dashboard/admin`, pantau Peringatan Stok Menipis & Laporan Kendala Bengkel (`WORKER_REPORT`) dari kemarin.

### ⚙️ Siang Hari — Operasional Servis & Penjualan Berjalan
1. **Pelanggan Beli Onderdil Online:**
   - Notifikasi masuk ke **Kasir** → Kasir mengecek rak, menekan `confirmed` → `processing` → `ready` (Pelanggan langsung melihat `SIAP DIAMBIL DI TOKO` di `/account/orders`).
   - Saat pelanggan tiba di bengkel dan membayar, Kasir menekan `completed`.
2. **Pelanggan Beli Langsung di Meja Kasir (Walk-in):**
   - **Kasir** mencatat transaksi melalui POS Walk-In (`/dashboard/cashier/pos`) — stok otomatis terpotong.
3. **Pelanggan Servis Motor:**
   - **Mekanik** memencet **Mulai Kerjakan di Pit** (`/dashboard/worker/bookings`) → mencatat tindakan & onderdil terpasang di `/dashboard/worker/input` → klik **Kirim ke Kasir untuk Validasi** (`submitted`).
   - **Kasir** memeriksa daftar onderdil & tindakan di `/dashboard/cashier/validation` → klik **Validasi** lalu selesaikan pembayaran pelanggan.
4. **Kendala Alat / Stok Habis Mendadak:**
   - **Mekanik** mengirim laporan di `/dashboard/worker/reports/new` → **Admin (Pemilik)** menerima laporan & mengatur kulakan di `/dashboard/admin/procurement`.

### 🌇 Sore Hari — Tutup Bengkel & Setoran Shift (17.00 WIB)
1. **Mekanik:** Pastikan seluruh pekerjaan hari ini sudah dikirim (`submitted`) dan tidak ada motor tertinggal tanpa status jelas.
2. **Kasir:** Pastikan seluruh pesanan `ready` yang sudah diambil ditandai `completed`, log kerja harian montir terverifikasi, lalu tutup shift harian.
3. **Admin / Pemilik:** Buka `/dashboard/admin`, tinjau rekap omzet di **Rekap Sore Tutup Bengkel (1-Klik ke WA)**, periksa kinerja montir di `/dashboard/admin/recap`, lalu kirim laporan harian ke WhatsApp.

---

## 2. Tata Pengerjaan Teknis untuk Pengembang (Coding & UI/UX Rules)

1. **Konsistensi Tema Tunggal (*Single Warm Automotive Palette*):**
   - Seluruh halaman publik, Pelanggan, Mekanik, **Kasir**, dan **Admin** wajib menggunakan token dari [src/app/globals.css](file:///d:/laragon/www/WebsiteBengkel/src/app/globals.css) (`classic-card`, `bg-surface`, `border-border`, `text-foreground`, `text-muted`, `btn-primary`, `btn-secondary`, `badge-*`).
   - Dilarang keras memakai `bg-slate-900`, `bg-slate-950`, `border-slate-800`, atau `text-slate-400`.
2. **Prinsip Pembagian Kewenangan:**
   - **Kasir** tidak boleh mengedit harga barang, menghapus produk, atau mengakses manajemen user/kulakan Pemilik.
   - **Mekanik** tidak boleh mengubah harga atau memvalidasi catatan kerjanya sendiri.
3. **Penjagaan Sesi & Anti-Hydration Mismatch:**
   - Halaman privat selalu memakai `verifySession()` + `redirect()` (bukan `return null`), tanggal dari server diformat konsisten ke WIB (UTC+7), dan `CartContext.addItem(...)` selalu membawa `motorcycleIds: string[]`.

---

## 3. Tata Cara Menjalankan & Pemeliharaan Sistem

1. **Konfigurasi & Akun Pengujian:** Lihat [.env](file:///d:/laragon/www/WebsiteBengkel/.env) dan template [.env.example](file:///d:/laragon/www/WebsiteBengkel/.env.example).
2. **Menjalankan Server Pengembangan:**
   ```powershell
   npm run dev
   ```
   Akses di `http://localhost:3000`. Jika terjadi error cache chunk Turbopack pada Windows, hapus folder `.next` lalu jalankan ulang `npm run dev`.
3. **Pemeriksaan TypeScript Sebelum Rilis:**
   ```powershell
   npx tsc --noEmit
   ```
4. **Backup & Sinkronisasi Database SQLite (`prisma/dev.db`):**
   - Salin `prisma/dev.db` sebagai cadangan sebelum mengubah skema.
   - Terapkan perubahan skema: `npx prisma db push` lalu `npx prisma generate`.
