# 🛵 02. ALUR FITUR & LOGIKA PELANGGAN DAN PENGUNJUNG PUBLIK
## Bengkel Bintang Uli Motor

> **Rujukan Pondasi:** [05_EKSEKUSI_BERANDA_OTOMOTIF_MAKSIMAL.md](file:///d:/laragon/www/WebsiteBengkel/konsepMD/05_EKSEKUSI_BERANDA_OTOMOTIF_MAKSIMAL.md) • [06_EKSEKUSI_SPAREPART_RAMAH_AWAM.md](file:///d:/laragon/www/WebsiteBengkel/konsepMD/06_EKSEKUSI_SPAREPART_RAMAH_AWAM.md) • [09_EKSEKUSI_SPAREPART_IMMERSIVE_DAN_PESANAN_SEMPURNA.md](file:///d:/laragon/www/WebsiteBengkel/konsepMD/09_EKSEKUSI_SPAREPART_IMMERSIVE_DAN_PESANAN_SEMPURNA.md) • [README Folder](file:///d:/laragon/www/WebsiteBengkel/konsepMD/Alur_Fitur_Logika_dan_Tata_Pengerjaan/README.md)

---

## 1. Peta Fitur Halaman Publik & Pelanggan

| Fitur | Rute | Komponen / API Terkait |
| :--- | :--- | :--- |
| **Beranda Bengkel** | `/` | `PitStopMonitor`, `OdometerSelector`, `OfficialPartners`, `WorkshopMap`, `EmergencySOSModal` |
| **Katalog Onderdil Wizard** | `/sparepart` | `src/app/sparepart/page.tsx`, `src/data/motorcycles.ts`, `CartContext`, `POST /api/stock-request` |
| **Keranjang & Checkout** | `/cart`, `/checkout` | `CartContext` (`bintang-uli-cart`), `POST /api/orders` |
| **Booking Servis** | `/booking` | `ServiceCalculator`, `POST /api/bookings` |
| **Dasbor Akun Pelanggan** | `/account` | `src/app/account/page.tsx` (Buku Servis Digital + ringkasan pesanan & booking) |
| **Pesanan Onderdil Saya** | `/account/orders` | `OrdersListClient.tsx` |
| **Booking Saya** | `/account/bookings` | `src/app/account/bookings/page.tsx` |
| **Profil & Kartu Member** | `/account/profile` | `GET/PUT /api/auth/profile` |
| **Notifikasi Pelanggan** | `/account/notifications` | `NotificationsClient.tsx`, `GET/PUT /api/notifications` |

---

## 2. Alur Logika Katalog & Pembelian Onderdil (`/sparepart` → `/cart` → `/checkout`)

### 2.1 Pencarian Onderdil Anti-Salah-Beli (`/sparepart`)
Pelanggan memiliki **2 jalur masuk**:
1. **Jalur Cepat 1-Klik (*Fast Track*):** Di Langkah 1 (`StepBrand`), pelanggan memilih langsung 6 motor terpopuler bengkel (*Honda Beat, Vario 125, Scoopy, PCX 160, Yamaha NMAX 155, Aerox 155*) → sistem otomatis mengisi merek + transmisi + model motor dan melompat ke Langkah 4.
2. **Jalur Bertahap 4-Langkah:** Pilih Merek (`Brand`) → Pilih Transmisi (`Matic` / `Manual`) → Pilih Tipe Motor (`Motorcycle`) → Etalase Onderdil Cocok (`StepSpareparts`).

Pada Langkah 4, daftar onderdil disaring menggunakan 3 filter kombinasi:
- **Filter Keluhan / Kategori:** Mengubah bahasa teknis ke masalah harian (misal *"Tarikan Awal Gredek"* → `Transmisi`, *"Rem Berdecit"* → `Rem`).
- **Filter Taraf Anggaran:** `Semua`, `Pilihan Hemat` (`VALUE PICK` atau `<= Rp 55.000`), `Asli Dealer Pabrik (OEM)`, dan `Performa & Tahan Lama`.
- **Pencarian & Pengurutan:** Nama, merek, deskripsi, harga terendah/tertinggi, dan rating.

Dari modal detail produk (`ProductDetailModal`), pelanggan punya **3 aksi nyata**:
1. **Beli Bawa Pulang** → masuk `CartContext` (`localStorage`). Jika keranjang terisi, muncul *Floating Sticky Checkout Bar* di bawah layar.
2. **Pasang di Bengkel** → mengarahkan ke `/booking?sparepartId=...&motorcycleId=...` sehingga komponen onderdil otomatis masuk ke estimasi biaya servis!
3. **Titip Pesan Barang Habis (`!part.inStock`)** → memanggil `POST /api/stock-request` (membuat notifikasi prioritas `high` untuk semua `admin`) + membuka WhatsApp bengkel.

### 2.2 Logika Transaksional Checkout (`POST /api/orders`)
Saat pelanggan menekan buat pesanan di `/checkout`:
1. Wajib terotentikasi (cookie `session`).
2. Sistem menjalankan **`prisma.$transaction`** (atomik — gagal satu item, semua dibatalkan):
   - Jika `productId` ditemukan di tabel `Product` DB: memeriksa `product.stock >= item.quantity`, mengurangi stok (`decrement`), dan mencatat riwayat ke **`InventoryMovement`** (`type: 'sale'`).
   - Jika `productId` berasal dari katalog wizard (`CATALOG-...`) yang belum ada di DB: mencari atau membuat kategori `Sparepart Umum` dan produk referensi dengan SKU `CATALOG-{id}` agar relasi `OrderItem` tetap valid.
   - Menyimpan `Order` dengan status awal **`pending`** dan daftar `OrderItem`.
3. Menerbitkan 2 notifikasi otomatis:
   - Untuk semua `admin` (`NEW_ORDER` → link ke `/dashboard/admin/orders`).
   - Untuk pelanggan pemesan (`ORDER_CREATED` → link ke `/account/orders`).
4. Halaman checkout menampilkan **Nota Digital 1-Klik** + tombol kirim nota terformat ke WhatsApp bengkel.

### 2.3 Alur Pelacakan Pesanan Pelanggan (`/account/orders`)
Status pesanan bergerak mengikuti pembaruan dari Admin kasir:
`pending` (Pesanan Masuk) → `confirmed` (Dikonfirmasi) → `processing` (Disiapkan di Rak) → `ready` (Siap Diambil di Toko) → `completed` (Diambil & Lunas) / `cancelled`.
Pelanggan dapat menyalin kode `#XXXXXX`, memfilter tab, mencari nama barang, membuka modal **Rincian Nota** untuk dicetak, menghubungi kasir via WA, atau menekan **Pesan Ulang Barang Ini** (mengisi ulang `CartContext` secara utuh termasuk `motorcycleIds`).

---

## 3. Alur Logika Booking Servis (`/booking`)

1. Pengunjung (boleh tamu tanpa login, atau pelanggan yang sudah login sehingga `customerId` tersimpan otomatis) mengisi data pemilik, motor, jadwal tanggal & jam, serta memilih satu/lebih jenis layanan dari `ServiceCalculator`.
2. Jika datang dari tautan `/sparepart`, harga onderdil dan estimasi ongkos pasang terhitung otomatis.
3. Submit memanggil `POST /api/bookings`:
   - Menyimpan record `Booking` dengan `status: 'requested'`.
   - Mengirim notifikasi `NEW_BOOKING` kepada seluruh `admin` dengan tautan ke `/dashboard/admin/bookings`.
4. Pelanggan terdaftar memantau status booking di `/account/bookings` (`requested` → `confirmed` → `in_progress` → `completed`).
