# 👑 04. ALUR FITUR & LOGIKA KASIR (OPERASIONAL) VS ADMIN (PEMILIK)
## Bengkel Bintang Uli Motor

> **Rujukan Pondasi:** [13_EKSEKUSI_AKTOR_ADMIN_SIMPEL_EFISIEN.md](file:///d:/laragon/www/WebsiteBengkel/konsepMD/13_EKSEKUSI_AKTOR_ADMIN_SIMPEL_EFISIEN.md) • [12_EKSEKUSI_AKTOR_KASIR_TERPADU.md](file:///d:/laragon/www/WebsiteBengkel/konsepMD/12_EKSEKUSI_AKTOR_KASIR_TERPADU.md) • [11_ANALISIS_UI_UX_DAN_LOGIKA_SISTEM.md](file:///d:/laragon/www/WebsiteBengkel/konsepMD/Update%20Web%20personalisasi%20dan%20maksimal%20serta%20efisiensi%20aktor/11_ANALISIS_UI_UX_DAN_LOGIKA_SISTEM.md) • [README Folder](file:///d:/laragon/www/WebsiteBengkel/konsepMD/Alur_Fitur_Logika_dan_Tata_Pengerjaan/README.md)

---

## 1. Pembagian Tanggung Jawab agar Efisien & Aman

Menu dan hak akses dipisah tegas agar Kasir fokus pada operasi meja depan sedangkan Admin/Pemilik fokus pada kontrol ringkas & efisien (**6 menu utama**):

| Ruang Kerja | Fokus Tugas | Fitur Utama |
| :--- | :--- | :--- |
| **💳 Kasir (`/dashboard/cashier/*`)** | **Transaksi Meja Depan, Cek Rak, & Input Kinerja Karyawan** | Buat Nota POS (`/pos`), Pesanan Barang (`/orders`), Antrean Servis (`/bookings`), Cek & Lapor Stok (`/stock`), Tagih Servis (`/validation`), **Upload Kinerja Karyawan (`/performance`)**, Notifikasi (`/notifications`) |
| **👑 Admin / Pemilik (`/dashboard/admin/*`)** | **Simpel & Efisien: Stok + Restock Excel, Kinerja Karyawan, Masukan, & Akun** | Beranda Pemilik (`/admin`), **Stok & Keranjang Restock `.xlsx` (`/inventory`)**, **Kinerja Karyawan per Orang (`/recap`)**, Masukan Pelanggan (`/feedback`), Kelola Akun (`/users`), Notifikasi (`/notifications`) |

---

## 2. Alur Logika Fitur pada Kasir (`cashier` — Target Blueprint #12)

### 2.1 Kasir Cepat Walk-In (`/dashboard/cashier/pos`)
1. Pembeli datang langsung membeli onderdil atau membayar servis + sparepart.
2. Kasir memilih produk (*harga dikunci read-only dari tabel `Product`*), mengatur qty `-`/`+`, memilih metode bayar (**Tunai** / **QRIS Bengkel**), dan menerima perhitungan uang kembalian otomatis.
3. Submit memanggil `POST /api/orders` (`source: 'admin_assisted'`), mengurangi stok fisik `Product`, dan mencatat `InventoryMovement (type: 'sale')`.

### 2.2 Pemrosesan Pesanan Online (`/dashboard/cashier/orders`)
- Kasir memproses pesanan pelanggan dari status:
  `pending` → `confirmed` → `processing` (ambil dari rak) → `ready` (**Notifikasi `ORDER_READY` otomatis ke `/account/orders` pelanggan**) → `completed` (saat dibayar & diambil di toko).
- Kasir dapat menekan tombol **Hubungi WA** dengan template pesan otomatis berkode `#XXXXXX`.

### 2.3 Antrean Servis & Penugasan Mekanik (`/dashboard/cashier/bookings`)
- Booking baru dari pelanggan (`requested`) diterima Kasir → diubah ke `confirmed` → memilih **Mekanik (`workerId`)** dari dropdown.
- Sistem otomatis mengirim notifikasi **`BOOKING_ASSIGNED`** ke halaman `/dashboard/worker/bookings` milik mekanik tersebut.

### 2.4 Verifikasi Pekerjaan Montir Harian (`/dashboard/cashier/validation`)
- Saat montir menekan "Kirim ke Kasir" di `/dashboard/worker/input`, log masuk ke antrean Kasir (`WORK_SUBMITTED`).
- Kasir memeriksa kesesuaian daftar suku cadang terpasang (`partsUsed`) dengan nota tagihan pelanggan, lalu menyetujui (`validated`) atau menolak dengan alasan (`rejected`).

---

## 3. Alur Logika Strategis pada Admin / Pemilik (`/dashboard/admin/*`)

### 3.1 Stok Barang, Pemeriksaan Otomatis, & Keranjang Restock `.xlsx` (`/dashboard/admin/inventory`)
- **Eksklusif Admin:** Hanya Pemilik/Admin yang bisa menambah sparepart baru (`POST /api/admin/inventory`), mengubah harga jual, memvalidasi laporan stok kasir, serta mengelola restock barang.
- **Status Pemeriksaan Otomatis (`stockInspectionStatus`):**
  - `uninspected`: Barang kosong (`stock <= 0`) atau dilaporkan kasir yang belum dicek Admin.
  - `ordered`: Otomatis berubah ke **Sudah Diperiksa • Sedang Dipesan** saat Admin menekan "Sudah Diperiksa → Sedang Dipesan" atau memasukkannya ke Keranjang Restock `.xlsx`.
  - `left_empty`: Otomatis berubah ke **Sudah Diperiksa • Dibiarkan Kosong** saat Admin menekan "Sudah Diperiksa → Biarkan Kosong".
  - `checked_ok`: Otomatis berubah ke **Tersedia & Disusun** saat stok cukup atau saat paket barang datang dikonfirmasi Admin.
- **Keranjang Belanja Restock Admin + Folder Spreadsheet (`.xlsx`):** Admin dapat mencentang banyak barang kosong/menipis sekaligus, mengatur jumlah pesan, mengekspor file **`.xlsx` asli**, dan saat barang tiba mengonfirmasi **"Sudah Sampai & Sudah Disusun"** agar stok bertambah otomatis.

### 3.2 Kinerja Karyawan per Orang dari Kasir (`/dashboard/admin/recap`)
- **Kasir (`/dashboard/cashier/performance`):** Mengisi dan meng-upload laporan kinerja tiap karyawan per orang (`WorkerPerformanceReport`: kehadiran, total kerja selesai, rating `1–5 ★`, ringkasan kerja, & catatan kasir).
- **Admin (`/dashboard/admin/recap`):** Melihat profil kinerja per karyawan, menandai laporan sudah dicek, memberi catatan evaluasi pemilik, dan memantau rincian log servis montir.

### 3.3 Kelola Akun, Masukan Pelanggan, & Rekap Sore 17.00 WIB
- **`/dashboard/admin/feedback`:** Membaca kritik/saran/rating pelanggan dan mengirim balasan resmi.
- **`/dashboard/admin/users`:** Membuat dan mengelola akun **`cashier`**, **`worker`**, **`admin`**, dan memantau daftar pelanggan.
- **Rekap Sore (`AdminClosingControl`):** 1-klik kirim laporan omzet harian, jumlah motor diservis, nota onderdil, dan peringatan stok kritis ke WhatsApp Bapak setiap tutup toko jam 17.00 WIB.
