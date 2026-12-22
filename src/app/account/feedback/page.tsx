"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  MessageSquarePlus,
  Star,
  Send,
  Loader2,
  CheckCircle2,
  Clock,
  ShieldCheck,
  AlertCircle,
} from "lucide-react";

const CATEGORIES = [
  "Pelayanan Bengkel",
  "Kualitas Servis Mekanik",
  "Ketersediaan Onderdil",
  "Saran & Masukan Website",
  "Keluhan / Lainnya",
];

export default function AccountFeedbackPage() {
  const [feedbacks, setFeedbacks] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState("");

  const [form, setForm] = useState({
    category: "Pelayanan Bengkel",
    rating: 5,
    message: "",
  });

  const fetchFeedbacks = () => {
    setLoading(true);
    fetch("/api/feedback")
      .then((r) => r.json())
      .then((data) => setFeedbacks(data.feedbacks || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchFeedbacks();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.message.trim()) {
      setError("Silakan tulis masukan, saran, atau timbal balik Anda terlebih dahulu.");
      return;
    }

    setSubmitting(true);
    setError("");
    setSuccess(false);
    try {
      const res = await fetch("/api/feedback", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Gagal mengirim masukan");

      setSuccess(true);
      setForm({ category: "Pelayanan Bengkel", rating: 5, message: "" });
      fetchFeedbacks();
    } catch (err: any) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 md:px-8 py-8 md:py-12 space-y-8">
      <div>
        <Link
          href="/account"
          className="inline-flex items-center gap-1.5 text-sm text-muted hover:text-primary mb-4 transition-colors font-medium"
        >
          <ArrowLeft className="w-4 h-4" /> Kembali ke Menu Akun
        </Link>
        <h1 className="text-2xl md:text-3xl font-bold text-foreground font-display flex items-center gap-2.5">
          <MessageSquarePlus className="w-7 h-7 text-primary" />
          Beri Masukan & Penilaian
        </h1>
        <p className="text-sm text-muted mt-1">
          Sampaikan penilaian, saran, atau keluhan Anda langsung ke Pemilik (Admin) Bengkel Bintang Uli Motor.
        </p>
      </div>

      {/* Form Kirim Masukan */}
      <form
        onSubmit={handleSubmit}
        className="classic-card p-6 md:p-7 rounded-2xl border-2 border-border space-y-5 shadow-sm"
      >
        <h2 className="font-display font-bold text-lg text-foreground">
          Kirim Masukan Baru
        </h2>

        {error && (
          <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-semibold flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {success && (
          <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-300 text-emerald-800 text-xs font-bold flex items-center gap-2">
            <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
            <span>
              Terima kasih! Masukan Anda sudah masuk ke Admin/Pemilik bengkel dan akan segera ditinjau.
            </span>
          </div>
        )}

        {/* Rating Bintang */}
        <div>
          <label className="text-xs font-extrabold uppercase tracking-wider text-muted block mb-2">
            1. Penilaian Anda Terhadap Pelayanan Kami:
          </label>
          <div className="flex flex-wrap items-center gap-2">
            {[1, 2, 3, 4, 5].map((star) => {
              const active = star <= form.rating;
              return (
                <button
                  key={star}
                  type="button"
                  onClick={() => setForm((f) => ({ ...f, rating: star }))}
                  className={`px-3 py-2 rounded-xl border transition-all inline-flex items-center gap-1.5 text-xs font-bold cursor-pointer ${
                    active
                      ? "bg-amber-50 border-amber-400 text-amber-800"
                      : "bg-surface border-border text-muted hover:border-primary/40"
                  }`}
                >
                  <Star
                    className={`w-4 h-4 ${
                      active ? "fill-amber-500 text-amber-500" : "text-muted/40"
                    }`}
                  />
                  <span>{star} Bintang</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Kategori */}
        <div>
          <label className="text-xs font-extrabold uppercase tracking-wider text-muted block mb-2">
            2. Topik Masukan:
          </label>
          <div className="flex flex-wrap gap-2">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setForm((f) => ({ ...f, category: cat }))}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                  form.category === cat
                    ? "bg-primary text-white border-primary shadow-xs"
                    : "bg-surface hover:bg-surface-hover text-foreground/80 border-border"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Pesan */}
        <div>
          <label className="text-xs font-extrabold uppercase tracking-wider text-muted block mb-2">
            3. Tulis Masukan / Timbal Balik Anda:
          </label>
          <textarea
            rows={4}
            value={form.message}
            onChange={(e) => setForm((f) => ({ ...f, message: e.target.value }))}
            placeholder="Contoh: Servis CVT kemarin rapi dan tarikan motor enteng lagi. Kalau bisa stok V-Belt Beat diperbanyak lagi ya Pak..."
            className="w-full text-sm bg-surface border border-border rounded-xl p-3.5 text-foreground placeholder:text-muted/60 focus:outline-none focus:border-primary resize-none"
          />
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="btn-primary py-3 px-6 text-xs font-bold inline-flex items-center justify-center gap-2 cursor-pointer"
        >
          {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
          <span>Kirim Masukan ke Pemilik Bengkel</span>
        </button>
      </form>

      {/* Riwayat Masukan & Balasan Admin */}
      <div className="space-y-4">
        <h2 className="font-display font-bold text-lg text-foreground">
          Riwayat Masukan Anda ({feedbacks.length})
        </h2>

        {loading ? (
          <div className="classic-card p-10 flex items-center justify-center gap-2 text-sm text-muted">
            <Loader2 className="w-5 h-5 animate-spin text-primary" /> Memuat riwayat masukan...
          </div>
        ) : feedbacks.length === 0 ? (
          <div className="classic-card p-10 text-center border-2 border-dashed border-border rounded-2xl text-sm text-muted">
            Anda belum pernah mengirimkan masukan atau timbal balik.
          </div>
        ) : (
          <div className="space-y-3">
            {feedbacks.map((fb) => (
              <div
                key={fb.id}
                className="classic-card p-5 rounded-2xl border-2 border-border space-y-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-border">
                  <div className="flex items-center gap-2">
                    <span className="badge badge-gold text-[11px] px-2.5 py-0.5 font-bold">
                      {fb.category}
                    </span>
                    <span className="inline-flex items-center gap-0.5 text-amber-500 text-xs font-bold">
                      {Array.from({ length: fb.rating }).map((_, idx) => (
                        <Star key={idx} className="w-3.5 h-3.5 fill-amber-500" />
                      ))}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span
                      className={`badge text-[10px] px-2.5 py-0.5 ${
                        fb.status === "replied"
                          ? "badge-green"
                          : fb.status === "read"
                          ? "badge-blue"
                          : "badge-orange"
                      }`}
                    >
                      {fb.status === "replied"
                        ? "✓ Dibalas Pemilik"
                        : fb.status === "read"
                        ? "Sudah Dibaca"
                        : "Menunggu Dibaca"}
                    </span>
                    <span className="text-[11px] text-muted font-mono flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      {new Date(fb.createdAt).toLocaleDateString("id-ID", { dateStyle: "medium" })}
                    </span>
                  </div>
                </div>

                <p className="text-sm text-foreground leading-relaxed">{fb.message}</p>

                {fb.adminReply && (
                  <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-xs space-y-1">
                    <p className="font-bold text-emerald-800 flex items-center gap-1.5">
                      <ShieldCheck className="w-4 h-4 text-emerald-600" />
                      Tanggapan dari {fb.repliedBy?.name || "Admin Bengkel"}:
                    </p>
                    <p className="text-emerald-900 pl-5 leading-relaxed">{fb.adminReply}</p>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
