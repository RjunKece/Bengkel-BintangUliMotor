"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  CheckCircle2,
  XCircle,
  Clock,
  Loader2,
  FileCheck,
  Search,
  X,
  Wrench,
  User,
  Bike,
  Package,
  AlertCircle,
} from "lucide-react";

export default function AdminValidationPage() {
  const [workLogs, setWorkLogs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState<string | null>(null);
  const [rejectId, setRejectId] = useState<string | null>(null);
  const [rejectReason, setRejectReason] = useState("");
  const [filter, setFilter] = useState("submitted");
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    fetch("/api/admin/validation")
      .then((r) => r.json())
      .then((data) => setWorkLogs(data.workLogs || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const handleAction = async (
    workLogId: string,
    action: "validated" | "rejected",
    reason?: string
  ) => {
    setActionLoading(workLogId);
    try {
      const res = await fetch("/api/admin/validation", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ workLogId, action, rejectReason: reason }),
      });
      if (res.ok) {
        setWorkLogs((prev) =>
          prev.map((wl) =>
            wl.id === workLogId ? { ...wl, status: action, rejectReason: reason || null } : wl
          )
        );
        setRejectId(null);
        setRejectReason("");
      }
    } catch {
    } finally {
      setActionLoading(null);
    }
  };

  const countSubmitted = workLogs.filter((w) => w.status === "submitted").length;
  const countValidated = workLogs.filter((w) => w.status === "validated").length;
  const countRejected = workLogs.filter((w) => w.status === "rejected").length;

  const filtered = workLogs.filter((wl) => {
    if (filter !== "all" && wl.status !== filter) return false;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      return (
        (wl.workType || "").toLowerCase().includes(q) ||
        (wl.worker?.name || "").toLowerCase().includes(q) ||
        (wl.customerName || "").toLowerCase().includes(q) ||
        (wl.vehicleName || "").toLowerCase().includes(q) ||
        (wl.description || "").toLowerCase().includes(q)
      );
    }
    return true;
  });

  const statusConfig: Record<string, { cls: string; label: string }> = {
    draft: { cls: "bg-surface-hover text-muted border border-border", label: "Draft Mekanik" },
    submitted: { cls: "badge-orange", label: "Menunggu Validasi" },
    validated: { cls: "badge-green", label: "✓ Tervalidasi" },
    rejected: { cls: "badge-red", label: "Ditolak / Revisi" },
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      {/* Header */}
      <div>
        <Link
          href="/dashboard/admin"
          className="inline-flex items-center gap-1.5 text-xs text-muted hover:text-primary transition-colors mb-2 font-medium"
        >
          <ArrowLeft className="w-3.5 h-3.5" /> Kembali ke Beranda Pemilik
        </Link>
        <h1 className="text-2xl md:text-3xl font-bold text-foreground font-display flex items-center gap-2.5">
          <FileCheck className="w-7 h-7 text-primary" />
          Cek Hasil Kerja Montir
        </h1>
        <p className="text-sm text-muted mt-1">
          Periksa hasil servis, durasi kerja, dan suku cadang yang dicatat montir sebelum disetujui.
        </p>
      </div>

      {/* Summary Counters */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 md:gap-4">
        <div className="classic-card p-4 rounded-2xl border-2 border-amber-500/30 bg-amber-500/5 flex items-center justify-between">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-muted block">
              Menunggu Persetujuan
            </span>
            <span className="text-2xl font-black text-amber-700 font-display">{countSubmitted}</span>
          </div>
          <Clock className="w-7 h-7 text-amber-600/80" />
        </div>

        <div className="classic-card p-4 rounded-2xl border-2 border-emerald-500/30 bg-emerald-500/5 flex items-center justify-between">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-muted block">
              Sudah Divalidasi
            </span>
            <span className="text-2xl font-black text-emerald-700 font-display">{countValidated}</span>
          </div>
          <CheckCircle2 className="w-7 h-7 text-emerald-600/80" />
        </div>

        <div className="classic-card p-4 rounded-2xl border-2 border-red-500/30 bg-red-500/5 flex items-center justify-between">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-muted block">
              Perlu Revisi (Ditolak)
            </span>
            <span className="text-2xl font-black text-red-700 font-display">{countRejected}</span>
          </div>
          <XCircle className="w-7 h-7 text-red-600/80" />
        </div>
      </div>

      {/* Filters & Search */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        <div className="flex gap-2 flex-wrap">
          {[
            { value: "submitted", label: `Menunggu (${countSubmitted})` },
            { value: "validated", label: `Valid (${countValidated})` },
            { value: "rejected", label: `Ditolak (${countRejected})` },
            { value: "all", label: `Semua (${workLogs.length})` },
          ].map((f) => (
            <button
              key={f.value}
              onClick={() => setFilter(f.value)}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                filter === f.value
                  ? "bg-primary text-white shadow-xs"
                  : "bg-surface hover:bg-surface-hover text-muted border border-border"
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>

        <div className="relative min-w-[230px]">
          <Search className="w-4 h-4 text-muted absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            placeholder="Cari mekanik, servis, motor..."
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

      {/* Content */}
      {loading ? (
        <div className="classic-card p-12 flex flex-col items-center justify-center gap-2 text-muted text-sm">
          <Loader2 className="animate-spin text-primary w-7 h-7" />
          <span>Memuat laporan kerja mekanik...</span>
        </div>
      ) : filtered.length === 0 ? (
        <div className="classic-card p-12 text-center border-2 border-dashed border-border rounded-2xl">
          <Clock className="mx-auto text-muted/30 mb-3 w-12 h-12" />
          <h3 className="text-lg font-bold text-foreground mb-1">Tidak Ada Pekerjaan</h3>
          <p className="text-sm text-muted">
            Tidak ada catatan pekerjaan mekanik pada filter ini.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map((wl) => {
            const st = statusConfig[wl.status] || statusConfig.draft;
            const partsList = wl.partsUsed
              ? String(wl.partsUsed)
                  .split(/,|\n/)
                  .map((p: string) => p.trim())
                  .filter(Boolean)
              : [];

            return (
              <div
                key={wl.id}
                className="classic-card p-5 md:p-6 rounded-2xl border-2 border-border hover:border-primary/40 transition-all shadow-sm space-y-4"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-border">
                  <div className="flex items-start gap-3">
                    <div className="w-10 h-10 rounded-xl bg-primary-light border border-primary/20 flex items-center justify-center shrink-0 mt-0.5">
                      <Wrench className="w-5 h-5 text-primary" />
                    </div>
                    <div>
                      <div className="flex flex-wrap items-center gap-2 mb-1">
                        <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-md bg-surface-hover border border-border text-muted">
                          {wl.source === "online" ? "🌐 Booking Online" : "🛵 Walk-In"}
                        </span>
                        <span className={`badge text-[11px] px-2.5 py-0.5 ${st.cls}`}>
                          {st.label}
                        </span>
                      </div>
                      <h3 className="font-display font-extrabold text-base md:text-lg text-foreground">
                        {wl.workType}
                      </h3>
                      <p className="text-xs text-muted mt-0.5">
                        Mekanik: <strong className="text-foreground">{wl.worker?.name || "Montir"}</strong> •{" "}
                        {new Date(wl.date).toLocaleDateString("id-ID", { dateStyle: "medium" })}
                        {wl.duration ? ` • ${wl.duration} menit` : ""}
                      </p>
                    </div>
                  </div>
                </div>

                {(wl.vehicleName || wl.customerName) && (
                  <div className="p-3 rounded-xl bg-surface-hover/70 border border-border flex flex-wrap gap-4 text-xs">
                    {wl.vehicleName && (
                      <span className="font-bold text-foreground flex items-center gap-1.5">
                        <Bike className="w-4 h-4 text-primary" />
                        {wl.vehicleName}
                      </span>
                    )}
                    {wl.customerName && (
                      <span className="text-muted flex items-center gap-1.5">
                        <User className="w-3.5 h-3.5" />
                        Pelanggan: <strong className="text-foreground">{wl.customerName}</strong>
                      </span>
                    )}
                  </div>
                )}

                <p className="text-xs text-foreground leading-relaxed bg-surface p-3.5 rounded-xl border border-border">
                  {wl.description}
                </p>

                {partsList.length > 0 && (
                  <div className="flex flex-wrap gap-1.5">
                    {partsList.map((part: string, i: number) => (
                      <span
                        key={i}
                        className="px-2.5 py-1 rounded-lg bg-surface-hover border border-border text-[11px] font-semibold text-foreground inline-flex items-center gap-1"
                      >
                        <Package className="w-3 h-3 text-primary" />
                        {part}
                      </span>
                    ))}
                  </div>
                )}

                {wl.rejectReason && (
                  <div className="p-3.5 bg-red-50 border border-red-200 rounded-xl text-xs">
                    <p className="text-red-700 font-bold flex items-center gap-1.5 mb-0.5">
                      <AlertCircle className="w-4 h-4" /> Alasan Penolakan:
                    </p>
                    <p className="text-red-800 pl-5">{wl.rejectReason}</p>
                  </div>
                )}

                {wl.status === "submitted" && (
                  <div className="pt-2 flex flex-wrap gap-2">
                    <button
                      onClick={() => handleAction(wl.id, "validated")}
                      disabled={actionLoading === wl.id}
                      className="btn-primary text-xs py-2 px-4 font-bold inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      {actionLoading === wl.id ? (
                        <Loader2 className="animate-spin w-3.5 h-3.5" />
                      ) : (
                        <CheckCircle2 className="w-4 h-4" />
                      )}
                      <span>Setujui & Validasi</span>
                    </button>
                    <button
                      onClick={() => setRejectId(rejectId === wl.id ? null : wl.id)}
                      disabled={actionLoading === wl.id}
                      className="btn-secondary text-xs py-2 px-4 font-bold text-red-700 border-red-200 hover:bg-red-50 inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <XCircle className="w-4 h-4" />
                      <span>Tolak / Minta Revisi</span>
                    </button>
                  </div>
                )}

                {rejectId === wl.id && (
                  <div className="p-4 bg-surface-hover border border-red-200 rounded-xl space-y-3">
                    <label className="text-xs font-bold text-red-700 block">
                      Alasan Penolakan (wajib diisi agar mekanik bisa memperbaiki):
                    </label>
                    <textarea
                      rows={2}
                      value={rejectReason}
                      onChange={(e) => setRejectReason(e.target.value)}
                      placeholder="Contoh: Rincian ganti oli dan kode busi belum dicantumkan..."
                      className="w-full bg-surface border border-border text-foreground rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-red-400 resize-none"
                    />
                    <div className="flex gap-2">
                      <button
                        onClick={() =>
                          rejectReason.trim() && handleAction(wl.id, "rejected", rejectReason.trim())
                        }
                        disabled={!rejectReason.trim() || actionLoading === wl.id}
                        className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white text-xs font-bold rounded-xl disabled:opacity-50 cursor-pointer"
                      >
                        Konfirmasi Tolak
                      </button>
                      <button
                        onClick={() => {
                          setRejectId(null);
                          setRejectReason("");
                        }}
                        className="btn-secondary text-xs py-2 px-4 cursor-pointer"
                      >
                        Batal
                      </button>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
