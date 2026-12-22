# 👤 07. BLUEPRINT EKSEKUSI PROFIL AKTOR, PESANAN SAYA, & NOTIFIKASI
## Bintang Uli Motor — Peningkatan Kenyamanan Personal & Transparansi Interaksi

> **Landasan & Dokumen Rujukan Wajib:**
> Sebelum membaca atau mengeksekusi dokumen ini, pastikan merujuk pada dokumen pondasi berikut:
> 1. [00_KESEPAKATAN_KERJA.md](file:///d:/laragon/www/WebsiteBengkel/konsepMD/00_KESEPAKATAN_KERJA.md) — Komitmen kerja cicilan, etika teknis, dan dedikasi untuk bengkel Bapak.
> 2. [01_ARSITEKTUR_DAN_PANDUAN_SISTEM.md](file:///d:/laragon/www/WebsiteBengkel/konsepMD/01_ARSITEKTUR_DAN_PANDUAN_SISTEM.md) — Struktur folder, pembagian 3 role aktor, dan alur data.
> 3. [02_ROADMAP_PENGEMBANGAN_CICILAN.md](file:///d:/laragon/www/WebsiteBengkel/konsepMD/02_ROADMAP_PENGEMBANGAN_CICILAN.md) — 5 Fase target implementasi bertahap.
> 4. [03_KAMUS_ISTILAH_BENGKEL_IT.md](file:///d:/laragon/www/WebsiteBengkel/konsepMD/03_KAMUS_ISTILAH_BENGKEL_IT.md) — Penerjemah istilah teknis ke analogi bengkel sehari-hari.
> 5. [04_EKSEKUSI_PENYEMPURNAAN_MASTER.md](file:///d:/laragon/www/WebsiteBengkel/konsepMD/04_EKSEKUSI_PENYEMPURNAAN_MASTER.md) — Rencana fitur kejutan (Tombol SOS, Buku Servis Digital, Kasir 3-Tap).
> 6. [05_EKSEKUSI_BERANDA_OTOMOTIF_MAKSIMAL.md](file:///d:/laragon/www/WebsiteBengkel/konsepMD/05_EKSEKUSI_BERANDA_OTOMOTIF_MAKSIMAL.md) — Nuansa bengkel balap, Pit Stop monitor, dan odometer selector.
> 7. [06_EKSEKUSI_SPAREPART_RAMAH_AWAM.md](file:///d:/laragon/www/WebsiteBengkel/konsepMD/06_EKSEKUSI_SPAREPART_RAMAH_AWAM.md) — Katalog suku cadang ramah orang awam & diagnosa keluhan.
> 8. [PRD_Auth_Account_Role.md](file:///d:/laragon/www/WebsiteBengkel/konsepMD/arsip_prd/PRD_Auth_Account_Role.md) — Spesifikasi teknis hak akses dan modul basis data.
> 9. [Master_Blueprint_v2.md](file:///d:/laragon/www/WebsiteBengkel/konsepMD/arsip_prd/Master_Blueprint_v2.md) — Blueprint awal rancangan Theming & Age-Adaptive UI.

---

## 🎯 1. TUJUAN & PRINSIP PENYEMPURNAAN

Website ini bukan hanya etalase statis, melainkan **alat kerja nyata** bagi Bapak, para mekanik, serta wadah terpercaya bagi pelanggan setia.  
Tiga area personal yang kita tingkatkan meliputi:
1. **Tampilan Profil Tiap Aktor:** Menghilangkan tampilan generik satu pintu, digantikan dengan identitas visual yang membanggakan sesuai profesinya (Kartu Member Digital untuk Pelanggan, Kartu Teknisi Resmi untuk Mekanik, dan Kartu Pemilik & Pengelola untuk Bapak).
2. **Halaman Pesanan Saya (`/account/orders`):** Lebih informatif dengan *timeline visual stepper*, tombol 1-klik tanya status ke WA Bapak, tombol salin nomor nota, rute petunjuk arah ke bengkel, dan fitur pesan ulang onderdil (*reorder*).
3. **Pusat Notifikasi (`/account/notifications`):** Rapi, terorganisir per kategori (*Pesanan, Servis, Promo & Stok, Pengingat Rawat Motor*), dengan penanda status dibaca yang intuitif.

---

## 🏎️ 2. RANCANGAN PROFIL MAKSIMAL TIAP AKTOR

```text
┌────────────────────────────────────────────────────────────────────────────────────────┐
│                          IDENTITAS PROFIL TIAP AKTOR                                   │
├──────────────────────────┬─────────────────────────────┬───────────────────────────────┤
│    PELANGGAN (BUYER)     │      MEKANIK (WORKER)       │      BAPAK / ADMIN (OWNER)    │
├──────────────────────────┼─────────────────────────────┼───────────────────────────────┤
│ 💳 Kartu Member Digital  │ 🛠️ Kartu Lisensi Teknisi    │ 👑 Lencana Pemilik Bengkel    │
│ ⭐ Poin Loyalitas Servis │ ⏱️ Shift Kerja & Spesialis  │ 📊 Ringkasan Wewenang Penuh   │
│ 🏍️ Motor Utama di Garasi │ ⭐ Rating Ulasan Pelanggan  │ 🔒 Keamanan Akses Super Admin │
└──────────────────────────┴─────────────────────────────┴───────────────────────────────┘
```

### A. Profil Pelanggan (Customer / Buyer)
* **Kartu Member Digital Bintang Uli Motor:**
  * Desain kartu elegan bertekstur serat karbon (*carbon texture*) dengan hologram badge: `MEMBER SETIA`.
  * Menampilkan: Nama, Nomor ID Pelanggan, Nomor WhatsApp Login, dan Tanggal Bergabung.
  * **Status Motor Utama:** Ditautkan langsung dengan kendaraan terdaftar di Garasi Digital (misal: *Honda Vario 160*).
* **Statistik Loyalitas Pelanggan:**
  * `[ Total Servis: X Kali ]`
  * `[ Onderdil Dibeli: Y Item ]`
  * `[ Poin Reward: Z Poin ]` (Contoh reward: *Servis ke-6 gratis cek kampas rem & cuci motor*).
* **Pengaturan Data Personal:**
  * Edit nama lengkap, email notifikasi, dan alamat rumah/pengiriman.
  * Nomor WhatsApp login dilindungi (read-only) untuk integritas akun.

### B. Profil Mekanik (Worker)
* **Kartu Lisensi Teknisi Resmi:**
  * Desain kartu lencana mekanik dengan pita warna biru-emas: `TEKNISI RESMI BINTANG ULI MOTOR`.
  * **Spesialisasi:** *Ahli CVT Matic, Injeksi Modern, & Kelistrikan Motor*.
  * **Status Kerja Saat Ini:** `🟢 ON-DUTY (Di Lift Hidrolik)` atau `🟡 SEDANG ISTIRAHAT`.
* **Statistik Performa Kerja:**
  * Total motor yang telah diservis dengan sukses.
  * Rating kepuasan pelanggan bintang lima.
  * Waktu rata-rata pengerjaan per motor.
* **Akses Cepat Pekerjaan:**
  * Tombol langsung ke: *Lift Hidrolik Pit Monitor*, *Input Log Servis*, dan *Laporan Sparepart*.

### C. Profil Admin / Pemilik / Bapak
* **Lencana Pemilik & Pengelola Bengkel:**
  * Kartu berdesain merah marun & emas: `OWNER & SUPER ADMIN`.
  * Jabatan: *Kepala Pengelola Bengkel Bintang Uli Motor*.
  * Tanggung jawab: Mengawasi operasional harian, validasi pekerjaan, dan pencatatan kasir.
* **Ringkasan Wewenang Sistem:**
  * Akses Master Stok Gudang (Bisa ubah kuantitas & harga).
  * Otorisasi Kasir Cepat 3-Tap (POS Walk-in).
  * Generator Rekap Sore Tutup Bengkel 1-Klik ke WhatsApp.
  * Hotline Bantuan Teknis IT keluarga jika ada kendala sistem.

---

## 📦 3. RANCANGAN PESANAN SAYA (`/account/orders`) LEBIH BERDAYA & INFORMATIF

### Masalah pada Tampilan Lama:
* Hanya menampilkan daftar kartu polos dengan status teks sederhana.
* Pelanggan tidak tahu proses barang sedang sampai di mana (apakah sudah disiapkan di rak atau belum).
* Tidak ada tombol langsung untuk mengonfirmasi ke toko jika pelanggan ingin menanyakan status pesanan.

### Solusi & Peningkatan Baru:
1. **Visual Timeline Stepper (Status Alur Barang):**
   ```text
   [ 1. Pesanan Dibuat ] ➔ [ 2. Dikonfirmasi Kasir ] ➔ [ 3. Disiapkan di Rak ] ➔ [ 4. Siap Diambil ] ➔ [ 5. Selesai ]
   ```
2. **Lima Tombol Aksi Nyata (Action-Oriented):**
   * 💬 **Tanya Status via WhatsApp:** Membuka pesan otomatis ke WA Bapak:  
     *“Halo Bengkel Bintang Uli Motor, saya mau tanya status pesanan saya dengan nomor nota #XYZ123 atas nama [Nama]. Apakah sudah siap diambil? Terima kasih.”*
   * 📋 **Salin Nomor Nota:** Satu klik untuk menyalin kode `#XYZ123` agar tinggal ditunjukkan ke kasir saat datang ke bengkel.
   * 🔄 **Beli Lagi Onderdil Ini (*Reorder*):** Menambahkan kembali semua item di pesanan ini langsung ke keranjang belanja dalam 1 sentuhan.
   * 🗺️ **Rute Google Maps ke Bengkel:** Panduan navigasi langsung menuju bengkel fisik Bapak untuk mengambil barang.
   * 📄 **Cetak / Simpan Nota Transaksi:** Tampilan cetak nota digital bersih yang bisa disimpan sebagai PDF bukti belanja.
3. **Pemisahan Tab Status yang Jelas:**
   * Tab: `Semua Pesanan`, `Sedang Diproses (Aktif)`, `Siap Diambil`, dan `Selesai / Riwayat`.

---

## 🔔 4. RANCANGAN PUSAT NOTIFIKASI (`/account/notifications`) MODERN & SELARAS

### Peningkatan UI/UX:
1. **Tab Filter Kategori Cepat:**
   * 🔲 **Semua Notifikasi** (Semua pesan masuk).
   * 🔵 **Belum Dibaca** (Hanya pesan yang belum dibuka).
   * 📦 **Pesanan Onderdil** (Status barang disiapkan, konfirmasi nota).
   * 🛠️ **Jadwal Servis** (Pengingat booking motor, progres pengerjaan mekanik).
   * ⚠️ **Pengingat Kondisi Motor** (Notifikasi oli sudah waktunya diganti).
2. **Ikon & Indikator Warna Jelas:**
   * Titik merah/oranye menyala untuk pesan baru (*unread*).
   * Ikon spesifik per jenis info (Bukan cuma lonceng generik).
3. **Aksi Langsung (*Interactive Action Pill*):**
   * Di dalam setiap kartu notifikasi ada tombol tautan yang relevan:
     * Notif Pesanan ➔ *"Buka Rincian Pesanan"*
     * Notif Servis ➔ *"Lihat Garasi & Buku Servis"*
     * Notif Pengingat Oli ➔ *"Jadwalkan Servis Sekarang"*
4. **Tombol "Tandai Semua Sudah Dibaca" yang Berfungsi Interaktif:**
   * Tombol cepat di pojok atas untuk membersihkan badge notifikasi tanpa perlu klik satu per satu.

---

## 📋 5. CHECKLIST IMPLEMENTASI CICILAN

* [x] **Langkah 1:** Buat blueprint ini ([07_EKSEKUSI_PROFILE_PESANAN_NOTIFIKASI.md](file:///d:/laragon/www/WebsiteBengkel/konsepMD/07_EKSEKUSI_PROFILE_PESANAN_NOTIFIKASI.md)) dan daftarkan ke [konsepMD/README.md](file:///d:/laragon/www/WebsiteBengkel/konsepMD/README.md). *(SELESAI)*
* [x] **Langkah 2:** Update halaman Profil ([src/app/account/profile/page.tsx](file:///d:/laragon/www/WebsiteBengkel/src/app/account/profile/page.tsx)) dengan kartu identitas adaptif per peran (Pelanggan, Mekanik, Admin/Bapak), poin loyalitas, spesialisasi, dan form edit data. *(SELESAI)*
* [x] **Langkah 3:** Update halaman Pesanan Saya ([src/app/account/orders/page.tsx](file:///d:/laragon/www/WebsiteBengkel/src/app/account/orders/page.tsx)) dengan timeline stepper status, tombol tanya WA, salin nomor nota, rute maps, dan fitur pesan ulang (*reorder*). *(SELESAI)*
* [x] **Langkah 4:** Update halaman Notifikasi ([src/app/account/notifications/page.tsx](file:///d:/laragon/www/WebsiteBengkel/src/app/account/notifications/page.tsx)) dengan tab filter kategori, indikator belum dibaca, tombol tandai semua dibaca, dan link aksi langsung. *(SELESAI)*
* [x] **Langkah 5:** Pengujian dan verifikasi seluruh rute di browser tanpa error. *(SELESAI)*
