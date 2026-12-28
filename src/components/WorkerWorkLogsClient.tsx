"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Briefcase,
  Clock,
  CheckCircle2,
  AlertCircle,
  XCircle,
  FileText,
  Search,
  X,
  Plus,
  Send,
  Bike,
  User,
  Wrench,
  Package,
  Layers,
  Sparkles,
} from "lucide-react";

export interface WorkerWorkLogData {
  id: string;
  date: string;
  formattedDate: string;
  workType: string;
  customerName?: string | null;
  vehicleName?: string | null;
  description: string;
  partsUsed?: string | null;
  duration?: number | null;
  notes?: string | null;
  source: string;
  status: string;
  rejectReason?: string | null;
  createdAt: string;
}

interface WorkerWorkLogsClientProps {
  initialLogs: WorkerWorkLogData[];
}

export default function WorkerWorkLogsClient({ initialLogs }: WorkerWorkLogsClientProps) {
  const router = useRouter();
  const [logs, setLogs] = useState<WorkerWorkLogData[]>(initialLogs);
  const [activeTab, setActiveTab] = useState<"all" | "draft" | "submitted" | "validated" | "rejected">("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [submittingId, setSubmittingId] = useState<string | null>(null);

  // Compute Daily Metrics
  const todayStr = new Date().toISOString().split("T")[0];
  const logsToday = logs.filter((l) => l.date.startsWith(todayStr));
  const countToday = logsToday.length;
  const totalMinutesToday = logsToday.reduce((acc, curr) => acc + (curr.duration || 0), 0);

  const countDraft = logs.filter((l) => l.status === "draft").length;
  const countSubmitted = logs.filter((l) => l.status === "submitted").length;
  const countValidated = logs.filter((l) => l.status === "validated").length;
  const countRejected = logs.filter((l) => l.status === "rejected").length;

  const filteredLogs = logs.filter((l) => {
    // Tab filter
    if (activeTab !== "all" && l.status !== activeTab) {
      return false;
    }

    // Search filter
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const matchType = l.workType.toLowerCase().includes(q);
      const matchCust = (l.customerName || "").toLowerCase().includes(q);
      const matchVeh = (l.vehicleName || "").toLowerCase().includes(q);
      const matchDesc = l.description.toLowerCase().includes(q);
      const matchParts = (l.partsUsed || "").toLowerCase().includes(q);
      return matchType || matchCust || matchVeh || matchDesc || matchParts;
    }

    return true;
  });

  const handleSendToValidation = async (logId: string) => {
    setSubmittingId(logId);
    try {
      const res = await fetch("/api/worker/work-logs", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: logId, status: "submitted" }),
      });
      if (res.ok) {
        setLogs((prev) =>
          prev.map((l) => (l.id === logId ? { ...l, status: "submitted" } : l))
        );
      }
    } catch (err) {
      console.error(err);
    } finally {
      setSubmittingId(null);
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "draft":
        return {
          label: "Draft Sementara",
          cls: "bg-surface-hover text-muted border border-border",
          icon: FileText,
        };
      case "submitted":
        return {
          label: "Menunggu Validasi Kasir",
          cls: "badge-blue animate-pulse",
          icon: Clock,
        };
      case "validated":
        return {
          label: "✓ Disetujui & Divalidasi",
          cls: "badge-green",
          icon: CheckCircle2,
        };
      case "rejected":
        return {
          label: "Perlu Revisi (Ditolak)",
          cls: "badge-red",
          icon: XCircle,
        };
      default:
        return {
          label: status,
          cls: "badge-orange",
          icon: Clock,
        };
    }
  };

  return (
    <div className="space-y-6">
      {/* ── Daily Achievement Metrics ── */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 md:gap-4">
        <div className="classic-card p-4 rounded-2xl border-2 border-primary/30 bg-gradient-to-br from-primary/5 to-transparent flex items-center justify-between">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-muted block">
              Pekerjaan Hari Ini
            </span>
            <span className="text-2xl font-black text-primary font-display">
              {countToday} Motor
            </span>
          </div>
          <div className="w-10 h-10 rounded-xl bg-primary/10 border border-primary/20 flex items-center justify-center text-primary">
            <Briefcase className="w-5 h-5" />
          </div>
        </div>

        <div className="classic-card p-4 rounded-2xl border-2 border-cyan-500/30 bg-gradient-to-br from-cyan-500/5 to-transparent flex items-center justify-between">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-muted block">
              Total Waktu Servis
            </span>
            <span className="text-2xl font-black text-cyan-600 font-display">
              {totalMinutesToday} Menit
            </span>
            {totalMinutesToday > 60 && (
              <span className="text-[11px] text-muted block">
                (~{(totalMinutesToday / 60).toFixed(1)} Jam kerja aktif)
              </span>
            )}
          </div>
          <div className="w-10 h-10 rounded-xl bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center text-cyan-600">
            <Clock className="w-5 h-5" />
          </div>
        </div>

        <div className="classic-card p-4 rounded-2xl border-2 border-emerald-500/30 bg-gradient-to-br from-emerald-500/5 to-transparent flex items-center justify-between">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-muted block">
              Status Validasi Kasir
            </span>
            <span className="text-2xl font-black text-emerald-600 font-display">
              {countValidated} Disetujui
            </span>
            {countSubmitted > 0 && (
              <span className="text-[11px] text-amber-600 font-bold block">
                ({countSubmitted} sedang antre verifikasi)
              </span>
            )}
          </div>
          <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-600">
            <CheckCircle2 className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* ── Filter Tabs & Search Bar ── */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        {/* Filter Tabs */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => setActiveTab("all")}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              activeTab === "all"
                ? "bg-primary text-white shadow-xs"
                : "bg-surface hover:bg-surface-hover text-muted border border-border"
            }`}
          >
            Semua Catatan ({logs.length})
          </button>
          <button
            onClick={() => setActiveTab("draft")}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              activeTab === "draft"
                ? "bg-primary text-white shadow-xs"
                : "bg-surface hover:bg-surface-hover text-muted border border-border"
            }`}
          >
            Draft ({countDraft})
          </button>
          <button
            onClick={() => setActiveTab("submitted")}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              activeTab === "submitted"
                ? "bg-primary text-white shadow-xs"
                : "bg-surface hover:bg-surface-hover text-muted border border-border"
            }`}
          >
            Menunggu Kasir ({countSubmitted})
          </button>
          <button
            onClick={() => setActiveTab("validated")}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              activeTab === "validated"
                ? "bg-primary text-white shadow-xs"
                : "bg-surface hover:bg-surface-hover text-muted border border-border"
            }`}
          >
            Divalidasi ({countValidated})
          </button>
          {countRejected > 0 && (
            <button
              onClick={() => setActiveTab("rejected")}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                activeTab === "rejected"
                  ? "bg-red-600 text-white shadow-xs"
                  : "bg-red-50 text-red-700 border border-red-300"
              }`}
            >
              Perlu Revisi ({countRejected})
            </button>
          )}
        </div>

        {/* Search Input */}
        <div className="relative min-w-[240px]">
          <Search className="w-4 h-4 text-muted absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            placeholder="Cari motor / onderdil / deskripsi..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full text-xs bg-surface border border-border rounded-xl pl-9 pr-8 py-2 text-foreground placeholder:text-muted/60 focus:outline-none focus:border-primary/40 transition-colors"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery("")}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted hover:text-foreground p-0.5"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* ── Daftar Log Pekerjaan ── */}
      {filteredLogs.length === 0 ? (
        <div className="classic-card p-12 text-center border-2 border-dashed border-border rounded-2xl">
          <Briefcase className="w-12 h-12 text-muted/30 mx-auto mb-3" />
          <h3 className="font-bold text-foreground text-lg mb-1">
            {searchQuery ? "Tidak Ada Catatan yang Cocok" : "Belum Ada Catatan di Kategori Ini"}
          </h3>
          <p className="text-sm text-muted max-w-md mx-auto mb-5">
            {searchQuery
              ? `Pencarian "${searchQuery}" tidak menemukan data pekerjaan.`
              : "Setiap motor yang selesai diservis bisa dicatat untuk rekapitulasi harian dan validasi komisi kasir."}
          </p>
          <Link
            href="/dashboard/worker/input"
            className="btn-primary text-xs py-2.5 px-4 font-bold inline-flex items-center gap-2"
          >
            <Plus className="w-4 h-4" />
            <span>+ Catat Pekerjaan Baru</span>
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredLogs.map((log) => {
            const badge = getStatusBadge(log.status);
            const StatusIcon = badge.icon;
            const partsList = log.partsUsed
              ? log.partsUsed.split(/,|\n/).map((p) => p.trim()).filter(Boolean)
              : [];

            return (
              <div
                key={log.id}
                className="classic-card p-5 md:p-6 rounded-2xl border-2 border-border hover:border-primary/40 transition-all shadow-sm space-y-4"
              >
                {/* Header: Jenis Pekerjaan + Status Validasi */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-border">
                  <div className="flex items-center gap-3">
                    <div className="w-11 h-11 rounded-xl bg-primary/10 border border-primary/20 flex items-center justify-center shrink-0">
                      <Wrench className="w-5 h-5 text-primary" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-md bg-surface-hover border border-border text-muted">
                          {log.source === "online" ? "🌐 Booking Online" : "🛵 Walk-In Bengkel"}
                        </span>
                        {log.duration && (
                          <span className="text-[11px] font-bold text-cyan-700 dark:text-cyan-400 flex items-center gap-1 font-mono">
                            <Clock className="w-3.5 h-3.5" />
                            {log.duration} Menit
                          </span>
                        )}
                      </div>
                      <h3 className="font-display font-extrabold text-base md:text-lg text-foreground mt-1">
                        {log.workType}
                      </h3>
                    </div>
                  </div>

                  <span className={`badge text-xs font-bold px-3 py-1 flex items-center gap-1.5 self-start sm:self-auto ${badge.cls}`}>
                    <StatusIcon className="w-3.5 h-3.5" />
                    <span>{badge.label}</span>
                  </span>
                </div>

                {/* Pelanggan & Motor */}
                {(log.vehicleName || log.customerName) && (
                  <div className="p-3.5 rounded-xl bg-surface-hover/70 border border-border flex flex-wrap items-center justify-between gap-3 text-xs">
                    <div className="flex items-center gap-2 text-foreground font-bold">
                      <Bike className="w-4 h-4 text-primary" />
                      <span>{log.vehicleName || "Sepeda Motor"}</span>
                    </div>
                    {log.customerName && (
                      <div className="flex items-center gap-1.5 text-muted">
                        <User className="w-3.5 h-3.5" />
                        <span>Pelanggan: <strong className="text-foreground">{log.customerName}</strong></span>
                      </div>
                    )}
                    <div className="text-muted font-mono text-[11px]">
                      📅 {log.formattedDate}
                    </div>
                  </div>
                )}

                {/* Deskripsi Tindakan */}
                <div className="text-xs text-foreground leading-relaxed">
                  <span className="font-bold text-muted uppercase text-[10px] tracking-wider block mb-1">
                    Tindakan & Penanganan Mekanik:
                  </span>
                  <p className="bg-surface p-3 rounded-xl border border-border text-foreground">
                    {log.description}
                  </p>
                </div>

                {/* Suku Cadang yang Terpasang */}
                {partsList.length > 0 && (
                  <div className="text-xs">
                    <span className="font-bold text-muted uppercase text-[10px] tracking-wider block mb-1.5">
                      Suku Cadang yang Diambil / Dipasang:
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      {partsList.map((part, idx) => (
                        <span
                          key={idx}
                          className="px-2.5 py-1 rounded-lg bg-surface-hover border border-border text-[11px] font-semibold text-foreground flex items-center gap-1"
                        >
                          <Package className="w-3 h-3 text-primary" />
                          <span>{part}</span>
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {/* Kotak Alasan Penolakan Kasir (Jika Ditolak) */}
                {log.status === "rejected" && log.rejectReason && (
                  <div className="p-3.5 rounded-xl bg-red-500/10 border-2 border-red-500/30 text-xs space-y-1">
                    <div className="flex items-center gap-1.5 text-red-700 dark:text-red-400 font-bold">
                      <AlertCircle className="w-4 h-4" />
                      <span>Alasan Penolakan dari Kasir:</span>
                    </div>
                    <p className="text-red-800 dark:text-red-200 pl-5">
                      &ldquo;{log.rejectReason}&rdquo;
                    </p>
                  </div>
                )}

                {/* Footer: ID & Tombol Aksi */}
                <div className="pt-2 flex flex-wrap items-center justify-between gap-3">
                  <span className="text-[11px] text-muted font-mono">
                    ID Log: #{log.id.slice(-6).toUpperCase()}
                  </span>

                  <div className="flex items-center gap-2">
                    {log.status === "draft" && (
                      <button
                        onClick={() => handleSendToValidation(log.id)}
                        disabled={submittingId === log.id}
                        className="btn-primary text-xs py-2 px-3.5 font-bold inline-flex items-center gap-1.5 shadow-xs cursor-pointer"
                      >
                        <Send className="w-3.5 h-3.5" />
                        <span>Kirim ke Kasir untuk Validasi ➔</span>
                      </button>
                    )}

                    {log.status === "rejected" && (
                      <button
                        onClick={() => handleSendToValidation(log.id)}
                        disabled={submittingId === log.id}
                        className="btn-primary text-xs py-2 px-3.5 font-bold inline-flex items-center gap-1.5 shadow-xs cursor-pointer"
                      >
                        <Send className="w-3.5 h-3.5" />
                        <span>Kirim Ulang ke Kasir ➔</span>
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}