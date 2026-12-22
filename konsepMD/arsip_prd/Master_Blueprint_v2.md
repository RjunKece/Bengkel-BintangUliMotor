# 🚀 Master Blueprint (v3.0 Updated): Bengkel Bintang Uli Motor
## Standar Arsitektur Sistem, Ergonomi 4 Aktor, & UI/UX Warm Automotive Terpadu

> **Status Dokumen:** Pembaruan Penuh dari *Master Blueprint v2 (Age-Adaptive Dual Mode)* ke **Unified Warm Automotive Workshop Design** & **Arsitektur 4 Role (`buyer`, `worker`, `cashier`, `admin`)**.  
> **Rujukan Lanjutan:** [README konsepMD](file:///d:/laragon/www/WebsiteBengkel/konsepMD/README.md) • [Blueprint Kasir #12](file:///d:/laragon/www/WebsiteBengkel/konsepMD/12_EKSEKUSI_AKTOR_KASIR_TERPADU.md) • [Folder Alur Fitur & SOP](file:///d:/laragon/www/WebsiteBengkel/konsepMD/Alur_Fitur_Logika_dan_Tata_Pengerjaan/README.md)

---

## 🎯 1. VISI PRODUK & EVOLUSI DESAIN

**Bengkel Bintang Uli Motor** adalah platform bengkel digital resmi yang melayani seluruh siklus operasional bengkel motor secara nyata: mulai dari etalase onderdil publik, booking servis, eksekusi montir di area Pit Stop, transaksi kasir meja depan, hingga kontrol stok dan laporan pemilik.

### Mengapa Dual-Mode (Klasik vs Modern Dark) Disatukan Menjadi Satu Tema Tunggal?
Pada versi awal (`v2`), sistem mencoba memisahkan "Mode Klasik Terang" dan "Mode Modern Dark". Dalam praktik evaluasi UI/UX nyata:
1. Pemeliharaan dua tema memicu inkonsistensi visual (muncul halaman gelap `bg-slate-900` di dalam dashboard yang terang).
2. Pelanggan dari berbagai rentang usia (orang tua maupun anak muda), montir lapangan dengan layar HP di luar ruangan, serta kasir meja depan sama-sama membutuhkan **keterbacaan tinggi (*high contrast*), warna hangat yang tepercaya, dan tombol yang jelas** (*Warm Automotive Workshop Palette*).

### 🎨 Sistem Desain Resmi (Single Source of Truth — `src/app/globals.css`)
- **Kanvas Utama:** `#FAFAF8` (`bg-background`) & Permukaan Kartu: `#FFFFFF` (`bg-surface`, kelas `.classic-card`).
- **Teks & Kontras:** `#1A1A1A` (`text-foreground`) & Sekunder `#6B6355` (`text-muted`).
- **Aksen Utama (Emas Otomotif & Bengkel):** `#B8860B` (`--primary`), `#FFF3D6` (`--primary-light`), Hijau Sekunder `#2E5A3A`, Aksen Oranye `#C4581A`.
- **Tipografi:** `Outfit` (Display/Judul tegas) & `Inter` (Body UI terbaca jelas dengan `base-font-size: 17px`).
- **Komponen Baku:** `.classic-card`, `.btn-primary`, `.btn-secondary`, `.badge-orange`, `.badge-blue`, `.badge-green`, `.badge-red`, `.badge-gold`.

---

## 👥 2. ERGONOMI UI/UX KHUSUS PER AKTOR

1. **Pengunjung Umum (Guest) & Pelanggan (`buyer` — `/`, `/sparepart`, `/booking`, `/account/*`):**
   - **Bahasa Ramah Orang Awam:** Istilah bengkel diterjemahkan ke bahasa keluhan sehari-hari (*"Tarikan Awal Gredek"*, *"Rem Kurang Pakem"*), taraf anggaran (*Pilihan Hemat / Asli Dealer / Performa*), dan panduan kapan ganti onderdil lagi.
   - **Anti-Salah-Beli & Kepercayaan:** Garansi Tukar Toko, Jalur Cepat 1-Klik 6 Motor Terlaris, `PitStopMonitor` live, `OdometerSelector`, `WorkshopMap` Google Maps presisi (`2.2902028, 98.8772346`), serta `EmergencySOSModal`.
   - **Area Akun Pribadi (`/account/*`):** Buku Servis Digital, Kartu Member Loyalitas, Pelacakan Pesanan 4-Tahap + Nota Cetak/WA, serta Notifikasi berkategori.

2. **Pekerja / Mekanik (`worker` — `/dashboard/worker/*`):**
   - **Ergonomi Tangan Beroli (*Thumb-Friendly*):** Target tombol besar, *1-tap service presets*, *1-tap duration presets* (15–120 menit), *chip* suku cadang populer, dan *checklist* template tindakan di `/dashboard/worker/input`.
   - **Papan Tugas Nyata:** Monitor 3 Pit Hidrolik (`WorkerPitControl`), SPK `Pesanan Jasa` dengan sorotan keluhan & tombol WA pelanggan, metrik harian montir di `Pekerjaan Saya`, serta saluran `Laporan Operasional` ke Pemilik.

3. **Kasir Meja Depan (`cashier` — `/dashboard/cashier/*` — Target Blueprint #12):**
   - **Kecepatan Transaksi & Akurasi Nota:** Layout *POS Walk-In Dual Column* (kiri pilih barang cepat, kanan struk + hitung kembalian Tunai/QRIS otomatis), proses status pesanan online (`pending` → `ready` → `completed`), penugasan montir pada antrean booking, dan verifikasi harian suku cadang pada log montir sebelum ditagihkan.
   - **Keamanan:** Harga & stok bersifat *read-only* agar kasir tidak dapat mengubah harga jual sepihak.

4. **Admin / Pemilik Bengkel (`admin` — `/dashboard/admin/*`):**
   - **Kontrol Strategis & Eksekutif:** Terbebas dari transaksi receh kasir meja depan agar fokus pada **Rekap Sore Tutup Toko 17.00 WIB 1-Klik ke WhatsApp**, **Smart Stock Alert & Kulakan**, **Gudang Harga & Stok (`inventory`)**, **Pengadaan (`procurement`)**, **Rekap Kinerja & Komisi Montir (`recap`)**, **Manajemen Akun Staf (`users`)**, dan **Penanganan Laporan Kendala Bengkel (`reports`)**.

---

## ✅ 3. STANDAR KUALITAS & ANTI-ERROR (PRODUCTION CHECKLIST)

- **Zero Dead-End Auth:** Setiap halaman terproteksi menggunakan `verifySession()` + `redirect()` (dilarang `return null`), disertai proteksi berlapis `src/middleware.ts` & API Role Guard.
- **Zero Hydration Mismatch:** Semua tanggal transaksi/antrean pada Server Component diserialisasi ke format WIB deterministik sebelum dikirim ke Client Component.
- **Transaksi Atomik:** Checkout keranjang & POS menggunakan `prisma.$transaction` guna menjamin stok `Product` tidak minus dan selalu tercatat ke `InventoryMovement` serta `AuditLog`.
- **Fallback Aset & Empty State:** Tidak boleh ada gambar broken atau state `undefined` — selalu sediakan ikon fallback, pesan empty-state informatif, serta tautan aksi lanjutan.
