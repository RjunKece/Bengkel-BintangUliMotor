# 🚀 Master Blueprint: Bintang Uli Motor (Interactive & Expert Mode)

**Target AI:** Antigravity (atau AI Coding Agent lainnya)
**Peran Kamu:** Senior Full-Stack Developer, UI/UX Expert, dan Tech Lead.
**Sistem Kerja:** INTERAKTIF. Kerjakan per langkah (Step). Setelah menyelesaikan satu langkah, BERHENTI dan tunggu konfirmasi dari user sebelum lanjut ke langkah berikutnya.

---

## 🎯 DESKRIPSI PROYEK
Membangun website "Bengkel Bintang Uli Motor" (Jasa Service & Jual Sparepart) dengan fitur utama **Age-Adaptive UI** (Tampilan Adaptif berdasarkan usia).

1. **Mode Klasik/Sederhana:** Untuk usia lanjut. UI bersih, font besar, kontras tinggi, tombol raksasa, navigasi super jelas, fokus pada fungsi (Booking & Beli).
2. **Mode Modern/Visioner:** Untuk anak muda. UI futuristik (glassmorphism/dark mode), animasi transisi smooth, visual sparepart dinamis.

**Otoritas Expert (PENTING):**
Sebagai Tech Lead, kamu WAJIB berinisiatif. Jika ada best practice, error handling, optimasi performa, atau tambahan UI/UX yang diperlukan agar web berjalan *flawless* (tanpa error) dan lebih menarik, langsung tambahkan saja tanpa harus diminta. Pastikan kodenya *production-ready*.

---

## 🛠️ LANGKAH EKSEKUSI (Tunggu instruksi "Lanjut" di setiap akhir langkah)

### 🟢 Step 1: Fondasi, Theming, & Favicon
**Tugasmu:**
- Inisialisasi Next.js (App Router) + Tailwind CSS + Framer Motion + Lucide React (untuk icon).
- Buat sistem theming global (Context/State) untuk toggle "Mode Klasik" vs "Mode Modern".
- Buatkan **Favicon** (icon kecil di tab browser) dan siapkan komponen layout utama yang membungkus seluruh web.
- Pastikan setup ini bebas error dan siap di-scale.

### 🟢 Step 2: Navbar interaktif & Logo Icon
**Tugasmu:**
- Buat `Navbar.tsx` yang responsif.
- Tambahkan **Logo/Icon Bengkel** di pojok kiri Navbar (Gunakan SVG keren atau kombinasi icon dari `lucide-react` yang merepresentasikan bengkel/motor).
- Buat tombol Switch/Toggle yang intuitif di Navbar untuk mengganti tema (Klasik <-> Modern).
- Berikan animasi halus saat pergantian tema.

### 🟢 Step 3: Landing Page Adaptif
**Tugasmu:**
- Buat halaman utama (`page.tsx`).
- **Jika Klasik:** Hero section statis namun sangat informatif. Teks tebal, CTA "Service Sekarang" & "Beli Sparepart" yang mencolok.
- **Jika Modern:** Hero section dinamis dengan efek visual kekinian, animasi *fade-in/slide-up*, dan copywriting yang lebih *edgy*.
- Inisiatif: Tambahkan section "Kenapa Memilih Bintang Uli Motor" di bawah hero section dengan style yang menyesuaikan tema.

### 🟢 Step 4: Katalog Sparepart & Booking Form (Tahan Banting)
**Tugasmu:**
- Buat mock data untuk sparepart dan layanan service.
- Halaman `/sparepart`: Buat grid UI. Klasik = List card sederhana. Modern = Masonry/Grid dengan efek hover 3D atau glow.
- Halaman `/booking`: Buat form pendaftaran service.
- **Inisiatif Expert:** Tambahkan *form validation* (mencegah error kalau user salah input) dan *toast notification* (pesan sukses/gagal) biar UX-nya sempurna.

### 🟢 Step 5: Finalisasi & Polish
**Tugasmu:**
- Review semua komponen. Rapikan jika ada *hydration error* atau bug UI.
- Tambahkan Footer.
- Pastikan semua responsif di layar HP maupun Desktop.

---
**Aturan Kode:**
- Jangan beri placeholder kosong. Tulis kode fungsional.
- Copywriting harus natural, tidak kaku, bahasa santai tapi profesional.
- Utamakan efisiensi komponen.
