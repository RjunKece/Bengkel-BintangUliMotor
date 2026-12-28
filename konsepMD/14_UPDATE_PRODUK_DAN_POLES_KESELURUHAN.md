# 🛠️ Update Produk Katalog Berbasis Aktor & Poles Keseluruhan Website (Bertahap)

**Proyek:** Bengkel Bintang Uli Motor — Digital Workshop Platform  
**Status Dokumen:** Blueprint Siap Eksekusi (Menunggu Instruksi Eksekusi User)  
**Target Utama:** Pemisahan tampilan harga katalog antar-aktor, sinkronisasi harga real-time dari edit Admin ke Tamu/Pelanggan & Karyawan (dengan indikator % naik / diskon), kontrol edit harga `+/-` langsung oleh Admin, serta pemolesan UI/UX bernuansa otomotif modern yang efisien dan interaktif secara bertahap (*perlahan & aman*).

---

## 🎯 Ringkasan Kebutuhan Inti dari Pemilik Bengkel

1. **Tampilan Harga Katalog Berbeda per Aktor (Privasi Margin Bengkel):**
   - **Tamu / Pengunjung Umum & Pelanggan (`guest` / `buyer`):**
     - Di halaman `/sparepart`, **HANYA menampilkan 2 harga**:
       1. **🛍️ Harga Bawa Pulang** (beli onderdil saja, kisaran +15% s.d. +20% dari modal)
       2. **🔧 Harga Sekalian Pasang** (+20% ke atas sesuai tingkat kesulitan / usaha mekanik)
     - **Harga "Untuk Bengkel / Mitra" (5–10%) dan Harga Modal TIDAK ditampilkan ke Tamu/Pelanggan.**
   - **Karyawan / Kasir (`cashier`) & Admin / Pemilik (`admin`):**
     - Melihat **keseluruhan harga** lengkap pada kartu maupun modal detail:
       - Harga Modal / Dasar (`basePrice`)
       - **🏭 Harga Sesama Bengkel** (+5% s.d. +10%)
       - **🛍️ Harga Bawa Pulang** (+15% s.d. +20%)
       - **🔧 Harga Sekalian Pasang** (+20% s.d. +55% sesuai usaha mekanik)
     - Ditambah riwayat kenaikan atau penurunan harga yang dilakukan Admin.

2. **Harga Tamu/Pelanggan Otomatis Ter-update & Menampilkan % Kenaikan / Diskon:**
   - Saat Admin mengubah harga suatu barang di database:
     - **Jika harga turun (`price < previousPrice`):** Muncul lencana promo **`🏷️ DISKON -X%`** beserta harga lama yang dicoret agar pelanggan tertarik dan melihat potongan harga secara jelas.
     - **Jika harga naik (`price > previousPrice`):** Muncul indikator **`📈 Naik +X%`** (beserta keterangan penyesuaian harga terbaru) agar pelanggan maupun kasir mengetahui pembaruan harga secara transparan.
   - Pembaruan harga oleh Admin langsung tersinkronisasi otomatis ke halaman `/sparepart` (Tamu/Pelanggan), `/dashboard/cashier/pos`, `/dashboard/cashier/stock`, dan `/dashboard/admin/inventory`.

3. **Admin Bisa Edit Harga Langsung di Katalog (Tambah / Kurangi Cepat):**
   - Di halaman katalog versi Admin (maupun di `/dashboard/admin/inventory`), setiap card barang memiliki kontrol edit cepat:
     - Tombol kurangi/tambah persentase & nominal langsung (`-10%`, `-5rb`, `Input Harga Baru`, `+5rb`, `+10%`) plus penyesuaian persentase `Bengkel / Bawa / Pasang`.
     - Menyimpan perubahan otomatis merekam harga sebelumnya (`previousPrice`), timestamp (`priceChangedAt`), mencatat `AuditLog`, dan mengirim notifikasi ke Kasir/Karyawan.

4. **Karyawan / Kasir Bisa Memantau Semua Harga & Histori Kenaikan/Penurunan Admin:**
   - Karyawan dapat melihat:
     - Seluruh 4 angka harga (`Modal`, `Bengkel`, `Bawa`, `Pasang`) untuk referensi transaksi di meja kasir.
     - Label jelas jika ada barang yang baru saja dinaikkan atau diturunkan Admin (misal: *"Diturunkan Admin -10% (Rp 55.000 → Rp 49.500)"* atau *"Naik +8% sejak hari ini"*).

5. **Poles UI/UX Keseluruhan Web Perlahan (Modern, Efisien, Interaktif, Bernuansa Otomotif):**
   - Meningkatkan kualitas visual dan kenyamanan interaksi di seluruh halaman secara bertahap tanpa merusak fitur yang sudah stabil.

---

## 🗄️ Tahap 1 — Fondasi Database & API Produk Tunggal (*Single Source of Truth*)

Saat ini data produk katalog publik di `src/data/catalogSpareparts.ts` (72 item) belum sepenuhnya menyatu dengan tabel `Product` di SQLite (`prisma/schema.prisma`) yang dikelola Admin. Agar edit harga Admin otomatis mengubah katalog Tamu/Pelanggan & Karyawan, kedua sumber harus disatukan ke database `Product`.

### 1.1 Penambahan Field pada Model `Product` (`prisma/schema.prisma`)
Menambahkan kolom non-breaking (nullable / ber-default aman) pada `model Product`:
- `previousPrice Float?` — Harga modal/dasar sebelum perubahan terakhir oleh Admin.
- `priceChangedAt DateTime?` — Waktu terakhir Admin mengubah harga.
- `subCategory String?` — Kategori lengkap bengkel (misal: `Oli Mesin & Gardan`, `Ban Luar`, `Ban Dalam`, `Kampas & Sistem Rem`, `Busi, Aki & Kelistrikan`, `CVT, V-Belt & Rantai`, `Filter, Mesin & Pendingin`, `Suspensi & Kaki-Kaki`, `Bodi, Kabel & Aksesoris`).
- `aliases String?` — Nama lain / sebutan bengkel (disimpan sebagai JSON array atau string dipisah koma, misal: `"Ban Dalem Matic 14, Tube 250/275-14"`).
- `realCompatibility String?` — Daftar teks tipe motor sesungguhnya yang cocok.
- `workshopPercent Float @default(8)` — Persentase tambahan khusus Sesama Bengkel (`5%–10%`).
- `takeawayPercent Float @default(18)` — Persentase tambahan Bawa Pulang (`15%–20%`).
- `installPercent Float @default(30)` — Persentase tambahan Pasang (`20%–55%` sesuai usaha mekanik).
- `effortLevel String @default("Sedang")` — Tingkat usaha/kesulitan mekanik (`Ringan`, `Sedang`, `Sulit`).
- `effortNote String?` — Penjelasan ringkas usaha pembongkaran/pemasangan oleh mekanik.

*(Opsional lanjutan)*: Menambahkan `model PriceHistory` (`productId`, `oldPrice`, `newPrice`, `changePercent`, `changedById`, `reason`, `createdAt`) agar Admin & Karyawan dapat melihat histori lengkap kenaikan/penurunan harga tiap barang dari waktu ke waktu.

### 1.2 Sinkronisasi Seeding Lengkap (`prisma/seed.ts`)
- Mengisi tabel `Product` dengan seluruh koleksi barang lengkap (Oli mesin, Oli gardan, Ban luar, **Ban dalam**, Kampas rem depan/belakang, Busi, Aki, Lampu, V-Belt, Roller, Rantai & Gear, Filter, Piston/Seher, Bearing/Laker, Shock/Seal, Spion/Kabel) beserta `aliases`, `subCategory`, `realCompatibility`, dan persentase masing-masing.
- Menggunakan `upsert` berdasarkan `sku` sehingga data transaksi/stok yang sudah ada tidak hilang.

### 1.3 Endpoint API Terpadu Produk (`/api/products/route.ts` & `/api/admin/inventory/route.ts`)
1. **`GET /api/products` (Publik & Role-Aware):**
   - Mengecek `verifySession()` (opsional; jika null dianggap `guest`).
   - **Jika `guest` atau `buyer`:**
     - **Hanya mengembalikan** `takeawayPrice`, `installPrice`, `takeawayPercent` (opsional/tersembunyi rapi), `installPercent`, `effortLevel`, `effortNote`, `previousTakeawayPrice`, `previousInstallPrice`, `priceDeltaPercent` (naik `+X%` atau diskon `-Y%`), `priceChangedAt`, `aliases`, `realCompatibility`, `subCategory`, `stock > 0`.
     - **DILARANG menyertakan** `basePrice` (harga modal) maupun `workshopPrice` / `workshopPercent` di payload JSON publik agar margin bengkel tetap aman dari inspect element / network tab browser tamu!
   - **Jika `cashier` atau `admin`:**
     - Mengembalikan **payload lengkap** mencakup `basePrice`, `previousPrice`, `workshopPercent`, `workshopPrice`, `takeawayPercent`, `takeawayPrice`, `installPercent`, `installPrice`, `priceDeltaPercent`, serta ringkasan riwayat perubahan harga terakhir oleh Admin.
2. **`PATCH /api/admin/inventory` (Edit Harga Cepat oleh Admin):**
   - Khusus role `admin` (`401`/`403` jika bukan Admin).
   - Menerima `productId`, `newBasePrice` (atau `deltaPercent` / `deltaNominal`), serta opsional `workshopPercent`, `takeawayPercent`, `installPercent`, `effortLevel`.
   - Sebelum update: jika `newBasePrice !== existing.price`, otomatis mengisi `previousPrice: existing.price` dan `priceChangedAt: new Date()`.
   - Mencatat `AuditLog` + `PriceHistory` + membuat `Notification` ke seluruh akun `cashier` tentang barang yang baru naik atau turun harga.

---

## 🧩 Tahap 2 — Pembaruan Tampilan Katalog & Dashboard per Aktor

### 2.1 Halaman `/sparepart` — Pengunjung & Pelanggan (`guest` / `buyer`)
- **Card Produk Bersih (2 Harga Saja):**
  - Bagian atas: **Gambar Ilustrasi Studio SVG**, lencana Kategori/Jenis (`Oli`, `Ban Dalam`, dll.), Status Stok (`Ada di Rak` / `Pesan Dulu`), dan Lencana Usaha Mekanik (`Pasang: Ringan/Sedang/Sulit`).
  - Bagian tengah: **Nama Barang**, **Merek**, **Tag Alias Bengkel** (agar orang awam tetap paham sebutan bengkelnya), **Deskripsi & Kecocokan Motor Sesungguhnya**.
  - **Badge Perubahan Harga Otomatis:**
    - Bila harga turun (`priceDeltaPercent < 0`): pita **`🏷️ DISKON {abs}%`** menonjol + harga sebelumnya dicoret (`coret Rp ...`).
    - Bila harga naik (`priceDeltaPercent > 0`): indikator **`📈 Penyesuaian +{X}%`** (perbandingan harga sebelumnya → harga terbaru).
  - Bagian ujung bawah card: **2 Kotak Harga Bersih**:
    - **🛍️ Bawa Pulang**: `Rp ...` *(tombol `+ Keranjang`)*
    - **🔧 Sekalian Pasang**: `Rp ...` *(termasuk tingkat usaha mekanik • tombol `Pasang di Bengkel`)*
  - *(Harga `Untuk Bengkel 5–10%` sama sekali tidak dirender di sini untuk tamu/pelanggan.)*

### 2.2 Tampilan Karyawan / Kasir (`cashier`) — `/sparepart` (saat login Kasir), `/dashboard/cashier/pos`, & `/dashboard/cashier/stock`
- **Melihat Keseluruhan Harga (4 Tingkat Referensi):**
  - Harga Modal/Dasar (`basePrice`)
  - **🏭 Sesama Bengkel (`+5–10%`)**
  - **🛍️ Bawa Pulang (`+15–20%`)**
  - **🔧 Sekalian Pasang (`+20%–55%`)**
- **Panel Pantau Perubahan Harga Admin:**
  - Di card barang maupun di banner ringkasan atas halaman Kasir (`Stok & Harga Terbaru`), tampil lencana **`🔺 Naik +X% oleh Admin`** atau **`🔻 Turun/Diskon -Y% oleh Admin`** lengkap dengan nominal lama → baru dan waktu update agar Kasir langsung sigap saat melayani pembeli walk-in atau sesama bengkel.

### 2.3 Tampilan Pemilik / Admin (`admin`) — `/dashboard/admin/inventory` & Mode Edit Katalog Langsung
- **Tombol Mode Edit Harga Langsung di Setiap Card Katalog:**
  - Selain form edit stok yang sudah ada, Admin mendapat panel **Ubah Harga Cepat** langsung pada kartu barang:
    - Chip cepat: **`-15%`**, **`-10%`**, **`-5%`**, **`+5%`**, **`+10%`**, **`+15%`**
    - Stepper nominal: **`-5rb`**, **`Input Harga Dasar (Rp)`**, **`+5rb`**
    - Pratinjau otomatis 3 harga hasil (`Bengkel`, `Bawa`, `Pasang`) + persentase kenaikan/diskon sebelum klik **`✓ Simpan & Terapkan ke Katalog`**!
  - Begitu disimpan, katalog `/sparepart` dan panel Kasir langsung mencerminkan harga baru beserta badge persentase perubahannya.

---

## 🎨 Tahap 3 — Roadmap Poles Keseluruhan Web (Modern, Efisien, Interaktif, Bernuansa Otomotif)

Agar seluruh pembaruan terasa rapi, tidak membingungkan, dan aman dari bug (*"poles keseluruhan perlahan"*), pengerjaan UI/UX dilaksanakan dalam **4 gelombang kecil** yang masing-masing langsung diuji:

### Gelombang A: Konsistensi Sistem Desain "Modern Precision Automotive"
- **Palet Tunggal Harmonis:**
  - Dasar terang bersih (`#FAFAF8` Warm Alabaster, `#FFFFFF` Card Surface) berpadu aksen **Gold/Brass Bengkel** (`#B8860B`), teks Graphite (`#1C1917`), serta aksen *Pit-Stop Telemetry* (Emerald `#059669`, Amber `#D97706`, Red `#DC2626`, Steel Blue `#2563EB`).
  - Memastikan seluruh halaman Kasir, Admin, dan Pelanggan bebas dari kontras gelap/hitam yang tidak selaras atau tombol yang sempit di layar HP.
- **Elemen Nuansa Otomotif Ringan (Tanpa Mengganggu Keterbacaan):**
  - Header tiap dashboard dilengkapi *status strip* bergaya panel bengkel (jam buka operasional `08.00–17.00 WIB`, indikator lift/antrean aktif, dan *kilometer/torque badge* tipis).
  - Ikon dan ilustrasi vektor komponen otomotif konsisten di kartu produk, nota, dan modal detail.

### Gelombang B: Integrasi Data & Keamanan Produk (`Database + API + Role Filtering`)
- Migrasi skema Prisma `Product` + `PriceHistory`, seeding 72+ produk dengan alias & persentase per kategori, pembuatan `GET /api/products` (filter ketat `guest`/`buyer` vs `cashier`/`admin`), dan `PATCH /api/admin/inventory` untuk update harga cepat + auto-hitung `previousPrice`.

### Gelombang C: Pembaruan Katalog Produk Publik, Kasir & Editor Harga Admin
- Menghubungkan `/sparepart` ke `GET /api/products` secara dinamis dengan fallback aman.
- Memisahkan tampilan 2 harga (`Bawa` & `Pasang`) untuk Tamu/Pelanggan vs tampilan lengkap (termasuk `Bengkel 5–10%` dan histori naik/turun) untuk Karyawan & Admin.
- Memasang kontrol edit harga `+/-` langsung oleh Admin dan lencana `Diskon -X%` / `Naik +X%` otomatis.

### Gelombang D: Poles Alur Kasir, Nota, Pencatatan Kinerja, & Pelanggan Secara Bertahap
1. **Beranda & Navigasi (`src/app/page.tsx`, `Navbar.tsx`):**
   - Penyempurnaan kartu layanan utama, shortcut langsung ke **Katalog Barang (Oli, Ban Dalam, dll.)**, status Pit-Stop Live, serta tampilan peta Google Maps Bengkel Bintang Uli Motor.
2. **Kasir (`POS`, `Stok & History Penjualan 1 Hari`, `Buku Kinerja Mingguan`):**
   - Menyelaraskan harga otomatis di `POS` dan `Buku Kinerja` agar membaca harga terbaru hasil edit Admin di DB.
   - Memastikan tombol `-` dan `+`, QRIS, kalkulator kembalian/kekurangan tunai Rupiah, dan shortcut cetak PDF/QR berjalan dalam 1 alur mulus tanpa scroll berlebih di HP/tablet.
3. **Pelanggan (`/account/orders`, `/account/bookings`, `/booking`):**
   - Sinkronisasi harga `Pasang di Bengkel` saat booking dari katalog, serta tampilan tracking pesanan/nota digital yang jernih.
4. **Admin (`/dashboard/admin`):**
   - Kartu ringkasan harian yang efisien: *Barang Perlu Restock*, *Pekerjaan Mekanik Menunggu Harga Jasa*, *Perubahan Harga Terbaru*, dan *Rekap Omzet Harian*.

---

## ✅ Checklist Verifikasi Setelah Setiap Gelombang Eksekusi

1. **Cek TypeScript & Build (`npx tsc --noEmit`):** wajib exit `0` di setiap tahap.
2. **Audit Keamanan Payload API (`GET /api/products`):**
   - Request tanpa cookie (`guest`) atau cookie `buyer` **TIDAK BOLEH** mengandung field `basePrice`, `workshopPrice`, atau `workshopPercent`.
   - Request dengan cookie `cashier` atau `admin` mengembalikan keseluruhan 4 level harga + delta perubahan harga.
3. **Uji Alur Perubahan Harga Admin:**
   - Admin menurunkan harga barang 10% ➔ `/sparepart` tamu langsung menampilkan badge **`DISKON -10%`**, harga lama dicoret, dan harga Bawa/Pasang ikut menyesuaikan otomatis.
   - Admin menaikkan harga barang +15% ➔ `/sparepart` tamu & panel Karyawan langsung menampilkan indikator **`Naik +15%`**, plus notifikasi masuk ke Kasir.
4. **Uji Responsif Mobile & Desktop:**
   - Kartu katalog 2-kolom/1-kolom rapi di layar HP, tombol keranjang/pasang/edit harga mudah disentuh tanpa terpotong.
