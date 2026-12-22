# BENGKEL BINTANG ULI MOTOR — AUTH, ACCOUNT & ROLE MANAGEMENT PRD (v2.0)

**Status:** Terbarui Penuh (Selaras Implementasi Terkini & Ekspansi 4 Role + Kasir)  
**Scope:** Authentication, Account, Role-Based Access Control (`buyer`, `worker`, `cashier`, `admin`), Orders, POS Walk-In, Booking, Work Log, Reporting, Inventory, Procurement, Notifications, Audit Log, & Warm Automotive UI/UX.  
**Primary rule:** Pertahankan seluruh alur kerja eksisting yang sudah berjalan stabil, pisahkan tugas meja depan (*Cashier*) dari kontrol pemilik (*Admin*), dan pastikan validasi server-side berlapis.

> **Rujukan Pembaruan Lanjutan:** Lihat juga [12_EKSEKUSI_AKTOR_KASIR_TERPADU.md](file:///d:/laragon/www/WebsiteBengkel/konsepMD/12_EKSEKUSI_AKTOR_KASIR_TERPADU.md) dan folder [Alur_Fitur_Logika_dan_Tata_Pengerjaan](file:///d:/laragon/www/WebsiteBengkel/konsepMD/Alur_Fitur_Logika_dan_Tata_Pengerjaan/README.md).

---

## 1. TUJUAN

**Bengkel Bintang Uli Motor** dikembangkan menjadi **digital workshop platform** terintegrasi dengan **empat role terautentikasi** (+ Pengunjung Publik / Guest):

- **Buyer / Pelanggan** (`role: 'buyer'`)
- **Worker / Mekanik** (`role: 'worker'`)
- **Cashier / Kasir Meja Depan** (`role: 'cashier'` — pemisahan operasional kasir harian dari pemilik)
- **Admin / Pemilik Bengkel (Bapak)** (`role: 'admin'`)

Sistem memindahkan seluruh pencatatan buku/offline bengkel ke alur digital yang terpusat tanpa menyulitkan pengguna awam, montir di lapangan, maupun kasir/pemilik.

Existing Sparepart flow **WAJIB tetap dipertahankan & diperkaya Jalur Cepat**:

```text
Jalur Cepat (1-Klik Motor Terlaris) ───────────────┐
                                                    ▼
Pilih Merek → Pilih Transmisi → Pilih Tipe Motor → Katalog Sparepart (Filter Keluhan & Taraf Anggaran)
```

---

# 2. ROLE & HAK AKSES (MATRIKS 4 ROLE TERBARU)

## 2.1 Buyer (Pelanggan)

Buyer dapat:

- register, login (WhatsApp/Email), logout;
- mengelola profile (`/account/profile`) dan melihat Kartu Member;
- memilih kendaraan (via 4-langkah atau 1-klik jalur cepat motor terlaris);
- mencari dan memfilter sparepart berdasarkan keluhan & taraf anggaran;
- melihat harga, stok, estimasi pemasangan, dan jaminan tukar toko;
- membeli sparepart (`POST /api/orders`) maupun meminta notifikasi/pesan WA saat stok kosong (`POST /api/stock-request`);
- melakukan booking jasa (`/booking` → `POST /api/bookings`);
- melacak status pesanan 4-tahap, menyalin kode nota, cetak nota, & pesan ulang di `/account/orders`;
- melihat riwayat booking & Buku Servis Digital di `/account` & `/account/bookings`;
- menerima & menandai notifikasi terbaca di `/account/notifications`;
- menghubungi bengkel via WhatsApp & melihat rute Google Maps resmi.

Buyer **tidak boleh**:

- masuk dashboard `/dashboard/worker`, `/dashboard/cashier`, atau `/dashboard/admin`;
- mengubah harga/stok/status pesanan;
- melihat data order atau profil pelanggan lain;
- mengubah role akun.

## 2.2 Worker (Mekanik / Montir)

Worker dapat:

- login/logout & mengelola Pit Control (`/dashboard/worker`);
- melihat Surat Perintah Kerja / `Pesanan Jasa` yang ditugaskan (`workerId`) maupun antrean aktif bengkel, beserta kotak sorotan keluhan pelanggan & kontak WA (`/dashboard/worker/bookings`);
- mengubah status booking yang dikerjakan menjadi `in_progress` (`PATCH /api/worker/bookings/[id]`);
- mencatat pekerjaan harian `online` maupun `offline` (walk-in) secara cepat ramah jempol (`1-tap presets`) melalui `/dashboard/worker/input`;
- menyimpan `draft` atau mengirim pekerjaan (`submitted`) ke Kasir untuk ditagih & divalidasi (`POST`/`PATCH /api/worker/work-logs`);
- melihat histori pekerjaan, metrik harian, & memperbaiki log yang ditolak (`/dashboard/worker/work-logs`);
- mengirim laporan kendala alat/fasilitas/stok habis ke Admin & tembusan Kasir (`/dashboard/worker/reports`);
- menerima notifikasi penugasan & validasi di `/dashboard/worker/notifications`.

Worker **tidak boleh**:

- mengubah harga produk atau melakukan CRUD gudang;
- membuat/mengedit akun user;
- mengakses `/dashboard/cashier` atau `/dashboard/admin`;
- memvalidasi pekerjaannya sendiri.

## 2.3 Cashier (Kasir Meja Depan — Pemisahan Operasional dari Admin)

Kasir bertugas menangani transaksi dan antrean harian bengkel agar Admin/Pemilik tidak direpotkan urusan kasir rutin, **tanpa** memiliki hak mengubah harga master, stok gudang manual, pengadaan supplier, atau manajemen akun:

Cashier dapat:

- melihat ringkasan meja depan & laporan tutup shift harian (`/dashboard/cashier`);
- menjalankan transaksi POS Walk-in & nota gabungan jasa+sparepart dengan harga *read-only* dari database (`/dashboard/cashier/pos`);
- memproses pesanan onderdil online pelanggan (`pending` → `confirmed` → `processing` → `ready` → `completed`) yang otomatis mengirim notifikasi ke pelanggan (`/dashboard/cashier/orders`);
- mengonfirmasi booking servis masuk dan menugaskan montir (`workerId`) yang otomatis mengirim notifikasi `BOOKING_ASSIGNED` ke montir (`/dashboard/cashier/bookings`);
- memverifikasi/validasi harian `WorkLog (submitted)` dari montir agar sesuai dengan tagihan nota pelanggan (`/dashboard/cashier/validation`);
- menerima notifikasi order baru, booking baru, `WORK_SUBMITTED`, dan stok kosong (`/dashboard/cashier/notifications`).

Cashier **tidak boleh**:

- mengubah harga jual barang, menambah/menghapus produk di `/dashboard/admin/inventory`;
- membuat/menghapus akun user atau mengubah role di `/dashboard/admin/users`;
- mengelola rencana belanja supplier di `/dashboard/admin/procurement`;
- memanipulasi audit log atau menghapus riwayat transaksi yang sudah `completed`.

## 2.4 Admin / Pemilik Bengkel (Bapak)

Admin memegang kendali strategis, aset, keuangan, SDM, dan pengawasan seluruh sistem:

Admin dapat:

- memantau Control Center omzet harian, Smart Stock Alert, & menjalankan **Rekap Sore Tutup Bengkel 1-Klik ke WhatsApp** (`/dashboard/admin`);
- melakukan CRUD sparepart, mengubah harga jual, mengatur `minimumStock`, & penyesuaian stok gudang (`/dashboard/admin/inventory` → mencatat `InventoryMovement` & `AuditLog`);
- mengelola database kendaraan merek/transmisi/model (`/dashboard/admin/vehicles`);
- membuat, memantau, & menyelesaikan rencana pengadaan/kulakan barang ke supplier (`/dashboard/admin/procurement`);
- memantau rekap kinerja & total durasi servis mingguan/bulanan tiap mekanik (`/dashboard/admin/recap`);
- menerima & menindaklanjuti seluruh laporan operasional dari mekanik (`Report`);
- mengelola akun staf (`cashier`, `worker`, `admin`) & pelanggan (`/dashboard/admin/users`);
- memantau seluruh pesanan (`/dashboard/admin/orders`), booking (`/dashboard/admin/bookings`), validasi/override (`/dashboard/admin/validation`), dan notifikasi pusat (`/dashboard/admin/notifications`).

---

# 3. AUTHENTICATION

## Register Buyer

Field minimal:

```text
Nama Lengkap *
Nomor WhatsApp *
Email
Password *
Konfirmasi Password *
Alamat (optional)
```

Validation wajib diterapkan di backend.

## Login

```text
Email / Nomor WhatsApp
Password
[ Masuk ]
```

Role redirect (JWT Session 7 hari):

```text
buyer   → / (atau /account)
worker  → /dashboard/worker
cashier → /dashboard/cashier
admin   → /dashboard/admin
```

## Logout

Session/token harus di-invalidasi sesuai arsitektur project.

## Forgot Password

Implementasikan reset password hanya jika infrastructure mailer/project mendukungnya. Jangan menampilkan pesan “email terkirim” palsu.

## Profile

Semua role memiliki:

```text
Profile
Account Settings
Logout
```

Password tidak boleh pernah ditampilkan plaintext.

---

# 4. ROLE-BASED AUTHORIZATION

Protected routes (`src/middleware.ts` + Server Component `redirect` + API Guards):

```text
/dashboard/admin/*   → admin only
/dashboard/cashier/* → cashier & admin (untuk supervisi)
/dashboard/worker/*  → worker only
/account/*           → buyer only
```

**Menyembunyikan menu di frontend bukan security.** Authorization wajib diverifikasi server-side.

Test wajib:

```text
Buyer   → direct URL admin/cashier/worker → forbidden / unauthorized
Worker  → direct URL admin/cashier → forbidden
Cashier → product CRUD / price edit / user management → forbidden (401/403)
Admin   → authorized areas → allowed
```

---

# 5. BUYER DASHBOARD

Dashboard ringkas:

```text
Halo, [Nama]

[ Cari Sparepart ]
[ Booking Service ]

Pesanan Aktif
Booking Aktif
Pesanan Selesai
```

Menu:

```text
Beranda
Sparepart
Booking Service
Pesanan Saya
Notifikasi
Profile
```

---

# 6. BUYER — SPAREPART

Pertahankan:

```text
Merek
→ Transmisi
→ Tipe Motor
→ Katalog
```

Product card menampilkan:

```text
Nama
Harga
Stok
Compatibility
Rating (jika tersedia)
CTA
```

Contoh:

```text
Brake Pad Honda Vario 160
Rp 85.000
12 tersedia
✓ Cocok untuk Honda Vario 160

[ Beli Sparepart ]
```

---

# 7. STOCK-AVAILABLE PURCHASE

Jika:

```text
stock > 0
```

Buyer dapat:

```text
Product
→ Detail
→ Quantity
→ Konfirmasi
→ Order
```

Order minimum:

```text
Order Number
Customer
Product
Quantity
Unit Price
Total
Status
Created At
```

Status:

```text
pending
confirmed
processing
ready
completed
cancelled
```

---

# 8. STOCK-EMPTY EXPERIENCE

Jika:

```text
stock <= 0
```

Jangan tampilkan CTA pembelian normal.

Tampilkan:

```text
MAAF, BARANG SEDANG KOSONG

Sparepart yang kamu cari sedang tidak tersedia
di sistem kami.

[ Hubungi Admin via WhatsApp ]
[ Kunjungi Bengkel Langsung ]
```

Buat admin notification:

```text
type = stock_request
```

Simpan:

```text
customer
product
vehicle
message
status
timestamp
```

## WhatsApp

**Jangan mengarang nomor WhatsApp nyata.**

Gunakan configuration:

```text
WHATSAPP_BENGKEL=628XXXXXXXXXX
```

UI production memakai nomor asli yang dimasukkan owner/admin.

Link:

```text
https://wa.me/{WHATSAPP_BENGKEL}?text={ENCODED_MESSAGE}
```

Pesan otomatis:

```text
Halo Bengkel Bintang Uli Motor, saya ingin menanyakan
ketersediaan sparepart [NAMA PRODUK]
untuk [NAMA MOTOR].
```

---

# 9. BUYER — BOOKING SERVICE

Customer dapat memilih:

```text
Ganti Oli
Service Berkala
Tune Up
CVT Service
Rem
Ban
Kelistrikan
Mesin
Lainnya
```

Field:

```text
Customer
Nomor WhatsApp
Kendaraan
Tanggal
Waktu
Jenis Service
Keluhan
Catatan
```

Status:

```text
requested
confirmed
in_progress
completed
cancelled
```

Customer melihat timeline status:

```text
● Booking Diterima
● Dikonfirmasi
○ Sedang Dikerjakan
○ Selesai
```

---

# 10. WORKER DASHBOARD

Worker fokus pada operasional.

Summary:

```text
Booking Hari Ini
Sedang Dikerjakan
Selesai Hari Ini
Laporan Tertunda
```

Menu:

```text
Dashboard
Pesanan Jasa
Pekerjaan Saya
Input Pekerjaan
Laporan
Notifikasi
Profile
```

---

# 11. WORKER — SERVICE ORDERS

Worker dapat melihat:

```text
Booking ID
Nama Customer
Nomor WhatsApp
Motor
Service
Tanggal
Jam
Keluhan
Status
```

Contoh:

```text
#BUJ-001
Budi Santoso
Honda Beat
Service CVT
14:00
Keluhan: CVT bergetar

[ Lihat Detail ]
[ Mulai Kerjakan ]
```

Hanya tampilkan customer/data yang relevan secara operasional.

---

# 12. WORKER — PRICE VIEW

Worker boleh membaca:

```text
Nama Barang
Harga
Stok
```

Contoh:

```text
V-Belt Honda Beat
Rp 120.000
Stok 4
```

Worker **read-only**.

---

# 13. WORKER — DAILY WORK LOG

Form:

```text
Tanggal *
Jenis Pekerjaan *
Customer (optional)
Kendaraan (optional)
Deskripsi *
Sparepart Digunakan
Jumlah
Durasi
Catatan
Sumber:
[ Online ] [ Offline ]
```

`source`:

```text
online  = berasal dari booking/order website
offline = datang langsung/pekerjaan dari catatan buku
```

Tujuan:

> seluruh pekerjaan bengkel masuk ke satu database.

---

# 14. WORK VALIDATION

Lifecycle:

```text
draft
→ submitted
→ validated
```

atau:

```text
submitted
→ rejected
```

Jika rejected:

```text
Alasan wajib diisi
```

Worker menerima notification saat:

```text
validated
rejected
```

Pekerjaan yang telah validated tidak boleh diedit bebas oleh worker.

---

# 15. WORKER — WEEKLY HISTORY

Worker dapat melihat:

```text
Hari Ini
Minggu Ini
Bulan Ini
```

Data:

```text
Tanggal
Pekerjaan
Kendaraan
Source
Status Validasi
```

---

# 16. WORKER REPORTING

Menu:

```text
Laporan ke Admin
```

Kategori:

```text
Alat Kurang
Mesin Rusak
Sparepart Rusak
Sparepart Habis
Peralatan Hilang
Kondisi Bengkel
Masalah Customer
Masalah Operasional
Lainnya
```

Field:

```text
Kategori *
Judul *
Deskripsi *
Prioritas
Foto/Bukti (optional)
Tanggal
```

Priority:

```text
low
medium
high
urgent
```

Workflow:

```text
Worker submit
→ Report created
→ Admin notification
→ Admin review
→ Process / Resolve / Reject
```

Status:

```text
new
reviewing
in_progress
resolved
rejected
```

---

# 17. ADMIN DASHBOARD (EKSEKUTIF PEMILIK BENGKEL)

Admin (Bapak / Pemilik) difokuskan pada kontrol strategis, aset, SDM, & keuangan (sementara transaksi rutin meja depan ditangani **Cashier**):

Summary:

```text
Omzet & Pesanan Hari Ini
Booking Aktif Hari Ini
Laporan Tutup Shift Kasir
Stok Menipis & Stok Habis (Smart Stock Alert)
Laporan Kendala Mekanik Baru
Pengadaan Aktif
```

Semua angka harus berasal dari database, bukan hard-code.

Menu Admin (Dirampingkan):

```text
Dashboard (+ Rekap Sore 17.00 WIB 1-Klik WA)
Gudang Sparepart & Harga Master
Kendaraan
Pengadaan / Kulakan
Rekap Kinerja Mekanik
Pantau Order (Read-Only / Override)
Pantau Booking
Laporan Kendala
User Management (Admin, Kasir, Mekanik, Pelanggan)
Notifikasi Pemilik
```

---

# 18. CASHIER — POS WALK-IN & MEJA DEPAN (DIPINDAH DARI ADMIN)

Customer yang datang langsung ke bengkel atau kesulitan memakai website dilayani oleh **Kasir (`cashier`)** melalui `/dashboard/cashier/pos` (sebelumnya `assisted-order` di Admin):

Kasir melayani:

- transaksi pembelian sparepart walk-in dengan kalkulator uang tunai/QRIS & kembalian otomatis (harga terkunci *read-only* dari database);
- penggabungan tagihan jasa montir + suku cadang terpasang menjadi satu nota lunas;
- pemrosesan status pesanan online (`pending` → `confirmed` → `processing` → `ready` → `completed`);
- konfirmasi jadwal booking masuk & penugasan ke mekanik (`workerId`).

Simpan transaksi POS:

```text
source = admin_assisted (atau cashier_pos)
```

Admin tetap memiliki visibilitas penuh di menu pantauan tanpa terbebani eksekusi meja kasir per menit.

---

# 19. WORK VALIDATION (KASIR HARIAN & AUDIT ADMIN)

- **Kasir (`/dashboard/cashier/validation`)** melakukan verifikasi harian suku cadang (`partsUsed`) & tindakan servis `WorkLog (submitted)` sebelum membuat tagihan nota gabungan ke pelanggan.
- **Admin (`/dashboard/admin/validation`)** memiliki akses pengawasan dan *override* untuk mengecek histori validasi/penolakan serta perhitungan komisi mingguan di `/dashboard/admin/recap`.

Data yang diperiksa:

```text
Worker
Tanggal & Durasi
Pekerjaan & Tindakan
Customer & Kendaraan
Suku Cadang Dipakai (partsUsed)
Source (online / offline)
Status
```

Action:

```text
[ Validasi ]
[ Tolak ]
```

Reject wajib punya alasan jelas (`rejectReason`).

---

# 20. ADMIN — WEEKLY RECAP

Pilih:

```text
Tanggal Mulai
Tanggal Akhir
Worker
Jenis Pekerjaan
Status
Source
```

Per worker tampilkan:

```text
Total Pekerjaan
Online
Offline
Validated
Rejected
Durasi (jika tersedia)
```

Contoh:

```text
Andi
42 pekerjaan
Online 28
Offline 14
Validated 40
Rejected 2
```

Data harus dihitung dari database berdasarkan date range, bukan angka hard-coded.

---

# 21. ADMIN — SPAREPART MANAGEMENT

Admin dapat:

- tambah produk;
- edit;
- nonaktifkan;
- ubah nama;
- ubah deskripsi;
- ubah harga;
- ubah stok;
- ubah minimum stock;
- ubah gambar;
- ubah kategori;
- mengatur compatibility.

Form:

```text
Nama Produk *
Brand
Kategori *
Deskripsi
Harga *
Stok *
Minimum Stock
SKU
Gambar
Status Aktif
```

---

# 22. VEHICLE HIERARCHY

Struktur wajib kompatibel dengan flow Sparepart:

```text
Merek
↓
Transmisi
↓
Motor
↓
Sparepart
```

Contoh:

```text
Honda
└── Automatic
    ├── Vario 125
    ├── Vario 160
    ├── Beat
    ├── PCX 160
    └── Scoopy
```

Satu sparepart boleh kompatibel dengan banyak kendaraan.

---

# 23. INVENTORY

Status:

```text
stock = 0
→ OUT OF STOCK

stock <= minimum_stock
→ LOW STOCK

stock > minimum_stock
→ IN STOCK
```

Jika architecture memungkinkan, simpan inventory movement:

```text
purchase
sale
service_usage
manual_adjustment
damaged
return
```

Data:

```text
Product
Previous Stock
Change
Current Stock
Type
User
Timestamp
```

---

# 24. ADMIN — PROCUREMENT

Menu:

```text
Pengadaan / Pemesanan Barang
```

Admin dapat mencatat barang yang akan dipesan untuk bengkel.

Field:

```text
Tanggal
Supplier
Nama Barang
Jumlah
Estimasi Harga
Total Estimasi
Catatan
Prioritas
Status
```

Status:

```text
planned
ordered
received
cancelled
```

---

# 25. WORKER REQUEST → PROCUREMENT

Saat worker melaporkan barang habis/alat kurang, admin dapat mengubah request menjadi procurement.

Contoh:

```text
Worker: Andi
Request: V-Belt Honda Beat
Quantity: 10
Alasan: Stok kosong

[ Buat Pengadaan ]
```

---

# 26. ADMIN PURCHASE / BELANJA BENGKEL

Admin juga dapat mencatat pembelian yang dilakukan sendiri:

```text
Tanggal
Barang
Kategori
Jumlah
Harga
Total
Supplier
Catatan
```

Simpan source:

```text
admin_purchase
```

---

# 27. PROCUREMENT DATE/CALENDAR

Admin memiliki menu khusus tanggal.

Contoh:

```text
September 2026

3 Sep
- V-Belt x10
- Oli x24

5 Sep
- Brake Pad x12
```

Klik tanggal → detail pengadaan.

Data:

```text
Tanggal
Barang
Jumlah
Jenis
Status
Catatan
```

Jenis:

```text
Pembelian Admin
Pesanan Supplier
Request Worker
```

---

# 28. NOTIFICATION CENTER

Admin memiliki halaman khusus:

```text
Notifikasi
```

Jenis:

```text
NEW_ORDER
NEW_BOOKING
STOCK_EMPTY_REQUEST
LOW_STOCK
WORKER_REPORT
WORK_SUBMITTED
WORK_REJECTED
PURCHASE_REQUEST
SYSTEM_ALERT
```

Notification minimal:

```text
id
recipient
type
title
message
read_at
created_at
target/action
priority
```

UI:

```text
[ Semua ] [ Belum Dibaca ] [ Laporan ] [ Pesanan ]

Permintaan Sparepart Baru
Budi mencari Brake Pad Vario 160
20 menit lalu

Laporan Bengkel Baru
Andi melaporkan kompresor rusak
1 jam lalu

3 pekerjaan menunggu validasi
2 jam lalu
```

`read_at = null` → unread.

---

# 29. NOTIFICATION TRIGGERS (TERDISTRIBUSI PER AKTOR)

**Cashier** menerima notifikasi operasional harian:

```text
New Order (online)
New Booking (requested)
Worker Submitted Work (WORK_SUBMITTED)
Stock Empty Request (STOCK_EMPTY_REQUEST — info rak kosong)
```

**Admin / Pemilik** menerima notifikasi manajerial, aset, & pengawasan:

```text
Worker Report (alat/fasilitas rusak / stok habis — priority high bila urgent)
Stock Empty Request / Low Stock Alert
Laporan Tutup Shift Kasir & Audit Pembatalan
(Opsional pantauan Order/Booking/Submitted Work)
```

**Worker** menerima notifikasi pekerjaan:

```text
Booking Assigned (BOOKING_ASSIGNED dari Kasir/Admin)
Work Validated (WORK_VALIDATED)
Work Rejected (WORK_REJECTED + alasan perbaikan)
```

**Buyer** menerima notifikasi transaksi & servis:

```text
Order Created / Confirmed / Processing / Ready ("SIAP DIAMBIL!") / Completed / Cancelled
Booking Confirmed / In Progress / Completed / Cancelled
```

---

# 30. DATABASE ENTITIES

Gunakan existing tables jika sudah ada.

Minimal conceptual entities:

```text
users
roles
profiles

vehicle_brands
vehicle_transmissions
motorcycles
vehicles

products
product_categories
product_compatibilities
inventory_movements

orders
order_items
bookings

work_logs
work_log_items

reports
report_attachments

notifications

purchase_plans
purchase_plan_items

audit_logs
```

Jangan membuat duplicate table jika equivalent entity sudah ada.

---

# 31. RELATIONSHIP

```text
User
├── role
├── profile
├── orders
├── bookings
├── work_logs
├── reports
└── notifications

Vehicle
├── brand
├── transmission
└── motorcycle

Product
├── category
├── compatibility
└── inventory movements

Booking
├── customer
├── vehicle
└── worker assignment

Work Log
├── worker
├── booking (optional)
├── customer (optional)
├── vehicle (optional)
└── validation

Report
├── worker
├── admin reviewer
└── notification

Purchase Plan
├── admin creator
├── source request
└── items
```

---

# 32. SECURITY

WAJIB:

- password hashing;
- server-side authorization;
- protected routes;
- role middleware;
- input validation;
- CSRF sesuai stack;
- secure session/token;
- file upload validation;
- jangan percaya role dari frontend;
- jangan expose stack trace/SQL error kepada user.

---

# 33. AUDIT LOG

Untuk aksi penting, simpan audit log bila architecture memungkinkan:

```text
Admin mengubah harga Brake Pad
Rp 80.000 → Rp 85.000
3 Sep 2026 15:31
```

Prioritas audit:

- perubahan harga;
- perubahan stok;
- perubahan role;
- validasi/reject pekerjaan;
- delete/deactivate produk;
- perubahan status laporan;
- procurement changes.

---

# 34. EMPTY / ERROR / LOADING

Empty state harus informatif.

Contoh:

```text
Belum ada booking hari ini.
```

Error:

```text
Data belum dapat dimuat.
Silakan coba lagi.

[ Coba Lagi ]
```

Jangan tampilkan:

```text
undefined
500
SQL Error
```

Loading gunakan skeleton untuk list/card bila sesuai.

---

# 35. UI/UX (UNIFIED WARM AUTOMOTIVE WORKSHOP PALETTE)

**WAJIB KONSISTEN DI SELURUH AKTOR (`globals.css`):**
- Kanvas utama terang hangat (`#FAFAF8` / `bg-background`), permukaan kartu bersih (`#FFFFFF` / `.classic-card`), garis batas hangat (`#D6CDB8` / `border-border`), teks gelap kontras tinggi (`#1A1A1A` / `text-foreground`), dan aksen emas bengkel (`#B8860B` / `text-primary`).
- **DILARANG** memakai tema gelap (`bg-slate-900`, `bg-slate-950`, `text-white` pada kartu dasar) agar tidak terjadi belang antar halaman.
- Status menggunakan kelas terpadu `.badge-orange`, `.badge-blue`, `.badge-green`, `.badge-red`, `.badge-gold`.

### Buyer
Commerce & ramah orang awam: jalur cepat 1-klik motor populer, filter keluhan & taraf anggaran, kartu member, buku servis digital, & pelacakan nota 4-tahap.

### Worker (Mekanik)
Operational & ergonomis tangan beroli (*thumb-friendly*): tombol preset besar 1-tap untuk jenis servis, durasi, suku cadang, serta kartu SPK dengan sorotan keluhan.

### Cashier (Kasir Meja Depan)
Cepat, presisi, *split-layout POS*, kalkulator kembalian otomatis, & 1-klik pindah status order/penugasan montir.

### Admin / Pemilik
Eksekutif, ringkas, fokus omzet, stok kritis/kulakan, rekap kinerja montir, SDM, & laporan tutup bengkel jam 17.00 WIB.

---

# 36. RESPONSIVE

Test minimum:

```text
1440px
1280px
1024px
768px
390px
360px
```

Mobile:

- sidebar menjadi drawer;
- table menjadi card/list bila perlu;
- filter dapat menjadi horizontal scroll/bottom sheet;
- CTA mudah ditekan;
- tidak ada horizontal overflow;
- notification tetap mudah dibaca.

---

# 37. PHASE IMPLEMENTATION

## PHASE 1 — AUDIT & AUTH FOUNDATION

Sebelum coding:

- baca struktur project;
- identifikasi framework/version;
- identifikasi existing auth;
- identifikasi database;
- identifikasi routes;
- identifikasi Sparepart;
- identifikasi Booking Service.

Lalu implement:

- users;
- roles;
- login;
- buyer register;
- logout;
- protected routes;
- authorization;
- profile.

**Finish:** buyer, worker, admin dapat login sesuai role.

---

## PHASE 2 — ROLE DASHBOARDS

Implement:

- buyer dashboard;
- worker dashboard;
- admin dashboard;
- role-specific navigation;
- profile.

**Finish:** direct URL role lain ditolak.

---

## PHASE 3 — BUYER COMMERCE

Implement:

- stock display;
- purchase flow;
- order history;
- stock empty state;
- admin stock request notification;
- WhatsApp CTA;
- booking.

**Finish:** buyer dapat membeli barang tersedia dan mendapat flow khusus saat kosong.

---

## PHASE 4 — WORKER OPERATIONS

Implement:

- booking list;
- customer/vehicle context;
- price read-only;
- work log;
- online/offline;
- history;
- submit;
- validation status.

---

## PHASE 5 — WORKER REPORTING

Implement:

- report form;
- categories;
- priority;
- attachment;
- admin notification;
- status lifecycle.

---

## PHASE 6 — ADMIN CONTROL

Implement:

- worker management;
- work validation;
- weekly recap;
- product CRUD;
- vehicle management;
- inventory.

---

## PHASE 7 — PROCUREMENT

Implement:

- purchase plans;
- worker request conversion;
- admin purchase;
- procurement calendar/date view;
- status.

---

## PHASE 8 — NOTIFICATIONS

Implement centralized notification system untuk buyer, worker, admin.

---

## PHASE 9 — SECURITY & QA

Test role guard, validation, upload, session, auth bypass, existing functionality.

---

# 38. MASTER PROMPT UNTUK ANTIGRAVITY

```text
Kamu adalah Senior Full-Stack Engineer, System Architect, UI/UX Designer, dan QA Engineer untuk project Bengkel Bintang Uli Motor.

Gunakan dokumen:
BINTANG_UJI_MOTOR_AUTH_ACCOUNT_ROLE_PRD.md

ATURAN UTAMA:
JANGAN merusak project existing.
JANGAN melakukan big rewrite tanpa alasan.
Gunakan architecture, component, route, database dan auth existing jika sudah tersedia.

==================================================
STEP 0 — AUDIT
==================================================

Sebelum coding:

1. Baca seluruh struktur project.
2. Identifikasi framework dan version.
3. Identifikasi frontend.
4. Identifikasi backend.
5. Identifikasi database.
6. Identifikasi existing authentication.
7. Identifikasi routes.
8. Identifikasi existing Sparepart flow.
9. Identifikasi existing Booking Service.
10. Identifikasi reusable components.
11. Jalankan project.
12. Periksa terminal dan console error.

Buat pemetaan architecture sebelum implementasi.

Jangan membuat duplicate auth, table, route atau entity jika equivalent sudah tersedia.

==================================================
STEP 1 — AUTH
==================================================

Implement/extend:

buyer
worker
admin

Features:

register buyer
login
logout
profile
protected route
role middleware
password hashing
forgot password jika infrastructure tersedia

Role redirect:

buyer → buyer dashboard
worker → worker dashboard
admin → admin dashboard

Test direct URL:
buyer → admin = forbidden
worker → admin = forbidden
worker → product CRUD = forbidden

==================================================
STEP 2 — EXISTING SPAREPART FLOW
==================================================

WAJIB pertahankan:

Brand
→ Transmission
→ Motorcycle
→ Catalog

Jangan menghapus flow ini.

Integrasikan dengan authenticated buyer.

==================================================
STEP 3 — STOCK LOGIC
==================================================

Jika stock > 0:
buyer dapat membeli.

Jika stock <= 0:
jangan tampilkan CTA beli normal.

Tampilkan:
MAAF, BARANG SEDANG KOSONG

[ Hubungi Admin via WhatsApp ]
[ Kunjungi Bengkel ]

Buat admin notification dengan:
type = stock_request

Jangan mengarang nomor WA.
Gunakan:
WHATSAPP_BENGKEL=628XXXXXXXXXX

==================================================
STEP 4 — BOOKING
==================================================

Implement customer booking.

Worker dapat melihat booking operasional.
Admin dapat melihat semua booking.

Status:
requested
confirmed
in_progress
completed
cancelled

==================================================
STEP 5 — WORKER
==================================================

Build:

booking list
customer context
vehicle context
price read-only
work log
online/offline source
work history
submit
validation result
worker report

source:
online
offline

Offline berarti pekerjaan manual/buku dipindahkan ke sistem.

==================================================
STEP 6 — ADMIN VALIDATION
==================================================

Worker submit:
draft → submitted

Admin:
submitted → validated/rejected

Reject wajib punya reason.

==================================================
STEP 7 — ADMIN PRODUCT
==================================================

Admin dapat CRUD sparepart dan mengubah:
name
description
price
stock
minimum_stock
category
image
compatibility

Vehicle hierarchy:
Brand → Transmission → Motorcycle

==================================================
STEP 8 — PROCUREMENT
==================================================

Implement:
purchase plans
worker requests
admin purchases
date/calendar view
status

==================================================
STEP 9 — NOTIFICATIONS
==================================================

Implement centralized notification center.

Admin:
new order
new booking
stock empty
low stock
worker report
work submitted
purchase request
urgent issue

Worker:
work validated
work rejected
relevant booking

Buyer:
order status
booking status

==================================================
STEP 10 — UI
==================================================

Pertahankan design language tunggal Bengkel Bintang Uli Motor (Warm Automotive):
- Kanvas terang hangat `#FAFAF8`, kartu `#FFFFFF` (`.classic-card`), garis batas `#D6CDB8`
- Aksen utama Emas Otomotif `#B8860B`, teks kontras tinggi `#1A1A1A` & `#6B6355`
- Lencana status `.badge-orange`, `.badge-blue`, `.badge-green`, `.badge-red`
- DILARANG menggunakan kelas tema gelap (`bg-slate-900`, `bg-slate-950`, `text-slate-400`)

Buyer   = Commerce ramah awam & cepat.
Worker  = Ergonomis tangan beroli (preset 1-tap, target sentuh besar).
Cashier = Cepat, dual-column POS, kalkulator kembalian & antrean meja depan.
Admin   = Kontrol eksekutif (omzet, gudang/harga, kulakan, rekap montir, & user).

==================================================
STEP 11 — RESPONSIVE
==================================================

Test:
1440
1280
1024
768
390
360

Tidak boleh:
horizontal overflow
overlap
broken table
broken modal
unusable mobile navigation

==================================================
STEP 12 — ERROR HANDLING
==================================================

Handle:
validation
loading
empty data
API/data failure
unauthorized
forbidden
missing product
missing vehicle
broken image
upload error

Jangan expose SQL/stack trace.

==================================================
STEP 13 — SECURITY
==================================================

Verify:
password hashing
server-side authorization
role middleware
protected routes
CSRF sesuai stack
secure session/token
upload validation
no frontend-only security

==================================================
STEP 14 — QA
==================================================

BUYER:
register
login
logout
profile
sparepart
stock available
stock empty
admin notification
WhatsApp
order
booking
history

WORKER:
login
booking
customer
price
online work
offline work
submit
validation
report
notification

ADMIN:
login
dashboard
assisted order
orders
booking
workers
validate work
weekly recap
product CRUD
price
stock
vehicle
procurement
calendar
notifications
report handling

==================================================
STEP 15 — REGRESSION
==================================================

Setelah semua fitur selesai, test ulang existing:
Beranda
Sparepart
Brand
Transmission
Motorcycle
Catalog
Booking Service

Existing functionality tidak boleh rusak.

==================================================
STEP 16 — BUILD
==================================================

Gunakan command yang benar-benar tersedia di project.

Jangan mengarang command.

Jika Laravel dan command tersedia, gunakan migration/seed/test yang sesuai.
Jika frontend memiliki build command, jalankan build tersebut.

==================================================
STEP 17 — FINAL DEFINITION OF DONE
==================================================

JANGAN menyatakan selesai karena UI terlihat bagus.

Selesai hanya jika:
- authentication bekerja;
- authorization bekerja;
- buyer flow bekerja;
- worker flow bekerja;
- admin flow bekerja;
- stock empty flow bekerja;
- notification bekerja;
- work validation bekerja;
- weekly recap bekerja;
- sparepart CRUD bekerja;
- procurement bekerja;
- responsive;
- no broken image;
- no critical console error;
- no build error;
- no auth bypass;
- existing Sparepart flow tetap bekerja.

==================================================
FINAL REPORT
==================================================

Setelah selesai laporkan:
1. framework yang ditemukan;
2. file yang dibuat;
3. file yang diubah;
4. route yang ditambahkan;
5. model/migration yang ditambahkan;
6. middleware/auth yang ditambahkan;
7. buyer features;
8. worker features;
9. admin features;
10. notification system;
11. procurement;
12. errors found;
13. errors fixed;
14. build status;
15. QA status;
16. known limitations.

Jangan menyembunyikan error.
Jika backend/API existing belum mendukung suatu fitur, jelaskan dan buat implementasi yang aman untuk dilanjutkan.
```

---

# 39. FINAL SYSTEM FLOW (ARSITEKTUR 4 ROLE TERKINI)

```text
PUBLIC (GUEST)
├── Beranda (Pit Stop Live, Odometer, Partner Oli, Peta Lokasi Maps, Tombol SOS)
├── Sparepart (1-Tap Motor Populer + Wizard 4-Langkah + Filter Keluhan & Budget)
├── Booking Service + Kalkulator Estimasi Biaya
├── Keranjang & Checkout (Transaksi Atomik -> Nota WA)
├── Login & Register
       │
       ├──────── BUYER (/account/*) ────────┐
       │   • Ringkasan & Buku Servis Digital  │
       │   • Pesanan Saya (Stepper + Cetak)   │
       │   • Booking Saya                     │
       │   • Profil & Kartu Member            │
       │   • Pusat Notifikasi                 │
       │                                      │
       ├──────── WORKER (/dashboard/worker/*) ┐
       │   • Pit Stop Control (Bay 1-3)       │
       │   • Pesanan Jasa / SPK (Kerjakan)    │
       │   • Input Pekerjaan (Preset 1-Tap)   │
       │   • Pekerjaan Saya (Metrik & Revisi) │
       │   • Laporan Kendala Bengkel          │
       │   • Notifikasi Montir                │
       │                                      │
       ├──────── CASHIER (/dashboard/cashier/*) ┐
       │   • Beranda & Tutup Shift Kasir      │
       │   • Kasir Cepat POS (Walk-in / Nota) │
       │   • Proses Pesanan Onderdil (Ready)  │
       │   • Antrean Booking & Assign Montir  │
       │   • Verifikasi Kerja Harian Montir   │
       │   • Notifikasi Kasir                 │
       │                                      │
       └──────── ADMIN (/dashboard/admin/*) ──┐
           • Control Center & Rekap Sore WA   │
           • Gudang Sparepart & Harga Master  │
           • Database Kendaraan               │
           • Pengadaan / Kulakan Supplier     │
           • Rekap Kinerja & Komisi Montir    │
           • Laporan Kendala Operasional      │
           • User Management (All Roles)      │
           • Audit Pantau Order & Booking     │
           • Notifikasi Pusat Pemilik         │
```

**START:** Pengunjung / user belum login → **FINISH:** Seluruh 4 role (`buyer`, `worker`, `cashier`, `admin`) beroperasi selaras dengan keamanan berlapis, UI/UX Warm Automotive terpadu, alur servis & penjualan bebas error, serta efisiensi maksimal tanpa tumpang tindih antara meja kasir dan pemilik bengkel.
