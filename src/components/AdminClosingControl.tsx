"use client";

import React, { useState } from "react";
import {
  FileSpreadsheet,
  MessageCircle,
  Copy,
  Check,
  TrendingUp,
  Clock,
  Sparkles,
  ShieldCheck,
  ArrowRight,
} from "lucide-react";
import { formatRupiah } from "@/data/motorcycles";

interface AdminClosingControlProps {
  todayRevenue: number;
  ordersCount: number;
  bookingsCount: number;
  lowStockCount: number;
  waPhone: string;
}

export default function AdminClosingControl({
  todayRevenue,
  ordersCount,
  bookingsCount,
  lowStockCount,
  waPhone,
}: AdminClosingControlProps) {
  const [copied, setCopied] = useState(false);

  const todayStr = new Date().toLocaleDateString("id-ID", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  const recapText = `*LAPORAN TUTUP BENGKEL - BINTANG ULI MOTOR*
Hari & Tanggal: ${todayStr}
Waktu Laporan: ${new Date().toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" })} WIB

*Ringkasan Transaksi Hari Ini:*
- Total Estimasi Omzet: ${formatRupiah(todayRevenue)}
- Total Pelanggan Servis: ${bookingsCount} Motor
- Total Penjualan Onderdil: ${ordersCount} Nota
- Peringatan Stok Menipis: ${lowStockCount} Produk

Semua pekerjaan telah selesai, kasir telah direkap, dan bengkel ditutup dengan aman.
_Bengkel Bintang Uli Motor - Melayani Sepenuh Hati._`;

  const handleCopy = () => {
    navigator.clipboard.writeText(recapText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  return (
    <div className="classic-card p-6 border-2 border-emerald-500/20 bg-gradient-to-br from-surface via-surface to-emerald-500/5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4 border-b border-border pb-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-[11px] font-extrabold uppercase tracking-wider text-emerald-600">
              Fitur Andalan Bapak / Kasir
            </span>
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-[10px] font-bold">
              <Clock className="w-3 h-3 text-emerald-600" />
              Tutup Toko 17:00
            </span>
          </div>
          <h3 className="text-xl font-bold text-foreground font-display">
            Rekap Sore Tutup Bengkel (1-Klik ke WA)
          </h3>
        </div>
        <div className="text-right">
          <span className="text-xs text-muted block">Estimasi Omzet Hari Ini:</span>
          <span className="text-2xl font-black text-primary font-display">
            {formatRupiah(todayRevenue)}
          </span>
        </div>
      </div>

      <p className="text-xs text-muted mb-4 leading-relaxed">
        Saat bengkel tutup sore nanti, Bapak tidak perlu mencatat manual di buku kertas.
        Cukup tekan tombol di bawah untuk langsung mengirimkan laporan keuangan dan operasional hari ini ke WhatsApp.
      </p>

      {/* Rangkuman Cepat */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-5">
        <div className="p-3 rounded-xl bg-surface-hover border border-border">
          <span className="text-[11px] text-muted block">Motor Diservis</span>
          <span className="text-lg font-bold text-foreground">{bookingsCount} Motor</span>
        </div>
        <div className="p-3 rounded-xl bg-surface-hover border border-border">
          <span className="text-[11px] text-muted block">Nota Onderdil</span>
          <span className="text-lg font-bold text-foreground">{ordersCount} Transaksi</span>
        </div>
        <div className="p-3 rounded-xl bg-surface-hover border border-border">
          <span className="text-[11px] text-muted block">Stok Kritis</span>
          <span className={`text-lg font-bold ${lowStockCount > 0 ? "text-amber-600" : "text-emerald-600"}`}>
            {lowStockCount} Produk
          </span>
        </div>
        <div className="p-3 rounded-xl bg-surface-hover border border-border">
          <span className="text-[11px] text-muted block">Status Kasir</span>
          <span className="text-lg font-bold text-emerald-600">Seimbang & Siap</span>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex flex-col sm:flex-row gap-3">
        <a
          href={`https://wa.me/${waPhone}?text=${encodeURIComponent(recapText)}`}
          target="_blank"
          rel="noopener noreferrer"
          className="btn-primary flex-1 inline-flex items-center justify-center gap-2 py-3 text-sm font-bold shadow-md bg-emerald-600 hover:bg-emerald-500 border-emerald-600"
          id="admin-recap-wa"
        >
          <MessageCircle className="w-4 h-4 text-white" />
          Kirim Rekap Hari Ini ke WhatsApp
        </a>

        <button
          onClick={handleCopy}
          className="btn-secondary inline-flex items-center justify-center gap-2 py-3 px-5 text-sm font-semibold cursor-pointer"
        >
          {copied ? (
            <>
              <Check className="w-4 h-4 text-emerald-600" />
              <span className="text-emerald-600">Rekap Disalin!</span>
            </>
          ) : (
            <>
              <Copy className="w-4 h-4" />
              <span>Salin Teks Laporan</span>
            </>
          )}
        </button>
      </div>
    </div>
  );
}

