"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Calendar,
  Clock,
  Bike,
  User,
  Phone,
  MessageCircle,
  Wrench,
  CheckCircle2,
  AlertCircle,
  Play,
  Search,
  X,
  Filter,
  ArrowRight,
  ShieldAlert,
} from "lucide-react";

export interface WorkerBookingData {
  id: string;
  customerName: string;
  customerPhone: string;
  vehicle: string;
  date: string;
  formattedDate: string;
  time: string;
  serviceType: string;
  complaint?: string | null;
  notes?: string | null;
  status: string;
  workerId?: string | null;
  createdAt: string;
}

interface WorkerBookingsClientProps {
  initialBookings: WorkerBookingData[];
  waPhone: string;
}

export default function WorkerBookingsClient({
  initialBookings,
  waPhone,
}: WorkerBookingsClientProps) {
  const router = useRouter();
  const [bookings, setBookings] = useState<WorkerBookingData[]>(initialBookings);
  const [activeTab, setActiveTab] = useState<"all" | "pending" | "in_progress" | "completed">("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [processingId, setProcessingId] = useState<string | null>(null);

  const countPending = bookings.filter((b) => ["requested", "confirmed"].includes(b.status)).length;
  const countInProgress = bookings.filter((b) => b.status === "in_progress").length;
  const countCompleted = bookings.filter((b) => b.status === "completed").length;

  const filteredBookings = bookings.filter((b) => {
    // Tab filter
    if (activeTab === "pending" && !["requested", "confirmed"].includes(b.status)) {
      return false;
    }
    if (activeTab === "in_progress" && b.status !== "in_progress") {
      return false;
    }
    if (activeTab === "completed" && b.status !== "completed") {
      return false;
    }

    // Search filter
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const matchCust = b.customerName.toLowerCase().includes(q);
      const matchPhone = b.customerPhone.toLowerCase().includes(q);
      const matchVeh = b.vehicle.toLowerCase().includes(q);
      const matchSvc = b.serviceType.toLowerCase().includes(q);
      return matchCust || matchPhone || matchVeh || matchSvc;
    }

    return true;
  });

  const handleStartWork = async (booking: WorkerBookingData) => {
    setProcessingId(booking.id);
    try {
      await fetch(`/api/worker/bookings/${booking.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: "in_progress" }),
      });
      // Navigate to input form with prefilled booking
      router.push(`/dashboard/worker/input?bookingId=${booking.id}`);
    } catch {
      router.push(`/dashboard/worker/input?bookingId=${booking.id}`);
    } finally {
      setProcessingId(null);
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "requested":
        return { label: "1. Menunggu Konfirmasi", cls: "badge-orange" };
      case "confirmed":
        return { label: "2. Siap Masuk Pit", cls: "badge-blue" };
      case "in_progress":
        return { label: "3. Sedang Dikerjakan di Pit", cls: "bg-cyan-500/15 text-cyan-800 border-2 border-cyan-500 font-extrabold animate-pulse" };
      case "completed":
        return { label: "✓ Selesai", cls: "badge-green" };
      case "cancelled":
        return { label: "Dibatalkan", cls: "badge-red" };
      default:
        return { label: status, cls: "badge-orange" };
    }
  };

  return (
    <div className="space-y-6">
      {/* ── Summary Counters (Metrik Antrean Hari Ini) ── */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 md:gap-4">
        <div className="classic-card p-4 rounded-2xl border-2 border-amber-500/30 bg-gradient-to-br from-amber-500/5 to-transparent flex items-center justify-between">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-muted block">
              Antrean Menunggu Pit
            </span>
            <span className="text-2xl font-black text-amber-600 font-display">
              {countPending} Motor
            </span>
          </div>
          <div className="w-10 h-10 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-600">
            <Clock className="w-5 h-5" />
          </div>
        </div>

        <div className="classic-card p-4 rounded-2xl border-2 border-cyan-500/30 bg-gradient-to-br from-cyan-500/5 to-transparent flex items-center justify-between">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-muted block">
              Sedang di Lift Hidrolik
            </span>
            <span className="text-2xl font-black text-cyan-600 font-display">
              {countInProgress} Motor
            </span>
          </div>
          <div className="w-10 h-10 rounded-xl bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center text-cyan-600">
            <Wrench className="w-5 h-5" />
          </div>
        </div>

        <div className="classic-card p-4 rounded-2xl border-2 border-emerald-500/30 bg-gradient-to-br from-emerald-500/5 to-transparent flex items-center justify-between">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-muted block">
              Selesai Dikerjakan
            </span>
            <span className="text-2xl font-black text-emerald-600 font-display">
              {countCompleted} Motor
            </span>
          </div>
          <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-600">
            <CheckCircle2 className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* ── Search & Filter Tabs ── */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        {/* Tabs */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => setActiveTab("all")}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              activeTab === "all"
                ? "bg-primary text-white shadow-xs"
                : "bg-surface hover:bg-surface-hover text-muted border border-border"
            }`}
          >
            Semua SPK ({bookings.length})
          </button>
          <button
            onClick={() => setActiveTab("pending")}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              activeTab === "pending"
                ? "bg-primary text-white shadow-xs"
                : "bg-surface hover:bg-surface-hover text-muted border border-border"
            }`}
          >
            Menunggu Pit ({countPending})
          </button>
          <button
            onClick={() => setActiveTab("in_progress")}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              activeTab === "in_progress"
                ? "bg-primary text-white shadow-xs"
                : "bg-surface hover:bg-surface-hover text-muted border border-border"
            }`}
          >
            Sedang di Pit ({countInProgress})
          </button>
          <button
            onClick={() => setActiveTab("completed")}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              activeTab === "completed"
                ? "bg-primary text-white shadow-xs"
                : "bg-surface hover:bg-surface-hover text-muted border border-border"
            }`}
          >
            Selesai ({countCompleted})
          </button>
        </div>

        {/* Search Input */}
        <div className="relative min-w-[240px]">
          <Search className="w-4 h-4 text-muted absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            placeholder="Cari pelanggan / motor..."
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

      {/* ── Daftar SPK / Bookings ── */}
      {filteredBookings.length === 0 ? (
        <div className="classic-card p-12 text-center border-2 border-dashed border-border rounded-2xl">
          <Calendar className="w-12 h-12 text-muted/30 mx-auto mb-3" />
          <h3 className="font-bold text-foreground text-lg mb-1">
            {searchQuery ? "Tidak Ada SPK yang Cocok" : "Tidak Ada Antrean di Tab Ini"}
          </h3>
          <p className="text-sm text-muted max-w-md mx-auto mb-4">
            {searchQuery
              ? `Pencarian "${searchQuery}" tidak menemukan data pemesan atau motor.`
              : activeTab === "pending"
              ? "Semua pesanan servis sudah dinaikkan ke lift hidrolik atau telah selesai."
              : "Belum ada pesanan servis pada kategori ini."}
          </p>
          {searchQuery && (
            <button
              onClick={() => setSearchQuery("")}
              className="btn-secondary text-xs py-2 px-4 cursor-pointer"
            >
              Hapus Pencarian
            </button>
          )}
        </div>
      ) : (
        <div className="space-y-4">
          {filteredBookings.map((b) => {
            const badge = getStatusBadge(b.status);
            const waCustMsg = `Halo Pak/Bu ${b.customerName}, kami dari Bengkel Bintang Uli Motor. Motor ${b.vehicle} Anda sudah masuk jadwal pengerjaan hari ini. Apakah motor sudah diantar ke bengkel? Terima kasih.`;

            return (
              <div
                key={b.id}
                className="classic-card p-5 md:p-6 rounded-2xl border-2 border-border hover:border-primary/40 transition-all shadow-sm space-y-4"
              >
                {/* Header SPK: Jasa + Status */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-border">
                  <div className="flex items-center gap-3">
                    <div className="w-11 h-11 rounded-xl bg-primary/10 border border-primary/20 flex items-center justify-center shrink-0">
                      <Wrench className="w-5 h-5 text-primary" />
                    </div>
                    <div>
                      <h3 className="font-display font-extrabold text-base md:text-lg text-foreground">
                        {b.serviceType}
                      </h3>
                      <p className="text-xs text-muted flex items-center gap-1.5 mt-0.5">
                        <Clock className="w-3.5 h-3.5" />
                        <span>Jadwal: {b.formattedDate} • Pukul {b.time} WIB</span>
                      </p>
                    </div>
                  </div>

                  <span className={`badge text-xs font-bold px-3 py-1 uppercase self-start sm:self-auto ${badge.cls}`}>
                    {badge.label}
                  </span>
                </div>

                {/* Info Pelanggan & Kendaraan */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                  {/* Kendaraan */}
                  <div className="p-3.5 rounded-xl bg-surface-hover/70 border border-border flex items-start gap-3">
                    <Bike className="w-5 h-5 text-primary shrink-0 mt-0.5" />
                    <div className="min-w-0">
                      <span className="text-[10px] uppercase font-bold text-muted block">Motor Pelanggan:</span>
                      <p className="font-bold text-foreground text-sm truncate">{b.vehicle}</p>
                    </div>
                  </div>

                  {/* Pelanggan */}
                  <div className="p-3.5 rounded-xl bg-surface-hover/70 border border-border flex items-start justify-between gap-3">
                    <div className="flex items-start gap-3 min-w-0">
                      <User className="w-5 h-5 text-muted shrink-0 mt-0.5" />
                      <div className="min-w-0">
                        <span className="text-[10px] uppercase font-bold text-muted block">Pemilik Motor:</span>
                        <p className="font-bold text-foreground text-sm truncate">{b.customerName}</p>
                        <p className="text-muted font-mono">{b.customerPhone}</p>
                      </div>
                    </div>

                    <a
                      href={`https://wa.me/${b.customerPhone.replace(/\D/g, "").replace(/^0/, "62")}?text=${encodeURIComponent(waCustMsg)}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-2.5 py-1.5 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-300 font-bold inline-flex items-center gap-1 text-[11px] shrink-0"
                      title="Hubungi Pelanggan via WhatsApp"
                    >
                      <MessageCircle className="w-3.5 h-3.5 text-emerald-600" />
                      <span>Chat WA</span>
                    </a>
                  </div>
                </div>

                {/* Kotak Keluhan Utama (Sangat Krusial untuk Montir) */}
                {b.complaint && (
                  <div className="p-3.5 rounded-xl bg-amber-500/10 border-2 border-amber-500/30 text-xs flex items-start gap-2.5">
                    <AlertCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                    <div>
                      <span className="font-extrabold text-amber-900 dark:text-amber-300 block mb-0.5">
                        Keluhan yang Dirasakan Pelanggan:
                      </span>
                      <p className="text-amber-800 dark:text-amber-200 leading-relaxed font-medium">
                        &ldquo;{b.complaint}&rdquo;
                      </p>
                    </div>
                  </div>
                )}

                {/* Tombol Aksi Montir */}
                <div className="pt-2 flex flex-wrap items-center justify-between gap-3">
                  <span className="text-[11px] text-muted font-mono">
                    ID SPK: #{b.id.slice(-6).toUpperCase()}
                  </span>

                  <div className="flex flex-wrap gap-2">
                    {b.status !== "completed" ? (
                      <button
                        onClick={() => handleStartWork(b)}
                        disabled={processingId === b.id}
                        className="btn-primary text-xs py-2.5 px-4 font-bold inline-flex items-center gap-2 shadow-xs cursor-pointer hover:shadow-md"
                      >
                        <Play className="w-4 h-4 fill-white" />
                        <span>{b.status === "in_progress" ? "Lanjut Catat di Pit ➔" : "Mulai Kerjakan di Pit ➔"}</span>
                      </button>
                    ) : (
                      <Link
                        href={`/dashboard/worker/input?bookingId=${b.id}`}
                        className="btn-secondary text-xs py-2 px-3.5 font-bold inline-flex items-center gap-1.5"
                      >
                        <Wrench className="w-3.5 h-3.5 text-primary" />
                        <span>Lihat / Tambah Catatan Servis</span>
                      </Link>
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