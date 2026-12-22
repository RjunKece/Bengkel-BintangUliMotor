"use client";

import React, { useEffect } from "react";
import {
  X,
  Package,
  MapPin,
  Wrench,
  Clock,
  Bike,
  ShieldCheck,
  AlertTriangle,
  CheckCircle2,
  Tag,
} from "lucide-react";
import { formatRupiah } from "@/data/motorcycles";
import { getRichProductDetails } from "@/lib/productDetails";

export interface ProductDetailModalProps {
  product: any | null;
  actorRole?: "admin" | "cashier" | "customer";
  onClose: () => void;
  primaryActionLabel?: string;
  onPrimaryAction?: (product: any) => void;
}

export default function ProductDetailModal({
  product,
  actorRole = "cashier",
  onClose,
  primaryActionLabel,
  onPrimaryAction,
}: ProductDetailModalProps) {
  useEffect(() => {
    if (!product) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [product, onClose]);

  if (!product) return null;

  const rich = getRichProductDetails(product);
  const stock = Number(product.stock ?? 0);
  const minStock = Number(product.minimumStock ?? 5);
  const price = Number(product.price ?? 0);
  const catName =
    typeof product.category === "string"
      ? product.category
      : product.category?.name || "Umum";
  const isStaff = actorRole === "admin" || actorRole === "cashier";

  const stockBadge =
    stock <= 0
      ? { label: "STOK HABIS (0)", cls: "badge-red", icon: AlertTriangle }
      : stock <= minStock
      ? { label: `MENIPIS (${stock} pcs)`, cls: "badge-orange", icon: AlertTriangle }
      : { label: `TERSEDIA (${stock} pcs)`, cls: "badge-green", icon: CheckCircle2 };

  const StockIcon = stockBadge.icon;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/55 backdrop-blur-xs flex items-center justify-center p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={`Detail Barang ${product.name}`}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-2xl max-h-[90vh] bg-surface border-2 border-primary/30 rounded-3xl shadow-2xl overflow-hidden flex flex-col"
      >
        {/* Top Header */}
        <div className="p-5 md:p-6 bg-primary-light/40 border-b border-border flex items-start justify-between gap-4">
          <div className="min-w-0 space-y-1.5">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-surface border border-border text-primary inline-flex items-center gap-1">
                <Tag className="w-3 h-3" /> {catName}
              </span>
              {product.sku && (
                <span className="font-mono text-[11px] font-semibold text-muted bg-surface px-2 py-0.5 rounded border border-border">
                  SKU: {product.sku}
                </span>
              )}
              <span className={`badge text-[10px] px-2.5 py-0.5 inline-flex items-center gap-1 ${stockBadge.cls}`}>
                <StockIcon className="w-3 h-3" /> {stockBadge.label}
              </span>
            </div>
            <h2 className="font-display font-black text-xl md:text-2xl text-foreground leading-snug">
              {product.name}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl bg-surface hover:bg-surface-hover border border-border text-muted hover:text-foreground cursor-pointer shrink-0"
            aria-label="Tutup detail barang"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="p-5 md:p-6 overflow-y-auto space-y-5">
          {/* 1. BAGIAN MANANYA MOTOR? */}
          <div className={`p-4 rounded-2xl border-2 space-y-2 ${rich.areaBadgeClass}`}>
            <div className="flex items-center gap-2">
              <span className="text-xl leading-none">{rich.areaIcon}</span>
              <div>
                <span className="text-[10px] font-extrabold uppercase tracking-wider block opacity-80">
                  Bagian Mananya Motor? (Letak Pemasangan)
                </span>
                <h3 className="font-display font-black text-base">{rich.motorArea}</h3>
              </div>
            </div>
            <p className="text-xs leading-relaxed flex items-start gap-1.5 opacity-95">
              <MapPin className="w-3.5 h-3.5 shrink-0 mt-0.5" />
              <span>
                <strong>Posisi di Motor:</strong> {rich.placementDetail}
              </span>
            </p>
            <p className="text-xs leading-relaxed opacity-95">
              <strong>Fungsi Utama:</strong> {rich.functionSummary}
            </p>
          </div>

          {/* 2. INFORMASI HARGA LENGKAP */}
          <div className="p-4 rounded-2xl bg-surface-hover/60 border border-border space-y-3">
            <h4 className="text-xs font-extrabold uppercase tracking-wider text-muted">
              Informasi Harga & Nilai Barang
            </h4>

            {isStaff ? (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                <div className="p-3 rounded-xl bg-surface border border-border">
                  <span className="text-[10px] font-bold uppercase text-muted block">
                    Harga Modal / Katalog
                  </span>
                  <span className="font-display font-black text-lg text-foreground">
                    {formatRupiah(price)}
                  </span>
                </div>
                <div className="p-3 rounded-xl bg-emerald-50/70 border border-emerald-200">
                  <span className="text-[10px] font-bold uppercase text-emerald-800 block">
                    Jual Umum (+20%)
                  </span>
                  <span className="font-display font-black text-lg text-emerald-700">
                    {formatRupiah(rich.retailPriceUmum)}
                  </span>
                </div>
                <div className="p-3 rounded-xl bg-blue-50/70 border border-blue-200">
                  <span className="text-[10px] font-bold uppercase text-blue-800 block">
                    Sesama Bengkel (+10%)
                  </span>
                  <span className="font-display font-black text-lg text-blue-700">
                    {formatRupiah(rich.mitraPriceBengkel)}
                  </span>
                </div>
              </div>
            ) : (
              <div className="flex items-center justify-between p-3.5 rounded-xl bg-surface border border-primary/30">
                <div>
                  <span className="text-[10px] font-bold uppercase text-muted block">
                    Harga Resmi Bengkel
                  </span>
                  <span className="font-display font-black text-2xl text-primary">
                    {formatRupiah(price)}
                  </span>
                </div>
                <span className="badge badge-green text-xs px-3 py-1">
                  Bisa Langsung Pasang di Bengkel
                </span>
              </div>
            )}

            {isStaff && (
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted pt-1">
                <span>
                  Stok Sistem: <strong className="text-foreground">{stock} pcs</strong> (Batas Min:{" "}
                  {minStock} pcs)
                </span>
                <span>
                  Nilai Aset Rak: <strong className="text-primary">{formatRupiah(stock * price)}</strong>
                </span>
              </div>
            )}
          </div>

          {/* 3. PANDUAN SERVIS & PEMASANGAN */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs">
            <div className="p-3 rounded-xl bg-surface border border-border">
              <span className="text-[10px] font-bold uppercase text-muted flex items-center gap-1 mb-1">
                <Wrench className="w-3 h-3 text-primary" /> Tingkat Pasang
              </span>
              <span className="font-bold text-foreground">{rich.installDifficulty}</span>
            </div>
            <div className="p-3 rounded-xl bg-surface border border-border">
              <span className="text-[10px] font-bold uppercase text-muted flex items-center gap-1 mb-1">
                <Clock className="w-3 h-3 text-primary" /> Estimasi Waktu
              </span>
              <span className="font-bold text-foreground">{rich.installTime}</span>
            </div>
            <div className="p-3 rounded-xl bg-surface border border-border">
              <span className="text-[10px] font-bold uppercase text-muted flex items-center gap-1 mb-1">
                <ShieldCheck className="w-3 h-3 text-primary" /> Interval Ganti
              </span>
              <span className="font-bold text-foreground">{rich.serviceInterval}</span>
            </div>
          </div>

          {/* 4. DESKRIPSI & MOTOR YANG COCOK */}
          {product.description && (
            <div className="space-y-1">
              <h4 className="text-xs font-extrabold uppercase tracking-wider text-muted flex items-center gap-1.5">
                <Package className="w-3.5 h-3.5 text-primary" /> Deskripsi Barang
              </h4>
              <p className="text-sm text-foreground leading-relaxed">{product.description}</p>
            </div>
          )}

          <div className="space-y-2">
            <h4 className="text-xs font-extrabold uppercase tracking-wider text-muted flex items-center gap-1.5">
              <Bike className="w-3.5 h-3.5 text-primary" /> Kecocokan Motor
            </h4>
            {rich.compatibleMotors.length > 0 ? (
              <div className="flex flex-wrap gap-1.5">
                {rich.compatibleMotors.map((m, idx) => (
                  <span
                    key={idx}
                    className="px-2.5 py-1 rounded-lg bg-surface-hover border border-border text-xs font-semibold text-foreground"
                  >
                    {m.name}
                    {m.cc ? ` (${m.cc}cc)` : ""}
                  </span>
                ))}
              </div>
            ) : (
              <p className="text-xs text-muted italic">
                Universal / disesuaikan oleh mekanik saat pemasangan di Bengkel Bintang Uli Motor.
              </p>
            )}
          </div>
        </div>

        {/* Footer Actions */}
        <div className="p-4 md:p-5 border-t border-border bg-surface-hover/50 flex flex-wrap items-center justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="btn-secondary text-xs py-2.5 px-4 font-bold cursor-pointer"
          >
            Tutup
          </button>
          {onPrimaryAction && primaryActionLabel && (
            <button
              type="button"
              onClick={() => {
                onPrimaryAction(product);
                onClose();
              }}
              className="btn-primary text-xs py-2.5 px-5 font-bold cursor-pointer"
            >
              {primaryActionLabel}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
