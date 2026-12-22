# 🔩 06. BLUEPRINT EKSEKUSI KATALOG SPAREPART RAMAH ORANG AWAM
## Bintang Uli Motor — Solusi Belanja Onderdil Mudah, Jelas, & Anti Salah Beli

> **Landasan & Dokumen Rujukan Wajib:**
> Sebelum membaca atau mengeksekusi dokumen ini, pastikan merujuk pada dokumen pondasi berikut:
> 1. [00_KESEPAKATAN_KERJA.md](file:///d:/laragon/www/WebsiteBengkel/konsepMD/00_KESEPAKATAN_KERJA.md) — Komitmen kerja cicilan, etika teknis, dan dedikasi untuk bengkel Bapak.
> 2. [01_ARSITEKTUR_DAN_PANDUAN_SISTEM.md](file:///d:/laragon/www/WebsiteBengkel/konsepMD/01_ARSITEKTUR_DAN_PANDUAN_SISTEM.md) — Struktur folder, pembagian 3 role aktor, dan alur data.
> 3. [02_ROADMAP_PENGEMBANGAN_CICILAN.md](file:///d:/laragon/www/WebsiteBengkel/konsepMD/02_ROADMAP_PENGEMBANGAN_CICILAN.md) — 5 Fase target implementasi bertahap.
> 4. [03_KAMUS_ISTILAH_BENGKEL_IT.md](file:///d:/laragon/www/WebsiteBengkel/konsepMD/03_KAMUS_ISTILAH_BENGKEL_IT.md) — Penerjemah istilah teknis ke analogi bengkel sehari-hari.
> 5. [04_EKSEKUSI_PENYEMPURNAAN_MASTER.md](file:///d:/laragon/www/WebsiteBengkel/konsepMD/04_EKSEKUSI_PENYEMPURNAAN_MASTER.md) — Rencana fitur kejutan (Tombol SOS, Buku Servis Digital, Kasir 3-Tap).
> 6. [05_EKSEKUSI_BERANDA_OTOMOTIF_MAKSIMAL.md](file:///d:/laragon/www/WebsiteBengkel/konsepMD/05_EKSEKUSI_BERANDA_OTOMOTIF_MAKSIMAL.md) — Nuansa bengkel balap, Pit Stop monitor, dan odometer selector.
> 7. [PRD_Auth_Account_Role.md](file:///d:/laragon/www/WebsiteBengkel/konsepMD/arsip_prd/PRD_Auth_Account_Role.md) — Spesifikasi teknis hak akses dan modul basis data.
> 8. [Master_Blueprint_v2.md](file:///d:/laragon/www/WebsiteBengkel/konsepMD/arsip_prd/Master_Blueprint_v2.md) — Blueprint awal rancangan Theming & Age-Adaptive UI.

---

## 🎯 1. MASALAH NYATA PELANGGAN AWAM SAAT BELI SPAREPART

Berdasarkan pengalaman pelanggan sehari-hari di bengkel fisik:
1. **Tidak Tahu Nama Teknis Onderdil:** Pelanggan jarang tahu istilah seperti *"Roller CVT 13 gram"*, *"Stator Comp"*, atau *"Kampas Kopling Ganda"*. Yang mereka tahu hanyalah gejalanya: *"Motor saya gredek waktu digas awal"*.
2. **Takut Salah Beli:** Kekhawatiran terbesar pembeli onderdil adalah barang yang dibeli ternyata tidak muat atau beda tipe dengan motornya.
3. **Bingung Antara Mau Pasang Sendiri atau Dipasangkan:** Pembeli sering ragu apakah harga yang tertera sudah termasuk ongkos pasang mekanik atau belum.
4. **Terintimidasi Istilah Bahasa Asing (Jargon):** Istilah seperti *OEM, Aftermarket, Viscosity, Clearance, Best Seller* sering membuat orang tua atau pemula merasa asing.

---

## 📖 2. KAMUS BAHASA RAMAH AWAM (PENGGANTIAN ISTILAH TEKNIS)

Di seluruh halaman katalog dan kartu sparepart, istilah asing diganti dengan bahasa yang membumi:

| Istilah Asing / Teknis | Diganti Menjadi Bahasa Awam | Penjelasan Manusiawi |
| :--- | :--- | :--- |
| **OEM (Original Equipment)** | **Asli Bawaan Dealer / Pabrik** | Onderdil resmi standar pabrikan (seperti saat motor baru dibeli). |
| **Aftermarket / Value Pick** | **Pilihan Hemat Berkualitas** | Onderdil merek pihak ketiga yang berkualitas bagus dengan harga lebih terjangkau. |
| **Best Seller** | **Paling Laris & Banyak Dipakai** | Barang yang paling sering dibeli oleh pelanggan bengkel lain. |
| **Compatibility Check** | **Dijamin Pas untuk Motor Anda** | Sistem memastikan onderdil ini 100% cocok dengan motor yang Anda pilih. |
| **In Stock** | **Tersedia di Rak Bengkel** | Barang siap diambil hari ini di bengkel Bapak atau siap kirim. |
| **Out of Stock** | **Sedang Habis (Bisa Titip Pesan)** | Stok habis di rak, tapi bisa dititipkan ke kasir agar dibelikan ke agen. |
| **Install Fee** | **Ongkos Pasang Mekanik** | Biaya jasa jika ingin langsung dipasangkan oleh mekanik di bengkel. |
| **Takeaway Only** | **Bawa Pulang (Pasang Sendiri)** | Pembelian onderdil saja tanpa jasa pasang bengkel. |
| **Add to Cart** | **+ Masukkan Keranjang Belanja** | Simpan barang untuk dibayar bersamaan nanti. |

---

## 🚀 3. ENAM FITUR PENYELAMAT PELANGGAN AWAM (CUSTOMER HELPERS)

Berikut adalah 6 fitur baru yang akan ditambahkan ke halaman `/sparepart`:

```text
┌────────────────────────────────────────────────────────────────────────────────────────┐
│                        FITUR BANTUAN PELANGGAN AWAM                                    │
├──────────────────────────┬─────────────────────────────┬───────────────────────────────┤
│ 1. CARI DARI KELUHAN     │ 2. PILIHAN PASANG DI TEMPAT │ 3. GARANSI BEBAS SALAH BELI   │
│ Klik "Motor Bunyi Gredek"│ [Bawa Pulang] vs            │ Salah tipe? Boleh ditukar     │
│ ➔ Langsung muncul part   │ [Pasang Langsung + Antre]   │ langsung di bengkel Bapak!   │
├──────────────────────────┼─────────────────────────────┼───────────────────────────────┤
│ 4. TANYA MEKANIK VIA WA  │ 5. PANDUAN KAPAN GANTI LAGI │ 6. FILTER TARAF ANGGARAN      │
│ Tombol 1-klik konsultasi │ Contoh: "Oli ini tahan      │ [Pilihan Hemat] vs            │
│ foto sparepart ke kasir  │ 2 bulan / 2.000 KM"         │ [Standar Dealer] vs [Racing]  │
└──────────────────────────┴─────────────────────────────┴───────────────────────────────┘
```

### A. Fitur 1: Detektor Gejala Kerusakan (Cari Berdasarkan Masalah Motor)
* Di bagian atas pencarian, ada tombol-tombol keluhan yang umum dialami pengendara:
  * 🔊 *"Tarikan Awal Bergetar / Gredek"* ➔ Otomatis menampilkan **Kampas Ganda & Roller CVT**.
  * 🛑 *"Rem Bunyi Berdecit / Kurang Pakem"* ➔ Otomatis menampilkan **Kampas Rem Depan & Belakang**.
  * ⚡ *"Starter Berat / Lampu Redup"* ➔ Otomatis menampilkan **Aki Motor & Busi**.
  * 💨 *"Tarikan Berat & Boros Bensin"* ➔ Otomatis menampilkan **Filter Udara & Pembersih Injeksi**.

### B. Fitur 2: Pilihan Transparan — "Bawa Pulang" vs "Pasang di Bengkel"
* Pada setiap kartu produk dan di dalam modal detail barang, pelanggan diberikan 2 pilihan jelas:
  1. **Bawa Pulang (Pasang Sendiri):** Hanya membayar harga onderdil (Rp 0 ongkos pasang).
  2. **Pasang Langsung di Bengkel:** Menampilkan harga onderdil + ongkos pasang transparan (misal: + Rp 15.000) dan langsung memunculkan tombol: *"Booking Jadwal Pasang"* agar motor tidak perlu antre lama saat tiba di bengkel.

### C. Fitur 3: Jaminan Tenang — "Garansi 100% Bebas Salah Beli"
* Sebuah banner kenyamanan di samping katalog:  
  *"Ragu apakah sparepart ini muat di motor Anda? Tenang! Bengkel Bintang Uli Motor memberikan garansi 100% tukar barang di toko jika onderdil yang Anda beli ternyata tidak cocok dengan motor Anda."*

### D. Fitur 4: Tombol Bantuan — "Tanya Mekanik via WhatsApp" (1-Sentuhan)
* Di setiap kartu barang, ada tombol hijau ramah:  
  *"💬 Tanya Mekanik Apakah Ini Cocok?"*  
  Saat ditekan, otomatis membuka obrolan WhatsApp ke nomor Bapak dengan teks otomatis:  
  *“Halo Bengkel Bintang Uli Motor, saya mau tanya apakah onderdil [Nama Barang] ini cocok untuk motor saya [Nama Motor]? Terima kasih.”*

### E. Fitur 5: Panduan Umur Pakai (Kapan Harus Ganti Lagi?)
* Orang awam sering tidak tahu umur pakai barang. Di setiap rincian barang, dicantumkan perkiraan masa pakai dengan bahasa sehari-hari:
  * Oli Mesin: *Ganti setiap 2.000 KM atau 2 bulan sekali*.
  * Kampas Rem: *Rata-rata bertahan 6 – 12 bulan tergantung pemakaian*.
  * Busi: *Ganti berkala setiap 8.000 KM agar pengapian tetap sempurna*.

### F. Fitur 6: Filter Taraf Anggaran (Mudah Memilih Sesuai Kantong)
* Daripada istilah filter teknis yang rumit, pembeli cukup memilih:
  * 🟢 **Paket Hemat:** Solusi onderdil murah tapi aman dan awet untuk operasional sehari-hari.
  * 🟡 **Paket Standar Dealer (Original):** Onderdil resmi pabrik bawaan motor (Honda AHM / Yamaha Genuine Part).
  * 🔴 **Paket Performa Tinggi:** Onderdil upgrade untuk tarikan lebih enteng atau usia pakai lebih panjang.

---

## 🎨 4. RANCANGAN TAMPILAN VISUAL (UI/UX) KATALOG BARU

1. **Langkah Pemilihan yang Jelas (Wizard Step):**
   * `Langkah 1: Pilih Merek Motor Anda (Honda / Yamaha)`
   * `Langkah 2: Pilih Jenis Gigi (Matic / Manual)`
   * `Langkah 3: Pilih Tipe Motor (Beat / Vario / NMAX)`
   * `Langkah 4: Daftar Onderdil yang Pasti Cocok`
2. **Kartu Produk yang Informatif & Bersih:**
   * Foto barang berukuran proporsional dengan ikon kategori yang jelas.
   * Label hijau tebal: **"Pasti Cocok untuk Motor Anda"**.
   * Harga dalam format Rupiah besar dan jelas.
   * Status ketersediaan di rak bengkel fisik.
3. **Modal Rincian Produk yang Lengkap:**
   * Penjelasan apa fungsi barang ini untuk motor.
   * Pilihan langsung: Mau bawa pulang atau dipasangkan mekanik.
   * Tombol WhatsApp langsung jika masih ragu.

---

## 📋 5. CHECKLIST IMPLEMENTASI CICILAN

* [x] **Langkah 1:** Tambahkan filter pencarian berdasarkan keluhan motor (*Symptom-to-Part Diagnosis Helper*). *(SELESAI)*
* [x] **Langkah 2:** Perbarui label dan badge dengan bahasa awam (*Asli Dealer*, *Paling Laris*, *Pilihan Hemat*). *(SELESAI)*
* [x] **Langkah 3:** Pasang tombol konsultasi WhatsApp langsung di setiap kartu sparepart. *(SELESAI)*
* [x] **Langkah 4:** Tambahkan opsi pilihan *"Bawa Pulang"* vs *"Pasang di Bengkel"* pada modal pembelian. *(SELESAI)*
* [x] **Langkah 5:** Uji coba alur belanja dari pemilihan motor hingga keranjang belanja dan verifikasi tanpa error. *(SELESAI)*

