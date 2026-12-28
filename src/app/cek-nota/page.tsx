"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Search,
  FileText,
  Phone,
  CheckCircle2,
  Clock,
  Wrench,
  ArrowLeft,
  Loader2,
  Bike,
  ShieldCheck,
  AlertCircle,
} from "lucide-react";
import { formatRupiah } from "@/data/motorcycles";

const STATUS_MAP: Record<string, { label: string; color: string }> = {
  pending_wa_confirm: { label: "Menunggu Konfirmasi WA Kasir", color: "bg-amber-50 text-amber-800 border-amber-200" },
  pending: { label: "Menunggu Diproses Kasir", color: "bg-amber-50 text-amber-800 border-amber-200" },
  confirmed: { label: "Dikonfirmasi Bengkel", color: "bg-blue-50 text-blue-800 border-blue-200" },
  processing: { label: "Sedang Disiapkan / Dikerjakan", color: "bg-indigo-50 text-indigo-800 border-indigo-200" },
  ready: { label: "Siap Diambil di Bengkel", color: "bg-emerald-50 text-emerald-800 border-emerald-200" },
  completed: { label: "Selesai & Lunas", color: "bg-emerald-100 text-emerald-900 border-emerald-300" },
  cancelled: { label: "Dibatalkan", color: "bg-red-50 text-red-700 border-red-200" },
};

export default function CekNotaPage() {
  const [code, setCode] = useState("");
  const [phoneLast4, setPhoneLast4] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [receipt, setReceipt] = useState<any | null>(null);

  const handleLookup = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setReceipt(null);
    setLoading(true);
    try {
      const res = await fetch(
        `/api/receipts/lookup?code=${encodeURIComponent(code.trim())}&phoneLast4=${encodeURIComponent(phoneLast4.trim())}`
      );
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Nota tidak ditemukan");
      }
      setReceipt(data.receipt);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const statusInfo = receipt
    ? STATUS_MAP[receipt.status] || { label: receipt.status, color: "bg-surface-hover text-foreground border-border" }
    : null;

  return (
    <div className="max-w-2xl mx-auto px-4 md:px-8 py-8 md:py-12 space-y-6">
      <div>
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-sm text-muted hover:text-primary mb-3 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" /> Kembali ke Beranda
        </Link>
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-xl bg-primary-light border border-primary/25 flex items-center justify-center shrink-0">
            <FileText className="w-5 h-5 text-primary" />
          </div>
          <div>
            <h1 className="text-2xl md:text-3xl font-bold font-display text-foreground">
              Cek Status Nota &amp; Servis
            </h1>
            <p className="text-sm text-muted">
              Tanpa perlu login atau buat akun — cukup masukkan Kode Nota dan 4 angka terakhir No. WhatsApp Anda.
            </p>
          </div>
        </div>
      </div>

      <form onSubmit={handleLookup} className="classic-card p-5 md:p-6 space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="text-xs font-bold text-muted block mb-1.5">
              Kode Nota / Pre-Order
            </label>
            <div className="relative">
              <FileText className="w-4 h-4 text-muted absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={code}
                onChange={(e) => setCode(e.target.value)}
                placeholder="Contoh: BUM-20261228-1234"
                className="classic-input pl-9 font-mono uppercase"
                required
              />
            </div>
          </div>

          <div>
            <label className="text-xs font-bold text-muted block mb-1.5">
              4 Angka Terakhir No. WhatsApp
            </label>
            <div className="relative">
              <Phone className="w-4 h-4 text-muted absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="tel"
                maxLength={4}
                value={phoneLast4}
                onChange={(e) => setPhoneLast4(e.target.value.replace(/\D/g, "").slice(0, 4))}
                placeholder="Contoh: 7890"
                className="classic-input pl-9 font-mono tracking-widest"
                required
              />
            </div>
          </div>
        </div>

        {error && (
          <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-semibold flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <button
          type="submit"
          disabled={loading}
          className="btn-primary w-full py-3 text-sm font-bold inline-flex items-center justify-center gap-2 cursor-pointer"
        >
          {loading ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              <span>Mencari Nota...</span>
            </>
          ) : (
            <>
              <Search className="w-4 h-4" />
              <span>Periksa Status Nota</span>
            </>
          )}
        </button>
      </form>

      {receipt && (
        <div className="classic-card p-5 md:p-6 space-y-5 border-2 border-primary/30">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-4">
            <div>
              <span className="text-[11px] font-bold uppercase tracking-wider text-muted block">
                Nota Resmi Bengkel
              </span>
              <h2 className="font-mono font-black text-xl text-primary">
                {receipt.code}
              </h2>
              <p className="text-xs text-muted mt-0.5">
                Pemilik: <strong>{receipt.customerInitial}</strong> •{" "}
                {new Date(receipt.createdAt).toLocaleDateString("id-ID", {
                  day: "2-digit",
                  month: "short",
                  year: "numeric",
                })}
              </p>
            </div>
            {statusInfo && (
              <span className={`px-3 py-1.5 rounded-full border text-xs font-bold inline-flex items-center gap-1.5 ${statusInfo.color}`}>
                {receipt.status === "completed" ? (
                  <CheckCircle2 className="w-3.5 h-3.5" />
                ) : (
                  <Clock className="w-3.5 h-3.5" />
                )}
                {statusInfo.label}
              </span>
            )}
          </div>

          {(receipt.vehicleInfo || receipt.mechanicName) && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              {receipt.vehicleInfo && (
                <div className="p-3 rounded-xl bg-surface-hover border border-border flex items-center gap-2">
                  <Bike className="w-4 h-4 text-primary shrink-0" />
                  <div>
                    <span className="text-muted block">Kendaraan</span>
                    <span className="font-bold text-foreground">{receipt.vehicleInfo}</span>
                  </div>
                </div>
              )}
              {receipt.mechanicName && (
                <div className="p-3 rounded-xl bg-surface-hover border border-border flex items-center gap-2">
                  <Wrench className="w-4 h-4 text-primary shrink-0" />
                  <div>
                    <span className="text-muted block">Mekanik / Penanganan</span>
                    <span className="font-bold text-foreground">{receipt.mechanicName}</span>
                  </div>
                </div>
              )}
            </div>
          )}

          {receipt.items?.length > 0 && (
            <div className="space-y-2">
              <span className="text-xs font-bold uppercase tracking-wider text-muted block">
                Rincian Produk
              </span>
              <div className="divide-y divide-border rounded-xl border border-border overflow-hidden">
                {receipt.items.map((it: any, idx: number) => (
                  <div key={idx} className="px-4 py-2.5 flex items-center justify-between text-xs bg-surface">
                    <span className="font-medium text-foreground">
                      {it.name} <span className="text-muted">× {it.quantity}</span>
                    </span>
                    <span className="font-bold text-foreground tabular-nums">
                      {formatRupiah(it.unitPrice * it.quantity)}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {receipt.services?.length > 0 && (
            <div className="space-y-2">
              <span className="text-xs font-bold uppercase tracking-wider text-muted block">
                Layanan &amp; Jasa Pasang
              </span>
              <div className="divide-y divide-border rounded-xl border border-border overflow-hidden">
                {receipt.services.map((svc: any, idx: number) => (
                  <div key={idx} className="px-4 py-2.5 flex items-center justify-between text-xs bg-surface">
                    <span className="font-medium text-foreground">{svc.name}</span>
                    <span className="font-bold text-foreground tabular-nums">{formatRupiah(svc.fee)}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="pt-3 border-t border-border flex items-center justify-between">
            <span className="text-xs font-bold uppercase text-muted">
              Total ({receipt.paymentMethod})
            </span>
            <span className="text-xl font-black text-primary font-display tabular-nums">
              {formatRupiah(receipt.total)}
            </span>
          </div>

          <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-[11px] text-emerald-800 flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>Simpan kode nota ini sebagai bukti pengecekan dan garansi servis di Bengkel Bintang Uli Motor.</span>
          </div>
        </div>
      )}
    </div>
  );
}
