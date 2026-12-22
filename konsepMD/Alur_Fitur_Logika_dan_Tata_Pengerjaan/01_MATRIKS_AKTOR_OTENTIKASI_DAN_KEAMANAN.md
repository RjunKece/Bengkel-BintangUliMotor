# 🔐 01. MATRIKS AKTOR, OTENTIKASI, & LOGIKA KEAMANAN SISTEM
## Bengkel Bintang Uli Motor (Arsitektur 4 Role + Pengunjung Publik)

> **Rujukan Pondasi:** [12_EKSEKUSI_AKTOR_KASIR_TERPADU.md](file:///d:/laragon/www/WebsiteBengkel/konsepMD/12_EKSEKUSI_AKTOR_KASIR_TERPADU.md) • [PRD_Auth_Account_Role.md](file:///d:/laragon/www/WebsiteBengkel/konsepMD/arsip_prd/PRD_Auth_Account_Role.md) • [README Folder](file:///d:/laragon/www/WebsiteBengkel/konsepMD/Alur_Fitur_Logika_dan_Tata_Pengerjaan/README.md)

---

## 1. Pembagian 4 Role Terautentikasi + Guest & Batas Hak Akses

| Aktor | Nilai `User.role` di DB | Area Halaman Utama | Hak & Batasan Sistem |
| :--- | :--- | :--- | :--- |
| **Pengunjung (Guest)** | *(Belum login)* | `/`, `/sparepart`, `/booking`, `/cart`, `/login`, `/register` | Bisa melihat Pit Stop Monitor, mencari onderdil, melihat Google Maps, mengisi keranjang (`localStorage`), dan mengirim booking tamu. Diblokir dari `/account/*` maupun `/dashboard/*`. |
| **Pelanggan (Buyer)** | `buyer` | `/account`, `/account/orders`, `/account/bookings`, `/account/profile`, `/account/notifications` | Bisa checkout onderdil, memantau progres 4-tahap pesanan, memantau jadwal booking, memperbarui profil, dan membaca notifikasi. Diblokir dari `/dashboard/*`. |
| **Pekerja (Mekanik)** | `worker` | `/dashboard/worker` (`/bookings`, `/work-logs`, `/input`, `/reports`, `/notifications`) | Bisa mengelola Pit Control, melihat SPK booking, mengubah status booking ke `in_progress`, mencatat `WorkLog` (`draft`/`submitted`), dan mengirim laporan operasional ke Admin. Dilarang mengubah harga, membuat akun, atau memvalidasi kerjanya sendiri. |
| **Kasir (Front-Desk)** *(Target Blueprint #12)* | `cashier` | `/dashboard/cashier` (`/pos`, `/orders`, `/bookings`, `/validation`, `/notifications`) | Fokus transaksi harian meja depan: kasir walk-in (POS), konfirmasi & penyiapan order onderdil, terima booking & tugaskan ke `workerId`, verifikasi log kerja montir harian, dan tutup shift kasir. **Dilarang** mengubah harga jual produk, menghapus/membuat akun staf, atau mengedit rencana kulakan Pemilik. |
| **Admin / Pemilik (Bapak)** | `admin` | `/dashboard/admin` (`/inventory`, `/vehicles`, `/procurement`, `/recap`, `/users`, `/orders`, `/bookings`, `/notifications`) | Kendali strategis pemilik: CRUD sparepart & atur harga/stok, pengadaan ke supplier, rekap kinerja & komisi montir, kelola akun staf (`cashier`, `worker`, `admin`), audit aktivitas (`AuditLog`), tangani laporan kendala montir, & rekap tutup bengkel 17.00 WIB. |

---

## 2. Alur Logika Otentikasi (`src/lib/auth.ts` & `/api/auth/*`)

### 2.1 Proses Login (`POST /api/auth/login`)
1. Pengguna memasukkan **`identifier`** (Nomor WhatsApp `phone` atau `email`) dan **`password`**.
2. Validasi Zod memeriksa keberadaan input; Prisma mencari `User` dengan `OR: [{ email: identifier }, { phone: identifier }]`.
3. Password diverifikasi via `bcryptjs`. Token **JWT (`HS256`)** berdurasi **7 hari** disimpan ke HTTP-only cookie `session` (`sameSite: 'lax'`).
4. Arah pengalihan per role (atau `returnUrl`):
   - `admin` → `/dashboard/admin`
   - `cashier` → `/dashboard/cashier` *(sesuai Blueprint #12)*
   - `worker` → `/dashboard/worker`
   - `buyer` → `/`

### 2.2 Proses Registrasi (`POST /api/auth/register`)
- Pendaftaran publik selalu membuat user ber-role **`buyer`** (pelanggan).
- Akun **`cashier`**, **`worker`**, dan **`admin`** hanya boleh dibuat oleh **`admin`** melalui menu `/dashboard/admin/users` (`POST /api/admin/users`).

---

## 3. Penjagaan Keamanan Lapis Ganda (*Defense-in-Depth*)

1. **Lapisan 1 — Edge Middleware ([src/middleware.ts](file:///d:/laragon/www/WebsiteBengkel/src/middleware.ts)):**
   - Rute terproteksi: `/account`, `/dashboard/worker`, `/dashboard/cashier`, `/dashboard/admin`.
   - Tidak ada sesi → redirect ke `/login?returnUrl=...`.
   - Mencegah akses silang:
     - `/dashboard/admin/*` → hanya `admin`.
     - `/dashboard/cashier/*` → `cashier` (dan `admin` bila pemilik ingin mengecek operasional meja depan).
     - `/dashboard/worker/*` → hanya `worker`.
     - `/account/*` → hanya `buyer`.
2. **Lapisan 2 — Server Components & Dashboard Layout:**
   - `src/app/dashboard/layout.tsx` menampilkan menu navigasi sesuai peran (`admin`, `cashier`, atau `worker`).
   - Setiap *Server Page* wajib memanggil `verifySession()` dan melakukan `redirect()` bila role tidak sesuai.
3. **Lapisan 3 — API Route Guards:**
   - `/api/admin/*` → wajib `session.role === 'admin'`.
   - `/api/cashier/*` → wajib `session.role === 'cashier' || session.role === 'admin'`.
   - `/api/worker/*` → wajib `session.role === 'worker' || session.role === 'admin'`, dengan cek kepemilikan `workerId === session.userId` saat mengubah `WorkLog`.
