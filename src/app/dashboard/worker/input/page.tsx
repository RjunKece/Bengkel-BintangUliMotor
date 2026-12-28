"use client";

import React, { useState, useEffect, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  Save,
  Send,
  Loader2,
  Wrench,
  Clock,
  Bike,
  User,
  Package,
  CheckCircle2,
  AlertCircle,
  FileText,
  Sparkles,
  Plus,
} from "lucide-react";

const SERVICE_PRESETS = [
  { label: "🛢️ Ganti Oli Mesin + Gardan", name: "Ganti Oli Mesin & Gardan", defaultDuration: 15 },
  { label: "⚙️ Servis Rutin CVT Lengkap", name: "Servis CVT Lengkap", defaultDuration: 30 },
  { label: "🛑 Ganti Kampas Rem", name: "Ganti Kampas Rem Depan / Belakang", defaultDuration: 20 },
  { label: "⚡ Aki / Busi / Kelistrikan", name: "Cek Kelistrikan & Ganti Busi/Aki", defaultDuration: 15 },
  { label: "🧼 Tune Up Injeksi", name: "Tune Up Injeksi & Throttle Body", defaultDuration: 45 },
  { label: "🔧 Turun Mesin / Overhaul", name: "Overhaul Mesin & Ganti Piston", defaultDuration: 120 },
];

const DURATION_PRESETS = [15, 30, 45, 60, 90, 120];

const POPULAR_PARTS_PRESETS = [
  "Oli MPX2 800ml",
  "Oli Yamalube Matic 800ml",
  "Oli Shell Advance AX7",
  "Kampas Rem Depan",
  "Kampas Rem Belakang",
  "Busi U27EPR / Denso",
  "V-Belt CVT Honda/Gates",
  "Roller CVT 1 Set",
  "Air Radiator Coolant 500ml",
];

const QUICK_ACTIONS_TEXT = [
  "Kuras oli mesin lama, ganti oli baru & bersihkan saringan oli.",
  "Bongkar mangkok CVT, bersihkan roller dan pulley dari debu kampas.",
  "Ganti kampas rem baru, lumasi kaliper & setel jarak main tuas rem.",
  "Semprot throttle body dengan injector cleaner & setel stasioner motor.",
  "Test drive pengerjaan motor aman dan tarikan kembali responsif.",
];

function WorkerInputForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const bookingId = searchParams.get("bookingId");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const [booking, setBooking] = useState<any>(null);

  const [form, setForm] = useState({
    date: new Date().toISOString().split("T")[0],
    workType: "",
    customerName: "",
    vehicleName: "",
    description: "",
    partsUsed: "",
    duration: "30",
    notes: "",
    source: (bookingId ? "online" : "offline") as "online" | "offline",
  });

  useEffect(() => {
    if (bookingId) {
      fetch(`/api/worker/bookings/${bookingId}`)
        .then((r) => r.json())
        .then((data) => {
          if (data.booking) {
            setBooking(data.booking);
            setForm((prev) => ({
              ...prev,
              source: "online",
              customerName: data.booking.customerName || "",
              vehicleName: data.booking.vehicle || "",
              workType: data.booking.serviceType || "",
              description: data.booking.complaint ? `Keluhan awal: ${data.booking.complaint}. ` : "",
            }));
          }
        })
        .catch(() => {});
    }
  }, [bookingId]);

  const handleSelectServicePreset = (preset: (typeof SERVICE_PRESETS)[0]) => {
    setForm((prev) => ({
      ...prev,
      workType: preset.name,
      duration: String(preset.defaultDuration),
    }));
  };

  const handleAppendPart = (partName: string) => {
    setForm((prev) => {
      const existing = prev.partsUsed.trim();
      if (!existing) return { ...prev, partsUsed: partName };
      if (existing.includes(partName)) return prev; // Avoid duplicate
      return { ...prev, partsUsed: `${existing}, ${partName}` };
    });
  };

  const handleAppendActionText = (text: string) => {
    setForm((prev) => {
      const existing = prev.description.trim();
      if (!existing) return { ...prev, description: text };
      if (existing.includes(text)) return prev;
      return { ...prev, description: `${existing}\n- ${text}` };
    });
  };

  const handleSubmit = async (status: "draft" | "submitted") => {
    if (!form.workType || !form.description) {
      setError("Jenis pekerjaan dan deskripsi tindakan wajib diisi!");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const res = await fetch("/api/worker/work-logs", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          bookingId: bookingId || null,
          status,
          duration: form.duration ? parseInt(form.duration) : null,
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Gagal menyimpan pekerjaan");

      setSuccess(true);
      setTimeout(() => {
        router.push("/dashboard/worker/work-logs");
      }, 1200);
    } catch (err: any) {
      setError(err.message || "Terjadi kesalahan saat menyimpan.");
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="flex items-center justify-center min-h-[420px] p-4">
        <div className="classic-card p-8 rounded-2xl max-w-md w-full text-center border-2 border-emerald-500/40 shadow-xl space-y-4">
          <div className="w-16 h-16 bg-emerald-500/10 border-2 border-emerald-500 rounded-full flex items-center justify-center mx-auto text-emerald-600">
            <CheckCircle2 className="w-8 h-8" />
          </div>
          <h2 className="text-xl font-extrabold text-foreground font-display">
            Catatan Servis Berhasil Disimpan!
          </h2>
          <p className="text-xs text-muted leading-relaxed">
            Data pengerjaan telah berhasil dicatat ke sistem dan siap untuk divalidasi kasir.
          </p>
          <div className="text-[11px] font-mono text-muted animate-pulse">
            Mengalihkan ke halaman Pekerjaan Saya...
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* ── Breadcrumb & Header ── */}
      <div>
        <Link
          href={bookingId ? "/dashboard/worker/bookings" : "/dashboard/worker/work-logs"}
          className="inline-flex items-center gap-1.5 text-xs text-muted hover:text-primary transition-colors mb-2 font-medium"
        >
          <ArrowLeft className="w-3.5 h-3.5" /> Kembali
        </Link>
        <h1 className="text-2xl md:text-3xl font-bold text-foreground font-display flex items-center gap-2.5">
          <Wrench className="w-7 h-7 text-primary" />
          Catat Pekerjaan Servis
        </h1>
        <p className="text-sm text-muted mt-1">
          Formulir cepat ramah montir untuk mencatat tindakan servis dan suku cadang yang dipasang.
        </p>
      </div>

      {/* ── Banner Konteks SPK Booking (Jika Terhubung) ── */}
      {booking && (
        <div className="p-4 rounded-2xl bg-gradient-to-r from-primary/10 via-amber-500/5 to-primary/10 border-2 border-primary/30 flex items-start gap-3">
          <Sparkles className="w-5 h-5 text-primary shrink-0 mt-0.5" />
          <div className="text-xs">
            <p className="font-bold text-foreground text-sm">
              Terhubung dengan Jadwal Servis #{booking.id.slice(-6).toUpperCase()}
            </p>
            <p className="text-muted mt-0.5">
              Pelanggan: <strong className="text-foreground">{booking.customerName}</strong> ({booking.customerPhone}) • Kendaraan: <strong className="text-foreground">{booking.vehicle}</strong>
            </p>
            {booking.complaint && (
              <p className="text-amber-800 dark:text-amber-300 font-medium mt-1">
                Keluhan: &ldquo;{booking.complaint}&rdquo;
              </p>
            )}
          </div>
        </div>
      )}

      {error && (
        <div className="p-4 rounded-xl bg-red-500/10 border-2 border-red-500/30 text-xs text-red-700 dark:text-red-300 flex items-center gap-2 font-medium">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* ── FORMULIR UTAMA ── */}
      <div className="space-y-6">
        {/* 1. Sumber Pekerjaan */}
        <div className="classic-card p-5 rounded-2xl border-2 border-border space-y-3">
          <label className="text-xs font-extrabold uppercase tracking-wider text-muted block">
            1. Sumber Kedatangan Motor:
          </label>
          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => setForm((f) => ({ ...f, source: "online" }))}
              className={`py-3 px-4 rounded-xl text-xs font-bold transition-all border flex items-center justify-center gap-2 cursor-pointer ${
                form.source === "online"
                  ? "bg-primary text-white border-primary shadow-xs"
                  : "bg-surface hover:bg-surface-hover text-muted border-border"
              }`}
            >
              <span>🌐 Dari Booking Online</span>
            </button>
            <button
              type="button"
              onClick={() => setForm((f) => ({ ...f, source: "offline" }))}
              className={`py-3 px-4 rounded-xl text-xs font-bold transition-all border flex items-center justify-center gap-2 cursor-pointer ${
                form.source === "offline"
                  ? "bg-primary text-white border-primary shadow-xs"
                  : "bg-surface hover:bg-surface-hover text-muted border-border"
              }`}
            >
              <span>🛵 Langsung Datang (Walk-in)</span>
            </button>
          </div>
        </div>

        {/* 2. Preset Cepat Jenis Pekerjaan */}
        <div className="classic-card p-5 rounded-2xl border-2 border-border space-y-3">
          <div className="flex items-center justify-between">
            <label className="text-xs font-extrabold uppercase tracking-wider text-muted block">
              2. Pilih Cepat Jenis Servis Populer (1-Tap):
            </label>
            <span className="text-[10px] text-muted">Ketuk untuk otomatis isi</span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {SERVICE_PRESETS.map((preset) => {
              const isSelected = form.workType === preset.name;
              return (
                <button
                  key={preset.name}
                  type="button"
                  onClick={() => handleSelectServicePreset(preset)}
                  className={`p-3 rounded-xl text-xs font-bold transition-all border text-left cursor-pointer ${
                    isSelected
                      ? "bg-primary text-white border-primary shadow-xs"
                      : "bg-surface hover:bg-surface-hover text-foreground/80 border-border"
                  }`}
                >
                  <span>{preset.label}</span>
                </button>
              );
            })}
          </div>

          {/* Input Manual Jenis Servis jika berbeda */}
          <div className="pt-2">
            <label className="text-[11px] text-muted block mb-1">
              Atau tulis nama pekerjaan khusus jika tidak ada di atas:
            </label>
            <input
              type="text"
              value={form.workType}
              onChange={(e) => setForm((f) => ({ ...f, workType: e.target.value }))}
              placeholder="Contoh: Ganti Sil Shock Depan & Kuras Minyak Rem"
              className="w-full text-xs bg-surface border border-border rounded-xl px-3.5 py-2.5 text-foreground placeholder:text-muted/60 focus:outline-none focus:border-primary"
            />
          </div>
        </div>

        {/* 3. Identitas Pelanggan & Motor */}
        <div className="classic-card p-5 rounded-2xl border-2 border-border space-y-4">
          <label className="text-xs font-extrabold uppercase tracking-wider text-muted block">
            3. Data Motor & Pemilik:
          </label>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-bold text-foreground block mb-1">
                Tipe Kendaraan / Nomor Polisi:
              </label>
              <div className="relative">
                <Bike className="w-4 h-4 text-muted absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={form.vehicleName}
                  onChange={(e) => setForm((f) => ({ ...f, vehicleName: e.target.value }))}
                  placeholder="Contoh: Honda Vario 125 (BK 4521 WX)"
                  className="w-full text-xs bg-surface border border-border rounded-xl pl-9 pr-3 py-2.5 text-foreground placeholder:text-muted/60 focus:outline-none focus:border-primary"
                />
              </div>
            </div>

            <div>
              <label className="text-xs font-bold text-foreground block mb-1">
                Nama Pelanggan (Pemilik):
              </label>
              <div className="relative">
                <User className="w-4 h-4 text-muted absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={form.customerName}
                  onChange={(e) => setForm((f) => ({ ...f, customerName: e.target.value }))}
                  placeholder="Contoh: Pak Budi Santoso"
                  className="w-full text-xs bg-surface border border-border rounded-xl pl-9 pr-3 py-2.5 text-foreground placeholder:text-muted/60 focus:outline-none focus:border-primary"
                />
              </div>
            </div>
          </div>

          {/* Durasi Pengerjaan */}
          <div>
            <label className="text-xs font-bold text-foreground block mb-1.5">
              Estimasi Waktu Pengerjaan (Durasi):
            </label>
            <div className="flex flex-wrap items-center gap-2">
              {DURATION_PRESETS.map((dur) => {
                const isSelected = form.duration === String(dur);
                return (
                  <button
                    key={dur}
                    type="button"
                    onClick={() => setForm((f) => ({ ...f, duration: String(dur) }))}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                      isSelected
                        ? "bg-cyan-600 text-white border-cyan-600 shadow-xs"
                        : "bg-surface hover:bg-surface-hover text-muted border-border"
                    }`}
                  >
                    {dur} Menit
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* 4. Suku Cadang yang Dipakai */}
        <div className="classic-card p-5 rounded-2xl border-2 border-border space-y-3">
          <div className="flex items-center justify-between">
            <label className="text-xs font-extrabold uppercase tracking-wider text-muted block">
              4. Suku Cadang dari Rak Toko yang Dipasang:
            </label>
            <span className="text-[10px] text-muted">Ketuk chip untuk tambahkan</span>
          </div>

          {/* Quick Sparepart Chips */}
          <div className="flex flex-wrap gap-1.5">
            {POPULAR_PARTS_PRESETS.map((part) => (
              <button
                key={part}
                type="button"
                onClick={() => handleAppendPart(part)}
                className="px-2.5 py-1 rounded-lg bg-surface hover:bg-primary-light border border-border hover:border-primary/40 text-[11px] font-semibold text-foreground transition-all cursor-pointer flex items-center gap-1"
              >
                <Plus className="w-3 h-3 text-primary" />
                <span>{part}</span>
              </button>
            ))}
          </div>

          <textarea
            rows={2}
            value={form.partsUsed}
            onChange={(e) => setForm((f) => ({ ...f, partsUsed: e.target.value }))}
            placeholder="Daftar onderdil yang dipakai (pisahkan dengan koma), misal: Oli MPX2, Busi Denso, Kampas Rem"
            className="w-full text-xs bg-surface border border-border rounded-xl p-3 text-foreground placeholder:text-muted/60 focus:outline-none focus:border-primary resize-none"
          />
        </div>

        {/* 5. Deskripsi Detail Tindakan Montir */}
        <div className="classic-card p-5 rounded-2xl border-2 border-border space-y-3">
          <div className="flex items-center justify-between">
            <label className="text-xs font-extrabold uppercase tracking-wider text-muted block">
              5. Penjelasan Tindakan Servis (*Wajib):
            </label>
            <span className="text-[10px] text-muted">Klik template di bawah untuk cepat</span>
          </div>

          {/* Quick template actions */}
          <div className="flex flex-wrap gap-1.5">
            {QUICK_ACTIONS_TEXT.map((act, i) => (
              <button
                key={i}
                type="button"
                onClick={() => handleAppendActionText(act)}
                className="text-[11px] px-2.5 py-1 rounded-lg bg-surface-hover hover:bg-border border border-border text-foreground transition-all cursor-pointer text-left"
              >
                + {act}
              </button>
            ))}
          </div>

          <textarea
            rows={4}
            value={form.description}
            onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
            placeholder="Jelaskan penanganan yang Anda lakukan pada motor ini..."
            className="w-full text-xs bg-surface border border-border rounded-xl p-3 text-foreground placeholder:text-muted/60 focus:outline-none focus:border-primary resize-none"
          />
        </div>

        {/* ── Tombol Tindakan Ganda ── */}
        <div className="flex flex-col sm:flex-row gap-3 pt-2">
          <button
            type="button"
            onClick={() => handleSubmit("draft")}
            disabled={loading}
            className="btn-secondary py-3.5 px-6 font-bold text-xs flex-1 inline-flex items-center justify-center gap-2 cursor-pointer"
          >
            <Save className="w-4 h-4 text-muted" />
            <span>Simpan Sebagai Draft Sementara</span>
          </button>

          <button
            type="button"
            onClick={() => handleSubmit("submitted")}
            disabled={loading}
            className="btn-primary py-3.5 px-6 font-bold text-xs flex-1 inline-flex items-center justify-center gap-2 shadow-md cursor-pointer hover:shadow-lg"
          >
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
            <span>Kirim ke Kasir untuk Validasi ➔</span>
          </button>
        </div>
      </div>
    </div>
  );
}

export default function WorkerInputPage() {
  return (
    <Suspense
      fallback={
        <div className="max-w-4xl mx-auto p-12 text-center text-sm text-muted flex items-center justify-center gap-2">
          <Loader2 className="w-4 h-4 animate-spin text-primary" />
          Memuat formulir pekerjaan...
        </div>
      }
    >
      <WorkerInputForm />
    </Suspense>
  );
}