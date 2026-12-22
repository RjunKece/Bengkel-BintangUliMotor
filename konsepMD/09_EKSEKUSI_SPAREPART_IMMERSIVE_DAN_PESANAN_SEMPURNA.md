# 🚀 09. BLUEPRINT EKSEKUSI SPAREPART IMMERSIVE & PESANAN TUNTAS BEBAS EROR
## Bengkel Bintang Uli Motor — Peningkatan Kenyamanan Belanja Onderdil & Keandalan Riwayat Pesanan

> **Landasan & Dokumen Rujukan Wajib:**
> Sebelum membaca atau mengeksekusi dokumen ini, pastikan merujuk pada seluruh dokumen pondasi sebelumnya:
> 1. [00_KESEPAKATAN_KERJA.md](file:///d:/laragon/www/WebsiteBengkel/konsepMD/00_KESEPAKATAN_KERJA.md) — Komitmen kerja cicilan, etika teknis, dan dedikasi untuk usaha bengkel Bapak.
> 2. [01_ARSITEKTUR_DAN_PANDUAN_SISTEM.md](file:///d:/laragon/www/WebsiteBengkel/konsepMD/01_ARSITEKTUR_DAN_PANDUAN_SISTEM.md) — Struktur folder, pembagian 3 role aktor, dan alur data.
> 3. [02_ROADMAP_PENGEMBANGAN_CICILAN.md](file:///d:/laragon/www/WebsiteBengkel/konsepMD/02_ROADMAP_PENGEMBANGAN_CICILAN.md) — 5 Fase target implementasi bertahap.
> 4. [03_KAMUS_ISTILAH_BENGKEL_IT.md](file:///d:/laragon/www/WebsiteBengkel/konsepMD/03_KAMUS_ISTILAH_BENGKEL_IT.md) — Penerjemah istilah teknis ke analogi bengkel sehari-hari.
> 5. [04_EKSEKUSI_PENYEMPURNAAN_MASTER.md](file:///d:/laragon/www/WebsiteBengkel/konsepMD/04_EKSEKUSI_PENYEMPURNAAN_MASTER.md) — Rencana fitur kejutan (Tombol SOS, Buku Servis Digital, Kasir 3-Tap).
> 6. [05_EKSEKUSI_BERANDA_OTOMOTIF_MAKSIMAL.md](file:///d:/laragon/www/WebsiteBengkel/konsepMD/05_EKSEKUSI_BERANDA_OTOMOTIF_MAKSIMAL.md) — Nuansa bengkel balap, Pit Stop monitor, dan odometer selector.
> 7. [06_EKSEKUSI_SPAREPART_RAMAH_AWAM.md](file:///d:/laragon/www/WebsiteBengkel/konsepMD/06_EKSEKUSI_SPAREPART_RAMAH_AWAM.md) — Katalog suku cadang ramah orang awam & diagnosa keluhan.
> 8. [07_EKSEKUSI_PROFILE_PESANAN_NOTIFIKASI.md](file:///d:/laragon/www/WebsiteBengkel/konsepMD/07_EKSEKUSI_PROFILE_PESANAN_NOTIFIKASI.md) — Kartu identitas profil tiap aktor, pesanan saya, & pusat notifikasi.
> 9. [08_EKSEKUSI_LOKASI_GOOGLE_MAPS_PROFIL_BISNIS.md](file:///d:/laragon/www/WebsiteBengkel/konsepMD/08_EKSEKUSI_LOKASI_GOOGLE_MAPS_PROFIL_BISNIS.md) — Titik Google Maps asli bengkel Bapak, koordinat, dan rute navigasi.
> 10. [PRD_Auth_Account_Role.md](file:///d:/laragon/www/WebsiteBengkel/konsepMD/arsip_prd/PRD_Auth_Account_Role.md) — Spesifikasi teknis hak akses dan modul basis data.
> 11. [Master_Blueprint_v2.md](file:///d:/laragon/www/WebsiteBengkel/konsepMD/arsip_prd/Master_Blueprint_v2.md) — Blueprint awal rancangan Theming & Age-Adaptive UI.

---

## 🎯 1. LATAR BELAKANG & KEBUTUHAN PENGEMBANGAN

Berdasarkan masukan langsung dari user:
1. **Fitur Sparepart (`/sparepart`):** Perlu ditingkatkan agar jauh lebih *immersive*, nyaman digunakan, dan memanjakan pelanggan awam. Pembeli tidak boleh dibuat bingung dengan proses bertahap yang panjang jika mereka mengendarai motor terlaris harian (BeAT, Vario, NMAX, Scoopy, dll.). Ditambah kebutuhan memilah suku cadang berdasarkan anggaran (Hemat vs Original Dealer vs Performa).
2. **Halaman Pesanan Saya (`/account/orders`):** Mengalami kendala saat dibuka langsung (sebelumnya mengembalikan `null` jika sesi belum login atau role bukan buyer, serta potensi mismatch serialisasi waktu). Perlu diperbaiki agar memiliki perlindungan otentikasi ramah pengguna (`redirect` mulus ke login), bebas hidrasi error, memiliki fitur pencarian nota, dan modal rincian nota digital yang bisa dicetak.

---

## 🛠️ 2. FITUR IMMERSIVE BARU PADA KATALOG ONDERDIL (`/sparepart`)

### 2.1 Jalur Cepat: Motor Paling Sering Masuk Bengkel (One-Tap Fast Track)
* **Lokasi:** Terpasang di Langkah 1 (`StepBrand`), tepat sebelum pencarian merek.
* **Tujuan:** Pelanggan dengan motor umum tidak perlu melewati 3 tahapan (Pilih Merek ➔ Transmisi ➔ Model).
* **6 Motor Terpilih:**
  1. `🛵 Honda BeAT` (110cc • Matic)
  2. `🛵 Honda Vario 125` (125cc • Matic)
  3. `🛵 Honda Scoopy` (110cc • Matic)
  4. `🛵 Yamaha NMAX 155` (155cc • Matic)
  5. `🛵 Yamaha Aerox 155` (155cc • Matic)
  6. `🛵 Honda PCX 160` (160cc • Matic)
* **Logika:** Sekali klik, sistem langsung mengaitkan `selectedBrand`, `selectedTransmission`, `selectedMotorcycle`, dan melompat langsung ke Langkah 4 dengan suku cadang 100% cocok tersaring.

### 2.2 Filter Taraf Anggaran & Kualitas Onderdil (Budget & Quality Tier)
* **Tujuan:** Menjawab pertanyaan umum pelanggan: *"Ada yang murah tapi awet gak mas?"* atau *"Saya mau yang asli pabrik aja"*.
* **4 Pilihan Taraf:**
  1. `Semua Kualitas`: Menampilkan seluruh katalog tanpa batasan taraf.
  2. `🟢 Pilihan Hemat`: Menampilkan suku cadang ekonomis aftermarket teruji (badge `VALUE PICK` atau harga ≤ Rp 55.000).
  3. `🟡 Asli Dealer Pabrik (OEM)`: Menampilkan suku cadang asli dealer resmi pabrikan (Honda AHM, Yamalube, Suzuki Genuine, dll.).
  4. `🔥 Tipe Performa & Tahan Lama`: Suku cadang spek tinggi, racing, dan touring (Daytona, TDR, Motul, Aspira Premio).

### 2.3 Keranjang Belanja Melayang Interaktif (Floating Sticky Cart Bar)
* **Lokasi:** Melayang di bagian bawah layar (`bottom-6`) saat pelanggan telah memasukkan setidaknya 1 item ke keranjang (`cartItemCount > 0`).
* **Komponen:**
  * Ikon keranjang dengan badge jumlah barang berwarna merah cerah.
  * Ringkasan jumlah barang dan total Rupiah terkini (`formatRupiah(cartSubtotal)`).
  * Tombol 1-tap `Lihat Keranjang & Checkout ➔` langsung menuju `/cart`.
  * Pelanggan tidak perlu lagi repot scroll ke bagian paling atas halaman untuk menyelesaikan pesanan.

### 2.4 Pop-up Kupas Tuntas & Jaminan Bengkel (`ProductDetailModal`)
* **Peningkatan:**
  * Estimasi Waktu Pemasangan di Bengkel: e.g. Oli ~10 menit, Rem ~15 menit, CVT ~25 menit.
  * Badge 4 Jaminan Resmi Bengkel Bintang Uli Motor:
    1. 100% Asli Bersegel Resmi
    2. Estimasi Pasang Cepat
    3. Garansi Boleh Tukar Toko (Anti Salah Beli)
    4. Bisa Dipasang Langsung oleh Montir
  * Tombol interaktif Tanya Mekanik via WhatsApp dengan format pesan otomatis mencantumkan nama suku cadang dan tipe motor yang dipilih.

---

## 📦 3. PENYEMPURNAAN HALAMAN PESANAN SAYA (`/account/orders`)

### 3.1 Penanganan Autentikasi yang Mulus
* **Sebelumnya:** `if (!session || session.role !== 'buyer') return null;` yang menyebabkan layar blank putih saat pengunjung belum login.
* **Sekarang:**
  * Pengunjung tanpa sesi diarahkan otomatis via `redirect('/login?redirect=/account/orders')`.
  * Pengguna dengan role `admin` diarahkan ke `/dashboard/admin`.
  * Pengguna dengan role `worker` diarahkan ke `/dashboard/worker`.

### 3.2 Imun Hidrasi Waktu (Zero Hydration Mismatch)
* Fungsi `formatWibDate` dieksekusi di sisi server Next.js (SSR), mengonversi tanggal pesanan ke format standar Indonesia (WIB / UTC+7).
* String `formattedDate` diteruskan secara deterministik ke komponen client (`OrdersListClient`), menghilangkan selisih render jam SSR vs Client browser.

### 3.3 Kotak Pencarian Nota & Onderdil
* Input pencarian responsif untuk mencari nomor pesanan (contoh: `#B6CD` atau kode lengkap) maupun nama onderdil (contoh: "Oli", "Kampas", "Busi").

### 3.4 Modal Rincian Nota Digital & Cetak
* Tombol `Rincian Nota` membuka pop-up tampilan faktur resmi:
  * Header nama bengkel & alamat Balige.
  * Rincian barang, harga satuan, dan total tagihan.
  * 3 langkah mudah cara pengambilan barang di meja kasir bengkel.
  * Tombol Cetak Nota yang memicu dialog cetak printer/PDF secara native.

---

## 📋 4. CHECKLIST VERIFIKASI EKSEKUSI

- [x] Perbaikan Server Component `src/app/account/orders/page.tsx` (redirect & formatWibDate).
- [x] Perbaikan Client Component `src/components/OrdersListClient.tsx` (search bar, invoice modal, hydration safe).
- [x] Penambahan Fast-Track Motor Terlaris pada `StepBrand` di `src/app/sparepart/page.tsx`.
- [x] Penambahan Taraf Anggaran (Hemat, OEM, Performa) pada `StepSpareparts`.
- [x] Pemasangan Floating Sticky Cart Checkout Bar pada `SparepartPage`.
- [x] Uji coba HTTP status 200 pada `/sparepart`, `/account/orders`, dan alur redirect login.
- [x] Penyelarasan dokumentasi konsepMD (dokumen 09 & README.md).
