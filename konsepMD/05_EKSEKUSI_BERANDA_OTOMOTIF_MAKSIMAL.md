# 🏁 05. BLUEPRINT EKSEKUSI BERANDA & DASHBOARD OTOMOTIF MAKSIMAL
## Transformasi Tampilan: Nuansa Bengkel Balap Otentik, Padat Fitur & Super Ringan

> **Landasan & Dokumen Rujukan Wajib:**
> Sebelum membaca atau mengeksekusi dokumen ini, pastikan merujuk pada dokumen pondasi berikut:
> 1. [00_KESEPAKATAN_KERJA.md](file:///d:/laragon/www/WebsiteBengkel/konsepMD/00_KESEPAKATAN_KERJA.md) — Komitmen kerja cicilan, etika teknis, dan dedikasi untuk bengkel Bapak.
> 2. [01_ARSITEKTUR_DAN_PANDUAN_SISTEM.md](file:///d:/laragon/www/WebsiteBengkel/konsepMD/01_ARSITEKTUR_DAN_PANDUAN_SISTEM.md) — Struktur folder, pembagian 3 role aktor, dan alur data.
> 3. [02_ROADMAP_PENGEMBANGAN_CICILAN.md](file:///d:/laragon/www/WebsiteBengkel/konsepMD/02_ROADMAP_PENGEMBANGAN_CICILAN.md) — 5 Fase target implementasi bertahap.
> 4. [03_KAMUS_ISTILAH_BENGKEL_IT.md](file:///d:/laragon/www/WebsiteBengkel/konsepMD/03_KAMUS_ISTILAH_BENGKEL_IT.md) — Penerjemah istilah teknis ke analogi bengkel sehari-hari.
> 5. [04_EKSEKUSI_PENYEMPURNAAN_MASTER.md](file:///d:/laragon/www/WebsiteBengkel/konsepMD/04_EKSEKUSI_PENYEMPURNAAN_MASTER.md) — Rencana fitur kejutan (Tombol SOS, Buku Servis Digital, Kasir 3-Tap).
> 6. [PRD_Auth_Account_Role.md](file:///d:/laragon/www/WebsiteBengkel/konsepMD/arsip_prd/PRD_Auth_Account_Role.md) — Spesifikasi teknis hak akses dan modul basis data.
> 7. [Master_Blueprint_v2.md](file:///d:/laragon/www/WebsiteBengkel/konsepMD/arsip_prd/Master_Blueprint_v2.md) — Blueprint awal rancangan Theming & Age-Adaptive UI.

---

## 🏎️ 1. MENGAPA SEBELUMNYA TERASA "KEKOSONGAN" & KURANG NUANSA OTOMOTIF?

Selama ini, beranda dan dashboard tampak seperti template software kantoran generik, belum memancarkan **jiwa bengkel motor asli**:
1. **Tidak Ada Tanda Kehidupan Bengkel Fisik:** Pengunjung tidak tahu apakah bengkel sedang buka, berapa mekanik yang bertugas, atau apakah antrean servis sedang ramai.
2. **Dashboard yang Gersang:** Dashboard hanya menampilkan angka-angka statis (kotak metrik biasa), tanpa gambaran kondisi nyata motor yang sedang naik di atas mesin hidrolik (*lift bay*).
3. **Kurang Elemen Visual Otomotif:** Belum ada ornamen khas motor (garis racing, tekstur ban, speedometer odometer, etalase oli genuine berjejer, dan lencana garansi mekanik).

---

## 🛠️ 2. BEDAH ANATOMI BERANDA OTOMOTIF MAKSIMAL (HOMEPAGE VIBES)

Beranda baru dirancang agar saat Bapak dan pelanggan membukanya, langsung terasa: *"Ini benar-benar bengkel motor handal dan berkelas!"*

```text
┌────────────────────────────────────────────────────────────────────────┐
│ [TOP BAR] Status Operasional Live: 🟢 BUKA HARI INI • 08.00 - 17.00 WIB│
├────────────────────────────────────────────────────────────────────────┤
│ [HERO] PIT STOP RESMI BINTANG ULI MOTOR                                │
│ Tagline bertenaga + Pilihan Cepat: [Booking Servis] / [Cari Onderdil]  │
├────────────────────────────────────────────────────────────────────────┤
│ 🏁 [WIDGET 1] MONITOR PIT STOP LIVE (KONDISI LIFT BENGKEL REALTIME)    │
│ • Pit 1 (Lift Hidrolik 1): Sedang Dikerjakan (Vario 160 - Servis CVT)  │
│ • Pit 2 (Lift Hidrolik 2): Menunggu Selesai (NMAX 155 - Tune Up)       │
│ • Pit 3 (Meja Kilat): KOSONG / SIAP MASUK (Ganti Oli 15 Menit)         │
├────────────────────────────────────────────────────────────────────────┤
│ 🧭 [WIDGET 2] SPEEDOMETER SERVIS BERKALA (ODOMETER SELECTOR)           │
│ [2.000 KM: Oli Mesin] ➔ [6.000 KM: Injeksi] ➔ [10.000 KM: Servis Besar]│
├────────────────────────────────────────────────────────────────────────┤
│ 🛢️ [SHOWCASE] PARTNER OLI & SPAREPART RESMI                            │
│ AHM Genuine Oil, Yamalube, Motul, Castrol, Aspira, Daytona (100% Asli) │
├────────────────────────────────────────────────────────────────────────┤
│ 🏆 [KEUNGGULAN FISIK BENGKEL] Ruang Tunggu AC, Mekanik Ahli, Garansi   │
└────────────────────────────────────────────────────────────────────────┘
```

### Rincian Section Baru Beranda:
1. **Pita Status Operasional Bengkel (Realtime Workshop Status Banner):**
   * Di atas banner utama, ada pita status yang menunjukkan jam operasional dan kesiapan mekanik hari ini.
2. **Pit Stop Bay Monitor (Simulasi Lift Servis Fisik):**
   * Menampilkan 3 kartu visual lift hidrolik bengkel. Pelanggan bisa melihat langsung bahwa bengkel aktif melayani servis motor.
3. **Kalkulator Cepat Kilometer Motor (Odometer Check):**
   * Pelanggan tinggal menggeser slider atau memilih kilometer motor mereka (misal: "Motor saya sudah jalan 8.000 km"), sistem langsung merekomendasikan: *"Waktunya ganti oli gardan dan bersihkan saringan udara!"*
4. **Etalase Oli & Suku Cadang Original:**
   * Tampilan visual botol oli terpercaya (AHM Oil, Yamalube, Motul) lengkap dengan stempel garansi keaslian 100%.

---

## 📊 3. SOLUSI MENGISI DASHBOARD YANG KEKOSONGAN (PER AKTOR)

Agar dashboard tiap aktor tidak hampa, berikut konten kaya fitur otomotif yang akan kita pasang:

### A. Dashboard Pelanggan / Buyer (`/account`) — "Garasi Digital Saya"
* **Kartu Motor Pribadi:** Foto motor pelanggan, pelat nomor, dan speedometer kilometer terakhir.
* **Health Meter Motor (Buku Servis):**
  * Bar persentase kondisi oli mesin (misal: Sisa 450 km lagi sebelum ganti).
  * Riwayat servis lengkap dengan tanggal, nama mekanik yang mengerjakan, dan nota digital.
* **Tombol 1-Klik "Servis Ulang Rutin":** Mengulang servis sebelumnya tanpa isi formulir panjang.

### B. Dashboard Mekanik / Worker (`/dashboard/worker`) — "Meja Kerja Pit Stop"
* **Papan Antrean Lift:** Mekanik melihat motor mana yang sedang berada di Pit 1, Pit 2, atau Pit 3.
* **Stopwatch Pengerjaan Servis:** Tombol *"Mulai Kerja"* yang otomatis menghitung durasi waktu pengerjaan motor pelanggan secara presisi.
* **Checklist Fisik Jempol (Thumb Inspection):**
  * Input cepat kelayakan part: `[Oli Hitam]` `[Kampas Tipis]` `[Aki Lemah]`.
* **Kamera Bukti Onderdil Aus:** Tombol upload foto part yang rusak langsung dari kamera HP.

### C. Dashboard Admin / Kasir / Bapak (`/dashboard/admin`) — "Ruang Kendali & Kasir Bengkel"
* **Monitor Live 3 Pit Lift Bengkel:** Bapak bisa memantau dari meja kasir apakah semua mekanik sedang bekerja atau ada lift yang kosong.
* **Kasir Cepat Walk-In 3-Tap (POS Cepat):**
  * Layar penjualan langsung untuk pelanggan yang datang beli oli atau busi di tempat tanpa lewat website.
* **Peringatan Lampu Merah Gudang:** Onderdil yang hampir habis ditandai dengan warna merah terang (contoh: *Oli MPX2 sisa 2 botol, butuh kulakan segera*).
* **Rekap Sore 1-Sentuhan ke WhatsApp:** Tombol ringkasan total omzet dan jumlah motor terservis hari ini untuk dibagikan ke WhatsApp keluarga saat tutup toko jam 5 sore.

---

## ⚡ 4. ATURAN REKAYASA TEKNIS: ANTI-LAG & 120 FPS GUARANTEE

Semua keindahan nuansa otomotif di atas **wajib berjalan super enteng**:
1. **Dilarang Menggunakan Filter Blur Raksasa:** Gunakan CSS `radial-gradient` ringan atau SVG vektor ringan yang tidak membebani GPU saat discroll.
2. **Dilarang Menggunakan Infinite JavaScript Loop di Main Thread:** Efek shimmer atau rotasi digantikan oleh CSS keyframes hardware-composited (`transform-gpu`, `will-change-transform`).
3. **Pemuatan Komponen Bertahap (Lazy / Suspense):** Bagian peta dan aset berat dimuat setelah layout utama selesai tampil, sehingga first contentful paint (FCP) di bawah 1 detik.

---

## 🚀 5. URUTAN EKSEKUSI PENGERJAAN CICILAN

* [ ] **Langkah 1 (Beranda):** Pasang Pit Stop Bay Monitor & Pita Status Operasional Realtime di Halaman Depan.
* [ ] **Langkah 2 (Beranda):** Tambahkan Odometer Quick Selector (Rekomendasi Servis berdasarkan KM).
* [ ] **Langkah 3 (Dashboard Mekanik):** Perkaya tampilan Dashboard Worker dengan Papan Lift Motor & Stopwatch Pengerjaan.
* [ ] **Langkah 4 (Dashboard Admin):** Pasang Monitor Pit Stop & Widget Kasir Walk-In 3-Tap untuk Bapak.
* [ ] **Langkah 5 (Akun Pelanggan):** Sempurnakan Halaman "Garasi Saya" dan Buku Servis Digital.

