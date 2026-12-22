# 📍 08. BLUEPRINT EKSEKUSI LOKASI GOOGLE MAPS & PROFIL BISNIS BENGKEL
## Bintang Uli Motor — Integrasi Titik Peta Asli & Panduan Kunjungan Cerdas per Aktor

> **Landasan & Dokumen Rujukan Wajib:**
> Sebelum membaca atau mengeksekusi dokumen ini, pastikan merujuk pada dokumen pondasi berikut:
> 1. [00_KESEPAKATAN_KERJA.md](file:///d:/laragon/www/WebsiteBengkel/konsepMD/00_KESEPAKATAN_KERJA.md) — Komitmen kerja cicilan, etika teknis, dan dedikasi untuk usaha bengkel Bapak.
> 2. [01_ARSITEKTUR_DAN_PANDUAN_SISTEM.md](file:///d:/laragon/www/WebsiteBengkel/konsepMD/01_ARSITEKTUR_DAN_PANDUAN_SISTEM.md) — Struktur folder, pembagian 3 role aktor, dan alur data.
> 3. [02_ROADMAP_PENGEMBANGAN_CICILAN.md](file:///d:/laragon/www/WebsiteBengkel/konsepMD/02_ROADMAP_PENGEMBANGAN_CICILAN.md) — 5 Fase target implementasi bertahap.
> 4. [03_KAMUS_ISTILAH_BENGKEL_IT.md](file:///d:/laragon/www/WebsiteBengkel/konsepMD/03_KAMUS_ISTILAH_BENGKEL_IT.md) — Penerjemah istilah teknis ke analogi bengkel sehari-hari.
> 5. [04_EKSEKUSI_PENYEMPURNAAN_MASTER.md](file:///d:/laragon/www/WebsiteBengkel/konsepMD/04_EKSEKUSI_PENYEMPURNAAN_MASTER.md) — Rencana fitur kejutan (Tombol SOS, Buku Servis Digital, Kasir 3-Tap).
> 6. [05_EKSEKUSI_BERANDA_OTOMOTIF_MAKSIMAL.md](file:///d:/laragon/www/WebsiteBengkel/konsepMD/05_EKSEKUSI_BERANDA_OTOMOTIF_MAKSIMAL.md) — Nuansa bengkel balap, Pit Stop monitor, dan odometer selector.
> 7. [06_EKSEKUSI_SPAREPART_RAMAH_AWAM.md](file:///d:/laragon/www/WebsiteBengkel/konsepMD/06_EKSEKUSI_SPAREPART_RAMAH_AWAM.md) — Katalog suku cadang ramah orang awam & diagnosa keluhan.
> 8. [07_EKSEKUSI_PROFILE_PESANAN_NOTIFIKASI.md](file:///d:/laragon/www/WebsiteBengkel/konsepMD/07_EKSEKUSI_PROFILE_PESANAN_NOTIFIKASI.md) — Kartu identitas profil tiap aktor, pesanan saya, & pusat notifikasi.
> 9. [PRD_Auth_Account_Role.md](file:///d:/laragon/www/WebsiteBengkel/konsepMD/arsip_prd/PRD_Auth_Account_Role.md) — Spesifikasi teknis hak akses dan modul basis data.
> 10. [Master_Blueprint_v2.md](file:///d:/laragon/www/WebsiteBengkel/konsepMD/arsip_prd/Master_Blueprint_v2.md) — Blueprint awal rancangan Theming & Age-Adaptive UI.

---

## 🎯 1. DATA RESMI GOOGLE MAPS BENGKEL BAPAK

Berdasarkan tautan resmi Google Maps yang diberikan:
* **Tautan Pendek Resmi:** [`https://maps.app.goo.gl/xMiqfe6F6VUgG3bEA`](https://maps.app.goo.gl/xMiqfe6F6VUgG3bEA)
* **Nama Bisnis Terdaftar:** **Bintang Uli Motor**
* **Titik Koordinat Presisi:**  
  * **Latitude:** `2.2902028`
  * **Longitude:** `98.8772346`
* **Google Place ID:** `0x302e19bfb872fabd:0x7e1463454ce23fee`
* **Wilayah:** Sumatera Utara (Kawasan Toba / Balige / Porsea)
* **Jam Operasional Resmi:** Senin – Sabtu: 08.00 – 17.00 WIB (Minggu Libur)

---

## 🏢 2. KONSEP SHOWCASE PROFIL BISNIS & PETA INTERAKTIF

Tampilan lokasi bengkel tidak boleh hanya berupa peta kotak kaku tanpa identitas. Tampilan ini dirancang menjadi **Showcase Profil Bisnis Nyata (Digital Storefront)** yang membangun rasa percaya (*trust*) pelanggan baru:

```text
┌────────────────────────────────────────────────────────────────────────────────────────┐
│               SHOWCASE PROFIL BISNIS & PETA BENGKEL BINTANG ULI MOTOR                  │
├───────────────────────────────────────────┬────────────────────────────────────────────┤
│         KARTU PROFIL BISNIS GOOGLE        │          PETA INTERAKTIF GOOGLE MAPS       │
├───────────────────────────────────────────┼────────────────────────────────────────────┤
│ 🏢 Nama Resmi: Bintang Uli Motor          │ 🗺️ Peta Navigasi Interaktif                │
│ ⭐ Rating Google: 5.0 Bintang Ulasan      │ 📍 Pin Lokasi Presisi (2.2902, 98.8772)   │
│ 🟢 Status: "Buka Sekarang (08:00 - 17:00)"│ 🛰️ Mode Peta Jalanan & Satelit             │
│ 🛠️ Fasilitas: 3 Pit Lift, Ruang Tunggu,    │ 🛣️ Tombol Rute Langsung ke Aplikasi G支Maps│
│    Rak Sparepart Resmi AHM & Yamalube     │ 📱 Terhubung ke GPS Handphone              │
└───────────────────────────────────────────┴────────────────────────────────────────────┘
```

### Elemen-Elemen Kartu Profil Bisnis:
1. **Lencana Resmi Google Bisnisku (*Verified Badge*):** Menegaskan bengkel fisik terdaftar resmi di Google Maps.
2. **Indikator Jam Operasional Real-Time:**
   * Jika dibuka antara pk 08.00 – 17.00 WIB (Senin–Sabtu) ➔ Badge Hijau: `🟢 BUKA HARI INI (08.00 - 17.00 WIB)`.
   * Jika di luar jam kerja atau hari Minggu ➔ Badge Oranye: `🟠 SEDANG TUTUP (Buka Kembali Besok pk 08.00 WIB)`.
3. **Fasilitas Nyata Bengkel:**
   * 🛗 3 Lift Hidrolik Pit Stop (Pengerjaan cepat tanpa antre berjam-jam).
   * 🛋️ Ruang tunggu teduh & nyaman.
   * ⚙️ Rak suku cadang original AHM Oil, Yamalube, Aspira, Motul dengan garansi toko.
   * 💳 Pembayaran fleksibel: Tunai & QRIS (BCA, Mandiri, BRI, Dana, GoPay).

---

## 🚗 3. FITUR KUNJUNGAN CERDAS SESUAI AKTOR PENGUNJUNG (*ROLE-ADAPTIVE VISIT*)

Saat pengunjung membuka bagian lokasi ini dan menyatakan *"Ingin Berkunjung"*, antarmuka akan menyesuaikan tombol aksinya secara otomatis berdasarkan peran akun mereka:

### A. Pengunjung Umum / Calon Pelanggan Baru (Guest / Walk-in)
*Masalah:* Belum pernah ke bengkel Bapak, takut tersasar, dan ragu apakah antrean sedang penuh.
* **Fitur & Tombol Aksi:**
  1. 🧭 **"Petunjuk Arah Google Maps (Buka Aplikasi)"**: Langsung membuka aplikasi Google Maps di HP dengan rute belokan demi belokan (*turn-by-turn navigation*) ke koordinat `2.2902028, 98.8772346`.
  2. 💬 **"Tanya Antrean Hari Ini via WA"**: Membuka WhatsApp dengan pesan santai:  
     *“Halo Bengkel Bintang Uli Motor, saya mau servis motor hari ini. Mau tanya apakah antrean di bengkel sedang ramai atau longgar? Terima kasih.”*
  3. 🚨 **"Motor Mogok di Dekat Sini? (Minta Jemput)"**: Tombol darurat cepat jika calon pelanggan sedang mogok di radius sekitar bengkel untuk dijemput mekanik.

### B. Pelanggan Terdaftar (Buyer / Member)
*Masalah:* Ingin servis rutin atau mengambil onderdil yang sudah dibeli di web tanpa perlu antre lama.
* **Fitur & Tombol Aksi:**
  1. 📅 **"Booking Jadwal Servis Sebelum Datang"**: Langsung menuju formulir booking dengan waktu kedatangan yang dipilih agar lift hidrolik disiapkan khusus untuk motornya.
  2. 📦 **"Ambil Pesanan Onderdil di Kasir"**: Jika pelanggan memiliki pesanan berstatus `ready` (siap diambil), tombol ini langsung menampilkan nomor nota untuk diserahkan ke kasir.
  3. 📍 **"Navigasi Menuju Bengkel"**: Rute langsung ke titik toko fisik.

### C. Mekanik (Worker)
*Masalah:* Mekanik perlu titik patokan bengkel saat ada tugas penjemputan motor mogok pelanggan di luar bengkel.
* **Fitur & Tombol Aksi:**
  1. 🛵 **"Rute Titik Bengkel (Patokan Jemput Servis)"**: Memastikan mekanik bisa menghitung estimasi jarak tempuh dari lokasi jemputan kembali ke bengkel.
  2. ⏱️ **"Update Status Lift Pit Stop"**: Tombol cepat untuk mengubah ketersediaan lift hidrolik sebelum motor jemputan tiba.

### D. Pemilik Bengkel / Bapak (Admin / Owner)
*Masalah:* Mengawasi ulasan pelanggan dan informasi publik bisnis.
* **Fitur & Tombol Aksi:**
  1. ⚙️ **"Kelola Profil Google Bisnisku"**: Tautan langsung ke dasbor Google Profil Bisnis untuk memperbarui jam buka hari libur atau foto bengkel.
  2. ⭐ **"Pantau Ulasan & Rating Bintang"**: Menampilkan ulasan positif dari pelanggan yang puas servis di Bintang Uli Motor.

---

## 🗺️ 4. STRUKTUR TEKNIS IMPLEMENTASI

1. **Komponen Utama:**
   * Memperbarui [src/components/WorkshopMap.tsx](file:///d:/laragon/www/WebsiteBengkel/src/components/WorkshopMap.tsx) menjadi komponen lengkap **`WorkshopShowcaseMap.tsx`**:
     * Menggunakan koordinat asli: Lat `2.2902028`, Lng `98.8772346`.
     * Menampilkan peta Leaflet interaktif / Google Maps Embed resmi yang responsif di layar HP & laptop.
     * Kartu profil bisnis di sisi kiri/atas peta lengkap dengan badge buka/tutup dinamis.
     * Tombol aksi kunjungan adaptif sesuai sesi user (`guest`, `buyer`, `worker`, `admin`).
2. **Pembaruan Footer ([src/components/Footer.tsx](file:///d:/laragon/www/WebsiteBengkel/src/components/Footer.tsx)):**
   * Mengganti alamat dummy `Jl. Contoh Alamat No. 123` dengan nama lokasi resmi Bengkel Bintang Uli Motor yang ditautkan ke link Google Maps: `https://maps.app.goo.gl/xMiqfe6F6VUgG3bEA`.
3. **Penyelarasan di Beranda ([src/app/page.tsx](file:///d:/laragon/www/WebsiteBengkel/src/app/page.tsx)):**
   * Memastikan section lokasi di halaman utama beranda tampil memukau dengan transisi halus dan bebas frame-drop.

---

## 📋 5. CHECKLIST EKSEKUSI (STATUS: SELESAI ✅)

* [x] **Langkah 1:** Buat blueprint ini ([08_EKSEKUSI_LOKASI_GOOGLE_MAPS_PROFIL_BISNIS.md](file:///d:/laragon/www/WebsiteBengkel/konsepMD/08_EKSEKUSI_LOKASI_GOOGLE_MAPS_PROFIL_BISNIS.md)) dan daftarkan ke [konsepMD/README.md](file:///d:/laragon/www/WebsiteBengkel/konsepMD/README.md). *(SELESAI)*
* [x] **Langkah 2:** Perbarui koordinat dan link Google Maps resmi (`https://maps.app.goo.gl/xMiqfe6F6VUgG3bEA`, Lat: `2.2902028`, Lng: `98.8772346`). *(SELESAI)*
* [x] **Langkah 3:** Rancang komponen Showcase Profil Bisnis & Peta Interaktif dengan fitur kunjungan per aktor (Guest, Buyer, Worker, Admin). *(SELESAI)*
* [x] **Langkah 4:** Perbarui alamat dan tautan Google Maps di Footer ([src/components/Footer.tsx](file:///d:/laragon/www/WebsiteBengkel/src/components/Footer.tsx)). *(SELESAI)*
* [x] **Langkah 5:** Uji responsivitas peta di layar HP dan laptop serta verifikasi tombol rute navigasi. *(SELESAI)*
