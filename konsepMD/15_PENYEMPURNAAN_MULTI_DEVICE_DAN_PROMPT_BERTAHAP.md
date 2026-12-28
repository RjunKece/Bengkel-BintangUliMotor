# 🔧 BLUEPRINT PENYEMPURNAAN MAKSIMAL MULTI-DEVICE, LOGIKA HARGA REAL-TIME, & PROMPT BERTAHAP
**Proyek:** Website Bengkel Bintang Uli Motor  
**Fokus:** Kondisi Lapangan Bengkel Kampung, Operasional Full HP (Tanpa PC), Privasi Harga Sesama Bengkel, Anti-Pesanan Fiktif, Tampilan Mewah Otomotif, & Multi-Device Responsif

---

## 1. Pemetaan Masalah Lapangan & Solusi Menyeluruh

Berikut rangkuman masalah nyata yang telah diidentifikasi di lapangan dan bagaimana sistem harus menyelesaikannya secara tepat guna:

| No | Masalah Lapangan | Dampak Jika Dibiarkan | Solusi Tepat Guna |
|---|---|---|---|
| **1** | **Pelanggan kampung kurang melek teknologi & malas daftar akun** | Pengunjung kabur saat diminta register/login sebelum tanya harga atau pesan layanan. | Jadikan halaman publik 100% **tanpa wajib login** untuk cek harga, cek kecocokan motor, & pesan cepat via WhatsApp / form singkat (Nama + No. WA). |
| **2** | **Fasilitas bengkel belum ada PC/komputer (Kasir & Admin full pakai HP)** | Jika tombol kecil atau tabel melebar ke samping, kasir malas input -> stok web telat update & kembali pakai buku tulis. | Terapkan layout **Mobile-First Thumb-Zone** (`min-height: 44px`, nol scroll horizontal, share nota langsung ke WA, tanpa tergantung printer kabel). |
| **3** | **Harga telat update di keranjang/tab terbuka & checkout percaya browser** | Keranjang (`localStorage`) simpan harga pagi hari; jika siang Admin naikkan harga, bengkel rugi atau pelanggan kecewa. | Terapkan **Server-Authoritative Pricing** + **Real-Time Price Sync (SSE / Auto-Revalidate)** bawaan Next.js (**0 aplikasi berbayar tambahan**). |
| **4** | **Pre-Order tanpa login rawan pesanan fiktif / iseng** | Orang iseng pakai No. WA palsu langsung memotong stok rak di DB (`decrement`), sehingga pembeli asli mengira barang habis. | Pre-order/booking tamu **TIDAK BOLEH memotong stok** sebelum kasir konfirmasi via WA. Tambahkan validasi format WA, rate-limit, & DP khusus barang langka/mahal. |
| **5** | **Harga "Sesama Bengkel" (+5–10%) beda dengan Pelanggan Umum (+15–20%+)** | Jika terbuka ke publik -> pelanggan biasa komplain/menawar & kompetitor tahu harga grosir. | Publik tetap hanya melihat **2 harga umum (Bawa Pulang & Sekalian Pasang)**. Harga Bengkel (`workshopPrice`) & Modal tetap dikunci hanya untuk Kasir, Admin, dan (opsional) Akun Mitra Bengkel buatan Admin. |
| **6** | **Risiko memajang harga terbuka (disikut kompetitor, harga supplier naik mendadak, baut macet/karat)** | Pelanggan menuntut harga mati di web padahal kulakan naik atau kondisi motor berkarat butuh kerja ekstra. | Beri label **"Estimasi Harga Resmi"** + catatan pengerjaan normal, tampilkan **kualitas/keaslian part** (bukan angka telanjang), tanda **"Stok Terbatas — Chat WA Dulu"** saat sisa <= 2 pcs, dan opsi per produk (*Harga Pas* vs *Tanya WA*). |
| **7** | **Tampilan belum terasa "bengkel modern kelas atas" di semua layar** | Kesan web biasa saja mengurangi kepercayaan pelanggan pendatang dari Google Maps. | Poles bertahap dengan kombinasi warna **Warm Motorsport Luxury** (Obsidian/Graphite + Brushed Championship Gold + Warm Ivory + Emerald/Amber Status Telemetry) + micro-interactions halus. |
| **8** | **Orang awam bingung nama teknis suku cadang saat mencari per motor** | Pengunjung tahu lokasi rusaknya di motor (area roda, CVT belakang, rantai, lampu depan), tapi tidak hafal istilah teknisnya. | Sediakan **Gambar Model Motor Interaktif** terpisah untuk **Motor Matic** dan **Motor Manual** dengan titik bagian yang bisa diklik sebagai filter produk + tampilkan kelompok **Part yang Saling Berhubungan**. |

---

## 2. Daftar Lengkap Perubahan, Penambahan, & Perbaikan Sistem

### A. Yang Perlu DIUBAH (Logika & Keamanan Inti)
1. **`POST /api/orders` (`src/app/api/orders/route.ts`):**
   - Hapus pola `const unitPrice = item.unitPrice || product.price;`. Server wajib selalu mengambil harga resmi dari DB (`takeawayPrice` dari `Product.price` + `takeawayPercent`).
   - Tambahkan mekanisme **Price Mismatch Guard**: jika total di keranjang user beda dengan DB saat klik checkout, server merespons kode `409 PRICE_CHANGED` beserta rincian harga lama vs baru agar UI menampilkan dialog konfirmasi jujur sebelum transaksi disahkan.
   - Pisahkan `guestPreOrder` vs `confirmedOrder`: pesanan tamu tanpa login masuk dengan status `pending_wa_confirm` dan **tidak melakukan `stock: { decrement }` dulu**.
2. **`POST /api/cashier/pos` (`src/app/api/cashier/pos/route.ts`):**
   - Saat kasir memilih tipe pembeli **`Sesama Bengkel`** (`buyerType === 'bengkel'`), hitung harga otomatis berdasarkan **`workshopPrice` / `workshopPercent` masing-masing produk** yang ditetapkan Admin (bukan flat 10% saja, tetap bisa dioverride kasir jika ada kesepakatan khusus).
3. **Keranjang Belanja (`src/context/CartContext.tsx` & `src/app/cart/page.tsx`):**
   - Jangan pakai snapshot harga lama di `localStorage` secara buta. Tambahkan fungsi `syncPricesWithServer()` yang otomatis mencocokkan ID item keranjang dengan `/api/products` saat drawer keranjang dibuka, saat halaman difokuskan kembali, dan menjelang checkout.

### B. Yang Perlu DITAMBAH (Fitur Baru Berdampak Tinggi)
1. **Channel Real-Time Ringan Bawaan Next.js (`GET /api/products/stream` — Server-Sent Events / SSE + Revalidate Trigger):**
   - Saat Admin klik simpan di `PUT` atau `PATCH /api/admin/inventory`, server memancarkan event pembaruan ke seluruh browser tamu, keranjang, dan tab Kasir/POS yang sedang terbuka agar daftar harga langsung terbarui otomatis dalam hitungan detik tanpa perlu refresh manual dan **tanpa layanan eksternal**.
2. **Alur "Pesan / Tanya Cepat Tanpa Login" + Konfirmasi 1-Klik WhatsApp:**
   - Form super ringkas di halaman `Produk` & `Layanan` (Nama, No. WA Indonesia valid, Jenis Motor) + rate limiter sederhana per IP/nomor agar bebas spam.
   - Setelah submit, langsung terbuka pesan WhatsApp terformat ke kasir bengkel.
3. **Fitur "Cek Nota & Riwayat Servis Tanpa Akun":**
   - Halaman mini publik `/cek-nota` menggunakan kombinasi **Nomor Nota (`BUM-YYYYMMDD-XXXX`) + 4 digit terakhir No. WA**, sehingga pelanggan tetap bisa memantau status servis/garansi tanpa wajib membuat akun dan password.
4. **Pengaturan Visibilitas Harga per Produk untuk Admin (`showPublicPrice: Boolean` & `lowStockWarning`):**
   - Produk sensitif terhadap perang harga sekitar dapat diatur menjadi `"Tanya Harga Resmi via WA"`.
   - Produk dengan stok `1–2 pcs` otomatis memunculkan badge kuning: *"Sisa Sedikit — Chat WA Sebelum ke Bengkel"*.
5. **Diagram Model Motor Interaktif (`Motor Matic` vs `Motor Manual`) + Paket Part Saling Berhubungan:**
   - Saat pengunjung memilih jenis motor (**Matic** atau **Manual**) atau memilih model motor tertentu, tampilkan **ilustrasi vektor/skema motor sederhana yang bersih & interaktif** dengan titik hotspot (*clickable zones*). Mengetuk salah satu bagian langsung memfilter produk di area tersebut sekaligus menampilkan daftar **beberapa part yang saling berhubungan / sering diganti bersamaan**:
     - **Model Motor MATIC** *(BeAT, Vario, Scoopy, NMAX, Aerox, PCX, Mio)* — 6 Titik Interaktif:
       1. **Stang, Lampu & Kokpit Depan:** Bohlam/LED Depan, Spion, Kabel Gas/Rem, Handgrip.
       2. **Roda Depan & Rem Cakram:** Ban Luar/Dalam Depan, Kampas Rem Cakram Depan, Bearing/Laker Roda Depan, Shock Depan.
       3. **Mesin & Ruang Bakar:** Oli Mesin Matic, Busi, Filter Udara, Oli Gardan, Piston/Ring.
       4. **Box CVT & Penggerak Belakang *(Khusus Matic)*:** V-Belt, Roller CVT, Per CVT, Kampas Ganda, Bearing Bak CVT *(Part Berhubungan: V-Belt + Roller + Oli Gardan)*.
       5. **Roda Belakang & Suspensi:** Ban Belakang, Ban Dalam, Kampas Rem Tromol/Belakang, Shockbreaker Belakang.
       6. **Aki, Kelistrikan & Knalpot:** Aki Kering 12V, Relay Starter/Sekring, Knalpot/Paking.
     - **Model Motor MANUAL / Bebek & Sport** *(Supra, Revo, Jupiter, Vega, Vixion, CB150R)* — 6 Titik Interaktif:
       1. **Stang, Lampu & Kokpit Depan:** Lampu Depan, Spion, Kabel Gas, Kabel Kopling, Handgrip.
       2. **Roda Depan & Pengereman:** Ban Luar/Dalam Depan, Kampas Rem Depan, Bearing Roda Depan, Seal Shock Depan.
       3. **Mesin, Kopling & Oli *(Khusus Manual)*:** Oli Mesin Manual (JASO MA), Busi, Kampas Kopling Basah, Filter Udara, Piston/Seher.
       4. **Rantai & Gir Penggerak *(Khusus Manual)*:** Gear Depan, Gear Belakang, Rantai Roda, Karet Tromol *(Part Berhubungan: Gear Set + Rantai + Bearing/Pelumas)*.
       5. **Roda Belakang, Tromol & Shock Ganda:** Ban Belakang, Ban Dalam, Kampas Rem Belakang, Shockbreaker Belakang.
       6. **Aki, Pengapian & Knalpot:** Aki 12V, Koil/Kiprok/Relay, Knalpot/Paking.

### C. Yang SUDAH TERPASANG & WAJIB DIPERTAHANKAN
- **Privasi API `GET /api/products`**: `basePrice`, `workshopPrice`, `workshopPercent`, dan `priceHistories` tersembunyi total dari tamu & pembeli.
- **Multi-Device Foundation (`layout.tsx`, `globals.css`, `ReceiptPrintableView.tsx`, `Navbar.tsx`, `DashboardNav.tsx`)**: viewport `viewportFit=cover`, `overflow-x: clip`, minimum tinggi tombol sentuh `44px`, input `16px` anti-zoom iOS, serta tabel nota responsif pada layar 360px ke atas.
- **Menu Karyawan Sederhana & Terpadu**: `Beranda`, `Kasir & Nota`, `Pesanan & Layanan` (gabungan Pesanan Produk & Jadwal Layanan), `Stok & Penjualan`, `Catatan Kerja`, dan `Notifikasi`.

---

## 3. Kombinasi Warna & Arah Visual "Mahal & Nuansa Bengkel"

Agar website terlihat mahal, rapi, kredibel di mata pendatang Google Maps, tapi tetap terang & nyaman dibaca di luar ruangan / di HP mekanik di bawah sinar matahari bengkel:

- **Primary Surface (Latar Utama):** *Warm Alabaster / Showroom Ivory* (`#FAFAF8`) & *Pure Ceramic* (`#FFFFFF`) — kesan bersih seperti ruang tunggu dealer resmi, bukan bengkel gelap/kotor.
- **Accent Mewah (Identitas Bengkel):** *Championship Brushed Gold* (`#B8860B` -> `#D4A017` gradient subtil) — memberi kesan presisi, garansi resmi, dan berkelas.
- **Secondary Contrast (Struktur & Header):** *Carbon Obsidian* (`#141619` / `#1E293B`) pada kartu highlight/bar mengambang/telemetry card — menonjolkan nuansa baut baja, karbon motor sport, dan mesin presisi.
- **Semantic Status Telemetry (Warna Indikator):**
  - *Tersedia / Garansi / Diskon:* Emerald Bengkel (`#15803D` / `#ECFDF5`)
  - *Harga Naik / Stok Menipis:* Amber Signal (`#B45309` / `#FFFBEB`)
  - *Stok Habis / Darurat Mogok:* Racing Crimson (`#DC2626` / `#FEF2F2`)
- **Tipografi:** Pairing `Outfit` (heading tegas bernuansa otomotif) + `Inter` dengan **`tabular-nums`** pada semua angka harga Rupiah, persentase, kode nota, dan stok agar angka sejajar presisi layaknya panel instrumen speedometer.

---

## 4. Kumpulan Prompt Teknikal Viral Bertahap (Tinggal Salin & Jalankan)

> 💡 **Cara pakai:** Cukup kirim ke AI: *"Eksekusi Tahap 1 dari `konsepMD/15_PENYEMPURNAAN_MULTI_DEVICE_DAN_PROMPT_BERTAHAP.md`"* (atau salin isi blok prompt di bawah satu per satu agar pengerjaan rapi, bertahap, dan minim bug).

---

### 🚀 TAHAP 1 — Visual Elevation: "Warm Motorsport Luxury" & Bento Grid Multi-Device
*(Fokus: Membuat tampilan beranda, kartu produk, & navigasi terlihat seperti showroom dealer modern berkelas di HP, Tablet, dan Desktop)*

```text
Act as a Principal Design Engineer specializing in Swiss Grid precision and luxury automotive digital showrooms.
Refactor the public-facing UI (Home, Navbar, Produk catalog, Layanan page) of Bengkel Bintang Uli Motor using an "Obsidian Carbon & Brushed Championship Gold over Warm Alabaster" design system while keeping high sunlight readability for mobile users:
1. Enforce `tabular-nums` (`font-variant-numeric: tabular-nums`) on all prices, percentages, CC specs, and counters so numbers align like instrument cluster gauges.
2. Elevate key hero/info sections into responsive asymmetric Bento Grids (`grid-cols-1 md:grid-cols-12`) with crisp 1px hairline borders, subtle radial metallic highlights, micro-badges (Original Guarantee, Estimated Install Time, Low-Stock Telemetry), and tactile spring hover/tap feedback (`whileTap={{ scale: 0.98 }}`).
3. Ensure strict fluid responsiveness from 360px small Android phones up to 1440px desktops: zero horizontal overflow (`overflow-x-clip`), sticky bottom action bars respecting `env(safe-area-inset-bottom)`, and clear visual hierarchy without cluttering village/non-tech users.
Verify zero TypeScript errors and clean mobile + desktop layouts before finishing.
```

---

### ⚡ TAHAP 2 — Real-Time Price Sync & Server-Authoritative Pricing Engine
*(Fokus: Mencegah harga telat update di HP pelanggan/kasir dan mencegah salah hitung tanpa aplikasi eksternal berbayar)*

```text
Act as a Staff Full-Stack Systems Architect building zero-drift financial & inventory integrity on Next.js App Router + Prisma without external paid services:
1. Implement a lightweight in-process EventEmitter + Server-Sent Events endpoint (`GET /api/products/stream`) plus client-side focus/visibility revalidation hook (`useRealtimePriceSync`) so any Admin price edit via `PUT` or `PATCH /api/admin/inventory` immediately pushes updates to open `/sparepart`, `/cart`, `/dashboard/cashier/pos`, and `/dashboard/cashier/stock` tabs.
2. Harden `POST /api/orders` to be 100% server-authoritative: never trust client-supplied `unitPrice` or `total` for public checkouts; recalculate official `takeawayPrice` from Prisma `Product` inside the transaction. Introduce a `PRICE_CHANGED` (HTTP 409) conflict guard comparing client `expectedTotal` vs live DB total so Cart UI transparently alerts the user before locking the order.
3. Update `CartContext.tsx` and `/cart` to automatically reconcile stale `localStorage` item prices with `/api/products`, displaying subtle old-vs-new price diff pills when Admin just adjusted prices.
4. Update `POST /api/cashier/pos` so choosing `buyerType: "bengkel"` accurately defaults item prices to each product's Admin-configured `workshopPrice` / `workshopPercent` (while allowing explicit cashier override).
Add E2E automated verification testing guest price privacy, live price propagation, and conflict guard handling.
```

---

### 🛡️ TAHAP 3 — Frictionless Guest Pre-Order, Anti-Fiktif, & Cek Nota Tanpa Akun
*(Fokus: Ramah warga awam tanpa wajib login, aman dari pesanan fiktif yang mengunci stok, + perlindungan risiko harga publik)*

```text
Act as a Senior Product & Anti-Abuse Engineer designing an ultra-low-friction workshop funnel for non-technical local customers:
1. Enable Guest Pre-Order & Service Booking completely without mandatory account creation or login: require only Name, validated Indonesian WhatsApp number (`08...` / `+628...`), and Motorcycle model, backed by an IP + phone sliding-window rate limiter to prevent spam submissions.
2. Prevent phantom stock lockouts: guest pre-orders enter with `pending_wa_confirm` status and MUST NOT decrement `Product.stock` until Cashier confirms the customer via WhatsApp or converts it in POS; immediately launch a pre-filled 1-click WhatsApp confirmation message to the workshop Cashier on submit.
3. Mitigate public pricing & stock risks: add an Admin per-product toggle (`showPublicPrice: Boolean`, default true) so price-sensitive items display "Tanya Harga Resmi via WA", automatically switch public stock badges to "Stok Terbatas — Chat WA Dulu" when `stock <= 2`, and place clear human-friendly "Estimasi Pengerjaan Normal (Final Dikonfirmasi Sebelum Bongkar)" disclaimers next to install prices.
4. Build a lightweight passwordless `/cek-nota` lookup page requiring only `Receipt Number + last 4 digits of WhatsApp` so walk-in/guest customers can verify service status and digital warranty receipts without creating accounts.
```

---

### 📱 TAHAP 4 — Mobile-First Thumb-Zone POS & Operasional Khusus HP (Tanpa PC)
*(Fokus: Menjadikan kasir & pencatatan kerja nyaman 100% di layar HP dengan satu tangan / jempol)*

```text
Act as a Lead Mobile UX Engineer optimizing an automotive POS & Mechanic Ledger exclusively for one-handed smartphone operation in a busy repair shop (no desktop PC available):
1. Refactor `/dashboard/cashier/pos`, `/dashboard/cashier/stock`, `/dashboard/cashier/performance`, and `/dashboard/admin/inventory` with strict Thumb-Zone Ergonomics: place primary actions (Total Bar, Confirm Payment, Mode Toggle, Quick Save) in a sticky bottom bar within natural thumb reach on `< 768px` screens, with >= 44px–48px touch targets and generous hit areas.
2. Simplify Cash/QRIS settlement & receipt sharing for phone-only operators: add big tactile quick-cash denomination chips (`Uang Pas`, `+50rb`, `+100rb`, `+200rb`) and a native WhatsApp / Web Share receipt card summary generator (`ReceiptPrintableView.tsx`) alongside QR/PDF print (for optional Bluetooth thermal printing).
3. Optimize Admin mobile quick price adjustments in `/dashboard/admin/inventory` and `/sparepart` using single-tap stepped controls (`-10%`, `-5rb`, `+5rb`, `+10%`) and compact collapsible filters so Admin can update prices from anywhere on a smartphone in under 5 seconds.
```

---

### 🎯 TAHAP 5 — Micro-Interactions, Telemetry Polish & Full QA Verification
*(Fokus: Sentuhan akhir kelas profesional, kecepatan akses di sinyal kampung/3G/4G, & verifikasi total lintas perangkat)*

```text
Act as a Senior Performance & QA Lead performing final production hardening for low-bandwidth rural mobile networks:
1. Audit perceived performance and interactivity across all routes: add crisp layout-matched skeleton loaders, optimistic UI feedback states with subtle animations, offline/slow-network retry toasts, and accessible focus rings + `prefers-reduced-motion` safeguards.
2. Verify responsive rendering and zero horizontal overflow across 360x800 (compact Android), 390x844 (iPhone), 768x1024 (Tablet), and 1440x900 (Desktop) viewports for Public, Customer, Cashier, and Admin views.
3. Run `npx tsc --noEmit`, complete end-to-end API & authorization checks (ensuring strict separation between Public 2-tier pricing vs Staff 4-tier pricing), clean up any test records, and produce a concise verification summary.
```

---

### 🏍️ TAHAP 6 — Interactive Bike Blueprint Explorer (`Matic` vs `Manual`) & Connected Parts Filter
*(Fokus: Membuat pencari produk berbasis gambar model motor Matic & Manual interaktif yang super gampang bagi orang awam + pengelompokan part yang saling berhubungan)*

```text
Act as a Lead Interactive UI/UX & Automotive Domain Engineer building a signature "Visual Part Explorer" on `/sparepart` for non-technical motorcycle owners:
1. Create a clean, responsive `InteractiveBikeZoneFilter` component featuring two distinct interactive SVG motorcycle diagrams: **Motor Matic (Scooter)** and **Motor Manual (Bebek/Sport)**, selectable by transmission tab or automatically matched when the user picks a motorcycle model.
2. Render 6 tactile clickable hotspot pins directly on the motorcycle silhouette (with synchronized accessible pill buttons below the diagram for 1-handed mobile tap ergonomics):
   - **Matic Zones:** Stang & Lampu Depan, Roda & Rem Depan, Mesin & Oli, Box CVT & Penggerak (V-Belt + Roller + Oli Gardan), Roda & Shock Belakang, Aki & Kelistrikan.
   - **Manual Zones:** Stang & Lampu Depan, Roda & Rem Depan, Mesin & Kopling Basah (Oli Manual + Kampas Kopling + Busi), Rantai & Gear Set (Gir Depan/Belakang + Rantai + Karet Tromol), Roda & Shock Belakang, Aki & Pengapian.
3. Tapping any hotspot immediately filters the product grid to parts located in that exact motorcycle zone AND renders a compact **"Sering Sekalian Diganti (Part Saling Berhubungan)"** grouping strip linking related items in that area (with one-tap jump/add and clear layperson explanation of why those parts work together).
4. Ensure deterministic SVG coordinates (rounded precision, zero SSR hydration mismatch), smooth spring pulse on active hotspots, and crisp mobile + desktop layout.
```

---

## 5. Checklist Urutan Eksekusi yang Disarankan
1. ✅ **Fondasi Multi-Device Dasar & Penyederhanaan Bahasa** *(Viewport `viewportFit=cover`, anti-overflow `overflow-x: clip`, min-height tombol sentuh `44px`, input anti-zoom `16px`, penggabungan `Pesanan & Layanan` Kasir, istilah `Produk` & `Layanan`).*
2. ✅ **Tahap 2 — Real-Time Price Sync & Server-Authoritative Pricing Engine** *(SSE `/api/products/stream`, hook `useRealtimePriceSync`, rekonsiliasi keranjang `CartContext`, validasi harga server & conflict guard `409 PRICE_CHANGED`, serta sinkron `workshopPrice` per produk di Kasir POS).*
3. ✅ **Tahap 3 — Pre-Order Tamu Tanpa Wajib Login, Anti-Fiktif, & Cek Nota** *(Pre-order & booking tanpa akun, validasi WA + sliding rate limit, stok tidak dipotong sebelum konfirmasi WA kasir, toggle `showPublicPrice` -> "Tanya Harga via WA", badge stok menipis, & halaman `/cek-nota`).*
4. ✅ **Tahap 4 — POS & Operasional Ramah Layar HP** *(Mobile Thumb-Zone sticky bar di Kasir POS, tabel nota responsif, kalkulator tunai/QRIS, dan edit harga cepat Admin dari layar HP).*
5. ✅ **Tahap 6 — Peta Interaktif Motor Matic vs Manual & Part Saling Berhubungan** *(Komponen `InteractiveBikeZoneFilter` dengan skema SVG Matic & Manual, 6 titik bagian interaktif, & paket saran part yang saling berhubungan).*
6. ✅ **Tahap 1 & Tahap 5 (Poles `tabular-nums`, Kontrol Konsistensi, & Verifikasi E2E).***
