"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  MessageSquareHeart,
  Star,
  Loader2,
  Send,
  Clock,
  CheckCircle2,
  User,
  Phone,
  Search,
  X,
} from "lucide-react";

export default function AdminFeedbackPage() {
  const [feedbacks, setFeedbacks] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<"all" | "new" | "replied">("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [replyId, setReplyId] = useState<string | null>(null);
  const [replyText, setReplyText] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetch("/api/feedback")
      .then((r) => r.json())
      .then((data) => setFeedbacks(data.feedbacks || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const handleAction = async (id: string, payload: { status?: string; adminReply?: string }) => {
    setSubmitting(true);
    try {
      const res = await fetch("/api/feedback", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, ...payload }),
      });
      const data = await res.json();
      if (res.ok && data.feedback) {
        setFeedbacks((prev) => prev.map((f) => (f.id === id ? { ...f, ...data.feedback } : f)));
        setReplyId(null);
        setReplyText("");
      }
    } catch {
    } finally {
      setSubmitting(false);
    }
  };

  const countNew = feedbacks.filter((f) => f.status === "new").length;
  const countReplied = feedbacks.filter((f) => f.status === "replied").length;
  const avgRating =
    feedbacks.length > 0
      ? (feedbacks.reduce((s, f) => s + (f.rating || 5), 0) / feedbacks.length).toFixed(1)
      : "5.0";

  const filtered = feedbacks.filter((f) => {
    if (filter === "new" && f.status !== "new") return false;
    if (filter === "replied" && f.status !== "replied") return false;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      return (
        (f.customerName || "").toLowerCase().includes(q) ||
        (f.category || "").toLowerCase().includes(q) ||
        (f.message || "").toLowerCase().includes(q)
      );
    }
    return true;
  });

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div>
        <Link
          href="/dashboard/admin"
          className="inline-flex items-center gap-1.5 text-xs text-muted hover:text-primary transition-colors mb-2 font-medium"
        >
          <ArrowLeft className="w-3.5 h-3.5" /> Kembali ke Beranda Pemilik
        </Link>
        <h1 className="text-2xl md:text-3xl font-bold text-foreground font-display flex items-center gap-2.5">
          <MessageSquareHeart className="w-7 h-7 text-primary" />
          Masukan Pelanggan
        </h1>
        <p className="text-sm text-muted mt-1">
          Tinjau penilaian bintang, kritik, dan saran dari pelanggan bengkel lalu kirimkan balasan resmi.
        </p>
      </div>

      {/* Summary Counters */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 md:gap-4">
        <div className="classic-card p-4 rounded-2xl border-2 border-amber-500/30 bg-amber-500/5 flex items-center justify-between">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-muted block">
              Masukan Baru
            </span>
            <span className="text-2xl font-black text-amber-700 font-display">{countNew}</span>
          </div>
          <Clock className="w-7 h-7 text-amber-600/80" />
        </div>

        <div className="classic-card p-4 rounded-2xl border-2 border-primary/30 bg-primary/5 flex items-center justify-between">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-muted block">
              Rata-Rata Kepuasan
            </span>
            <span className="text-2xl font-black text-primary font-display">{avgRating} / 5.0 ★</span>
          </div>
          <Star className="w-7 h-7 text-amber-500 fill-amber-500" />
        </div>

        <div className="classic-card p-4 rounded-2xl border-2 border-emerald-500/30 bg-emerald-500/5 flex items-center justify-between">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-muted block">
              Sudah Dibalas
            </span>
            <span className="text-2xl font-black text-emerald-700 font-display">{countReplied}</span>
          </div>
          <CheckCircle2 className="w-7 h-7 text-emerald-600/80" />
        </div>
      </div>

      {/* Filter & Search */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        <div className="flex gap-2 flex-wrap">
          {[
            { id: "all", label: `Semua (${feedbacks.length})` },
            { id: "new", label: `Baru Masuk (${countNew})` },
            { id: "replied", label: `Sudah Dibalas (${countReplied})` },
          ].map((t) => (
            <button
              key={t.id}
              onClick={() => setFilter(t.id as any)}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                filter === t.id
                  ? "bg-primary text-white shadow-xs"
                  : "bg-surface hover:bg-surface-hover text-muted border border-border"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-auto sm:min-w-[230px]">
          <Search className="w-4 h-4 text-muted absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            placeholder="Cari nama pelanggan / isi masukan..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full text-xs bg-surface border border-border rounded-xl pl-9 pr-8 py-2 text-foreground placeholder:text-muted/60 focus:outline-none focus:border-primary/40"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery("")}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted hover:text-foreground p-0.5 cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Feedback List */}
      {loading ? (
        <div className="classic-card p-12 flex items-center justify-center gap-2 text-sm text-muted">
          <Loader2 className="w-6 h-6 animate-spin text-primary" /> Memuat masukan pelanggan...
        </div>
      ) : filtered.length === 0 ? (
        <div className="classic-card p-12 text-center border-2 border-dashed border-border rounded-2xl">
          <MessageSquareHeart className="w-12 h-12 text-muted/30 mx-auto mb-3" />
          <h3 className="font-bold text-foreground text-lg mb-1">Belum Ada Masukan</h3>
          <p className="text-sm text-muted">Belum ada masukan pelanggan pada filter ini.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map((fb) => (
            <div
              key={fb.id}
              className="classic-card p-5 md:p-6 rounded-2xl border-2 border-border hover:border-primary/40 transition-all space-y-4"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-border">
                <div>
                  <div className="flex items-center gap-2 flex-wrap mb-1">
                    <span className="badge badge-gold text-[10px] px-2.5 py-0.5 font-bold">
                      {fb.category}
                    </span>
                    <span className="inline-flex items-center gap-0.5 text-amber-500">
                      {Array.from({ length: fb.rating }).map((_, idx) => (
                        <Star key={idx} className="w-3.5 h-3.5 fill-amber-500" />
                      ))}
                    </span>
                  </div>
                  <div className="flex items-center gap-3 text-sm">
                    <span className="font-bold text-foreground flex items-center gap-1">
                      <User className="w-4 h-4 text-muted" />
                      {fb.customerName}
                    </span>
                    {fb.customerPhone && (
                      <span className="text-xs text-muted font-mono flex items-center gap-1">
                        <Phone className="w-3.5 h-3.5" />
                        {fb.customerPhone}
                      </span>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <span
                    className={`badge text-[11px] px-2.5 py-0.5 ${
                      fb.status === "replied"
                        ? "badge-green"
                        : fb.status === "read"
                        ? "badge-blue"
                        : "badge-orange"
                    }`}
                  >
                    {fb.status === "replied"
                      ? "✓ Sudah Dibalas"
                      : fb.status === "read"
                      ? "Sudah Dibaca"
                      : "Baru Masuk"}
                  </span>
                  <span className="text-xs text-muted font-mono">
                    {new Date(fb.createdAt).toLocaleDateString("id-ID", { dateStyle: "medium" })}
                  </span>
                </div>
              </div>

              <p className="text-sm text-foreground leading-relaxed bg-surface p-3.5 rounded-xl border border-border">
                {fb.message}
              </p>

              {fb.adminReply && (
                <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-xs space-y-1">
                  <p className="font-bold text-emerald-800">
                    Balasan Anda ({fb.repliedBy?.name || "Admin"}):
                  </p>
                  <p className="text-emerald-900">{fb.adminReply}</p>
                </div>
              )}

              <div className="flex flex-wrap items-center gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => {
                    setReplyId(replyId === fb.id ? null : fb.id);
                    setReplyText(fb.adminReply || "");
                  }}
                  className="btn-primary text-xs py-2 px-4 font-bold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>{fb.adminReply ? "Ubah Balasan" : "Balas Pelanggan"}</span>
                </button>

                {fb.status === "new" && (
                  <button
                    type="button"
                    onClick={() => handleAction(fb.id, { status: "read" })}
                    disabled={submitting}
                    className="btn-secondary text-xs py-2 px-3.5 font-bold cursor-pointer"
                  >
                    Tandai Sudah Dibaca
                  </button>
                )}
              </div>

              {replyId === fb.id && (
                <div className="p-4 rounded-xl bg-surface-hover border border-border space-y-3">
                  <textarea
                    rows={3}
                    value={replyText}
                    onChange={(e) => setReplyText(e.target.value)}
                    placeholder="Tulis tanggapan resmi untuk pelanggan (otomatis masuk notifikasi pelanggan)..."
                    className="w-full text-xs bg-surface border border-border rounded-xl p-3 text-foreground focus:outline-none focus:border-primary resize-none"
                  />
                  <div className="flex gap-2">
                    <button
                      type="button"
                      disabled={submitting || !replyText.trim()}
                      onClick={() => handleAction(fb.id, { adminReply: replyText })}
                      className="btn-primary text-xs py-2 px-4 font-bold cursor-pointer"
                    >
                      Kirim Balasan
                    </button>
                    <button
                      type="button"
                      onClick={() => setReplyId(null)}
                      className="btn-secondary text-xs py-2 px-4 cursor-pointer"
                    >
                      Batal
                    </button>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
