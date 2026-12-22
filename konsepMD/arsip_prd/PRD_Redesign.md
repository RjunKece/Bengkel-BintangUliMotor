# BENGKEL BINTANG ULI MOTOR — UI/UX & PRODUCT OFFER REDESIGN SPEC (UPDATED)
## Pendekatan Referensi: RevZilla + Ramah Pengguna Awam & Tema Warm Automotive

**Dokumen:** `PRD_Redesign.md` (Terbarui untuk **Bengkel Bintang Uli Motor**)  
**Status:** Diselaraskan dengan **Unified Warm Automotive Palette** (`#FAFAF8`, `.classic-card`, `#B8860B`), *1-Tap Popular Bikes Fast Track*, *Filter Keluhan & Taraf Anggaran*, serta integrasi nyata `CartContext` & `/booking`.

---

## 1. Referensi Utama yang Dipilih

### RevZilla
Website referensi:
- https://www.revzilla.com/
- https://www.revzilla.com/motorcycle-parts
- https://www.revzilla.com/oem-motorcycle-parts

### Kenapa RevZilla dipilih?

RevZilla relevan karena masalah UX-nya sangat dekat dengan kebutuhan Bengkel Bintang Uli Motor:

1. **User diarahkan berdasarkan kendaraan terlebih dahulu.** RevZilla memiliki konsep “Shop Your Ride” dan filter kendaraan sehingga user tidak harus mencari ribuan produk secara manual.
2. **Produk dikelompokkan secara jelas.** Sparepart dibagi berdasarkan fungsi seperti brakes, engine, filters, exhaust, lighting, suspension, drive & transmission, dan kategori lainnya.
3. **Ada konteks kompatibilitas.** User diarahkan memilih year/make/model supaya produk yang tampil relevan terhadap kendaraannya.
4. **Catalog-first, tetapi tetap conversion-oriented.** Website tidak sekadar memajang produk; user dibantu menuju produk yang paling masuk akal untuk kendaraannya.
5. **Struktur informasi diadaptasi ke Bengkel Bintang Uli Motor dengan bahasa ramah orang awam.**

**Catatan penting:** gunakan RevZilla sebagai referensi pola UX *Shop Your Ride* dan struktur informasi, bukan sebagai objek untuk disalin secara visual. Branding, copy, aset, logo, ikon, dan visual **Bengkel Bintang Uli Motor** tetap original dengan palet **Warm Automotive** yang hangat dan mudah dibaca semua kalangan.

---

# 2. Evolusi Kondisi Website & Perbaikan UI/UX yang Diterapkan

Dari kondisi awal pengembangan hingga penyempurnaan menyeluruh:

- Navbar terpadu + menu peran dan **Lencana Lokasi Resmi Google Maps**.
- Brand **“Bengkel Bintang Uli Motor”** dengan palet resmi tunggal **Warm Automotive** (`#FAFAF8`, `#FFFFFF`, `#B8860B`, `.classic-card`, `.btn-primary`).
- Halaman Sparepart dilengkapi **Jalur Cepat 1-Klik 6 Motor Terlaris** (*BeAT, Vario 125, Scoopy, NMAX 155, Aerox 155, PCX 160*) selain progress 4-langkah (`Pilih Merek` → `Transmisi` → `Tipe Motor` → `Katalog`).
- Filter **Keluhan Harian** (*Tarikan Gredek*, *Rem Berdecit*, *Starter Berat*, *Boros Bensin*) dan **Taraf Anggaran** (*Pilihan Hemat*, *Asli Dealer OEM*, *Performa*) untuk membantu pembeli awam.
- **Floating Sticky Checkout Bar** yang terhubung nyata ke `/cart` → `/checkout`, serta modal detail dengan **Estimasi Pasang** & **Garansi Boleh Tukar Toko**.
- Halaman Booking Service dengan kalkulator biaya otomatis, **Pit Stop Live Monitor**, **Odometer Selector**, serta tombol darurat **SOS Mogok**.

### Masalah yang terlihat dan harus diperbaiki

#### A. Broken image / logo
Screenshot menunjukkan beberapa kartu brand menampilkan ikon gambar rusak sehingga teks `Honda logo`, `Yamaha logo`, dan seterusnya muncul.

**Target:**
- Tidak boleh ada broken image.
- Semua logo/visual harus memiliki fallback.
- Gunakan asset lokal atau placeholder berbasis CSS jika asset belum tersedia.
- Jangan bergantung pada URL eksternal yang rawan mati.
- `<img>` harus memiliki `alt`.
- Tetap pertahankan layout walaupun gambar gagal dimuat.

#### B. Visual masih terasa seperti “step form”
Flow sudah bagus, tetapi halaman masih terasa lebih seperti wizard daripada premium parts marketplace.

**Solusi:**
- Stepper tetap dipertahankan.
- Tambahkan konteks kendaraan.
- Buat pilihan terasa seperti product discovery.
- Tambahkan micro-interaction.
- Gunakan hierarchy visual yang lebih kuat.
- Tambahkan panel rekomendasi/preview tanpa mengganggu alur utama.

#### C. Area kosong terlalu besar
Bagian bawah halaman memiliki ruang kosong besar.

**Solusi:**
- Gunakan area tersebut untuk:
  - contextual recommendation,
  - quick categories,
  - “Popular replacement parts”,
  - atau visual motorcycle silhouette/illustration.
- Jangan mengisi ruang dengan dekorasi yang tidak membantu user.

#### D. CTA belum kuat
Pemilihan kartu brand harus terasa actionable.

**Target:**
User langsung memahami:
> “Klik merek -> lanjut ke pilihan transmisi -> pilih tipe motor -> lihat sparepart yang cocok.”

---

# 3. Konsep Besar Redesign

## Nama pendek konsep

### “Garage-First Sparepart Experience”

Website harus terasa seperti user masuk ke sebuah **digital garage** milik Bengkel Bintang Uli Motor.

Bukan sekadar:

> pilih brand → pilih opsi → lihat produk

Tetapi:

> **Pilih motor kamu → sistem memahami kendaraanmu → tampilkan sparepart yang relevan → bantu memilih → arahkan ke penawaran/service.**

Konsep ini mengambil prinsip terbaik dari motorcycle commerce seperti RevZilla, tetapi disesuaikan dengan identitas Bengkel Bintang Uli Motor.

---

# 4. Prinsip UX Utama

## 4.1. Progressive Disclosure

Jangan tampilkan semua pilihan sekaligus.

Tetap gunakan alur:

**Brand → Transmisi → Tipe Motor → Katalog**

Setiap step hanya menampilkan informasi yang dibutuhkan pada tahap tersebut.

---

## 4.2. Contextual UI

Setelah user memilih:

> Yamaha

UI harus mulai berkata:

> Yamaha selected

dan step berikutnya terasa sebagai kelanjutan alami.

Contoh:

```text
YOUR RIDE
Yamaha

Choose transmission
[ Automatic ] [ Manual ]
```

Setelah transmisi dipilih:

```text
Yamaha • Automatic

Choose your motorcycle
[ NMAX ] [ Aerox ] [ Mio ] [ Fazzio ]
```

---

## 4.3. One Primary Action Per Stage

Pada setiap tahap harus ada satu aksi utama.

Contoh:

**Step 1**
> Pilih Merek

**Step 2**
> Pilih Transmisi

**Step 3**
> Pilih Tipe Motor

**Step 4**
> Lihat Sparepart yang Cocok

Jangan membuat banyak CTA utama yang bersaing.

---

# 5. Struktur Halaman yang Disarankan

## 5.1 Navbar

Pertahankan struktur utama:

- Logo Bengkel Bintang Uli Motor
- Beranda
- Sparepart
- Booking Service
- Mode/Theme control

### Peningkatan

Tambahkan elemen kecil:

```text
Garage
Honda Vario 160
```

atau:

```text
My Bike
Belum dipilih
```

Tujuannya adalah membuat sistem terasa seperti personal garage.

---

# 6. Hero Section Sparepart

Hero saat ini sudah memiliki:

> INTERACTIVE PARTS FINDER

Pertahankan ide tersebut, tetapi naikkan kualitas visual.

### Struktur:

```text
[ BADGE ]
INTERACTIVE PARTS FINDER

Temukan Sparepart
yang Tepat untuk Motor Kamu

Pilih motor kamu. Kami bantu sempitkan pilihan
hingga ke sparepart yang paling relevan.

[ Your Garage / Start Finding ]
```

Tambahkan visual kecil berupa:

- motorcycle silhouette,
- mechanical line-art,
- atau abstract automotive component.

**Jangan menggunakan foto random yang tidak relevan.**

---

# 7. Stepper

Stepper saat ini merupakan salah satu aset UX terbaik dan HARUS dipertahankan.

## Versi redesign

```text
01
Pilih Merek
●────────
02
Transmisi
●────────
03
Tipe Motor
●────────
04
Sparepart
```

### State

#### Completed
- nomor berubah menjadi check
- warna accent
- cursor pointer

#### Active
- glow halus
- border accent
- label lebih terang

#### Upcoming
- muted
- non-clickable sampai prerequisite selesai

### Responsive

Desktop:
horizontal.

Mobile:
horizontal scroll / compact progress.

---

# 8. Step 1 — Brand Selection

## Header

```text
Pilih Merek Motor

Pilih brand motor kamu untuk memulai pencarian.
```

## Search

Tambahkan:

```text
[ 🔎 Cari merek motor... ]
```

Search harus memfilter kartu secara real time.

## Brand cards

Setiap kartu:

```text
┌─────────────────────┐
│                     │
│       LOGO          │
│                     │
│ Honda               │
│ One Heart           │
│                     │
│ [ Pilih ]           │
└─────────────────────┘
```

### Kartu ketika hover

- naik sedikit 3–5px
- border lebih terang
- soft glow
- logo tetap tajam
- CTA muncul / lebih jelas

### Selected

Tambahkan:

```text
✓ Selected
```

dan accent ring.

---

# 9. Brand Data Requirements

Minimal data model frontend:

```js
{
  id: "honda",
  name: "Honda",
  tagline: "One Heart",
  logo: "/assets/brands/honda.svg",
  fallback: "H",
  available: true
}
```

Brand lain:

```js
{
  id: "other",
  name: "Merek Lainnya",
  tagline: "Temukan brand lainnya",
  icon: "search"
}
```

### Fallback policy

Apabila `logo` gagal:

```text
[ H ]
Honda
```

Jangan pernah membiarkan broken image icon muncul.

---

# 10. Step 2 — Transmission

Setelah brand dipilih, transisi ke step 2 harus smooth.

Header:

```text
Honda

Pilih jenis transmisi motor
```

Cards:

```text
[ AUTOMATIC ]
Scooter & skutik

[ MANUAL ]
Motor dengan perpindahan gigi
```

Tambahkan icon yang konsisten.

Jangan menggunakan ilustrasi berlebihan.

---

# 11. Step 3 — Motorcycle Type

Contoh:

```text
Honda • Automatic

Pilih tipe motor kamu
```

Card dapat memiliki:

- nama motor,
- tahun/model,
- engine capacity,
- mini image/silhouette,
- status compatibility.

Contoh:

```text
Honda Vario 160
2022–2026
156.9 cc

[ Pilih Motor ]
```

---

# 12. Step 4 — Catalog / Sparepart Finder (Ramah Awam & Immersive)

Ini harus menjadi bagian yang paling informatif dan nyaman bagi pengunjung awam.

Setelah user menyelesaikan pemilihan kendaraan (baik via **4-Langkah** maupun **1-Klik Jalur Cepat Motor Terlaris**):

```text
Garasi Motor Anda: Honda Vario 160 • 160cc • 2024
[ ✓ 100% PASTI COCOK UNTUK MOTOR INI ]
[ 🛡️ Jaminan 100% Bebas Salah Beli — Garansi Tukar Toko ]
```

---

# 13. Catalog Header, Filter Keluhan, & Taraf Anggaran

```text
Bantu Saya Cari Berdasarkan Masalah Motor:
[ ✨ Semua ] [ 🔊 Tarikan Gredek ] [ 🛑 Rem Berdecit ] [ ⚡ Starter Berat ] [ 💨 Tarikan Berat/Boros ]

Pilihan Taraf Anggaran:
[ Semua Kualitas ] [ 🟢 Pilihan Hemat ] [ 🟡 Asli Dealer Pabrik (OEM) ] [ 🔥 Performa & Tahan Lama ]

[ Cari sparepart... ]   Urutkan: [ Rekomendasi v ]
```

---

# 14. Category Quick Filter

Horizontal chips:

```text
Semua
Oli & Pelumas
Rem
Transmisi
Kelistrikan
Mesin
Ban
Suspensi
Body & Eksterior
```

Chips harus scrollable di mobile + **Floating Sticky Cart Bar** muncul di bawah layar saat item keranjang > 0.

---

# 15. Product Grid

Gunakan 3–4 kolom desktop.

Product card:

```text
┌───────────────────────────┐
│       PRODUCT IMAGE       │
│                           │
│  ✓ FITS YOUR BIKE         │
├───────────────────────────┤
│ Brake Pad Honda Vario     │
│ Genuine / OEM             │
│ ★ 4.9                     │
│                           │
│ Rp 85.000                 │
│                           │
│ [ Lihat Detail ]          │
└───────────────────────────┘
```

### Prioritas informasi

1. Visual produk
2. Compatibility
3. Nama
4. Brand/type
5. Rating
6. Harga
7. CTA

---

# 16. Product Offer Strategy

Karena tujuan website adalah **penawaran barang**, kartu produk tidak boleh terasa seperti katalog mati.

Gunakan badge:

- BEST SELLER
- RECOMMENDED
- OEM
- VALUE PICK
- NEW
- PROMO

Tetapi maksimal 1–2 badge agar tidak berisik.

---

# 17. Smart Recommendation

Di atas katalog dapat diberikan:

```text
RECOMMENDED FOR YOUR BIKE

Karena kamu memilih Honda Vario 160,
produk berikut paling sering dipilih untuk motor ini.

[ Product ]
[ Product ]
[ Product ]
```

Tujuan:
meningkatkan conversion tanpa mengganggu katalog.

---

# 18. Product Detail Drawer / Modal & Integrasi Nyata

Klik produk membuka modal detail (`ProductDetailModal`) yang informatif untuk orang awam:

```text
[ VISUAL KATEGORI & BADGE ]

Kampas Rem Depan Honda Beat (Asli Dealer)
Rp 55.000

✓ Tersedia di Rak Bengkel (Garansi Boleh Tukar Toko)
✓ Cocok 100% untuk Honda Beat (110cc)
✓ Estimasi Pasang Montir: ~15 Menit

Penjelasan Produk & Kapan Harus Diganti Lagi (KM/Bulan)

[ Pilihan 1: Beli Bawa Pulang (+ Keranjang) ]
[ Pilihan 2: Pasang di Bengkel (+ Booking Service) ]
[ Tanya Mekanik via WhatsApp (1-Klik) ]
```

**Aturan Fungsional Terkini:**
- Saat pelanggan memilih **Beli Bawa Pulang**, item masuk ke `CartContext` (`localStorage`) dan memunculkan **Floating Sticky Checkout Bar** di bagian bawah layar menuju `/cart` → `/checkout` (`POST /api/orders`).
- Saat pelanggan memilih **Pasang di Bengkel**, parameter suku cadang diteruskan ke `/booking?sparepartId=...` untuk dihitung bersama jasa pasang.
- Bila stok sedang kosong, pelanggan dapat menekan **Titip Pesan via WhatsApp Bengkel** yang otomatis memicu notifikasi `STOCK_EMPTY_REQUEST` ke Kasir/Admin.

---

# 19. “Garage” Concept

Setelah user memilih motor, tampilkan mini panel:

```text
MY GARAGE

Honda Vario 160
2022–2026

[ Ganti Motor ]
```

Panel bisa berada pada sticky header katalog.

Tujuan:
user tahu konteks filter yang sedang aktif.

---

# 20. Visual Direction (WARM AUTOMOTIVE WORKSHOP)

## Core aesthetic

Selaras dengan standar sistem tunggal di [globals.css](file:///d:/laragon/www/WebsiteBengkel/src/app/globals.css), tampilan menggunakan tema terang hangat berwibawa bengkel profesional (*bukan dark mode navy/hitam*):

- **Background Utama:** `#FAFAF8` (`bg-background`) & Kartu `#FFFFFF` (`.classic-card`)
- **Garis Batas:** `#D6CDB8` (`border-border`)
- **Aksen Utama Emas Bengkel:** `#B8860B` (`text-primary`, `bg-primary`, `.btn-primary`)
- **Teks Kontras Tinggi:** `#1A1A1A` (`text-foreground`) & Sekunder `#6B6355` (`text-muted`)
- **Status Lencana Terpadu:** `.badge-green` (Siap/Asli), `.badge-orange` (Menunggu/Hemat), `.badge-blue` (Proses/Rekomendasi), `.badge-red` (Habis/Penting)

### Rule

**Aksen & Sorotan hanya untuk:**
- active state & step aktif,
- CTA utama (`.btn-primary`) & jalur cepat 1-klik motor terlaris,
- banner jaminan bebas salah beli & filter keluhan/anggaran,
- floating sticky cart checkout bar.

Background harus tetap tenang dan nyaman dibaca oleh pelanggan segala usia maupun montir di area bengkel.

---

# 21. Layout System

Gunakan:

- max-width sekitar 1200–1320px,
- spacing konsisten,
- 8px spacing system,
- radius 16–20px untuk card,
- radius kecil untuk badge/chip,
- section spacing 64–96px desktop.

Desktop:
```text
max-width: 1280px
```

Tablet:
```text
padding: 24px
```

Mobile:
```text
padding: 16px
```

---

# 22. Typography

Gunakan font modern, tetapi tetap readable.

Rekomendasi:

- Heading: font display yang tebal dan modern
- Body/UI: Inter atau system sans-serif
- Harga: bold
- Metadata: smaller muted text

Hindari terlalu banyak font weight ekstrem.

---

# 23. Animation & Microinteraction

Gunakan animasi yang ringan.

### Card hover
- transform translateY(-4px)
- border transition
- shadow/glow transition

### Step transition
- fade + translateX kecil

### Product modal
- fade + scale 0.98 → 1

### Loading
Gunakan skeleton, bukan spinner di setiap elemen.

### Jangan
- parallax berlebihan,
- flashing,
- animation loop,
- transition > 500ms untuk UI biasa.

Target:
**fast, premium, purposeful.**

---

# 24. Responsiveness

## Desktop

Flow:

```text
Header
Hero
Stepper
Brand Grid
Recommendation / helper area
```

## Tablet

- brand card 3 kolom
- product grid 2–3 kolom

## Mobile

- navbar compact
- hero 1 kolom
- stepper compact
- brand card 2 kolom
- product 2 kolom jika layar memungkinkan
- filter horizontal scroll
- sticky selected-bike bar

### Mobile priority

1. Selected bike
2. Search
3. Filter
4. Product
5. CTA

---

# 25. Accessibility

Minimum requirement:

- semantic HTML
- alt text
- keyboard navigation
- focus state jelas
- button bukan `<div>`
- contrast readable
- `aria-label` pada icon button
- modal dapat ditutup dengan Escape
- tab order logis

---

# 26. Functional Requirements

## Brand flow

```text
brand = null
transmission = null
motorcycle = null
```

Ketika brand dipilih:

```text
brand != null
→ unlock transmission
```

Ketika transmission dipilih:

```text
transmission != null
→ unlock motorcycle
```

Ketika motorcycle dipilih:

```text
motorcycle != null
→ load catalog
```

---

# 27. State Management

Minimal states:

```js
selectedBrand
selectedTransmission
selectedMotorcycle
searchQuery
selectedCategory
sortBy
selectedProduct
isProductModalOpen
```

---

# 28. Error Handling

Tidak boleh ada silent failure.

### Image error

Fallback image / initials.

### Empty results

Tampilkan:

```text
Sparepart belum ditemukan

Coba ubah kata pencarian atau kategori.
```

CTA:

```text
[ Reset Filter ]
```

### Data error

Tampilkan:

```text
Data sparepart belum dapat dimuat.

[ Coba Lagi ]
```

### Unknown brand/model

Jangan crash.

Fallback ke empty state yang jelas.

---

# 29. Performance Requirements

Target:

- no layout shift dari image tanpa dimensions,
- lazy loading product images,
- local assets untuk brand logos,
- avoid giant background images,
- avoid unnecessary JS animation,
- debounce search jika data banyak,
- preserve smooth 60fps-ish interactions where feasible.

---

# 30. Data Architecture

Pisahkan:

### Vehicle data
```text
brands
transmissions
motorcycles
```

### Product data
```text
products
categories
compatibility
inventory
pricing
```

Contoh hubungan:

```text
Honda
  └── Automatic
       └── Vario 160
            ├── Brake Pad
            ├── Air Filter
            ├── Oil Filter
            └── Drive Belt
```

---

# 31. Suggested Demo Dataset

Gunakan data dummy yang realistis agar UI dapat diuji.

### Brands

- Honda
- Yamaha
- Suzuki
- Kawasaki
- Vespa
- KTM
- BMW Motorrad
- Royal Enfield
- Benelli
- Merek Lainnya

### Motor examples

Honda:
- Vario 125
- Vario 160
- Beat
- PCX 160
- Scoopy

Yamaha:
- NMAX
- Aerox
- Lexi
- XMAX
- Mio

Suzuki:
- Address
- Nex II
- Satria F150
- GSX-R150

Kawasaki:
- Ninja 250
- KLX 150
- W175
- Z250

Vespa:
- Primavera
- Sprint
- S 125
- GTS

---

# 32. Demo Product Dataset

Contoh:

```js
{
  id: "bp-vario160-01",
  name: "Brake Pad Honda Vario 160",
  brand: "OEM",
  category: "Brakes",
  price: 85000,
  rating: 4.9,
  badge: "OEM",
  compatibleVehicles: ["honda-vario-160"],
  image: "/assets/products/brake-pad.webp"
}
```

Harga hanya untuk data demo UI, bukan klaim harga aktual.

---

# 33. Home / Beranda Integration

Jangan membuat halaman Sparepart berdiri sendiri.

Beranda harus mengarahkan user ke:

```text
Cari Sparepart
```

dan:

```text
Booking Service
```

Contoh hero:

```text
Motor bermasalah?
Cari part yang tepat.

[ Cari Sparepart ]
[ Booking Service ]
```

---

# 34. Booking Service Integration

Setelah user menemukan part:

```text
Butuh bantuan pemasangan?

[ Booking Service ]
```

Koneksi antarfungsi harus terasa natural.

Sparepart → Service

bukan dua fitur yang terpisah.

---

# 35. Important UX Principle

### Jangan memaksa user membeli.

Website harus terasa seperti:

> “Kami membantu menemukan part yang tepat.”

bukan:

> “Kami memaksa user menuju checkout.”

Itulah perbedaan antara katalog biasa dengan guided commerce experience.

---

# 36. Visual QA Checklist

Sebelum dianggap selesai:

### Header
- [ ] Logo tidak rusak
- [ ] Navigation bekerja
- [ ] Active state benar
- [ ] Theme toggle tidak error

### Stepper
- [ ] Step 1 default active
- [ ] Step 2 locked
- [ ] Step 3 locked
- [ ] Step 4 locked
- [ ] completed state benar
- [ ] back navigation benar

### Brand
- [ ] Semua logo muncul
- [ ] fallback berfungsi
- [ ] hover berfungsi
- [ ] selected state berfungsi
- [ ] search berfungsi

### Vehicle
- [ ] transmission selection
- [ ] motorcycle selection
- [ ] data context benar

### Catalog
- [ ] product card
- [ ] search
- [ ] filter
- [ ] sort
- [ ] empty state
- [ ] product modal/drawer

### Responsive
- [ ] 1440px
- [ ] 1280px
- [ ] 1024px
- [ ] 768px
- [ ] 390px
- [ ] 360px

### Reliability
- [ ] No broken images
- [ ] No console error
- [ ] No dead buttons
- [ ] No overlapping components
- [ ] No horizontal overflow
- [ ] No broken state when refreshing
- [ ] No invalid route
- [ ] No undefined JavaScript errors

---

# 37. Definition of Done

Website redesign dianggap SELESAI hanya jika:

1. Existing stepper flow tetap bekerja.
2. Semua brand dan product visual memiliki fallback.
3. User dapat menyelesaikan:
   `Brand → Transmission → Motorcycle → Catalog`.
4. Catalog berubah berdasarkan motorcycle yang dipilih.
5. Search/filter/sort bekerja pada demo dataset.
6. Product detail dapat dibuka tanpa merusak state halaman.
7. UI responsive.
8. Tidak ada broken image.
9. Tidak ada console error.
10. Tidak ada dead CTA.
11. UI terasa premium namun tetap cepat dipahami.
12. Halaman masih memiliki identitas Bengkel Bintang Uli Motor, bukan clone RevZilla.

---

# 38. Implementation Order

Jangan mengerjakan semuanya sekaligus.

## Phase 1 — Audit & Stabilization

- pahami struktur project existing,
- identifikasi framework,
- cek routing,
- cek asset,
- cek data flow,
- perbaiki broken image,
- pastikan aplikasi bisa dijalankan.

**Output:** existing website tetap berjalan tanpa regresi.

---

## Phase 2 — Sparepart Finder UX

- redesign hero,
- redesign stepper,
- redesign brand cards,
- tambah search brand,
- selected state,
- hover state,
- responsive.

**Output:** Step 1 terasa premium dan stabil.

---

## Phase 3 — Vehicle Selection

- transmission,
- motorcycle/type,
- context header,
- transition antar step,
- back navigation.

**Output:** user dapat memilih kendaraan dengan jelas.

---

## Phase 4 — Catalog

- catalog header,
- category filters,
- product grid,
- product badges,
- recommendation,
- search,
- sort.

**Output:** sparepart menjadi product-offer experience.

---

## Phase 5 — Product Detail

- drawer/modal,
- compatibility information,
- price,
- CTA,
- booking integration.

**Output:** user dapat memahami produk tanpa kehilangan konteks.

---

## Phase 6 — Polish

- animation,
- loading,
- empty state,
- error state,
- accessibility,
- responsiveness,
- visual consistency.

---

## Phase 7 — QA & Regression

Lakukan:

```text
npm run build
```

atau command build yang sesuai stack project.

Kemudian:

- buka seluruh route,
- test step flow,
- test mobile,
- test refresh,
- test empty data,
- test image fallback,
- cek browser console,
- cek network error,
- cek overflow.

**Finish hanya ketika tidak ada error kritis.**

---

# 39. Do / Don't

## DO

- gunakan RevZilla sebagai UX reference,
- pertahankan stepper,
- buat user merasa dibantu,
- tampilkan compatibility,
- tampilkan product visual,
- gunakan data dummy yang rapi,
- gunakan fallback image,
- prioritaskan usability,
- buat UI terasa automotive premium.

## DON'T

- clone RevZilla,
- copy logo,
- copy exact layout,
- copy exact wording,
- memakai gambar random dari URL eksternal,
- menambahkan fitur yang belum didukung backend,
- membuat checkout palsu,
- menambah terlalu banyak glow,
- membuat animasi berat,
- menghapus flow yang sudah ada tanpa alasan.

---

# 40. FINAL EXPERIENCE TARGET

Pengalaman akhir yang diinginkan:

```text
BERANDA
   ↓
SPAREPART
   ↓
PILIH MEREK
   ↓
PILIH TRANSMISI
   ↓
PILIH MOTOR
   ↓
GARAGE CONFIRMED
   ↓
KATALOG SPAREPART
   ↓
FILTER / SEARCH
   ↓
PRODUCT DETAIL
   ↓
TAWARAN / BOOKING SERVICE
```

### Perasaan user yang harus tercipta

Saat user masuk:

> “Wah, keren.”

Saat memilih motor:

> “Oh, sistemnya ngerti motor gue.”

Saat katalog muncul:

> “Nah, ini yang gue cari.”

Saat melihat product detail:

> “Gue ngerti ini cocok atau enggak.”

Saat menuju CTA:

> “Oke, jelas langkah berikutnya.”

Itulah target UX Bengkel Bintang Uli Motor.

---

# 41. MASTER PROMPT UNTUK ANTIGRAVITY

Gunakan prompt berikut sebagai instruksi implementasi:

```text
Kamu adalah senior frontend engineer sekaligus UI/UX designer yang bertugas mengembangkan website Bengkel Bintang Uli Motor berdasarkan dokumen:

BITANG_UJI_MOTOR_REDESIGN_PRD.md

Jangan langsung menulis ulang seluruh project.

STEP 0 — AUDIT PROJECT
1. Baca dan pahami struktur project yang sudah ada.
2. Identifikasi framework, routing, component architecture, asset structure, data source, dan entry point.
3. Cari halaman Sparepart yang sesuai dengan screenshot/conversation context.
4. Jangan menghapus flow lama.
5. Jalankan project terlebih dahulu dan pahami kondisi aktual.
6. Catat dependency atau komponen yang sudah tersedia.

STEP 1 — STABILKAN YANG SUDAH ADA
1. Pastikan website dapat dijalankan.
2. Cari broken image terutama logo brand.
3. Tambahkan fallback asset.
4. Perbaiki error console yang berhubungan dengan halaman Sparepart.
5. Jangan melakukan perubahan besar sebelum flow existing stabil.

STEP 2 — PERTAHANKAN USER FLOW
Flow WAJIB tetap:
Pilih Merek
→ Pilih Transmisi
→ Pilih Tipe Motor
→ Katalog Sparepart

Jangan menghilangkan stepper.
Jangan membuat alur baru yang membingungkan.
Improve, don't destroy.

STEP 3 — TERAPKAN “GARAGE-FIRST EXPERIENCE”
Gunakan prinsip UX dari RevZilla:
- vehicle-first discovery,
- compatibility/context,
- category-based catalog,
- recommendation,
- product-oriented browsing.

Tetapi JANGAN clone RevZilla.
Brand, typography, copywriting, iconography, visual hierarchy dan layout detail harus original untuk Bengkel Bintang Uli Motor.

Referensi:
https://www.revzilla.com/
https://www.revzilla.com/motorcycle-parts
https://www.revzilla.com/oem-motorcycle-parts

STEP 4 — REDESIGN VISUAL
Gunakan palet resmi tunggal (Warm Automotive Workshop — globals.css):
- kanvas terang hangat (#FAFAF8),
- kartu bersih (#FFFFFF / .classic-card) dengan garis batas #D6CDB8,
- aksen utama emas bengkel (#B8860B / .btn-primary),
- teks kontras tinggi (#1A1A1A & #6B6355),
- lencana status seragam (.badge-green, .badge-orange, .badge-blue, .badge-red),
- dilarang memakai dark mode / slate-900 agar konsisten di seluruh aktor.

Utamakan kejelasan bahasa bagi orang awam, hierarchy visual, dan kemudahan baca.

STEP 5 — BUILD STEP 1
Implement:
- brand grid,
- brand search,
- hover state,
- selected state,
- logo fallback,
- keyboard/focus state.

Brand minimal:
Honda, Yamaha, Suzuki, Kawasaki, Vespa, plus Merek Lainnya.

STEP 6 — BUILD STEP 2
Implement:
Automatic vs Manual.

Pastikan step 2 tetap disabled sebelum brand dipilih.

STEP 7 — BUILD STEP 3
Implement motorcycle model/type selection berdasarkan kombinasi:
brand + transmission.

Gunakan demo data yang realistis.

STEP 8 — BUILD STEP 4
Implement product catalog:
- selected motorcycle context,
- product count,
- search,
- category filter,
- sort,
- product card,
- badges,
- recommendation area.

Product harus terasa sebagai PENAWARAN PRODUK, bukan sekadar tabel data.

STEP 9 — PRODUCT DETAIL
Implement modal/drawer yang menampilkan:
- image,
- name,
- category/brand,
- price,
- rating,
- compatibility,
- short description,
- CTA.

Jangan membuat checkout palsu.
Gunakan CTA yang sudah sesuai dengan kemampuan project, misalnya:
Booking Service / Tanya Admin / flow internal yang tersedia.

STEP 10 — RESPONSIVE
Test minimal:
1440px
1280px
1024px
768px
390px
360px

Tidak boleh ada:
- horizontal overflow,
- overlapping,
- broken cards,
- clipped text,
- broken modal,
- unusable mobile filter.

STEP 11 — ERROR HANDLING
Semua image harus punya fallback.
Semua list punya empty state.
Semua request/data load punya error state jika arsitektur project menggunakannya.
Tidak boleh ada undefined access yang menyebabkan crash.

STEP 12 — ACCESSIBILITY
Gunakan:
- semantic HTML,
- proper button,
- alt text,
- keyboard navigation,
- visible focus state,
- aria-label untuk icon-only button,
- Escape untuk modal.

STEP 13 — QA
Setelah implementasi:
1. Jalankan lint/typecheck bila tersedia.
2. Jalankan production build.
3. Buka halaman utama.
4. Buka Sparepart.
5. Tes semua step.
6. Tes back.
7. Tes search.
8. Tes filter.
9. Tes sort.
10. Tes product detail.
11. Tes refresh.
12. Tes mobile.
13. Periksa console.
14. Periksa network error.
15. Perbaiki semua error yang ditemukan.

JANGAN MENYATAKAN SELESAI hanya karena UI terlihat bagus.
Selesai hanya jika functionality dan visual QA lolos.

STEP 14 — OUTPUT FINAL
Setelah selesai:
- jelaskan file/component apa yang diubah,
- jelaskan route yang terpengaruh,
- jelaskan data/dummy data yang dibuat,
- jelaskan error yang ditemukan dan diperbaiki,
- berikan status build,
- berikan checklist fitur yang berhasil.

PRIORITAS:
1. Tidak merusak project existing.
2. Flow Sparepart harus tetap berfungsi.
3. Tidak ada broken image.
4. Tidak ada console/build error.
5. UX intuitif.
6. Visual premium.
7. Responsive.
8. Baru kemudian micro-animation/polish.

Bila ada konflik antara estetika dan usability, pilih usability.
Bila ada konflik antara redesign dan functionality existing, pilih functionality existing.
Jangan mengarang backend/API yang belum tersedia.
Gunakan mock data hanya untuk bagian yang memang belum memiliki sumber data.
```

---

# 42. Final Success Criteria

**START CONDITION**

Project existing dapat dijalankan dan halaman Sparepart telah ditemukan.

↓

**END CONDITION**

Bengkel Bintang Uli Motor memiliki Sparepart experience yang:

- modern,
- premium,
- intuitive,
- responsive,
- vehicle-aware,
- product-oriented,
- memiliki guided flow,
- tidak memiliki broken image,
- tidak memiliki console/build error,
- dan tetap kompatibel dengan struktur project yang sudah ada.

**FINISH = UI bagus + UX benar + flow berfungsi + build lolos + tidak ada error kritis.**
