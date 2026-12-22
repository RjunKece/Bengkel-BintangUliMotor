"use client";

import React, { useState } from "react";
import { Clock, CheckCircle2, Loader2, Send, Copy, Check } from "lucide-react";
import { formatRupiah } from "@/data/motorcycles";

interface CashierShiftCloseCardProps {
  todayRevenue: number;
  completedOrdersCount: number;
  completedBookingsCount: number;
  validatedWorkLogsCount: number;
}

export default function CashierShiftCloseCard({
  todayRevenue,
  completedOrdersCount,
  completedBookingsCount,
  validatedWorkLogsCount,
}: CashierShiftCloseCardProps) {
  const [notes, setNotes] = useState("");
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState("");

  const shiftText = `*LAPORAN TUTUP SHIFT KASIR - BINTANG ULI MOTOR*
Tanggal: ${new Date().toLocaleDateString("id-ID", { dateStyle: "full" })}
Total Uang Masuk Shift: ${formatRupiah(todayRevenue)}
Nota Onderdil Lunas: ${completedOrdersCount} transaksi
Servis Selesai: ${completedBookingsCount} motor
Log Mekanik Terverifikasi: ${validatedWorkLogsCount} laporan${notes ? `\nCatatan Kasir: ${notes}` : ""}`;

  const handleCloseShift = async () => {
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/cashier/shift-close", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ notes }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Gagal menutup shift");
      setDone(true);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = () => {
    if (navigator?.clipboard) navigator.clipboard.writeText(shiftText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  return (
    <div className="classic-card p-5 md:p-6 rounded-2xl border-2 border-emerald-500/25 bg-gradient-to-br from-surface via-surface to-emerald-500/5 space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-border pb-4">
        <div>
          <span className="inline-flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wider text-emerald-700">
            <Clock className="w-3.5 h-3.5" /> Tutup Shift Meja Depan (17.00 WIB)
          </span>
          <h3 className="font-display font-bold text-lg text-foreground mt-0.5">
            Setor Laporan Shift Kasir ke Pemilik (Bapak)
          </h3>
        </div>
        <div className="text-left sm:text-right">
          <span className="text-xs text-muted block">Total Uang Masuk Hari Ini</span>
          <span className="text-2xl font-black text-primary font-display">
            {formatRupiah(todayRevenue)}
          </span>
        </div>
      </div>

      {error && (
        <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-semibold">
          {error}
        </div>
      )}

      {done ? (
        <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-300 text-emerald-800 text-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2 font-bold">
            <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
            <span>Laporan tutup shift berhasil dikirim ke pusat notifikasi Admin/Pemilik!</span>
          </div>
          <button
            type="button"
            onClick={handleCopy}
            className="btn-secondary text-xs py-1.5 px-3 font-bold inline-flex items-center gap-1.5 cursor-pointer shrink-0"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copied ? "Disalin" : "Salin Teks Laporan"}</span>
          </button>
        </div>
      ) : (
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
          <input
            type="text"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Catatan setoran tunai / QRIS (opsional, misal: laci pas Rp ...)"
            className="flex-1 text-xs bg-surface border border-border rounded-xl px-3.5 py-2.5 text-foreground placeholder:text-muted/60 focus:outline-none focus:border-primary"
          />
          <button
            type="button"
            onClick={handleCloseShift}
            disabled={loading}
            className="btn-primary text-xs py-2.5 px-5 font-bold inline-flex items-center justify-center gap-2 cursor-pointer shrink-0"
          >
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
            <span>Kirim Tutup Shift ke Pemilik</span>
          </button>
        </div>
      )}
    </div>
  );
}
