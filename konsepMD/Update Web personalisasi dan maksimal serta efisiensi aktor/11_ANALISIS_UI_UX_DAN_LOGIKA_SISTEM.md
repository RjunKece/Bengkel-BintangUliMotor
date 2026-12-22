# 📊 11. ANALISIS PROFESIONAL UI/UX, PERSONASISASI, & EFISIENSI LOGIKA SISTEM ANTAR-AKTOR
## Bengkel Bintang Uli Motor — Audit Menyeluruh Lintas Aktor (Pengunjung, Pelanggan, Mekanik, & Admin/Pemilik)

> **Landasan & Dokumen Rujukan Wajib:**
> Dokumen analisis ini disusun berdasarkan audit langsung kode sumber (*codebase*) aktual sistem Bengkel Bintang Uli Motor, dan terhubung dengan seluruh dokumen pondasi sebelumnya:
> 1. [00_KESEPAKATAN_KERJA.md](file:///d:/laragon/www/WebsiteBengkel/konsepMD/00_KESEPAKATAN_KERJA.md) — Komitmen kerja bertahap & dedikasi usaha bengkel Bapak.
> 2. [01_ARSITEKTUR_DAN_PANDUAN_SISTEM.md](file:///d:/laragon/www/WebsiteBengkel/konsepMD/01_ARSITEKTUR_DAN_PANDUAN_SISTEM.md) — Struktur aplikasi, 3 aktor utama, & alur data.
> 3. [02_ROADMAP_PENGEMBANGAN_CICILAN.md](file:///d:/laragon/www/WebsiteBengkel/konsepMD/02_ROADMAP_PENGEMBANGAN_CICILAN.md) — Peta eksekusi bertahap.
> 4. [03_KAMUS_ISTILAH_BENGKEL_IT.md](file:///d:/laragon/www/WebsiteBengkel/konsepMD/03_KAMUS_ISTILAH_BENGKEL_IT.md) — Kamus istilah bengkel ↔ IT.
> 5. [04_EKSEKUSI_PENYEMPURNAAN_MASTER.md](file:///d:/laragon/www/WebsiteBengkel/konsepMD/04_EKSEKUSI_PENYEMPURNAAN_MASTER.md) — Fitur unggulan (SOS, Buku Servis, Rekap Sore).
> 6. [05_EKSEKUSI_BERANDA_OTOMOTIF_MAKSIMAL.md](file:///d:/laragon/www/WebsiteBengkel/konsepMD/05_EKSEKUSI_BERANDA_OTOMOTIF_MAKSIMAL.md) — Beranda otomotif & Pit Stop Monitor.
> 7. [06_EKSEKUSI_SPAREPART_RAMAH_AWAM.md](file:///d:/laragon/www/WebsiteBengkel/konsepMD/06_EKSEKUSI_SPAREPART_RAMAH_AWAM.md) — Katalog onderdil ramah pengguna awam.
> 8. [07_EKSEKUSI_PROFILE_PESANAN_NOTIFIKASI.md](file:///d:/laragon/www/WebsiteBengkel/konsepMD/07_EKSEKUSI_PROFILE_PESANAN_NOTIFIKASI.md) — Profil aktor, pesanan saya, & pusat notifikasi.
> 9. [08_EKSEKUSI_LOKASI_GOOGLE_MAPS_PROFIL_BISNIS.md](file:///d:/laragon/www/WebsiteBengkel/konsepMD/08_EKSEKUSI_LOKASI_GOOGLE_MAPS_PROFIL_BISNIS.md) — Integrasi Google Maps presisi & profil bisnis.
> 10. [09_EKSEKUSI_SPAREPART_IMMERSIVE_DAN_PESANAN_SEMPURNA.md](file:///d:/laragon/www/WebsiteBengkel/konsepMD/09_EKSEKUSI_SPAREPART_IMMERSIVE_DAN_PESANAN_SEMPURNA.md) — Peningkatan fitur sparepart & pesanan pelanggan.
> 11. [10_EKSEKUSI_REVAMP_FITUR_PEKERJA_MEKANIK.md](file:///d:/laragon/www/WebsiteBengkel/konsepMD/10_EKSEKUSI_REVAMP_FITUR_PEKERJA_MEKANIK.md) — Revitalisasi penuh 5 halaman aktor Pekerja/Mekanik.
> 12. [PRD_Auth_Account_Role.md](file:///d:/laragon/www/WebsiteBengkel/konsepMD/arsip_prd/PRD_Auth_Account_Role.md) & [Master_Blueprint_v2.md](file:///d:/laragon/www/WebsiteBengkel/konsepMD/arsip_prd/Master_Blueprint_v2.md).

---

## 🔍 1. RINGKASAN EKSEKUTIF AUDIT SISTEM

Sebagai sistem bengkel digital yang melayani 4 profil pengguna (*Pengunjung Umum / Guest*, *Pelanggan / Buyer*, *Mekanik / Worker*, dan *Pemilik & Kasir / Admin*), aplikasi **Bengkel Bintang Uli Motor** telah memiliki fondasi yang kuat:
* Skema basis data Prisma (`User`, `Product`, `Category`, `Order`, `Booking`, `WorkLog`, `Report`, `PurchasePlan`, `Notification`, `AuditLog`) sudah terstruktur lengkap.
* Sisi publik (Beranda, Katalog Onderdil `/sparepart`, Booking Servis `/booking`) dan sisi **Mekanik (`/dashboard/worker/*`)** serta **Pelanggan (`/account/*`)** sudah mengadopsi desain seragam **Warm Automotive Workshop** (`--bg: #FAFAF8`, `--surface: #FFFFFF`, `--primary: #B8860B`, kartu `.classic-card`, dan tombol `.btn-primary`).

Namun, berdasarkan audit kode sumber secara menyeluruh, ditemukan **4 kelompok masalah utama** yang menurunkan profesionalisme UI/UX, memutus alur logika antar-aktor, dan menghambat efisiensi operasional harian bengkel:

| Prioritas | Kategori Temuan | Dampak ke Operasional Bengkel | Status Penanganan |
| :---: | :--- | :--- | :--- |
| **P0 (Kritis)** | **Dualisme Tema & Warna Gelap di Seluruh Sub-Halaman Admin** | Seluruh 10 sub-halaman `/dashboard/admin/*` memakai warna hitam/abu-abu gelap (`bg-slate-900`, `slate-950`, `text-white`) di atas kanvas terang `#FAFAF8`. Kontras jomplang, tidak konsisten dengan aktor lain, & terasa seperti 2 aplikasi berbeda. | **Dieksekusi langsung di sesi ini** |
| **P0 (Kritis)** | **Putusnya Alur Status Pesanan & Booking dari Admin** | Halaman `/dashboard/admin/orders` dan `/bookings` sebelumnya *read-only* (hanya baca). Admin tidak bisa memproses pesanan (`Menunggu` → `Siap Diambil` → `Lunas`) atau menugaskan montir ke booking, sehingga status di sisi Pelanggan (`/account/orders`) tidak pernah bergerak! | **Dieksekusi langsung di sesi ini** |
| **P1 (Tinggi)** | **Fitur Admin Belum Efisien & Ada API yang Tidak Terpakai UI** | API `POST /api/admin/inventory` (tambah produk), `GET/PUT /api/admin/procurement` (lihat & selesaikan pengadaan), serta `PUT /api/notifications` belum terhubung di UI sub-halaman Admin. Halaman admin juga memakai `return null` saat sesi habis alih-alih `redirect('/login')`. | **Dieksekusi langsung di sesi ini** |
| **P2 (Lanjutan)** | **Personalisasi Mendalam & Sinkronisasi Real-Time Data Lintas Aktor** | Garasi motor pelanggan, poin loyalitas, sinkronisasi stok gudang DB ↔ katalog wizard, serta pemotongan stok otomatis saat montir mencatat `partsUsed` masih terpisah. | **Roadmap Terstruktur (Bagian 4)** |

---

## 🎨 2. AUDIT UI/UX & KONSISTENSI VISUAL LINTAS AKTOR

### 2.1 Standar Palet Resmi Sistem (*Single Source of Truth*)
Mengacu pada [globals.css](file:///d:/laragon/www/WebsiteBengkel/src/app/globals.css), sistem hanya memiliki **satu tema resmi** (Mode Klasik / Warm Automotive):
* **Kanvas Utama:** `#FAFAF8` (`bg-background`) & Kartu: `#FFFFFF` (`bg-surface` / `.classic-card`)
* **Garis Batas:** `#D6CDB8` (`border-border`) dengan aksen Emas Otomotif `#B8860B` (`text-primary`, `bg-primary`)
* **Teks Utama & Sekunder:** `#1A1A1A` (`text-foreground`) & `#6B6355` (`text-muted`)
* **Lencana Status Terpadu:** `.badge-orange` (Menunggu), `.badge-blue` (Proses/Dikonfirmasi), `.badge-green` (Siap/Valid/Lunas), `.badge-red` (Habis/Batal/Ditolak).

### 2.2 Ketidakselarasan yang Ditemukan Saat Audit
1. **Aktor Admin (`/dashboard/admin/*` — 10 Sub-Halaman):**
   * *Temuan:* `orders`, `bookings`, `validation`, `inventory`, `vehicles`, `procurement`, `recap`, `users`, `notifications`, dan `assisted-order` masih menggunakan warna gelap (`bg-slate-900`, `bg-slate-950`, `border-slate-800`, `text-slate-400`, `bg-blue-600`).
   * *Perbaikan:* Konversi total 100% ke `.classic-card`, `bg-surface`, `bg-surface-hover`, `border-border`, `text-foreground`, `.btn-primary`, `.btn-secondary`, dan `.badge-*`, lengkap dengan *stat counter cards*, *search bar*, dan tab filter yang seragam dengan halaman Pekerja & Pelanggan.
2. **Sisa Dead-Code Dual-Theme (`isModern`):**
   * *Temuan:* File seperti `booking/page.tsx`, `EmergencySOSModal.tsx`, `OdometerSelector.tsx`, `ServiceCalculator.tsx`, serta komponen dropdown di `sparepart/page.tsx` (`bg-slate-900` pada menu dropdown sort) masih menyimpan percabangan `isModern` padahal `ThemeContext` sudah terkunci ke `"klasik"`.
   * *Rekomendasi Lanjutan:* Pada batch bersih-bersih berikutnya, hapus seluruh percabangan `isModern ? ... : ...` dan ganti dropdown `bg-slate-900` pada `sparepart/page.tsx` agar bersih 100%.

---

## ⚙️ 3. AUDIT LOGIKA SISTEM & EFISIENSI OPERASIONAL PER AKTOR

### 3.1 Aktor Admin / Pemilik & Kasir (`/dashboard/admin/*`)
| Halaman | Kelemahan Logika & UX Sebelumnya | Peningkatan Wajib (Personalisasi & Efisiensi) |
| :--- | :--- | :--- |
| **`/admin` (Dashboard)** | Mengembalikan `null` jika sesi tidak valid (berisiko layar kosong). | Gunakan `redirect('/login?returnUrl=/dashboard/admin')`, pertahankan ringkasan 6 metrik, Rekap Sore WA, Smart Stock Alert, dan tautan cepat. |
| **`/admin/orders`** | **Hanya Read-Only!** Admin tidak bisa memproses status pesanan maupun menghubungi pembeli. | Tambahkan API `PATCH /api/admin/orders`, tombol progres 1-klik (`Konfirmasi` → `Siapkan di Rak` → `Siap Diambil` → `Selesai`), filter tab, pencarian nota, + tombol WA ke pembeli. |
| **`/admin/bookings`** | **Hanya Read-Only!** Tidak bisa menugaskan mekanik dan tidak bisa konfirmasi/mulai/selesaikan booking. | Tambahkan API `PATCH /api/admin/bookings`, dropdown pilih Mekanik, tombol ubah status cepat + notifikasi otomatis ke mekanik & pelanggan, + tombol WA pelanggan. |
| **`/admin/validation`** | Tampilan gelap tanpa filter pencarian dan ringkasan angka cepat. | Seragamkan ke tema utama, tambah stat jumlah menunggu/valid/ditolak, chip suku cadang yang dipakai, dan alur tolak ber-alasan yang jelas. |
| **`/admin/inventory`** | Tidak bisa **menambah produk baru** lewat UI (meski API `POST` sudah ada) dan tidak ada kolom pencarian. | Tambah tombol & form **+ Tambah Sparepart Baru** (terhubung ke kategori DB), kolom pencarian SKU/nama, edit cepat harga/stok, dan tombol kulakan WA untuk stok menipis/habis. |
| **`/admin/vehicles`** | Tampilan gelap kaku tanpa ringkasan jumlah brand/motor/transmisi. | Seragamkan kartu `.classic-card`, tampilkan badge transmisi (`Matic`/`Manual`) & jumlah kecocokan sparepart per motor. |
| **`/admin/procurement`** | Setelah submit pengadaan, admin tidak bisa melihat riwayat rencana belanja maupun menandai barang sudah diterima (`ordered` → `received`). | Tampilkan daftar riwayat rencana pengadaan (`GET /api/admin/procurement`), tombol ubah status (`PUT /api/admin/procurement`), perbaikan kalkulasi total estimasi real-time, & tombol kirim daftar belanja via WhatsApp ke supplier. |
| **`/admin/recap`** | Input tanggal manual tanpa pintasan periode dan metrik durasi mekanik belum ditotal. | Tambah tombol pintasan periode (*Hari Ini*, *7 Hari Terakhir*, *Bulan Ini*), total jam/menit kerja per mekanik, dan kartu ringkas per pekerja. |
| **`/admin/users`** | Tidak bisa memfilter berdasarkan role (`Admin`, `Mekanik`, `Pelanggan`) atau mencari nomor HP/nama. | Tambah stat jumlah aktor per role, filter tab role, pencarian user, dan opsi buat akun (`worker`, `admin`, `buyer`). |
| **`/admin/notifications`** | Belum memakai `NotificationsClient` (tidak ada tombol tandai sudah dibaca & tab filter). | Gunakan komponen `NotificationsClient` terpadu seperti Pekerja & Pelanggan agar konsisten 100%. |
| **`/admin/assisted-order`** | Tidak ada tombol +/- jumlah barang di keranjang walk-in, tampilan gelap. | Ubah ke `.classic-card`, tambah tombol `-` / `+` qty sesuai batas stok fisik, & tampilan ringkas kasir cepat. |

### 3.2 Aktor Pekerja / Mekanik (`/dashboard/worker/*`)
* **Kondisi Saat Ini (Sudah Direvamp di Tahap 10):** Pesanan Jasa (SPK), Pekerjaan Saya, Input Pekerjaan (preset 1-tap), Laporan Operasional, dan Notifikasi sudah memakai tema terpadu dan terhubung API.
* **Celah Efisiensi Berikutnya (Untuk Tahap Lanjutan):**
  1. **Sinkronisasi Pit Stop Live Monitor (Homepage ↔ Worker ↔ Admin):** Saat ini `WorkerPitControl.tsx` masih menyimpan status Lift 1–3 di state memori browser (`useState`), belum tersimpan di database sehingga status di Beranda publik (`PitStopMonitor.tsx`) belum otomatis berubah ketika montir menekan tombol Pit di HP-nya. *Solusi:* Buat model/tabel `PitBay` di Prisma (3 baris: Pit 01, Pit 02, Pit 03) agar perubahan status oleh mekanik langsung live terbaca oleh pelanggan di beranda!
  2. **Integrasi Onderdil Terpasang ↔ Stok Gudang:** Pada form `Input Pekerjaan`, `partsUsed` saat ini berupa teks string. Di tahap berikutnya, hubungkan dengan daftar `Product` DB agar ketika kasir memvalidasi `WorkLog`, stok barang fisik otomatis berkurang tercatat sebagai `InventoryMovement (type: 'service_usage')`.

### 3.3 Aktor Pelanggan / Buyer (`/account/*`, `/sparepart`, `/booking`)
* **Kondisi Saat Ini:** Alur Wizard Sparepart 1-klik motor populer, Filter Budget, Keranjang Melayang, Buku Servis Digital, Kartu Member, dan Halaman Pesanan (`/account/orders`) sudah berjalan stabil (200 OK).
* **Celah Personalisasi & Efisiensi Berikutnya (Untuk Tahap Lanjutan):**
  1. **Garasi Motor Pribadi Nyata (`CustomerVehicle`):** Di `/account/page.tsx`, kartu kesehatan oli/CVT/rem masih menggunakan angka contoh statis. Tambahkan form "+ Tambah Motor Saya" (Plat Nomor, Tipe Motor, Kilometer Saat Ini) sehingga persentase ganti oli dan pengingat servis 2.000 KM dihitung **asli dari riwayat `Booking` & `WorkLog` motor pelanggan tersebut**.
  2. **Poin Loyalitas Otomatis:** Di `/account/profile/page.tsx`, angka `120 Poin` masih statis. Hitung otomatis dari jumlah transaksi `Order` & `Booking` berstatus `completed` milik pelanggan di database.
  3. **Sinkronisasi Harga & Stok Katalog `/sparepart`:** Pastikan item katalog wizard menampilkan status stok *real-time* dari tabel `Product` jika produk terkait dikelola oleh Admin di menu Inventory.

### 3.4 Aktor Pengunjung Umum / Guest (`/`, `/sparepart`, `/booking`)
* **Celah Efisiensi & Keamanan Teknis:**
  1. **Tombol WhatsApp di Footer/Map/Booking:** Pastikan seluruh nomor WA terpusat pada satu konstanta (`NEXT_PUBLIC_WHATSAPP_BENGKEL`) dan memiliki format tautan seragam.
  2. **Peralihan `middleware.ts` → `proxy.ts`:** Next.js 16 menampilkan warning setiap server jalan karena konvensi `middleware.ts` lama; disarankan migrasi ke `proxy.ts` saat fase pembersihan infrastruktur.
  3. **Font Lokal Offline-Safe:** Saat ini `next/font/google` gagal mengunduh font `Inter` & `Outfit` bila build dilakukan di lingkungan tanpa internet. Pertimbangkan *self-hosted variable fonts* di `public/fonts/` atau `next/font/local` agar production build `npm run build` kebal tanpa koneksi internet.

---

## 🚀 4. PETA PRIORITAS EKSEKUSI LANJUTAN (FASE BERIKUTNYA)

1. **Fase A (Selesai di Sesi Ini — Penyelarasan Penuh Aktor Admin):**
   - Konversi 100% warna & layout 11 halaman `/dashboard/admin/*` menjadi seragam dengan sistem tema utama.
   - Menghidupkan API & kontrol interaktif Admin untuk mengubah status Order & Booking, menambah Produk Gudang, memproses Rencana Pengadaan, dan membaca Notifikasi.
2. **Fase B (Real-Time Bengkel & Stok Terhubung):**
   - Menghubungkan `PitStopMonitor` (Beranda) ↔ `WorkerPitControl` (Mekanik) melalui tabel `PitBay` di SQLite.
   - Memotong stok `Product` otomatis saat validasi `WorkLog` mekanik.
3. **Fase C (Personalisasi Pelanggan Asli & Produksi):**
   - Tabel `CustomerVehicle` & perhitungan otomatis Garasi Kesehatan Motor + Poin Loyalitas dari transaksi selesai.
   - Pembersihan dead-code `isModern`, migrasi `middleware` → `proxy`, dan persiapan font offline untuk deployment produksi.
