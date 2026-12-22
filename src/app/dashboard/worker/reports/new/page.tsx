"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  Send,
  Loader2,
  ClipboardList,
  AlertTriangle,
  Wrench,
  Package,
  Zap,
  MessageCircle,
  CheckCircle2,
} from "lucide-react";

const WORKSHOP_CATEGORIES = [
  { label: "🧰 Kunci / Alat Kerja Rusak / Hilang", value: "Kunci & Peralatan Bengkel" },
  { label: "📦 Stok Sparepart Habis di Rak Kasir", value: "Stok Sparepart Habis" },
  { label: "⚡ Fasilitas Bengkel (Kompresor/Lift/Listrik)", value: "Fasilitas & Mesin Bengkel" },
  { label: "⚠️ Masalah Kendaraan / Komplain Pelanggan", value: "Kendala Pelanggan & Unit Motor" },
  { label: "🧹 Kebersihan & Kerapian Area Pit Stop", value: "Kondisi Bengkel" },
  { label: "📌 Kebutuhan Operasional Lainnya", value: "Lainnya" },
];

const PRIORITIES = [
  {
    value: "low",
    label: "Rendah / Rutin",
    desc: "Bisa ditangani saat belanja stok bulanan berikutnya.",
    cls: "border-border hover:border-primary/40",
    activeCls: "bg-surface-hover border-foreground text-foreground",
  },
  {
    value: "medium",
    label: "Sedang",
    desc: "Perlu dibeli / diperbaiki dalam minggu ini.",
    cls: "border-blue-300 hover:border-blue-500",
    activeCls: "bg-blue-500/10 border-blue-500 text-blue-700 dark:text-blue-300",
  },
  {
    value: "high",
    label: "Tinggi (Prioritas)",
    desc: "Mengganggu kecepatan kerja mekanik di pit.",
    cls: "border-amber-300 hover:border-amber-500",
    activeCls: "bg-amber-500/10 border-amber-500 text-amber-800 dark:text-amber-200",
  },
  {
    value: "urgent",
    label: "🔴 DARURAT / BENGKEL MOGOK",
    desc: "Pekerjaan terhenti total jika tidak ditangani sekarang juga!",
    cls: "border-red-300 hover:border-red-500",
    activeCls: "bg-red-500/15 border-2 border-red-500 text-red-700 dark:text-red-300 font-extrabold animate-pulse",
  },
];

export default function NewReportPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [form, setForm] = useState({
    category: "",
    title: "",
    description: "",
    priority: "medium",
  });
  const [sendWaAlso, setSendWaAlso] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.category || !form.title || !form.description) {
      setError("Kategori, judul laporan, dan deskripsi masalah wajib diisi!");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const res = await fetch("/api/worker/reports", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Gagal mengirim laporan");

      // If user checked send WA also or if urgent
      if (sendWaAlso || form.priority === "urgent") {
        const ownerPhone = process.env.NEXT_PUBLIC_WHATSAPP_BENGKEL || "6281234567890";
        const waMsg = `Halo Bapak, saya montir Bengkel Bintang Uli Motor mengirim laporan operasional baru:\n\n*${form.title}* (${form.category})\nPrioritas: ${form.priority.toUpperCase()}\n\nDeskripsi: ${form.description}\n\nMohon dicek ya Pak. Terima kasih.`;
        window.open(`https://wa.me/${ownerPhone}?text=${encodeURIComponent(waMsg)}`, "_blank");
      }

      router.push("/dashboard/worker/reports");
    } catch (err: any) {
      setError(err.message || "Terjadi kesalahan saat mengirim.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      {/* ── Breadcrumb & Header ── */}
      <div>
        <Link
          href="/dashboard/worker/reports"
          className="inline-flex items-center gap-1.5 text-xs text-muted hover:text-primary transition-colors mb-2 font-medium"
        >
          <ArrowLeft className="w-3.5 h-3.5" /> Kembali ke Laporan Kendala
        </Link>
        <h1 className="text-2xl md:text-3xl font-bold text-foreground font-display flex items-center gap-2.5">
          <ClipboardList className="w-7 h-7 text-primary" />
          Kirim Laporan Kendala
        </h1>
        <p className="text-sm text-muted mt-1">
          Laporkan kendala peralatan, kekurangan suku cadang, atau fasilitas bengkel ke Pemilik (Bapak).
        </p>
      </div>

      {error && (
        <div className="p-4 rounded-xl bg-red-500/10 border-2 border-red-500/30 text-xs text-red-700 dark:text-red-300 font-medium">
          {error}
        </div>
      )}

      {/* ── FORMULIR LAPORAN ── */}
      <form onSubmit={handleSubmit} className="space-y-6">
        {/* 1. Kategori Masalah */}
        <div className="classic-card p-5 rounded-2xl border-2 border-border space-y-3">
          <label className="text-xs font-extrabold uppercase tracking-wider text-muted block">
            1. Pilih Kategori Masalah:
          </label>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {WORKSHOP_CATEGORIES.map((cat) => {
              const isSelected = form.category === cat.value;
              return (
                <button
                  key={cat.value}
                  type="button"
                  onClick={() => setForm((f) => ({ ...f, category: cat.value }))}
                  className={`p-3 rounded-xl text-xs font-bold transition-all border text-left cursor-pointer ${
                    isSelected
                      ? "bg-primary text-white border-primary shadow-xs"
                      : "bg-surface hover:bg-surface-hover text-foreground/80 border-border"
                  }`}
                >
                  {cat.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* 2. Tingkat Urgensi Masalah */}
        <div className="classic-card p-5 rounded-2xl border-2 border-border space-y-3">
          <label className="text-xs font-extrabold uppercase tracking-wider text-muted block">
            2. Tingkat Urgensi / Prioritas:
          </label>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {PRIORITIES.map((p) => {
              const isSelected = form.priority === p.value;
              return (
                <button
                  key={p.value}
                  type="button"
                  onClick={() => setForm((f) => ({ ...f, priority: p.value }))}
                  className={`p-3.5 rounded-xl border text-left transition-all cursor-pointer ${
                    isSelected ? p.activeCls : `bg-surface ${p.cls}`
                  }`}
                >
                  <p className="font-extrabold text-xs mb-0.5">{p.label}</p>
                  <p className="text-[11px] text-muted leading-tight">{p.desc}</p>
                </button>
              );
            })}
          </div>
        </div>

        {/* 3. Judul & Penjelasan Detail */}
        <div className="classic-card p-5 rounded-2xl border-2 border-border space-y-4">
          <label className="text-xs font-extrabold uppercase tracking-wider text-muted block">
            3. Rincian Masalah:
          </label>

          <div>
            <label className="text-xs font-bold text-foreground block mb-1">
              Judul Masalah / Kebutuhan:
            </label>
            <input
              type="text"
              value={form.title}
              onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
              placeholder="Contoh: Selang Kompresor Pit 2 Bocor / Oli MPX2 Sisa 2 Botol di Rak"
              className="w-full text-xs bg-surface border border-border rounded-xl px-3.5 py-2.5 text-foreground placeholder:text-muted/60 focus:outline-none focus:border-primary"
            />
          </div>

          <div>
            <label className="text-xs font-bold text-foreground block mb-1">
              Penjelasan Detail & Solusi yang Diperlukan:
            </label>
            <textarea
              rows={4}
              value={form.description}
              onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
              placeholder="Jelaskan di bagian mana kerusakannya atau berapa jumlah yang harus dibeli oleh Bapak..."
              className="w-full text-xs bg-surface border border-border rounded-xl p-3 text-foreground placeholder:text-muted/60 focus:outline-none focus:border-primary resize-none"
            />
          </div>

          {/* WhatsApp option */}
          <label className="flex items-center gap-2.5 text-xs text-foreground cursor-pointer pt-2">
            <input
              type="checkbox"
              checked={sendWaAlso}
              onChange={(e) => setSendWaAlso(e.target.checked)}
              className="w-4 h-4 rounded text-primary border-border focus:ring-primary cursor-pointer"
            />
            <span className="flex items-center gap-1 font-medium">
              <MessageCircle className="w-3.5 h-3.5 text-emerald-600" />
              Langsung kirim tembusan laporan ini ke WhatsApp Bapak setelah tersimpan
            </span>
          </label>
        </div>

        {/* ── Tombol Simpan Laporan ── */}
        <div className="flex gap-3 pt-2">
          <Link
            href="/dashboard/worker/reports"
            className="btn-secondary py-3 px-6 font-bold text-xs inline-flex items-center justify-center cursor-pointer"
          >
            Batal
          </Link>

          <button
            type="submit"
            disabled={loading}
            className="btn-primary py-3.5 px-6 font-bold text-xs flex-1 inline-flex items-center justify-center gap-2 shadow-md cursor-pointer hover:shadow-lg"
          >
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
            <span>Kirim Laporan ke Pemilik Bengkel ➔</span>
          </button>
        </div>
      </form>
    </div>
  );
}