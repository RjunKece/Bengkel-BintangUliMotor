# 🔧 10. BLUEPRINT EKSEKUSI REVAMP TOTAL FITUR AKTOR PEKERJA / MEKANIK
## Bengkel Bintang Uli Motor — Ergonomi Montir Lapangan, Desain Humanis, & Alur Kerja Proporsional

> **Landasan & Dokumen Rujukan Wajib:**
> Sebelum membaca atau mengeksekusi dokumen ini, pastikan merujuk pada seluruh dokumen pondasi sebelumnya:
> 1. [00_KESEPAKATAN_KERJA.md](file:///d:/laragon/www/WebsiteBengkel/konsepMD/00_KESEPAKATAN_KERJA.md) — Komitmen kerja cicilan, etika teknis, dan dedikasi untuk usaha bengkel Bapak.
> 2. [01_ARSITEKTUR_DAN_PANDUAN_SISTEM.md](file:///d:/laragon/www/WebsiteBengkel/konsepMD/01_ARSITEKTUR_DAN_PANDUAN_SISTEM.md) — Struktur folder, pembagian 3 role aktor, dan alur data sistem.
> 3. [02_ROADMAP_PENGEMBANGAN_CICILAN.md](file:///d:/laragon/www/WebsiteBengkel/konsepMD/02_ROADMAP_PENGEMBANGAN_CICILAN.md) — 5 Fase target implementasi bertahap.
> 4. [03_KAMUS_ISTILAH_BENGKEL_IT.md](file:///d:/laragon/www/WebsiteBengkel/konsepMD/03_KAMUS_ISTILAH_BENGKEL_IT.md) — Penerjemah istilah teknis ke analogi bengkel sehari-hari.
> 5. [04_EKSEKUSI_PENYEMPURNAAN_MASTER.md](file:///d:/laragon/www/WebsiteBengkel/konsepMD/04_EKSEKUSI_PENYEMPURNAAN_MASTER.md) — Rencana fitur kejutan (Tombol SOS, Buku Servis Digital, Checklist Jempol Mekanik, Kasir 3-Tap).
> 6. [05_EKSEKUSI_BERANDA_OTOMOTIF_MAKSIMAL.md](file:///d:/laragon/www/WebsiteBengkel/konsepMD/05_EKSEKUSI_BERANDA_OTOMOTIF_MAKSIMAL.md) — Nuansa bengkel balap, Pit Stop monitor, dan odometer selector.
> 7. [06_EKSEKUSI_SPAREPART_RAMAH_AWAM.md](file:///d:/laragon/www/WebsiteBengkel/konsepMD/06_EKSEKUSI_SPAREPART_RAMAH_AWAM.md) — Katalog suku cadang ramah orang awam & diagnosa keluhan.
> 8. [07_EKSEKUSI_PROFILE_PESANAN_NOTIFIKASI.md](file:///d:/laragon/www/WebsiteBengkel/konsepMD/07_EKSEKUSI_PROFILE_PESANAN_NOTIFIKASI.md) — Kartu identitas profil tiap aktor, pesanan saya, & pusat notifikasi.
> 9. [08_EKSEKUSI_LOKASI_GOOGLE_MAPS_PROFIL_BISNIS.md](file:///d:/laragon/www/WebsiteBengkel/konsepMD/08_EKSEKUSI_LOKASI_GOOGLE_MAPS_PROFIL_BISNIS.md) — Titik Google Maps asli bengkel Bapak, koordinat, dan rute navigasi.
> 10. [09_EKSEKUSI_SPAREPART_IMMERSIVE_DAN_PESANAN_SEMPURNA.md](file:///d:/laragon/www/WebsiteBengkel/konsepMD/09_EKSEKUSI_SPAREPART_IMMERSIVE_DAN_PESANAN_SEMPURNA.md) — Katalog onderdil immersive (1-tap terlaris, filter budget) & pesanan bebas eror.
> 11. [PRD_Auth_Account_Role.md](file:///d:/laragon/www/WebsiteBengkel/konsepMD/arsip_prd/PRD_Auth_Account_Role.md) — Spesifikasi teknis hak akses dan modul basis data.
> 12. [Master_Blueprint_v2.md](file:///d:/laragon/www/WebsiteBengkel/konsepMD/arsip_prd/Master_Blueprint_v2.md) — Blueprint awal rancangan Theming & Age-Adaptive UI.

---

## 🎯 1. LATAR BELAKANG & FILOSOFI DESAIN UNTUK MEKANIK

Aktor **Pekerja / Mekanik (Worker)** adalah ujung tombak operasional Bengkel Bintang Uli Motor. Kondisi fisik mereka saat menggunakan aplikasi ini sangat berbeda dengan pengunjung biasa:
* **Tangan Sering Kotor/Beroli:** Membutuhkan tombol besar (*thumb-friendly*), target sentuh minimal 44px–48px, dan alur klik seminimal mungkin.
* **Waktu yang Padat di Depan Motor:** Mekanik tidak punya waktu mengetik narasi panjang. Input harus banyak menggunakan *chips/pills* 1-ketukan untuk jenis servis, durasi, dan onderdil yang digunakan.
* **Perangkat yang Digunakan:** Lebih sering menggunakan HP/smartphone di samping motor atau tablet gantung di area Pit Stop, bukan laptop besar.
* **Masalah Desain Saat Ini:**
  1. Halaman fitur mekanik sebelumnya memakai warna gelap statis (*hardcoded* `slate-900 / border-slate-800`), terisolasi dari tema utama sistem yang menggunakan desain *warm automotive* terpadu (`classic-card`, `bg-surface`, `border-border`, `text-foreground`).
  2. Alur data belum saling terhubung secara manusiawi (misal: dari Pesanan Jasa belum langsung mengalir ke form pengerjaan dengan data terisi otomatis, dan validasi belum memberi rasa pencapaian bagi montir).
  3. Laporan dan notifikasi masih berupa tabel/daftar teks kaku tanpa konteks bengkel nyata.

---

## 🧭 2. PETA 5 FITUR UTAMA MEKANIK YANG AKAN DIRANCANG ULANG

| No | Fitur | URL Rute | Peran Utama bagi Mekanik |
| :---: | :--- | :--- | :--- |
| **1** | **Pesanan Jasa** | `/dashboard/worker/bookings` | Menerima & mengelola Surat Perintah Kerja (SPK) servis pelanggan yang masuk. |
| **2** | **Pekerjaan Saya** | `/dashboard/worker/work-logs` | Rekapitulasi riwayat pengerjaan motor, status persetujuan kasir, & estimasi poin/komisi harian. |
| **3** | **Input Pekerjaan** | `/dashboard/worker/input` | Formulir cepat pencatatan servis (baik dari booking online maupun pelanggan *walk-in* datang langsung). |
| **4** | **Laporan Operasional** | `/dashboard/worker/reports` | Saluran lapor cepat ke Bapak (Alat rusak/hilang, sparepart habis di rak, fasilitas kompresor/lift kendala). |
| **5** | **Pusat Notifikasi** | `/dashboard/worker/notifications` | Pengingat waktu servis motor masuk, konfirmasi validasi kasir, & pengumuman bengkel. |

---

## 🛠️ 3. RANCANGAN DETAIL UI/UX SETIAP FITUR

### 3.1 Fitur 1: Pesanan Jasa (`/dashboard/worker/bookings`)
*Konsep: Digital Job Order / SPK Monitor (Papan Tugas Servis Montir)*

#### Masalah Lama:
* Tampilan gelap kaku, tidak ada tab pemilah status, nomor HP pelanggan tidak bisa dihubungi langsung, dan informasi motor tidak menonjol.

#### Peningkatan UI/UX Baru:
1. **Header Ringkasan Cepat:**
   * Menampilkan counter kartu: `📌 Antrean Menunggu`, `⚡ Sedang Dikerjakan di Pit`, dan `✓ Selesai Hari Ini`.
2. **Filter Tab Interaktif:**
   * `Semua SPK` • `Perlu Dikerjakan Hari Ini` • `Sedang di Pit` • `Selesai`
3. **Kartu SPK Berformat Otomotif:**
   * **Badge Identitas Motor:** Badge merk warna-warni (Honda Merah, Yamaha Biru, Suzuki Biru Muda) + tipe motor + tahun/CC.
   * **Kotak Keluhan Pelanggan:** Sorotan visual warna amber berbunyi *"Keluhan Utama Pemilik Motor"* agar montir langsung tahu sumber masalah tanpa perlu banyak tanya lagi.
   * **Aksi Cepat 1-Ketukan:**
     * 🟢 **Tombol WhatsApp Pelanggan:** Template otomatis *"Halo Pak/Bu [Nama], motor [Tipe] sudah masuk antrean pit pengerjaan montir Bengkel Bintang Uli Motor."*
     * 🔵 **Tombol "Mulai Kerjakan di Pit":** Langsung mengalihkan ke `/dashboard/worker/input?bookingId=...` dengan data otomatis terisi (nama pelanggan, motor, jenis jasa).
     * 🟡 **Pilihan Pit Angkat (Bay 1 / Bay 2 / Express Bay):** Memilih lift hidrolik tempat motor dinaikkan.

---

### 3.2 Fitur 2: Pekerjaan Saya (`/dashboard/worker/work-logs`)
*Konsep: Papan Catatan Prestasi & Riwayat Pengerjaan Montir*

#### Masalah Lama:
* Hanya daftar riwayat monoton tanpa statistik harian, tidak ada indikasi kejelasan validasi kasir, dan tidak memotivasi montir.

#### Peningkatan UI/UX Baru:
1. **Papan Metrik Harian Montir (Daily Garage Stats):**
   * Total Motor Hari Ini (misal: `4 Unit`)
   * Total Jam/Menit Kerja Efektif (misal: `185 Menit`)
   * Status Validasi Kasir (`3 Divalidasi`, `1 Menunggu Kasir`)
2. **Filter Tab Status Pekerjaan:**
   * `Semua` • `Draft (Belum Kirim)` • `Menunggu Validasi Kasir` • `✓ Divalidasi` • `Perlu Revisi (Ditolak)`
3. **Kartu Riwayat Bernuansa Bengkel Asli:**
   * Label sumber pekerjaan: `🌐 Booking Online` atau `🛵 Langsung Datang (Walk-in)`.
   * Daftar suku cadang yang terpasang pada motor tersebut (misal: *Oli MPX2 + Kampas Rem Depan + Busi*).
   * Durasi pengerjaan dengan ikon stopwatch.
   * **Jika status "Ditolak / Revisi":** Kotak peringatan merah terang dengan pesan jelas dari kasir/Bapak, plus tombol 1-klik *"Perbaiki & Kirim Ulang"*.
4. **Tombol Melayang "+ Input Pekerjaan Baru"** yang mudah dijangkau jempol kanan montir.

---

### 3.3 Fitur 3: Input Pekerjaan (`/dashboard/worker/input`)
*Konsep: Formulir Cepat Ramah Jempol & Anti-Ribet (Thumb-Friendly Form)*

#### Masalah Lama:
* Terlalu banyak field ketik manual kosong; montir yang tangannya kotor akan malas mengisi sehingga pencatatan terbengkalai.

#### Peningkatan UI/UX Baru:
1. **Pilihan Sumber Pekerjaan (Mode Switcher):**
   * Mode A: *Menyambung dari Pesanan Booking* (data nama, nomor, dan motor otomatis terkunci).
   * Mode B: *Pelanggan Datang Langsung (Walk-in / Offline)* (form instan cepat).
2. **Preset Chips Servis Populer (1-Klik Pilih):**
   * `🛢️ Ganti Oli Mesin + Gardan`
   * `⚙️ Servis Rutin CVT Lengkap`
   * `🛑 Ganti Kampas Rem Depan/Belakang`
   * `⚡ Ganti Aki / Busi / Kelistrikan`
   * `🧼 Tune Up Injeksi & Gurah Mesin`
   * `🔧 Turun Mesin / Bongkar Blok`
   *(Mekanik tinggal ketuk chip tanpa perlu mengetik manual nama servis).*
3. **Preset Durasi Pengerjaan:**
   * Tombol pilihan cepat: `15 Menit` • `30 Menit` • `45 Menit` • `60 Menit` • `90+ Menit`.
4. **Pencatat Suku Cadang Cepat (*Quick Parts Selector*):**
   * Kotak chip onderdil yang paling sering diambil dari rak toko (Oli MPX2, Yamalube Power Matic, Busi Champion, Kampas Rem Federal, Vanbelt Gates). Montir tinggal tap item yang diambil.
5. **Aksi Penyimpanan Ganda:**
   * Tombol Sekunder: `Simpan Sebagai Draft` (jika pengerjaan belum tuntas atau motor ditinggal besok).
   * Tombol Utama (Besar & Kontras): `Kirim ke Kasir untuk Divalidasi ➔` (memicu notifikasi ke admin).

---

### 3.4 Fitur 4: Laporan Operasional Bengkel (`/dashboard/worker/reports` & `/new`)
*Konsep: Saluran Komunikasi Kendala Bengkel Langsung ke Pemilik (Bapak)*

#### Masalah Lama:
* Kategori teks biasa, tidak ada skala darurat bengkel, dan jika ada alat vital rusak (seperti kompresor macet) tidak ada saluran cepat ke WhatsApp Bapak.

#### Peningkatan UI/UX Baru:
1. **Klasifikasi Masalah Nyata di Bengkel:**
   * `🧰 Kunci / Peralatan Rusak / Kurang Lengkap`
   * `📦 Stok Suku Cadang Habis di Rak Kasir`
   * `⚡ Kendala Fasilitas (Kompresor Angin, Lift Hidrolik, Listrik)`
   * `⚠️ Masalah Kendaraan Khusus / Komplain Pelanggan`
2. **Tingkat Urgensi Jelas:**
   * `🟢 Normal / Kebutuhan Rutin`
   * `🟡 Perlu Perhatian Minggu Ini`
   * `🔴 KRITIS / BENGKEL TERGANGGU (Macet Pengerjaan)`
3. **Pintasan Cepat "Lapor Darurat via WhatsApp ke Bapak":**
   * Jika mekanik memilih tingkat *Kritis/Darurat*, muncul tombol hijau WA yang langsung memformat pesan WhatsApp ke nomor pemilik:
     *"Bapak, ini montir melaporkan kendala mendesak di bengkel: [Judul Laporan]. Mohon petunjuk atau bantuan segera."*
4. **Timeline Penanganan Laporan:**
   * Status terlihat jelas: `1. Terkirim` ➔ `2. Dibaca Bapak` ➔ `3. Dalam Tindak Lanjut` ➔ `4. Selesai Ditangani`.

---

### 3.5 Fitur 5: Pusat Notifikasi Mekanik (`/dashboard/worker/notifications`)
*Konsep: Radar Informasi Kerja Montir (Real-Time Notification Hub)*

#### Masalah Lama:
* Tampilan titik teks datar tanpa pemilah kategori, dan belum ada tombol interaktif untuk menandai sudah dibaca secara serempak.

#### Peningkatan UI/UX Baru:
1. **Tab Pemilah Notifikasi:**
   * `Semua` • `Belum Dibaca` • `🏍️ Booking Motor Baru` • `✅ Validasi Kasir` • `📢 Info Bengkel`
2. **Visual Kartu Interaktif:**
   * Ikon unik per jenis pemberitahuan (Kalender untuk booking, Centang Emas untuk validasi pengerjaan, Kunci Pas untuk peringatan sparepart).
   * Tanggal & jam relatif Indonesia (*"15 menit lalu"*, *"Hari ini 10.30 WIB"*).
   * Titik merah terang (*Unread Badge*) yang hilang setelah dibaca.
3. **Aksi Tombol Nyata di Tiap Kartu:**
   * Kartu booking baru memuat tombol langsung `[Buka SPK Pengerjaan ➔]`.
   * Kartu validasi disetujui memuat ucapan `[Lihat Rekap Log Kerja ➔]`.
4. **Tombol Atas "Tandai Semua Sudah Dibaca":**
   * Mengintegrasikan pemanggilan API `/api/notifications` sehingga titik merah pada navbar dan halaman langsung bersih.

---

## 🎨 4. STANDARISASI SISTEM TEMA & KONSISTENSI VISUAL

Semua halaman di atas akan distandarisasi menggunakan token CSS terpadu yang ramah mata dan selaras dengan beranda bengkel:
* **Background & Kontainer:** Menggunakan `classic-card p-5 md:p-6 rounded-2xl bg-surface border-2 border-border shadow-sm`.
* **Warna Status Baku:**
  * Menunggu / Requested: `badge-orange` (Latar oranye hangat, teks oranye gelap).
  * Sedang Dikerjakan / Confirmed: `badge-blue` (Latar biru otomotif).
  * Selesai / Validated: `badge-green` (Latar hijau emerald).
  * Ditolak / Cancelled: `badge-red` (Latar merah).
* **Tipografi:** Menggunakan font display tegas (`font-display font-extrabold`) untuk nama motor dan jenis servis agar mudah dibaca dari jarak 1 meter saat mekanik berdiri di samping motor.

---

## 📋 5. CHECKLIST RENCANA EKSEKUSI TEKNIS (PANDUAN CODING)

Berikut langkah berurutan yang akan dikerjakan saat instruksi eksekusi diberikan:

- [x] **Langkah 1: Migrasi Styling & Komponen Pesanan Jasa (`bookings/page.tsx`)**
  - Ganti styling `slate-900` dengan `classic-card` dan token desain proyek.
  - Tambahkan filter tab status (Semua, Menunggu, Sedang di Pit, Selesai).
  - Tambahkan tombol WhatsApp kontak pelanggan dan tombol aksi "Kerjakan di Pit".
- [x] **Langkah 2: Transformasi Halaman Pekerjaan Saya (`work-logs/page.tsx`)**
  - Buat komponen metrik pencapaian montir hari ini (Jumlah Motor & Menit Kerja).
  - Tampilkan rincian onderdil yang digunakan dan status validasi kasir.
  - Tambahkan filter tab dan penanganan alasan penolakan kasir.
- [x] **Langkah 3: Perombakan Total Halaman Input Pekerjaan (`input/page.tsx`)**
  - Buat tombol preset 1-klik untuk jenis servis terpopuler bengkel.
  - Buat tombol preset durasi waktu (15m, 30m, 45m, 60m).
  - Tambahkan pemilih suku cadang cepat dari rak toko.
  - Sediakan tombol ganda "Simpan Draft" dan "Kirim Validasi".
- [x] **Langkah 4: Peningkatan Laporan Operasional Bengkel (`reports/page.tsx` & `reports/new/page.tsx`)**
  - Kategori masalah operasional bengkel yang autentik.
  - Badge tingkat urgensi warna-warni.
  - Integrasi 1-klik Lapor Darurat WhatsApp ke nomor Bapak.
- [x] **Langkah 5: Peningkatan Pusat Notifikasi Mekanik (`notifications/page.tsx`)**
  - Tambahkan filter kategori notifikasi.
  - Tambahkan tombol "Tandai Semua Sudah Dibaca" via API.
  - Tautan aksi langsung ke SPK atau log kerja bersangkutan.
- [x] **Langkah 6: Pengujian Komprehensif Seluruh Rute Mekanik**
  - Uji coba login sebagai `081111111111` / `worker123`.
  - Verifikasi semua rute mengembalikan HTTP Status 200 OK tanpa eror hidrasi atau crash.
- [x] **Langkah 7: Update Indeks Dokumentasi `konsepMD/README.md`**.
