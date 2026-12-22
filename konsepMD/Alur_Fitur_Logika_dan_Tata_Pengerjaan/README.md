# 📘 PANDUAN LENGKAP ALUR FITUR, LOGIKA, & TATA PENGERJAAN SISTEM
## Bengkel Bintang Uli Motor — Blueprint Operasional & Teknis Terpadu (Arsitektur 4 Role + Guest)

> **Landasan & Dokumen Rujukan Wajib:**
> Folder ini merupakan pusat referensi resmi yang menjelaskan cara kerja fitur, alur logika data, serta tata pengerjaan (*SOP*) seluruh aktor di website **Bengkel Bintang Uli Motor**, merujuk pada seluruh dokumen pondasi:
> - [00_KESEPAKATAN_KERJA.md](file:///d:/laragon/www/WebsiteBengkel/konsepMD/00_KESEPAKATAN_KERJA.md)
> - [01_ARSITEKTUR_DAN_PANDUAN_SISTEM.md](file:///d:/laragon/www/WebsiteBengkel/konsepMD/01_ARSITEKTUR_DAN_PANDUAN_SISTEM.md)
> - [02_ROADMAP_PENGEMBANGAN_CICILAN.md](file:///d:/laragon/www/WebsiteBengkel/konsepMD/02_ROADMAP_PENGEMBANGAN_CICILAN.md)
> - [03_KAMUS_ISTILAH_BENGKEL_IT.md](file:///d:/laragon/www/WebsiteBengkel/konsepMD/03_KAMUS_ISTILAH_BENGKEL_IT.md)
> - [04_EKSEKUSI_PENYEMPURNAAN_MASTER.md](file:///d:/laragon/www/WebsiteBengkel/konsepMD/04_EKSEKUSI_PENYEMPURNAAN_MASTER.md)
> - [05_EKSEKUSI_BERANDA_OTOMOTIF_MAKSIMAL.md](file:///d:/laragon/www/WebsiteBengkel/konsepMD/05_EKSEKUSI_BERANDA_OTOMOTIF_MAKSIMAL.md)
> - [06_EKSEKUSI_SPAREPART_RAMAH_AWAM.md](file:///d:/laragon/www/WebsiteBengkel/konsepMD/06_EKSEKUSI_SPAREPART_RAMAH_AWAM.md)
> - [07_EKSEKUSI_PROFILE_PESANAN_NOTIFIKASI.md](file:///d:/laragon/www/WebsiteBengkel/konsepMD/07_EKSEKUSI_PROFILE_PESANAN_NOTIFIKASI.md)
> - [08_EKSEKUSI_LOKASI_GOOGLE_MAPS_PROFIL_BISNIS.md](file:///d:/laragon/www/WebsiteBengkel/konsepMD/08_EKSEKUSI_LOKASI_GOOGLE_MAPS_PROFIL_BISNIS.md)
> - [09_EKSEKUSI_SPAREPART_IMMERSIVE_DAN_PESANAN_SEMPURNA.md](file:///d:/laragon/www/WebsiteBengkel/konsepMD/09_EKSEKUSI_SPAREPART_IMMERSIVE_DAN_PESANAN_SEMPURNA.md)
> - [10_EKSEKUSI_REVAMP_FITUR_PEKERJA_MEKANIK.md](file:///d:/laragon/www/WebsiteBengkel/konsepMD/10_EKSEKUSI_REVAMP_FITUR_PEKERJA_MEKANIK.md)
> - [11_ANALISIS_UI_UX_DAN_LOGIKA_SISTEM.md](file:///d:/laragon/www/WebsiteBengkel/konsepMD/Update%20Web%20personalisasi%20dan%20maksimal%20serta%20efisiensi%20aktor/11_ANALISIS_UI_UX_DAN_LOGIKA_SISTEM.md)
> - [12_EKSEKUSI_AKTOR_KASIR_TERPADU.md](file:///d:/laragon/www/WebsiteBengkel/konsepMD/12_EKSEKUSI_AKTOR_KASIR_TERPADU.md) ⭐ *(Blueprint Pemisahan Kasir vs Admin)*
> - Arsip PRD: [PRD_Auth_Account_Role.md](file:///d:/laragon/www/WebsiteBengkel/konsepMD/arsip_prd/PRD_Auth_Account_Role.md), [PRD_Redesign.md](file:///d:/laragon/www/WebsiteBengkel/konsepMD/arsip_prd/PRD_Redesign.md), & [Master_Blueprint_v2.md](file:///d:/laragon/www/WebsiteBengkel/konsepMD/arsip_prd/Master_Blueprint_v2.md)

---

### 📂 Daftar Dokumen di Dalam Folder Ini

1. **[01_MATRIKS_AKTOR_OTENTIKASI_DAN_KEAMANAN.md](file:///d:/laragon/www/WebsiteBengkel/konsepMD/Alur_Fitur_Logika_dan_Tata_Pengerjaan/01_MATRIKS_AKTOR_OTENTIKASI_DAN_KEAMANAN.md)**  
   Menguraikan matriks 4 role terautentikasi (`buyer`, `worker`, `cashier`, `admin`) + `Guest`, mekanisme JWT session cookie, aturan penjagaan `middleware.ts`, serta pembagian ketat hak akses antar-staf.

2. **[02_ALUR_FITUR_DAN_LOGIKA_PELANGGAN_PUBLIK.md](file:///d:/laragon/www/WebsiteBengkel/konsepMD/Alur_Fitur_Logika_dan_Tata_Pengerjaan/02_ALUR_FITUR_DAN_LOGIKA_PELANGGAN_PUBLIK.md)**  
   Menjelaskan alur lengkap dari pengunjung membuka beranda, memilih motor & onderdil (`/sparepart`), proses checkout transaksional (`/cart` → `POST /api/orders`), booking jadwal servis (`/booking` → `POST /api/bookings`), hingga pelacakan di `/account/*`.

3. **[03_ALUR_FITUR_DAN_LOGIKA_MEKANIK_WORKSHOP.md](file:///d:/laragon/www/WebsiteBengkel/konsepMD/Alur_Fitur_Logika_dan_Tata_Pengerjaan/03_ALUR_FITUR_DAN_LOGIKA_MEKANIK_WORKSHOP.md)**  
   Menjelaskan siklus kerja montir dari menerima SPK dari Kasir (`/dashboard/worker/bookings`), memulai pengerjaan di Pit Stop, mencatat `WorkLog` (`/input`), memantau status verifikasi Kasir (`/work-logs`), serta mengirim laporan kendala bengkel ke Pemilik (`/reports`).

4. **[04_ALUR_FITUR_DAN_LOGIKA_ADMIN_DAN_PEMILIK.md](file:///d:/laragon/www/WebsiteBengkel/konsepMD/Alur_Fitur_Logika_dan_Tata_Pengerjaan/04_ALUR_FITUR_DAN_LOGIKA_ADMIN_DAN_PEMILIK.md)**  
   Menjelaskan pemisahan tugas antara **Kasir Meja Depan (`/dashboard/cashier`)** *(POS walk-in, konfirmasi order & booking harian, penugasan montir, verifikasi nota harian)* dan **Admin / Pemilik (`/dashboard/admin`)** *(kontrol harga & stok gudang, pengadaan distributor, rekap komisi montir, user management, audit & rekap sore 17.00 WIB)*.

5. **[05_TATA_PENGERJAAN_HARIAN_SOP_DAN_MAINTENANCE.md](file:///d:/laragon/www/WebsiteBengkel/konsepMD/Alur_Fitur_Logika_dan_Tata_Pengerjaan/05_TATA_PENGERJAAN_HARIAN_SOP_DAN_MAINTENANCE.md)**  
   Panduan praktis langkah demi langkah (*SOP*) operasional bengkel harian melibatkan Pelanggan, Kasir, Mekanik, dan Pemilik (08.00–17.00 WIB), aturan standar UI/UX, serta prosedur pemeliharaan database SQLite.

---

### 🔄 Diagram Keterhubungan Logika Besar Sistem (Dengan Aktor Kasir)

```mermaid
flowchart LR
    G["Pengunjung / Pelanggan"] -->|"Beli Onderdil Online"| O["Order (pending)"]
    G -->|"Booking Servis"| B["Booking (requested)"]
    G -->|"Datang Langsung"| C["Kasir Meja Depan (/dashboard/cashier)"]
    O -->|"Kasir Proses Rak & Bayar"| C
    C -->|"Status: ready -> completed"| G
    B -->|"Kasir Konfirmasi & Tugaskan"| W["Mekanik / Worker (/dashboard/worker)"]
    W -->|"Kerjakan di Pit -> Input WorkLog"| WL["WorkLog (submitted)"]
    WL -->|"Verifikasi & Nota Tagihan"| C
    C -->|"Setoran Shift & Laporan"| A["Admin / Pemilik (/dashboard/admin)"]
    W -->|"Lapor Alat / Stok Kritis"| A
    A -->|"Atur Harga, Stok, Kulakan, Rekap"| A
```
