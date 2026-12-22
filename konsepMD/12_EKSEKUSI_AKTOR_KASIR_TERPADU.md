# 💳 12. BLUEPRINT EKSEKUSI AKTOR KASIR TERPADU & RESTRUKTURISASI WEWENANG ANTAR-AKTOR
## Bengkel Bintang Uli Motor — Pemisahan Operasional Meja Depan (*Cashier*) vs Manajemen Pemilik (*Admin*) vs Montir (*Worker*)

> **Landasan & Dokumen Rujukan Wajib:**
> Sebelum mengeksekusi dokumen ini, pastikan merujuk pada seluruh dokumen pondasi sebelumnya:
> 1. [00_KESEPAKATAN_KERJA.md](file:///d:/laragon/www/WebsiteBengkel/konsepMD/00_KESEPAKATAN_KERJA.md) — Komitmen kerja bertahap & dedikasi usaha bengkel Bapak.
> 2. [01_ARSITEKTUR_DAN_PANDUAN_SISTEM.md](file:///d:/laragon/www/WebsiteBengkel/konsepMD/01_ARSITEKTUR_DAN_PANDUAN_SISTEM.md) — Struktur aplikasi & pembagian role awal.
> 3. [02_ROADMAP_PENGEMBANGAN_CICILAN.md](file:///d:/laragon/www/WebsiteBengkel/konsepMD/02_ROADMAP_PENGEMBANGAN_CICILAN.md) — Peta eksekusi bertahap.
> 4. [03_KAMUS_ISTILAH_BENGKEL_IT.md](file:///d:/laragon/www/WebsiteBengkel/konsepMD/03_KAMUS_ISTILAH_BENGKEL_IT.md) — Kamus istilah bengkel ↔ IT.
> 5. [04_EKSEKUSI_PENYEMPURNAAN_MASTER.md](file:///d:/laragon/www/WebsiteBengkel/konsepMD/04_EKSEKUSI_PENYEMPURNAAN_MASTER.md) — Fitur unggulan (SOS, Buku Servis, Rekap Sore).
> 6. [05_EKSEKUSI_BERANDA_OTOMOTIF_MAKSIMAL.md](file:///d:/laragon/www/WebsiteBengkel/konsepMD/05_EKSEKUSI_BERANDA_OTOMOTIF_MAKSIMAL.md) — Beranda otomotif & Pit Stop Monitor.
> 7. [06_EKSEKUSI_SPAREPART_RAMAH_AWAM.md](file:///d:/laragon/www/WebsiteBengkel/konsepMD/06_EKSEKUSI_SPAREPART_RAMAH_AWAM.md) — Katalog onderdil ramah pengguna awam.
> 8. [07_EKSEKUSI_PROFILE_PESANAN_NOTIFIKASI.md](file:///d:/laragon/www/WebsiteBengkel/konsepMD/07_EKSEKUSI_PROFILE_PESANAN_NOTIFIKASI.md) — Profil aktor, pesanan saya, & pusat notifikasi.
> 9. [08_EKSEKUSI_LOKASI_GOOGLE_MAPS_PROFIL_BISNIS.md](file:///d:/laragon/www/WebsiteBengkel/konsepMD/08_EKSEKUSI_LOKASI_GOOGLE_MAPS_PROFIL_BISNIS.md) — Integrasi Google Maps presisi & profil bisnis.
> 10. [09_EKSEKUSI_SPAREPART_IMMERSIVE_DAN_PESANAN_SEMPURNA.md](file:///d:/laragon/www/WebsiteBengkel/konsepMD/09_EKSEKUSI_SPAREPART_IMMERSIVE_DAN_PESANAN_SEMPURNA.md) — Peningkatan fitur sparepart & pesanan pelanggan.
> 11. [10_EKSEKUSI_REVAMP_FITUR_PEKERJA_MEKANIK.md](file:///d:/laragon/www/WebsiteBengkel/konsepMD/10_EKSEKUSI_REVAMP_FITUR_PEKERJA_MEKANIK.md) — Revitalisasi penuh 5 halaman aktor Pekerja/Mekanik.
> 12. [11_ANALISIS_UI_UX_DAN_LOGIKA_SISTEM.md](file:///d:/laragon/www/WebsiteBengkel/konsepMD/Update%20Web%20personalisasi%20dan%20maksimal%20serta%20efisiensi%20aktor/11_ANALISIS_UI_UX_DAN_LOGIKA_SISTEM.md) — Audit UI/UX & logika sistem profesional.
> 13. Folder [Alur_Fitur_Logika_dan_Tata_Pengerjaan](file:///d:/laragon/www/WebsiteBengkel/konsepMD/Alur_Fitur_Logika_dan_Tata_Pengerjaan/README.md) & Arsip PRD ([PRD_Auth_Account_Role.md](file:///d:/laragon/www/WebsiteBengkel/konsepMD/arsip_prd/PRD_Auth_Account_Role.md)).

---

## 🎯 1. MENGAPA AKTOR KASIR (`cashier`) WAJIB DIPISAH DARI ADMIN?

Selama ini, peran **`admin`** memikul dua beban kerja yang bertolak belakang:
1. **Kerja Taktis Meja Depan (*Front-Desk / POS*):** Melayani pembeli walk-in yang beli 1 buah busi/oli, mengonfirmasi pesanan online agar disiapkan di rak, menyambut motor servis yang baru datang, membagi antrean ke montir, menerima uang tunai/QRIS, dan mengecek log suku cadang montir setiap selesai servis.
2. **Kerja Strategis Pemilik (*Owner / Admin*):** Mengatur harga jual & batas stok gudang, mengevaluasi performa/komisi montir mingguan, mengurus kulakan ke distributor, mengelola akun staf, dan menindaklanjuti kerusakan alat/fasilitas bengkel.

**Dampak Bila Tidak Dipisah:**
- Pemilik (Bapak) kewalahan membuka terlalu banyak menu operasional harian yang seharusnya dikerjakan staf Kasir meja depan.
- Jika staf kasir diberi akun `admin` agar bisa melayani POS/nota, kasir ikut memiliki akses mengubah harga produk, menghapus/membuat akun user, melihat audit pemilik, hingga memanipulasi stok gudang — **sangat berisiko dari sisi kontrol keuangan & keamanan**.

Dengan hadirnya aktor **`cashier` (Kasir Meja Depan)**, alur bengkel menjadi sangat profesional, aman, dan efisien:
> **Pelanggan ↔ Kasir (Penerima Order, POS Walk-in, & Pembagi Antrean) ↔ Mekanik (Eksekutor Servis di Pit) ↔ Admin / Pemilik (Kontrol Harga, Stok, Kulakan, Rekap, & Audit).**

---

## 🧭 2. REALOKASI FITUR: PEMINDAHAN & PENYESUAIAN WEWENANG (ADMIN ➔ KASIR ➔ PEKERJA)

### 2.1 Fitur Admin yang Dipindahkan ke Kasir (Karena Tidak Efisien Dipegang Pemilik)
| Fitur Lama di Admin | Status Baru | Penjelasan Efisiensi & Alasan Logis |
| :--- | :--- | :--- |
| **`/dashboard/admin/assisted-order`** (POS Walk-In) | **Pindah ke `/dashboard/cashier/pos`** | Transaksi tunai/QRIS pelanggan yang datang langsung membeli barang adalah tugas inti Kasir meja depan, bukan tugas strategis Admin/Pemilik. |
| **`/dashboard/admin/orders`** (Proses Order Harian) | **Operasional di `/dashboard/cashier/orders`** *(Admin hanya Pantau Read-Only & Audit)* | Kasir yang mengecek barang di rak, menekan `confirmed → processing → ready → completed`, menerima bayar, dan menyerahkan nota ke pembeli. |
| **`/dashboard/admin/bookings`** (Terima & Bagi Antrean Harian) | **Operasional di `/dashboard/cashier/bookings`** *(Admin cukup Ringkasan)* | Saat pelanggan booking atau datang servis, Kasir yang mengonfirmasi jadwal (`confirmed`) dan membagi tugas ke montir (`workerId`). |
| **`/dashboard/admin/validation`** (Verifikasi Nota Harian Montir) | **Verifikasi Harian di `/dashboard/cashier/validation`** *(Admin punya Kontrol Audit & Override)* | Kasir memeriksa kecocokan suku cadang (`partsUsed`) yang dipasang montir sebelum membuat tagihan nota gabungan ke pelanggan; bila dicurigai bermasalah, Kasir atau Admin dapat menolak (`rejected`). |

### 2.2 Fitur Inti yang Tetap & Dipertajam di Admin / Pemilik (`/dashboard/admin/*`)
Setelah bebas dari pekerjaan klik kasir harian, menu Admin menjadi **ramping, fokus, dan strategis**:
1. **Control Center Eksekutif (`/dashboard/admin`):**
   - Grafik/kartu ringkas Omzet Hari Ini & Minggu Ini, Status Tutup Kasir Harian (`CashierClosing`), Smart Stock Alert, dan Daftar Kendala Bengkel Mendesak.
2. **Gudang, Harga Master, & Database Motor (`/dashboard/admin/inventory` & `/vehicles`):**
   - Hanya Admin yang berhak **menambah produk baru, mengubah harga jual, mengubah batas minimum stok, serta menyesuaikan stok manual**. Kasir hanya melihat harga & stok *read-only* di layar POS sehingga harga tidak bisa dimainkan sepihak.
3. **Pengadaan & Kulakan ke Distributor (`/dashboard/admin/procurement`):**
   - Pemilik menerima pengajuan barang habis dari Kasir/Mekanik dan mengeksekusi belanja ke distributor (`PurchasePlan`).
4. **Rekap Kinerja & Komisi Mekanik + Laporan Kendala (`/dashboard/admin/recap` & `/reports`):**
   - Pemilik melihat akumulasi unit motor & jam kerja montir yang sudah divalidasi, serta menindaklanjuti laporan alat/kompresor rusak dari Mekanik (`Report`).
5. **User Management & Audit Log (`/dashboard/admin/users`):**
   - Pemilik mengelola akun `cashier`, `worker`, dan `admin` lain, serta memeriksa jejak aktivitas (`AuditLog`) bila ada selisih stok atau pembatalan nota.
6. **Pantauan Read-Only Transaksi (`/dashboard/admin/orders` & `/bookings`):**
   - Tetap tersedia sebagai layar pantau/audit pemilik untuk melihat riwayat transaksi atau melakukan pembatalan khusus (*override*), tanpa harus mengoperasikan meja depan setiap menit.

---

## 🔄 3. SINKRONISASI LOGIKA LINTAS 3 AKTOR (KASIR ↔ PEKERJA ↔ ADMIN)

### 3.1 Alur Servis Terintegrasi (Booking → Mekanik → Kasir → Pembayaran → Rekap Admin)
```mermaid
sequenceDiagram
    participant Pelanggan
    participant Kasir as Kasir (/dashboard/cashier)
    participant Mekanik as Pekerja (/dashboard/worker)
    participant Admin as Pemilik (/dashboard/admin)

    Pelanggan->>Kasir: Booking Servis / Datang Langsung
    Kasir->>Mekanik: Konfirmasi & Tugaskan Mekanik (workerId)
    Note over Mekanik: Notifikasi BOOKING_ASSIGNED masuk
    Mekanik->>Mekanik: Klik "Mulai Kerjakan di Pit" (status: in_progress)
    Mekanik->>Kasir: Isi Input Pekerjaan + Suku Cadang (status: submitted)
    Note over Kasir: Notifikasi WORK_SUBMITTED masuk ke Kasir!
    Kasir->>Kasir: Validasi Pekerjaan & Terbitkan Tagihan Nota Gabungan (Jasa + Sparepart)
    Kasir-->>Pelanggan: Pelanggan Bayar Tunai / QRIS & Ambil Motor (completed)
    Kasir->>Admin: Tekan "Tutup Kasir & Setor Shift" jam 17.00
    Admin->>Admin: Pantau Omzet, Rekap Komisi Montir, & Stok Terpotong
```

### 3.2 Perubahan Logika Wajib pada Masing-Masing Aktor

#### A. Pada Aktor Kasir (`role: 'cashier'` — `/dashboard/cashier/*`)
1. **Menu Navigasi Kasir (Maksimal 6 Menu Fokus Cepat):**
   - `Beranda Kasir` (`/dashboard/cashier`): 4 kartu tugas hari ini (*Order Baru*, *Booking Baru*, *Nota Servis Menunggu Tagihan*, *Total Uang Masuk Shift*) + tombol raksasa **POS Walk-In** & **Tutup Shift 17:00**.
   - `Kasir Cepat (POS)` (`/dashboard/cashier/pos`): Mencatat pembelian sparepart walk-in **DAN** mampu menggabungkan tagihan jasa servis mekanik ke dalam satu nota tunai/QRIS!
   - `Pesanan Onderdil` (`/dashboard/cashier/orders`): Memproses pesanan online dari `pending` → `confirmed` → `processing` → `ready` → `completed` + kirim WA "Barang Siap Diambil".
   - `Antrean Servis` (`/dashboard/cashier/bookings`): Mengonfirmasi booking masuk dan menugaskan ke `workerId` yang sedang luang di Pit Stop.
   - `Verifikasi Kerja` (`/dashboard/cashier/validation`): Mengecek laporan `WorkLog (submitted)` dari montir sebelum ditagihkan ke pelanggan (memastikan `partsUsed` benar & mengurangi stok fisik).
   - `Notifikasi` (`/dashboard/cashier/notifications`): Menerima notifikasi `NEW_ORDER`, `NEW_BOOKING`, `WORK_SUBMITTED`, dan `STOCK_EMPTY_REQUEST`.
2. **Pembatasan Ketat Keamanan Kasir:**
   - Dilarang mengakses `/dashboard/admin/inventory` (edit harga/stok), `/dashboard/admin/users`, `/dashboard/admin/procurement`, atau `/dashboard/admin/recap`.
   - Tidak boleh membatalkan pesanan yang sudah `completed` tanpa persetujuan Admin (atau setiap pembatalan otomatis masuk notifikasi peringatan `high` ke Admin + `AuditLog`).

#### B. Penyesuaian Logika pada Aktor Pekerja / Mekanik (`role: 'worker'`)
1. **Sasaran Notifikasi `WORK_SUBMITTED`:**
   - Saat montir mengirim pekerjaan di `/dashboard/worker/input` (`POST /api/worker/work-logs` dan `PATCH /api/worker/work-logs`), notifikasi utama diarahkan ke semua user ber-role **`cashier`** (`targetUrl: '/dashboard/cashier/validation'`) agar Kasir langsung menagih pelanggan di meja depan! *(Admin tetap bisa memantau rekapnya).*
2. **Penugasan dari Kasir:**
   - Ketika Kasir mengisi `workerId` via `PATCH /api/cashier/bookings`, montir otomatis mendapat notifikasi `BOOKING_ASSIGNED` lengkap dengan keluhan motor.
3. **Laporan Kendala Tetap ke Admin + Tembusan Kasir untuk Stok Rak:**
   - Laporan alat/mesin/kompresor rusak (`POST /api/worker/reports`) tetap ditujukan ke **`admin`** (karena urusan belanja aset/perbaikan bengkel oleh Bapak).
   - Khusus laporan kategori `"Stok Sparepart Habis"`, notifikasi diteruskan ke **`admin`** dan **`cashier`** agar Kasir juga tahu barang di rak sedang kosong.

#### C. Penyesuaian Logika pada Aktor Admin / Pemilik (`role: 'admin'`)
1. **Notifikasi Terfilter (Bebas *Noise* Kasir):**
   - Admin tidak lagi dibanjiri notifikasi rutin per nota kecil bila sudah ada Kasir aktif, atau notifikasi Admin diprioritaskan untuk:
     - Laporan kendala dari Mekanik (`WORKER_REPORT`)
     - Peringatan stok habis / permintaan barang kosong (`STOCK_EMPTY_REQUEST`)
     - Peringatan audit pembatalan pesanan / penolakan kerja / laporan Tutup Shift Kasir (`SHIFT_CLOSED`).
2. **Kemampuan Membuat Akun Kasir:**
   - Pada `/dashboard/admin/users` dan API `POST /api/admin/users`, pilihan role diperbarui menjadi `['cashier', 'worker', 'admin', 'buyer']` sehingga Bapak dapat membuat akun untuk staf Kasir bengkel.

---

## 🎨 4. STANDAR UI/UX KHUSUS AKTOR KASIR (RAMAH KASIR MEJA DEPAN)

Menggunakan 100% tema terpadu sistem (`--bg: #FAFAF8`, `--surface: #FFFFFF`, `--primary: #B8860B`, `.classic-card`, `.btn-primary`, `.btn-secondary`, `.badge-*`) namun dioptimalkan khusus untuk kecepatan transaksi meja kasir:
1. **Layout Dual-Column pada POS (`/dashboard/cashier/pos`):**
   - Kiri (60%): Pencarian cepat nama/SKU onderdil + filter kategori + kartu stok tersedia (klik 1 kali langsung masuk keranjang).
   - Kanan (40%): Struk Nota Langsung (*Live Receipt*) dengan tombol `-`/`+` qty, pilihan metode bayar (**Tunai** / **QRIS Bengkel**), kalkulator **Uang Diterima & Kembalian Otomatis**, serta tombol **Cetak Struk / Kirim Nota WA**.
2. **Cek Stok Real-Time & Anti Harga Salah:**
   - Harga terkunci dari database (`read-only` untuk kasir) untuk mencegah salah ketik harga di kasir.
3. **Alur 1-Klik Serah Terima Nota Gabungan:**
   - Pada Verifikasi Kerja, kasir melihat estimasi jasa + daftar onderdil yang dipasang mekanik lalu klik **"Setujui & Tagih di Kasir"** tanpa input ulang.

---

## 🗄️ 5. RENCANA PERUBAHAN TEKNIS (UNTUK FASE EKSEKUSI NANTI)

> **Status Eksekusi:** Seluruh tahap implementasi di bawah ini telah **SELESAI DIEKSEKUSI & TERVERIFIKASI**.

- [x] **Tahap 1 — Penyesuaian Otorisasi, Middleware, & Seed User Kasir**
  - Tambah role `'cashier'` pada validasi `src/middleware.ts` (`/dashboard/cashier` hanya untuk `cashier` & `admin`).
  - Tambah akun demo kasir di `prisma/seed.ts` & dokumentasikan di `.env` / `.env.example` (`081333333333` / `cashier123`).
  - Perbarui `src/app/dashboard/layout.tsx` agar merender menu navigasi khusus `cashier` ("Kasir Panel").
  - Perbarui `POST /api/admin/users` & `/dashboard/admin/users` agar mendukung pembuatan user `cashier`.

- [x] **Tahap 2 — Pembangunan API Khusus Kasir (`src/app/api/cashier/*`)**
  - `GET/POST /api/cashier/pos`: Mengambil produk stok tersedia & mencatat order walk-in (dengan dukungan metode bayar Tunai/QRIS + jasa servis).
  - `PATCH /api/cashier/orders`: Memperbarui status pesanan online (`confirmed` → `processing` → `ready` → `completed`, melindungi pesanan lunas agar tidak dibatalkan sepihak oleh kasir).
  - `PATCH /api/cashier/bookings`: Konfirmasi jadwal & menugaskan `workerId` ke mekanik.
  - `GET/PUT /api/cashier/validation`: Validasi `WorkLog` harian mekanik dan memicu notifikasi.
  - `POST /api/cashier/shift-close`: Tutup shift harian kasir dan kirim ringkasan ke Admin/Pemilik.
  - Penyesuaian `POST /api/orders`, `POST /api/bookings`, `POST /api/stock-request`, `POST/PATCH /api/worker/work-logs`, & `POST /api/worker/reports` agar notifikasi terkirim ke role `cashier` & `admin` sesuai kewenangan masing-masing.

- [x] **Tahap 3 — Pembuatan Halaman UI/UX Kasir (`/dashboard/cashier/*`)**
  - `/dashboard/cashier` (Beranda Kasir + Rekap Shift Harian)
  - `/dashboard/cashier/pos` (POS Dual-Column + Kalkulator Kembalian)
  - `/dashboard/cashier/orders` (Antrean Pesanan Onderdil)
  - `/dashboard/cashier/bookings` (Penerimaan Servis & Pembagian Montir)
  - `/dashboard/cashier/validation` (Verifikasi Suku Cadang & Jasa Mekanik)
  - `/dashboard/cashier/notifications` (Menggunakan `NotificationsClient`)

- [x] **Tahap 4 — Perampingan Menu & Penyesuaian Halaman Admin (`/dashboard/admin/*`)**
  - Rapikan navigasi `DashboardNav` untuk `admin` agar berfokus pada: `Dashboard`, `Gudang & Stok`, `Kendaraan`, `Pengadaan`, `Rekap Kinerja`, `Pantau Order`, `Pantau Booking`, `Audit Kerja`, `User Management`, `Notifikasi`.
  - Memperbarui Control Center Admin agar menyorot supervisi meja kasir, kulakan stok, dan laporan kendala mekanik.

- [x] **Tahap 5 — Pengujian End-to-End Lintas 4 Aktor**
  - Verifikasi login sebagai `buyer`, `worker`, `cashier`, dan `admin`.
  - Uji penolakan akses (`401`/`/unauthorized`) bila `cashier` mencoba mengakses `/dashboard/admin/users` atau mengubah harga di `/api/admin/inventory`.
