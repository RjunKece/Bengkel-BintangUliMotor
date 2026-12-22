"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  ClipboardList,
  AlertTriangle,
  Clock,
  CheckCircle2,
  XCircle,
  MessageCircle,
  Search,
  X,
  Plus,
  ShieldAlert,
  Tag,
  ArrowRight,
} from "lucide-react";

export interface WorkerReportData {
  id: string;
  category: string;
  title: string;
  description: string;
  priority: string;
  status: string;
  formattedDate: string;
  createdAt: string;
}

interface WorkerReportsClientProps {
  initialReports: WorkerReportData[];
  ownerWaPhone: string;
}

export default function WorkerReportsClient({
  initialReports,
  ownerWaPhone,
}: WorkerReportsClientProps) {
  const [reports, setReports] = useState<WorkerReportData[]>(initialReports);
  const [activeTab, setActiveTab] = useState<"all" | "open" | "resolved">("all");
  const [priorityFilter, setPriorityFilter] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState("");

  const countUrgent = reports.filter((r) => r.priority === "urgent" || r.priority === "high").length;
  const countOpen = reports.filter((r) => ["new", "reviewing", "in_progress"].includes(r.status)).length;
  const countResolved = reports.filter((r) => r.status === "resolved").length;

  const filteredReports = reports.filter((r) => {
    // Tab filter
    if (activeTab === "open" && !["new", "reviewing", "in_progress"].includes(r.status)) {
      return false;
    }
    if (activeTab === "resolved" && r.status !== "resolved") {
      return false;
    }

    // Priority filter
    if (priorityFilter !== "all" && r.priority !== priorityFilter) {
      return false;
    }

    // Search query
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const matchTitle = r.title.toLowerCase().includes(q);
      const matchDesc = r.description.toLowerCase().includes(q);
      const matchCat = r.category.toLowerCase().includes(q);
      return matchTitle || matchDesc || matchCat;
    }

    return true;
  });

  const getPriorityBadge = (p: string) => {
    switch (p) {
      case "urgent":
        return { label: "🔴 DARURAT / MOGOK", cls: "bg-red-500/15 text-red-700 border-2 border-red-500 font-extrabold animate-pulse" };
      case "high":
        return { label: "Tinggi (Prioritas)", cls: "badge-orange font-bold" };
      case "medium":
        return { label: "Sedang", cls: "badge-blue" };
      case "low":
      default:
        return { label: "Rutin / Rendah", cls: "bg-surface-hover text-muted border border-border" };
    }
  };

  const getStatusBadge = (s: string) => {
    switch (s) {
      case "new":
        return { label: "1. Terkirim ke Pemilik", cls: "badge-orange" };
      case "reviewing":
        return { label: "2. Sedang Ditinjau", cls: "badge-blue" };
      case "in_progress":
        return { label: "3. Dalam Tindak Lanjut", cls: "bg-cyan-500/10 text-cyan-800 border border-cyan-400 font-bold" };
      case "resolved":
        return { label: "✓ Selesai Ditangani", cls: "badge-green" };
      case "rejected":
        return { label: "Ditolak", cls: "badge-red" };
      default:
        return { label: s, cls: "badge-orange" };
    }
  };

  return (
    <div className="space-y-6">
      {/* ── Summary Counters ── */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 md:gap-4">
        <div className="classic-card p-4 rounded-2xl border-2 border-red-500/30 bg-gradient-to-br from-red-500/5 to-transparent flex items-center justify-between">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-muted block">
              Kendala Mendesak / Kritis
            </span>
            <span className="text-2xl font-black text-red-600 font-display">
              {countUrgent} Masalah
            </span>
          </div>
          <div className="w-10 h-10 rounded-xl bg-red-500/10 border border-red-500/20 flex items-center justify-center text-red-600">
            <ShieldAlert className="w-5 h-5" />
          </div>
        </div>

        <div className="classic-card p-4 rounded-2xl border-2 border-amber-500/30 bg-gradient-to-br from-amber-500/5 to-transparent flex items-center justify-between">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-muted block">
              Menunggu Tindak Lanjut
            </span>
            <span className="text-2xl font-black text-amber-600 font-display">
              {countOpen} Laporan
            </span>
          </div>
          <div className="w-10 h-10 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-600">
            <Clock className="w-5 h-5" />
          </div>
        </div>

        <div className="classic-card p-4 rounded-2xl border-2 border-emerald-500/30 bg-gradient-to-br from-emerald-500/5 to-transparent flex items-center justify-between">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-muted block">
              Telah Berhasil Ditangani
            </span>
            <span className="text-2xl font-black text-emerald-600 font-display">
              {countResolved} Selesai
            </span>
          </div>
          <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-600">
            <CheckCircle2 className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* ── Filter Tabs & Controls ── */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        {/* Status & Priority Tabs */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => setActiveTab("all")}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              activeTab === "all"
                ? "bg-primary text-white shadow-xs"
                : "bg-surface hover:bg-surface-hover text-muted border border-border"
            }`}
          >
            Semua Laporan ({reports.length})
          </button>
          <button
            onClick={() => setActiveTab("open")}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              activeTab === "open"
                ? "bg-primary text-white shadow-xs"
                : "bg-surface hover:bg-surface-hover text-muted border border-border"
            }`}
          >
            Dalam Proses ({countOpen})
          </button>
          <button
            onClick={() => setActiveTab("resolved")}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              activeTab === "resolved"
                ? "bg-primary text-white shadow-xs"
                : "bg-surface hover:bg-surface-hover text-muted border border-border"
            }`}
          >
            Selesai ({countResolved})
          </button>
          <select
            value={priorityFilter}
            onChange={(e) => setPriorityFilter(e.target.value)}
            aria-label="Filter prioritas"
            className="text-xs bg-surface border border-border rounded-xl px-3 py-2 text-foreground font-semibold focus:outline-none focus:border-primary/40 cursor-pointer"
          >
            <option value="all">Semua Prioritas</option>
            <option value="urgent">Darurat</option>
            <option value="high">Tinggi</option>
            <option value="medium">Sedang</option>
            <option value="low">Rendah</option>
          </select>
        </div>

        {/* Search */}
        <div className="relative min-w-[220px]">
          <Search className="w-4 h-4 text-muted absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            placeholder="Cari judul / kategori..."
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

      {/* ── List Laporan ── */}
      {filteredReports.length === 0 ? (
        <div className="classic-card p-12 text-center border-2 border-dashed border-border rounded-2xl">
          <ClipboardList className="w-12 h-12 text-muted/30 mx-auto mb-3" />
          <h3 className="font-bold text-foreground text-lg mb-1">
            {searchQuery ? "Tidak Ada Laporan yang Cocok" : "Tidak Ada Laporan di Tab Ini"}
          </h3>
          <p className="text-sm text-muted max-w-md mx-auto mb-5">
            {searchQuery
              ? `Pencarian "${searchQuery}" tidak menemukan laporan terkait.`
              : "Jika ada kunci yang hilang, kompresor angin bocor, atau sparepart habis di rak, Anda bisa laporkan ke Bapak di sini."}
          </p>
          <Link
            href="/dashboard/worker/reports/new"
            className="btn-primary text-xs py-2.5 px-4 font-bold inline-flex items-center gap-2"
          >
            <Plus className="w-4 h-4" />
            <span>+ Buat Laporan Baru</span>
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredReports.map((r) => {
            const pBadge = getPriorityBadge(r.priority);
            const sBadge = getStatusBadge(r.status);
            const waUrgentMsg = `Halo Bapak, saya montir Bengkel Bintang Uli Motor mau melaporkan kendala mendesak:\n\n*${r.title}* (${r.category})\nPrioritas: ${r.priority.toUpperCase()}\n\nDeskripsi: ${r.description}\n\nMohon petunjuk atau bantuannya segera Pak. Terima kasih.`;

            return (
              <div
                key={r.id}
                className="classic-card p-5 md:p-6 rounded-2xl border-2 border-border hover:border-primary/40 transition-all shadow-sm space-y-4"
              >
                {/* Header: Prioritas + Status */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-border">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className={`badge text-xs px-3 py-1 ${pBadge.cls}`}>
                      {pBadge.label}
                    </span>
                    <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-lg bg-surface-hover border border-border text-muted">
                      📂 {r.category}
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    <span className={`badge text-xs px-3 py-1 ${sBadge.cls}`}>
                      {sBadge.label}
                    </span>
                    <span className="text-xs text-muted font-mono hidden sm:inline">
                      {r.formattedDate}
                    </span>
                  </div>
                </div>

                {/* Judul & Deskripsi Masalah */}
                <div>
                  <h3 className="font-display font-extrabold text-base md:text-lg text-foreground mb-1.5">
                    {r.title}
                  </h3>
                  <p className="text-xs text-foreground leading-relaxed bg-surface p-3.5 rounded-xl border border-border">
                    {r.description}
                  </p>
                </div>

                {/* Timeline Penanganan Laporan */}
                {r.status !== "rejected" && (
                  <div className="grid grid-cols-4 gap-2 text-center text-[10px] pt-1">
                    {[
                      { label: "1. Terkirim", min: 1 },
                      { label: "2. Ditinjau", min: 2 },
                      { label: "3. Tindak Lanjut", min: 3 },
                      { label: "4. Selesai", min: 4 },
                    ].map((step) => {
                      const rank =
                        r.status === "resolved"
                          ? 4
                          : r.status === "in_progress"
                          ? 3
                          : r.status === "reviewing"
                          ? 2
                          : 1;
                      const active = rank >= step.min;
                      return (
                        <div key={step.label} className="space-y-1">
                          <div
                            className={`h-1.5 rounded-full ${
                              active ? (rank === 4 ? "bg-emerald-500" : "bg-primary") : "bg-surface-hover"
                            }`}
                          />
                          <span className={active ? "font-bold text-foreground" : "text-muted"}>
                            {step.label}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                )}

                {/* Footer: ID & Tombol Aksi Darurat WA */}
                <div className="pt-2 flex flex-wrap items-center justify-between gap-3">
                  <span className="text-[11px] text-muted font-mono">
                    ID Laporan: #{r.id.slice(-6).toUpperCase()}
                  </span>

                  {(r.priority === "urgent" || r.priority === "high") && (
                    <a
                      href={`https://wa.me/${ownerWaPhone}?text=${encodeURIComponent(waUrgentMsg)}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-3.5 py-2 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border-2 border-emerald-400 font-bold text-xs inline-flex items-center gap-1.5 shadow-xs"
                    >
                      <MessageCircle className="w-4 h-4 text-emerald-600" />
                      <span>Kirim Peringatan WA ke Bapak (1-Klik)</span>
                    </a>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}