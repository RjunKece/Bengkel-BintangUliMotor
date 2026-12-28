"use client";

import React, { useState } from "react";
import {
  Calendar,
  Clock,
  Bike,
  User,
  Wrench,
  CheckCircle2,
  AlertCircle,
  MessageCircle,
  Search,
  X,
  Loader2,
  ArrowRight,
  UserCheck,
} from "lucide-react";

export interface AdminBookingData {
  id: string;
  customerName: string;
  customerPhone: string;
  vehicle: string;
  formattedDate: string;
  time: string;
  serviceType: string;
  complaint?: string | null;
  status: string;
  workerId: string | null;
  workerName: string | null;
}

export interface WorkerOption {
  id: string;
  name: string;
}

interface AdminBookingsClientProps {
  initialBookings: AdminBookingData[];
  workers: WorkerOption[];
  apiEndpoint?: string;
}

const NEXT_BOOKING_ACTION: Record<string, { next: string; label: string }> = {
  requested: { next: "confirmed", label: "✓ Konfirmasi Jadwal" },
  confirmed: { next: "in_progress", label: "🔧 Masukkan ke Pit" },
  in_progress: { next: "completed", label: "✅ Tandai Selesai" },
};

export default function AdminBookingsClient({
  initialBookings,
  workers,
  apiEndpoint = "/api/admin/bookings",
}: AdminBookingsClientProps) {
  const [bookings, setBookings] = useState<AdminBookingData[]>(initialBookings);
  const [activeTab, setActiveTab] = useState<"all" | "requested" | "confirmed" | "in_progress" | "completed">("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState("");

  const countRequested = bookings.filter((b) => b.status === "requested").length;
  const countConfirmed = bookings.filter((b) => b.status === "confirmed").length;
  const countInProgress = bookings.filter((b) => b.status === "in_progress").length;
  const countCompleted = bookings.filter((b) => b.status === "completed").length;

  const filteredBookings = bookings.filter((b) => {
    if (activeTab !== "all" && b.status !== activeTab) return false;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      return (
        b.customerName.toLowerCase().includes(q) ||
        b.customerPhone.toLowerCase().includes(q) ||
        b.vehicle.toLowerCase().includes(q) ||
        b.serviceType.toLowerCase().includes(q) ||
        (b.workerName || "").toLowerCase().includes(q)
      );
    }
    return true;
  });

  const handleUpdate = async (bookingId: string, payload: { status?: string; workerId?: string }) => {
    setUpdatingId(bookingId);
    setErrorMsg("");
    try {
      const res = await fetch(apiEndpoint, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: bookingId, ...payload }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Gagal memperbarui booking");
      setBookings((prev) =>
        prev.map((b) =>
          b.id === bookingId
            ? {
                ...b,
                status: data.booking.status,
                workerId: data.booking.workerId,
                workerName: data.booking.worker?.name || null,
              }
            : b
        )
      );
    } catch (err: any) {
      setErrorMsg(err.message || "Terjadi kesalahan");
    } finally {
      setUpdatingId(null);
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "requested":
        return { label: "1. Menunggu Konfirmasi", cls: "badge-orange" };
      case "confirmed":
        return { label: "2. Jadwal Dikonfirmasi", cls: "badge-blue" };
      case "in_progress":
        return { label: "3. Sedang di Pit", cls: "bg-cyan-500/15 text-cyan-800 border-2 border-cyan-500 font-bold" };
      case "completed":
        return { label: "✓ Servis Selesai", cls: "badge-green" };
      case "cancelled":
        return { label: "Dibatalkan", cls: "badge-red" };
      default:
        return { label: status.toUpperCase(), cls: "badge-orange" };
    }
  };

  return (
    <div className="space-y-6">
      {/* ── Summary Metrics ── */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4">
        <div className="classic-card p-4 rounded-2xl border-2 border-amber-500/30 bg-amber-500/5 flex items-center justify-between">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-muted block">Baru Masuk</span>
            <span className="text-2xl font-black text-amber-700 font-display">{countRequested}</span>
          </div>
          <Clock className="w-7 h-7 text-amber-600/80" />
        </div>

        <div className="classic-card p-4 rounded-2xl border-2 border-blue-500/30 bg-blue-500/5 flex items-center justify-between">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-muted block">Dikonfirmasi</span>
            <span className="text-2xl font-black text-blue-700 font-display">{countConfirmed}</span>
          </div>
          <Calendar className="w-7 h-7 text-blue-600/80" />
        </div>

        <div className="classic-card p-4 rounded-2xl border-2 border-cyan-500/30 bg-cyan-500/5 flex items-center justify-between">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-muted block">Di Lift Pit</span>
            <span className="text-2xl font-black text-cyan-700 font-display">{countInProgress}</span>
          </div>
          <Wrench className="w-7 h-7 text-cyan-600/80" />
        </div>

        <div className="classic-card p-4 rounded-2xl border-2 border-emerald-500/30 bg-emerald-500/5 flex items-center justify-between">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-muted block">Selesai Servis</span>
            <span className="text-2xl font-black text-emerald-700 font-display">{countCompleted}</span>
          </div>
          <CheckCircle2 className="w-7 h-7 text-emerald-600/80" />
        </div>
      </div>

      {errorMsg && (
        <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-semibold">
          {errorMsg}
        </div>
      )}

      {/* ── Filter Tabs & Search ── */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          {[
            { id: "all", label: `Semua (${bookings.length})` },
            { id: "requested", label: `Baru (${countRequested})` },
            { id: "confirmed", label: `Dikonfirmasi (${countConfirmed})` },
            { id: "in_progress", label: `Di Pit (${countInProgress})` },
            { id: "completed", label: `Selesai (${countCompleted})` },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                activeTab === tab.id
                  ? "bg-primary text-white shadow-xs"
                  : "bg-surface hover:bg-surface-hover text-muted border border-border"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-auto sm:min-w-[230px]">
          <Search className="w-4 h-4 text-muted absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            placeholder="Cari pelanggan, motor, mekanik..."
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

      {/* ── Bookings List ── */}
      {filteredBookings.length === 0 ? (
        <div className="classic-card p-12 text-center border-2 border-dashed border-border rounded-2xl">
          <Calendar className="w-12 h-12 text-muted/30 mx-auto mb-3" />
          <h3 className="font-bold text-foreground text-lg mb-1">Belum Ada Booking Servis</h3>
          <p className="text-sm text-muted max-w-md mx-auto">
            {searchQuery
              ? `Pencarian "${searchQuery}" tidak menemukan data booking.`
              : "Tidak ada booking service untuk filter status ini."}
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredBookings.map((b) => {
            const badge = getStatusBadge(b.status);
            const nextAction = NEXT_BOOKING_ACTION[b.status];
            const isUpdating = updatingId === b.id;
            const waCleanPhone = b.customerPhone.replace(/\D/g, "").replace(/^0/, "62");
            const waMsg = `Halo ${b.customerName}, kami dari Bengkel Bintang Uli Motor mengonfirmasi jadwal servis ${b.vehicle} pada ${b.formattedDate} pukul ${b.time} WIB.`;

            return (
              <div
                key={b.id}
                className="classic-card p-5 md:p-6 rounded-2xl border-2 border-border hover:border-primary/40 transition-all shadow-sm space-y-4"
              >
                {/* Header */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-border">
                  <div className="flex items-center gap-3">
                    <div className="w-11 h-11 rounded-xl bg-primary-light border border-primary/20 flex items-center justify-center shrink-0">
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

                  <span className={`badge text-xs px-3 py-1 uppercase self-start sm:self-auto ${badge.cls}`}>
                    {badge.label}
                  </span>
                </div>

                {/* Vehicle & Customer Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                  <div className="p-3.5 rounded-xl bg-surface-hover/70 border border-border flex items-start gap-3">
                    <Bike className="w-5 h-5 text-primary shrink-0 mt-0.5" />
                    <div>
                      <span className="text-[10px] uppercase font-bold text-muted block">Kendaraan</span>
                      <p className="font-bold text-foreground text-sm">{b.vehicle}</p>
                    </div>
                  </div>

                  <div className="p-3.5 rounded-xl bg-surface-hover/70 border border-border flex items-center justify-between gap-3">
                    <div className="flex items-start gap-3 min-w-0">
                      <User className="w-5 h-5 text-muted shrink-0 mt-0.5" />
                      <div className="min-w-0">
                        <span className="text-[10px] uppercase font-bold text-muted block">Pemilik Motor</span>
                        <p className="font-bold text-foreground text-sm truncate">{b.customerName}</p>
                        <p className="text-muted font-mono">{b.customerPhone}</p>
                      </div>
                    </div>
                    <a
                      href={`https://wa.me/${waCleanPhone}?text=${encodeURIComponent(waMsg)}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-2.5 py-1.5 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-300 font-bold inline-flex items-center gap-1 text-[11px] shrink-0"
                    >
                      <MessageCircle className="w-3.5 h-3.5 text-emerald-600" />
                      <span>Chat WA</span>
                    </a>
                  </div>
                </div>

                {b.complaint && (
                  <div className="p-3.5 rounded-xl bg-amber-500/10 border border-amber-500/30 text-xs flex items-start gap-2.5">
                    <AlertCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                    <div>
                      <span className="font-extrabold text-amber-900 block mb-0.5">Keluhan Pelanggan:</span>
                      <p className="text-amber-800">{b.complaint}</p>
                    </div>
                  </div>
                )}

                {/* Controls: Assign Mechanic & Status */}
                <div className="pt-3 border-t border-border flex flex-wrap items-center justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-2">
                    {nextAction && (
                      <button
                        onClick={() => handleUpdate(b.id, { status: nextAction.next })}
                        disabled={isUpdating}
                        className="btn-primary text-xs py-2 px-4 font-bold inline-flex items-center gap-1.5 shadow-xs cursor-pointer"
                      >
                        {isUpdating ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <ArrowRight className="w-3.5 h-3.5" />}
                        <span>{nextAction.label}</span>
                      </button>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <div className="flex items-center gap-1.5">
                      <UserCheck className="w-4 h-4 text-primary" />
                      <select
                        value={b.workerId || ""}
                        disabled={isUpdating}
                        onChange={(e) => handleUpdate(b.id, { workerId: e.target.value })}
                        aria-label={`Tugaskan mekanik untuk ${b.vehicle}`}
                        className="text-xs bg-surface border border-border rounded-xl px-3 py-2 text-foreground font-semibold focus:outline-none focus:border-primary/40 cursor-pointer"
                      >
                        <option value="">-- Tugaskan Mekanik --</option>
                        {workers.map((w) => (
                          <option key={w.id} value={w.id}>
                            👷 {w.name}
                          </option>
                        ))}
                      </select>
                    </div>

                    <select
                      value={b.status}
                      disabled={isUpdating}
                      onChange={(e) => handleUpdate(b.id, { status: e.target.value })}
                      aria-label={`Ubah status booking ${b.vehicle}`}
                      className="text-xs bg-surface border border-border rounded-xl px-3 py-2 text-foreground font-semibold focus:outline-none focus:border-primary/40 cursor-pointer"
                    >
                      <option value="requested">1. Menunggu</option>
                      <option value="confirmed">2. Dikonfirmasi</option>
                      <option value="in_progress">3. Sedang di Pit</option>
                      <option value="completed">4. Selesai</option>
                      <option value="cancelled">Dibatalkan</option>
                    </select>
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
