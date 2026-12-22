# 🔧 03. ALUR FITUR & LOGIKA MEKANIK / PEKERJA BENGKEL
## Bengkel Bintang Uli Motor (Tersinkronisasi dengan Kasir & Admin)

> **Rujukan Pondasi:** [10_EKSEKUSI_REVAMP_FITUR_PEKERJA_MEKANIK.md](file:///d:/laragon/www/WebsiteBengkel/konsepMD/10_EKSEKUSI_REVAMP_FITUR_PEKERJA_MEKANIK.md) • [12_EKSEKUSI_AKTOR_KASIR_TERPADU.md](file:///d:/laragon/www/WebsiteBengkel/konsepMD/12_EKSEKUSI_AKTOR_KASIR_TERPADU.md) • [README Folder](file:///d:/laragon/www/WebsiteBengkel/konsepMD/Alur_Fitur_Logika_dan_Tata_Pengerjaan/README.md)

---

## 1. Peta Fitur Ruang Kerja Mekanik (`/dashboard/worker/*`)

| Fitur | Rute | Hubungan ke Kasir & Admin |
| :--- | :--- | :--- |
| **Dasbor Utama & Pit Control** | `/dashboard/worker` | Memantau 3 lift hidrolik bengkel agar Kasir/Pengunjung tahu antrean Pit. |
| **Pesanan Jasa (SPK Servis)** | `/dashboard/worker/bookings` | Menerima SPK servis yang dikonfirmasi & ditugaskan oleh **Kasir** (`workerId`). |
| **Input Pekerjaan Cepat** | `/dashboard/worker/input` | Mengirim log servis (`submitted`) ke **Kasir** untuk verifikasi suku cadang & penagihan nota. |
| **Pekerjaan Saya (Log Servis)** | `/dashboard/worker/work-logs` | Memantau status validasi dari Kasir/Admin dan memperbaiki bila ada alasan penolakan. |
| **Laporan Operasional Bengkel** | `/dashboard/worker/reports`, `/reports/new` | Mengirim laporan alat rusak/fasilitas/stok kosong langsung ke **Admin (Pemilik)** (+ tembusan Kasir untuk stok rak). |
| **Pusat Notifikasi Mekanik** | `/dashboard/worker/notifications` | Menerima notifikasi `BOOKING_ASSIGNED`, `WORK_VALIDATED`, dan `WORK_REJECTED`. |

---

## 2. Alur Pengerjaan Motor (Mekanik ↔ Kasir ↔ Admin)

```mermaid
stateDiagram-v2
    [*] --> BookingAssigned: Kasir / Admin Tugaskan Mekanik
    BookingAssigned --> BookingInProgress: Montir klik "Mulai Kerjakan di Pit" (PATCH)
    BookingInProgress --> WorkLogDraft: Simpan Sementara (POST /work-logs)
    WorkLogDraft --> WorkLogSubmitted: Kirim ke Kasir (PATCH /work-logs)
    BookingInProgress --> WorkLogSubmitted: Langsung Kirim ke Kasir (POST /work-logs)
    WorkLogSubmitted --> WorkLogValidated: Kasir / Admin Verifikasi & Tagih Nota
    WorkLogSubmitted --> WorkLogRejected: Kasir / Admin Tolak + Alasan
    WorkLogRejected --> WorkLogSubmitted: Montir Perbaiki & Kirim Ulang
```

### 2.1 Menerima SPK di Halaman Pesanan Jasa (`/dashboard/worker/bookings`)
1. Menampilkan antrean SPK milik montir (`workerId: session.userId`) serta booking aktif (`requested`, `confirmed`, `in_progress`, `completed`).
2. Kotak keluhan pemilik motor disorot warna amber agar montir langsung memahami keluhan tanpa banyak bertanya ke meja kasir.
3. Saat motor naik ke lift hidrolik, montir menekan **"Mulai Kerjakan di Pit ➔"**:
   - Memanggil `PATCH /api/worker/bookings/[id]` mengubah `status: 'in_progress'` & `workerId: session.userId`.
   - Mengarahkan montir ke `/dashboard/worker/input?bookingId={id}`.

### 2.2 Mencatat Servis Ramah Jempol (`/dashboard/worker/input`)
1. Montir memilih preset 1-tap jenis servis, durasi (15–120 menit), chip suku cadang yang diambil dari rak toko (`partsUsed`), serta template tindakan servis.
2. Montir **tidak perlu menghitung total harga atau mengurus pembayaran** — cukup memastikan daftar onderdil yang terpasang akurat.
3. Saat diklik **`Kirim ke Kasir untuk Validasi`** (`status: 'submitted'`):
   - API mengirim notifikasi **`WORK_SUBMITTED`** ke antrean **Kasir** (`/dashboard/cashier/validation`) agar Kasir langsung menyiapkan nota tagihan ke pelanggan (*serta tercatat di rekap Admin*).

### 2.3 Memantau Log & Revisi (`/dashboard/worker/work-logs`)
- Menampilkan metrik harian (*Pekerjaan Hari Ini*, *Total Menit/Jam Kerja*, *Jumlah Disetujui*).
- Bila Kasir/Admin menolak log karena daftar onderdil kurang lengkap (`rejected`), montir melihat kotak merah alasan penolakan dan menekan **Kirim Ulang**.

---

## 3. Alur Pelaporan Kendala Operasional (`/dashboard/worker/reports`)

1. Kendala alat rusak, kompresor bermasalah, atau stok rak habis dilaporkan melalui `/dashboard/worker/reports/new` (`POST /api/worker/reports`).
2. **Penyaluran Tepat Sasaran:**
   - Notifikasi `WORKER_REPORT` selalu dikirim ke **Admin (Pemilik)** karena wewenang pembelian alat/kulakan berada di Pemilik.
   - Khusus kategori *"Stok Sparepart Habis"*, tembusan notifikasi juga terlihat oleh **Kasir** agar Kasir tidak menjanjikan barang kosong ke pelanggan.
   - Prioritas `urgent` memunculkan tombol 1-klik peringatan WhatsApp langsung ke Bapak.
