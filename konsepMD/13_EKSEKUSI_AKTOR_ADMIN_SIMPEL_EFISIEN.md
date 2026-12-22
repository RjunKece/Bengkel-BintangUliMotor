# 👑 13. BLUEPRINT EKSEKUSI AKTOR ADMIN SIMPEL & EFISIEN
## Bengkel Bintang Uli Motor — Penyederhanaan Menu, Kinerja Karyawan dari Kasir, Pemeriksaan Stok Otomatis, & Keranjang Restock Spreadsheet (`.xlsx`)

> **Dokumen Rujukan:**
> [12_EKSEKUSI_AKTOR_KASIR_TERPADU.md](file:///d:/laragon/www/WebsiteBengkel/konsepMD/12_EKSEKUSI_AKTOR_KASIR_TERPADU.md) • [04_ALUR_FITUR_DAN_LOGIKA_ADMIN_DAN_PEMILIK.md](file:///d:/laragon/www/WebsiteBengkel/konsepMD/Alur_Fitur_Logika_dan_Tata_Pengerjaan/04_ALUR_FITUR_DAN_LOGIKA_ADMIN_DAN_PEMILIK.md) • [00_KESEPAKATAN_KERJA.md](file:///d:/laragon/www/WebsiteBengkel/konsepMD/00_KESEPAKATAN_KERJA.md)

---

## 🎯 1. PRINSIP UTAMA PENGEMBANGAN AKTOR ADMIN

Agar Pemilik Bengkel (Admin) bisa bekerja **cepat, simpel, dan bebas bingung**, jumlah menu navigasi Admin disortir dan dirampingkan dari **11 tab** menjadi hanya **6 menu utama yang paling relevan**:

| No | Menu Utama Admin | Route | Hak & Kewajiban Inti |
| :--- | :--- | :--- | :--- |
| 1 | **Beranda Pemilik** | `/dashboard/admin` | Ringkasan eksekutif bengkel hari ini: stok kosong belum dicek, laporan kasir menunggu, kinerja karyawan baru, paket restock dalam pengiriman, masukan baru, dan tombol rekap tutup toko WhatsApp. |
| 2 | **Stok & Restock** | `/dashboard/admin/inventory` | Mengecek laporan stok kasir, memvalidasi jumlah fisik, menetapkan status otomatis (*Belum Diperiksa*, *Sedang Dipesan*, *Biarkan Kosong*, *Sudah Disusun*), memasukkan banyak barang kosong sekaligus ke **Keranjang Belanja Restock**, mengunduh **Spreadsheet `.xlsx`**, dan mengonfirmasi **Barang Sudah Sampai & Disusun**. *(Daftar kecocokan motor `/vehicles` tetap tersedia sebagai tautan sub-menu di dalam halaman ini).* |
| 3 | **Kinerja Karyawan** | `/dashboard/admin/recap` | Melihat laporan kinerja tiap pekerja **per orang** yang diisi & di-upload oleh **Kasir** (kehadiran, jumlah pekerjaan selesai, penilaian kualitas, ringkasan kerja, catatan kasir), menandai sudah dicek, serta meninjau rincian log servis montir. |
| 4 | **Masukan Pelanggan** | `/dashboard/admin/feedback` | Membaca ulasan, rating bintang, dan saran pelanggan lalu membalas langsung (memicu notifikasi ke akun pelanggan). |
| 5 | **Kelola Akun** | `/dashboard/admin/users` | Membuat & mengatur akun staf (**Kasir**, **Mekanik**, **Admin**) serta memantau akun pelanggan terdaftar. |
| 6 | **Notifikasi** | `/dashboard/admin/notifications` | Menerima sinyal penting: laporan stok kasir, laporan kinerja karyawan dari kasir, masukan pelanggan, serta laporan kendala darurat dari mekanik. |

> *Catatan Arsitektur:* Rute sekunder (`/admin/orders`, `/admin/bookings`, `/admin/validation`, `/admin/vehicles`, `/admin/procurement`) tetap aktif agar tidak ada tautan rusak, namun tidak lagi memenuhi bar navigasi utama Admin karena operasional harian sudah ditangani penuh oleh **Kasir**.

---

## 📊 2. HAK & KEWAJIBAN ADMIN + KETERHUBUNGAN DENGAN KASIR & PEKERJA

### 2.1 Kinerja Pekerja: Kasir Mengisi & Upload per Orang ➔ Admin Memantau & Evaluasi
1. **Di Sisi Kasir (`/dashboard/cashier/performance`):**
   - Kasir memilih karyawan/mekanik **per orang**, mengisi tanggal kerja, status kehadiran (`Hadir` / `Terlambat` / `Izin` / `Alpha`), jumlah pekerjaan selesai (*otomatis dibantu hitung dari log servis hari itu*), nilai kualitas kerja (`1–5 ★`), ringkasan pekerjaan, dan catatan khusus.
   - Saat dikirim (`POST /api/cashier/performance`), data tersimpan ke tabel **`WorkerPerformanceReport`** dan otomatis mengirim notifikasi ke **Admin** (`targetUrl: '/dashboard/admin/recap'`).
2. **Di Sisi Admin (`/dashboard/admin/recap`):**
   - Admin melihat kartu/panel terstruktur **per individu pekerja** (bisa disaring per nama karyawan dan periode tanggal).
   - Admin membaca laporan dari Kasir, menandai **"Sudah Dicek"** (`adminReviewed = true`), dan dapat menambahkan catatan evaluasi pemilik (`adminNote`).

### 2.2 Siklus Pemeriksaan Stok Langsung (Kasir Lapor ➔ Admin Cek & Validasi ➔ Status Otomatis)
Setiap produk memiliki status pemeriksaan **`stockInspectionStatus`**:
- **`uninspected` — Kosong / Belum Diperiksa:** Kondisi awal saat stok barang habis (`0`) atau baru ada laporan stok dari Kasir yang belum divalidasi Admin.
- **`ordered` — Sudah Diperiksa • Sedang Dipesan:** Otomatis aktif ketika Admin menekan **"Sudah Diperiksa"** lalu memilih **"Sedang Dipesan"**, ATAU otomatis aktif ketika barang diproses melalui **Keranjang Restock Spreadsheet**.
- **`left_empty` — Sudah Diperiksa • Dibiarkan Kosong:** Otomatis aktif ketika Admin menekan **"Sudah Diperiksa"** lalu memilih **"Biarkan Kosong"** (misal barang memang belum perlu dibeli lagi).
- **`checked_ok` — Sudah Diperiksa • Tersedia / Disusun:** Aktif saat stok aman atau setelah paket pesanan tiba dan dikonfirmasi Admin **"Sudah Sampai & Sudah Disusun"**.

> **Sinkronisasi ke Kasir:** Pada halaman `/dashboard/cashier/stock`, Kasir dapat melihat status pemeriksaan terbaru dari Admin sehingga kasir tahu persis barang mana yang sedang dipesan, mana yang sengaja dibiarkan kosong, dan mana yang baru tiba.

### 2.3 Keranjang Belanja Restock Admin + Folder Spreadsheet (`.xlsx`) + Konfirmasi Barang Sampai
Alur belanja ulang (*restock*) barang bengkel oleh Admin dibuat semudah belanja di toko online:
1. **Tambah Banyak Barang Sekaligus ke Keranjang Restock:**
   - Di halaman **Stok & Restock**, Admin bisa mencentang banyak barang sekaligus, atau menekan 1-klik **"Pilih Semua Barang Kosong"** / **"Pilih Semua Menipis"** untuk memasukkannya ke **Keranjang Restock Admin**.
   - Di dalam Keranjang Restock, Admin mengatur **Jumlah Pesan (`qty`)**, estimasi harga beli, nama supplier/agen, dan catatan belanja.
2. **Simpan ke Folder Paket & Download Spreadsheet Asli (`.xlsx`) — Auto Status "Sedang Dipesan":**
   - Saat Admin menekan **"Simpan Paket & Download Excel (.xlsx)"**:
     - Backend `POST /api/admin/restock-cart` menyimpan paket belanja (`PurchasePlan` berstatus **`ordered`** + `PurchasePlanItem` terhubung langsung ke `productId`).
     - Seluruh produk di dalam keranjang **otomatis diperbarui statusnya** menjadi **`Sedang Dipesan`** (`stockInspectionStatus = "ordered"`, `orderedQuantity = qty`, `lastInspectedAt = now`).
     - Sistem langsung mengunduh file Excel asli **`.xlsx`** (dibuat dengan `exceljs`, memiliki format tabel, lebar kolom, dan rumus total yang valid dibuka di Microsoft Excel, WPS, LibreOffice, & Google Sheets).
     - Paket tersimpan permanen di bagian **"Folder Spreadsheet & Paket Pesanan"** agar Admin bisa mengunduh ulang file `.xlsx` kapan saja.
3. **Konfirmasi "Sudah Sampai & Sudah Disusun":**
   - Ketika barang dari agen tiba dan selesai ditata di rak bengkel, Admin membuka paket yang berstatus **`Sedang Dipesan`** di Folder Spreadsheet.
   - Admin dapat menyesuaikan jumlah aktual barang yang benar-benar diterima per item, lalu menekan tombol **"✓ Konfirmasi Sudah Sampai & Disusun"**.
   - Sistem (`PUT /api/admin/restock-cart`) menjalankan transaksi atomik:
     - Menambah **`Product.stock`** sesuai jumlah aktual yang diterima.
     - Mengubah `stockInspectionStatus` menjadi **`checked_ok`** (`Tersedia & Disusun`) dan mereset `orderedQuantity = 0`.
     - Mencatat **`InventoryMovement`** bertipe `purchase`.
     - Mengubah status paket belanja menjadi **`received`** (`Sudah Sampai & Disusun`).
     - Mengirim notifikasi **`RESTOCK_ARRIVED`** ke Kasir bahwa barang sudah siap dijual kembali.
