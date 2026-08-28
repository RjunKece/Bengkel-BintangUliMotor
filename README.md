# 🏍️ Bintang Uli Motor - Digital Workshop Platform

Sebuah platform manajemen bengkel modern yang dirancang untuk menjembatani pelayanan bengkel tradisional dengan kemudahan teknologi digital. Sistem ini difokuskan pada fleksibilitas antrean, transparansi estimasi biaya, dan pelacakan status kendaraan secara real-time.

## 🚀 Tech Stack Utama
* **Framework:** Next.js (App Router)
* **Styling:** Tailwind CSS
* **Animation:** Framer Motion
* **Maps:** React-Leaflet
* **Icons:** Lucide React

## 👥 Fitur Pelanggan (User Features)
Sistem memfasilitasi pelanggan dengan alur interaksi end-to-end yang mulus sebelum mereka tiba di bengkel:
* **Interactive Sparepart Wizard:** Mencari suku cadang melalui alur pemilihan dinamis yang cerdas (Pilih Merek -> Transmisi -> Tipe Motor).
* **Smart Booking Service:** Form pendaftaran layanan dengan integrasi *auto-fill* dari data suku cadang yang dipilih sebelumnya.
* **Tingkat Urgensi Fleksibel:** Pengguna dapat menyesuaikan kondisi mereka melalui opsi: Santai (Ditinggal), Standar (Ditungguin), atau Darurat (Butuh Penanganan Cepat).
* **Opsi Pembelian:** Transparansi penuh dengan pilihan interaktif untuk "Pasang di Bengkel" atau "Beli/Bawa Pulang".
* **Live Status Tracking:** Memantau progres motor melalui tiket digital interaktif tanpa perlu bertanya ke kasir (Status: *Pending -> Diterima -> Dikerjakan -> Selesai*).
* **Interactive Location:** Peta akurat berbasis Leaflet untuk navigasi langsung ke lokasi bengkel.

## 🛠️ Manajemen Bengkel (Admin Features)
Dashboard operasional dirancang agar mekanik dan admin dapat mengatur arus kerja tanpa terganggu oleh pelanggan *walk-in*:
* **Queue Management:** Menerima dan meninjau tiket *booking* digital beserta catatan keluhan pelanggan.
* **Dynamic Time Estimation:** Memberikan estimasi waktu pengerjaan yang akan langsung ter-update di layar pelanggan secara *real-time*.
* **One-Click Status Update:** Mengubah status operasional kendaraan (*Pending* hingga *Selesai*) untuk memberikan kepastian kepada pelanggan.
* **Service Control:** Mengelola ketersediaan mekanik untuk opsi penjemputan darurat di luar bengkel.

## 🎨 Dual-Theme UI System
Aplikasi ini dilengkapi dengan dua mode antarmuka yang dapat diubah secara instan:
* **Mode Klasik:** Mengedepankan fungsionalitas dengan kontras tinggi, background solid, dan tata letak rapi yang ramah untuk semua kalangan pengguna.
* **Mode Modern:** Tampilan *Dark Mode* futuristik yang mengimplementasikan efek *glassmorphism*, transisi mulus, dan micro-interactions menggunakan Framer Motion.

## 💻 Panduan Instalasi (Local Development)
1. Clone repository:
   ```bash
   git clone [https://github.com/RjunKece/Bengkel-BintangUliMotor.git](https://github.com/RjunKece/Bengkel-BintangUliMotor.git)
