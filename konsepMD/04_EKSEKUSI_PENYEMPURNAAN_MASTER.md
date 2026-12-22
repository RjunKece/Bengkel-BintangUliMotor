# 🚀 04. BLUEPRINT EKSEKUSI PENYEMPURNAAN MASTER (LOGIKA & FITUR WOW)
## Bintang Uli Motor — Solusi Bengkel Fisik Menuju Kelas Profesional Digital

> **Landasan & Dokumen Rujukan Wajib:**
> Sebelum membaca atau mengeksekusi dokumen ini, pastikan merujuk pada dokumen pondasi berikut:
> 1. [00_KESEPAKATAN_KERJA.md](file:///d:/laragon/www/WebsiteBengkel/konsepMD/00_KESEPAKATAN_KERJA.md) — Komitmen kerja cicilan, etika teknis, dan dedikasi untuk bengkel Bapak.
> 2. [01_ARSITEKTUR_DAN_PANDUAN_SISTEM.md](file:///d:/laragon/www/WebsiteBengkel/konsepMD/01_ARSITEKTUR_DAN_PANDUAN_SISTEM.md) — Struktur folder, pembagian 3 role aktor, dan alur data.
> 3. [02_ROADMAP_PENGEMBANGAN_CICILAN.md](file:///d:/laragon/www/WebsiteBengkel/konsepMD/02_ROADMAP_PENGEMBANGAN_CICILAN.md) — 5 Fase target implementasi bertahap.
> 4. [03_KAMUS_ISTILAH_BENGKEL_IT.md](file:///d:/laragon/www/WebsiteBengkel/konsepMD/03_KAMUS_ISTILAH_BENGKEL_IT.md) — Penerjemah istilah teknis ke analogi bengkel sehari-hari.
> 5. [PRD_Auth_Account_Role.md](file:///d:/laragon/www/WebsiteBengkel/konsepMD/arsip_prd/PRD_Auth_Account_Role.md) — Spesifikasi teknis hak akses dan modul basis data.
> 6. [Master_Blueprint_v2.md](file:///d:/laragon/www/WebsiteBengkel/konsepMD/arsip_prd/Master_Blueprint_v2.md) — Blueprint awal rancangan Theming & Age-Adaptive UI.

---

## 🎯 PRINSIP DESAIN: "ANTI-AI SLOP, SANGAT PRAKTIS, BERCITA RASA BENGKEL ASLI"

Website ini **bukan** web e-commerce generik yang penuh animasi hiasan tanpa guna (*AI Slop*).  
Setiap tombol, warna, dan fitur dirancang khusus untuk memecahkan masalah nyata bengkel motor Indonesia:
1. **Kejujuran & Transparansi Biaya:** Pelanggan tahu estimasi harga sebelum motor dibongkar.
2. **Kenyamanan Orang Tua (Bapak & Pelanggan Senior):** Mode Klasik dengan tombol raksasa, kontras tinggi, dan tanpa istilah teknis asing.
3. **Efisiensi Mekanik:** Antarmuka mekanik yang *thumb-friendly* (mudah dipencet dengan satu jempol saat tangan kotor kena oli).
4. **Kendali Penuh Pemilik/Kasir:** Bapak bisa melihat rekap kasir harian dan stok yang hampir habis hanya lewat layar HP.

---

## 🌟 FITUR KEJUTAN "WOW" (PRAKTIS & BERDAMPAK BESAR)

Berikut adalah fitur-fitur pembeda yang jarang ada di bengkel biasa, tapi sangat mudah dipakai dan membuat pelanggan serta Bapak kagum:

```text
┌────────────────────────────────────────────────────────────────────────────────────────┐
│                        FITUR KEJUTAN BINTANG ULI MOTOR                                 │
├──────────────────────────┬─────────────────────────────┬───────────────────────────────┤
│    PELANGGAN (BUYER)     │      MEKANIK (WORKER)       │      BAPAK / ADMIN (KASIR)    │
├──────────────────────────┼─────────────────────────────┼───────────────────────────────┤
│ 🚨 Tombol SOS Mogok Jalan│ 🛠️ Checklist Jempol Cepat   │ 📱 Kasir Cepat 3-Tap (POS)    │
│ 📋 Buku Servis Digital   │ 📸 Bukti Foto Onderdil Rusak│ ⚠️ Lampu Kuning Stok Onderdil │
│ 💰 Kalkulator Transparan │ ⏱️ Status Kerja Realtime    │ 📊 Rekap Sore 1-Klik ke WA    │
└──────────────────────────┴─────────────────────────────┴───────────────────────────────┘
```

---

## 👤 AKTOR 1: PELANGGAN (BUYER / CUSTOMER)

### A. Fitur Kejutan & Nilai Tambah
1. **🚨 Tombol SOS "Motor Mogok di Jalan" (Emergency Rescue):**
   * *Masalah:* Pelanggan sering panik saat motor mati mendadak di jalan.
   * *Solusi:* Tombol merah mencolok di pojok kanan bawah web. Saat ditekan, sistem otomatis mengambil titik lokasi GPS HP pelanggan dan membuka WhatsApp bengkel dengan pesan:  
     *"Halo Bengkel Bintang Uli Motor, motor saya mogok di [Alamat/Link Google Maps], mohon bantuan jemput/mekanik."*
2. **📋 Buku Servis Digital (Motor Health Meter):**
   * Mirip buku servis dealer resmi, tapi tersimpan rapi di HP.
   * Ada visual *Health Bar* (Warna Hijau/Kuning/Merah):
     * *Oli Mesin:* Sisa jarak tempuh sebelum wajib ganti (misal: 1.800 km / 2.000 km).
     * *Kampas Rem, V-Belt/Rantai, Filter Udara:* Riwayat tanggal penggantian terakhir.
3. **💰 Kalkulator Estimasi Servis (No Hidden Fee):**
   * Pelanggan bisa mencentang paket servis sebelum booking:
     * [x] Ganti Oli Mesin MPX2 (Rp 55.000)
     * [x] Tune Up / Bersihkan Injektor (Rp 45.000)
     * [x] Cek Rem Depan & Belakang (Rp 20.000)
   * *Total Estimasi:* Langsung muncul angka Rp 120.000 dan estimasi waktu 45 menit. Rasa cemas "takut ditembak harga mahal" hilang seketika!

### B. Kepastian Logika Teknis (Zero-Error Rules)
* **Katalog Anti-Salah Pasang:** Pelanggan tidak bisa menambahkan sparepart ke keranjang sebelum memilih tipe motornya, menjamin onderdil yang dibeli 100% kompatibel.
* **Anti-Double Booking:** Jadwal booking otomatis mengunci slot waktu jika antrean pada jam tersebut sudah penuh (misal: maksimal 3 motor per jam).
* **Fallback WhatsApp:** Jika internet pelanggan lemah saat checkout, tombol *"Kirim Nota Pesanan via WhatsApp"* selalu tersedia sebagai cadangan.

---

## 🔧 AKTOR 2: MEKANIK (WORKER)

### A. Fitur Kejutan & Nilai Tambah
1. **🛠️ Checklist Inspeksi Jempol (Thumb-Friendly Mode):**
   * Layar khusus HP untuk mekanik. Tombol-tombol berbentuk pil besar yang bisa ditekan dengan satu jari:
     * Kondisi Oli: `[ Bagus ]` `[ Keruh ]` `[ Wajib Ganti ]`
     * Ketebalan Ban: `[ Tebal ]` `[ Botak ]`
     * Lampu & Kelistrikan: `[ Normal ]` `[ Mati ]`
2. **📸 Foto Bukti Fisik Onderdil Rusak:**
   * Mekanik bisa memotret bagian motor yang aus (misal vanbelt retak) langsung dari kamera HP dan mengunggahnya ke laporan servis.
   * Foto ini otomatis muncul di akun pelanggan atau terkirim ke WhatsApp pelanggan sebagai bukti kejujuran bengkel.
3. **⏱️ Tombol Status Pengerjaan (Live Tracking):**
   * `[ Mulai Pengerjaan ]` ➔ `[ Menunggu Onderdil ]` ➔ `[ Selesai & Test Drive ]`.
   * Pelanggan yang sedang menunggu di rumah atau di ruang tunggu tahu persis status motornya.

### B. Kepastian Logika Teknis (Zero-Error Rules)
* **Pengurangan Stok Otomatis:** Saat mekanik memasukkan busi baru ke laporan servis, stok busi di gudang otomatis terpotong dan masuk ke rincian tagihan akhir.
* **Keamanan Akses:** Mekanik hanya bisa melihat dan mengedit motor yang ditugaskan kepadanya. Tidak bisa membuka data keuangan/omzet bengkel.

---

## 👑 AKTOR 3: ADMIN / KASIR / BAPAK

### A. Fitur Kejutan & Nilai Tambah
1. **📱 Mode Kasir Cepat (POS Walk-in Pelanggan Offline):**
   * Jika ada pelanggan datang langsung ke bengkel tanpa lewat web, Bapak cukup buka menu Kasir Cepat di HP/tablet:
     * Pilih barang cepat (Oli, Busi, Ban).
     * Klik bayar (Tunai / QRIS).
     * Muncul tombol *"Kirim Nota ke WA Pelanggan"* atau cetak struk.
2. **⚠️ Lampu Kuning Stok Onderdil (Smart Stock Alert):**
   * Di dashboard Bapak, ada daftar "Segera Habis".
   * Jika stok oli sisa < 3 botol, otomatis muncul tanda peringatan merah tebal lengkap dengan estimasi vendor/distributor untuk kulakan.
3. **📊 Laporan Sore 1-Klik (Rekap Tutup Toko):**
   * Jam 5 sore saat bengkel tutup, Bapak klik 1 tombol: *"Rekap Hari Ini"*.
   * Sistem merangkum: Total motor diservis, total omzet sparepart, total pemasukan tunai & QRIS, lalu bisa langsung dibagikan ke WhatsApp keluarga.

### B. Kepastian Logika Teknis (Zero-Error Rules)
* **Koreksi Stok Manual:** Jika ada onderdil yang rusak di rak atau hilang, Admin bisa melakukan penyesuaian stok (*Inventory Adjustment*) dengan wajib mencantumkan alasan (misal: "Kemasan bocor").
* **Validasi Pembayaran Aman:** Status booking/order tidak akan berubah menjadi *"Selesai"* sebelum Admin mencentang status lunas.

---

## 🎨 STANDAR PROPORSI DESAIN & UI/UX

Untuk menghindari kesan kaku (*AI Slop*) dan memastikan web terasa profesional:

1. **Palet Warna Bengkel Asli:**
   * **Warna Utama:** Racing Red / Deep Crimson (`#DC2626`) dipadu dengan Dark Slate / Asphal Charcoal (`#0F172A`).
   * **Warna Aksen:** Mechanical Amber / Gold (`#F59E0B`) untuk status servis dan bintang ulasan.
   * **Warna Sukses:** Racing Green (`#16A34A`) untuk stok tersedia dan konfirmasi lunas.
2. **Tipografi & Kontras:**
   * **Mode Modern:** Font tegas nan modern (Inter/Geist), kartu produk dengan efek bayangan halus (*subtle glassmorphism*), badge stok yang rapi.
   * **Mode Klasik:** Font berukuran minimal 18px - 22px, tombol minimal tinggi 56px (mudah ditekan jari besar), kontras rasio minimal 7:1 sesuai standar aksesibilitas mata lansia.
3. **Micro-Interactions yang Menyenangkan:**
   * Animasi ikon kunci pas berputar halus saat loading.
   * Suara/getaran ringan (*haptic*) saat item berhasil dimasukkan ke keranjang belanja.
   * Banner selamat datang yang menyebut nama pelanggan secara hangat.

---

## 📋 DAFTAR FILE KERJA YANG AKAN DILENGKAPI / DISEMPURNAKAN

Berikut peta file kode yang akan kita cicil pengerjaannya sesuai blueprint ini:

1. **Komponen Sentuhan Nyata (Frontend UI):**
   * `src/components/EmergencySOSModal.tsx` *(Baru)* — Modal tombol darurat motor mogok.
   * `src/components/ServiceCalculator.tsx` *(Baru)* — Simulasi kalkulator biaya servis.
   * `src/components/Navbar.tsx` *(Optimasi)* — Penyelarasan menu per role & mode klasik.
   * `src/components/Footer.tsx` *(Optimasi)* — Jam operasional, alamat Google Maps asli, kontak WA.
2. **Alur Pelanggan (Customer Experience):**
   * `src/app/booking/page.tsx` *(Optimasi)* — Integrasi kalkulator biaya & anti-double booking.
   * `src/app/cart/page.tsx` & `src/app/checkout/page.tsx` *(Optimasi)* — Alur checkout + kirim nota WA.
   * `src/app/account/profile/page.tsx` *(Optimasi)* — Tampilan Buku Servis Digital.
3. **Alur Mekanik (Worker Space):**
   * `src/app/dashboard/worker/bookings/page.tsx` *(Optimasi)* — Antrean servis & tombol tracking.
   * `src/app/dashboard/worker/reports/new/page.tsx` *(Optimasi)* — Checklist jempol cepat & upload foto.
4. **Alur Pemilik / Kasir (Admin Space):**
   * `src/app/dashboard/admin/inventory/page.tsx` *(Optimasi)* — Notifikasi stok menipis & riwayat mutasi.
   * `src/app/dashboard/admin/assisted-order/page.tsx` *(Optimasi)* — Antarmuka Kasir Cepat 3-Tap.
   * `src/app/dashboard/admin/recap/page.tsx` *(Optimasi)* — Generator rekap sore 1-klik ke WA.

---

> 📌 **Catatan Eksekusi:** Setiap langkah pengerjaan file di atas akan dikerjakan satu per satu, langsung diuji di browser lokal, dan selalu mencantumkan dokumen rujukan ini agar arah kodingan tidak pernah meleset.

