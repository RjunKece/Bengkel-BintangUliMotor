"use client";

import React, { useState, useMemo, useCallback, useEffect, useRef } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  Search,
  Package,
  CheckCircle,
  XCircle,
  ShoppingBag,
  ShoppingCart,
  ChevronRight,
  ChevronDown,
  ArrowLeft,
  Bike,
  Settings,
  Zap,
  Wrench,
  X,
  ArrowRight,
  Star,
  SlidersHorizontal,
  RotateCcw,
  Sparkles,
  Shield,
  MessageCircle,
  Award,
  TrendingUp,
  Filter,
  Eye,
  Check,
  Clock,
  Send,
  Phone,
} from "lucide-react";
import { useCart } from "@/context/CartContext";
// Theme removed - Classic only
import {
  brands,
  motorcycles,
  getSparepartsForMotorcycle,
  formatRupiah,
  categoryIcons,
  type Brand,
  type BrandInfo,
  type Transmission,
  type Motorcycle,
  type WizardSparepart,
  type SparepartBadge,
} from "@/data/motorcycles";
import {
  getRichProductDetails,
  getProductPricingTiers,
} from "@/lib/productDetails";
import {
  readBookingPartsStorage,
  upsertBookingPartStorage,
} from "@/lib/bookingPartsStorage";
import { useRealtimePriceSync } from "@/hooks/useRealtimePriceSync";
import InteractiveBikeZoneFilter, {
  type BikeTransmissionType,
  type BikeZoneId,
  MATIC_ZONES,
  MANUAL_ZONES,
  matchesBikeZone,
} from "@/components/InteractiveBikeZoneFilter";
import {
  getCompleteCatalog,
  CATALOG_SUBCATEGORIES,
  type CatalogSparepart,
  type CatalogSubCategory,
} from "@/data/catalogSpareparts";
import SparepartIllustration from "@/components/SparepartIllustration";
import { useAuth } from "@/context/AuthContext";

const UNIVERSAL_MOTORCYCLE: Motorcycle = {
  id: "universal-motorcycle",
  name: "Semua / Sesuai Motor Anda",
  brand: "Honda" as Brand,
  transmission: "Matic",
  cc: 0,
  year: "Umum",
  tagline: "Katalog lengkap Bengkel Bintang Uli Motor",
};

/* ─── Animation Variants ──────────────────── */
const fadeUp = {
  hidden: { opacity: 0, y: 30 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: {
      delay: i * 0.07,
      type: "spring" as const,
      stiffness: 300,
      damping: 24,
    },
  }),
} as const;

/* ─── Category Gradient Backgrounds ───────── */
const categoryGradients: Record<string, string> = {
  "Oli & Pelumas": "linear-gradient(135deg, #fef3c7 0%, #fde68a 50%, #fef9ef 100%)",
  "Rem": "linear-gradient(135deg, #fee2e2 0%, #fecaca 50%, #fff5f5 100%)",
  "Ban": "linear-gradient(135deg, #e0e7ff 0%, #c7d2fe 50%, #f5f7ff 100%)",
  "Kelistrikan": "linear-gradient(135deg, #fef9c3 0%, #fde047 30%, #fffbeb 100%)",
  "Mesin": "linear-gradient(135deg, #f0fdf4 0%, #bbf7d0 50%, #f0fdf4 100%)",
  "Transmisi": "linear-gradient(135deg, #ede9fe 0%, #ddd6fe 50%, #f5f3ff 100%)",
  "Body & Eksterior": "linear-gradient(135deg, #fdf4ff 0%, #f5d0fe 50%, #faf5ff 100%)",
  "Suspensi": "linear-gradient(135deg, #ecfeff 0%, #a5f3fc 50%, #f0fdfa 100%)",
};

const stagger = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.06, delayChildren: 0.03 } },
};

const pageTransition = {
  initial: { opacity: 0, x: 40, filter: "blur(4px)" },
  animate: {
    opacity: 1,
    x: 0,
    filter: "blur(0px)",
    transition: { type: "spring" as const, stiffness: 200, damping: 28 },
  },
  exit: {
    opacity: 0,
    x: -40,
    filter: "blur(4px)",
    transition: { duration: 0.25, ease: [0.4, 0, 1, 1] as const },
  },
} as const;

/* ─── Sort types ──────────────────────────── */
type SortOption = "relevance" | "price-asc" | "price-desc" | "rating" | "name" | "effort";
const sortLabels: Record<SortOption, string> = {
  relevance: "Rekomendasi",
  "price-asc": "Harga Terendah",
  "price-desc": "Harga Tertinggi",
  rating: "Rating Tertinggi",
  name: "Nama A-Z",
  effort: "Kesulitan Pasang (Ringan → Sulit)",
};

/* ─── Badge styling & Indonesian Friendly Labels ─────── */
const badgeLabels: Record<SparepartBadge, string> = {
  OEM: "Asli Dealer",
  "BEST SELLER": "Paling Laris",
  RECOMMENDED: "Rekomendasi",
  "VALUE PICK": "Pilihan Hemat",
  NEW: "Barang Baru",
  PROMO: "Promo",
};

const badgeStyles: Record<SparepartBadge, { bg: string; text: string; border: string }> = {
  OEM: { bg: "bg-blue-50", text: "text-blue-700", border: "border-blue-200" },
  "BEST SELLER": { bg: "bg-amber-50", text: "text-amber-700", border: "border-amber-200" },
  RECOMMENDED: { bg: "bg-emerald-50", text: "text-emerald-700", border: "border-emerald-200" },
  "VALUE PICK": { bg: "bg-purple-50", text: "text-purple-700", border: "border-purple-200" },
  NEW: { bg: "bg-cyan-50", text: "text-cyan-700", border: "border-cyan-200" },
  PROMO: { bg: "bg-orange-50", text: "text-orange-700", border: "border-orange-200" },
};

/* ─── Wizard Steps ────────────────────────── */
type WizardStep = 1 | 2 | 3 | 4;
const stepLabels: Record<WizardStep, string> = {
  1: "Pilih Merek",
  2: "Transmisi",
  3: "Tipe Motor",
  4: "Sparepart",
};

/* ─── Star Rating Component ───────────────── */
function StarRating({ rating, size = "sm" }: { rating: number; size?: "sm" | "md" }) {
  const sizeClass = size === "sm" ? "w-3.5 h-3.5" : "w-4 h-4";
  return (
    <div className="flex items-center gap-1" role="img" aria-label={`Rating ${rating} dari 5 bintang`}>
      <div className="flex items-center gap-0.5">
        {[1, 2, 3, 4, 5].map((star) => (
          <Star
            key={star}
            className={`${sizeClass} ${
              star <= Math.round(rating)
                ? "fill-amber-400 text-amber-400"
                : "fill-gray-200 text-gray-200"
            }`}
          />
        ))}
      </div>
      <span className="text-[11px] text-muted font-medium ml-0.5">{rating.toFixed(1)}</span>
    </div>
  );
}

/* ─── Brand Logo Component (CSS-based, no external images) ─── */
function BrandLogo({ brand, size = "md" }: { brand: BrandInfo; size?: "sm" | "md" | "lg" }) {
  const sizeClasses = {
    sm: "w-8 h-8 text-sm",
    md: "w-14 h-14 text-xl",
    lg: "w-20 h-20 text-3xl",
  };

  return (
    <div
      className={`${sizeClasses[size]} rounded-xl flex items-center justify-center font-display font-black tracking-tight select-none`}
      style={{
        background: `linear-gradient(135deg, ${brand.color}20, ${brand.color}08)`,
        border: `1.5px solid ${brand.color}40`,
        color: brand.color,
      }}
      aria-hidden="true"
    >
      {brand.fallbackLetter}
    </div>
  );
}

/* ═══════════════════════════════════════════
   PRODUCT DETAIL MODAL
   ═══════════════════════════════════════════ */
function ProductDetailModal({
  isOpen,
  onClose,
  part,
  motorcycle,
  onBooking,
  isStaff = false,
}: {
  isOpen: boolean;
  onClose: () => void;
  part: any | null;
  motorcycle: Motorcycle | null;
  onBooking: (part: any) => void;
  isStaff?: boolean;
}) {
  const modalRef = useRef<HTMLDivElement>(null);

  // Close on Escape
  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", handleKey);
    return () => document.removeEventListener("keydown", handleKey);
  }, [isOpen, onClose]);

  // Lock body scroll
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => { document.body.style.overflow = ""; };
  }, [isOpen]);

  if (!part) return null;
  const activeMoto = motorcycle || UNIVERSAL_MOTORCYCLE;
  const rich = getRichProductDetails({
    ...part,
    price: part.basePrice ?? part.price ?? 0,
  });
  const takeawayPrice = part.takeawayPrice ?? rich.takeawayPrice;
  const installPrice = part.installPrice ?? rich.installPrice;
  const workshopPrice = part.workshopPrice ?? rich.workshopPrice;
  const priceDeltaPercent = Number(part.priceDeltaPercent || 0);
  const partForCart: WizardSparepart = { ...part, price: takeawayPrice };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="fixed inset-0 z-[100] flex items-end sm:items-center justify-center p-0 sm:p-4"
          onClick={onClose}
          id="product-detail-overlay"
          role="dialog"
          aria-modal="true"
          aria-label={`Detail produk ${part.name}`}
        >
          {/* Backdrop */}
          <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" />

          {/* Modal Content — drawer on mobile, centered on desktop */}
          <motion.div
            ref={modalRef}
            initial={{ opacity: 0, y: 60, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 40, scale: 0.97 }}
            transition={{ type: "spring", stiffness: 300, damping: 30 }}
            onClick={(e) => e.stopPropagation()}
            className="relative z-10 w-full sm:max-w-lg max-h-[90vh] sm:max-h-[85vh] rounded-t-2xl sm:rounded-2xl overflow-hidden flex flex-col bg-surface border border-border shadow-2xl"
            id="product-detail-modal"
          >
            {/* Close button */}
            <button
              onClick={onClose}
              className="absolute top-4 right-4 z-20 p-2 rounded-xl bg-surface-hover hover:bg-border text-muted hover:text-foreground transition-all cursor-pointer"
              aria-label="Tutup detail produk"
              id="product-modal-close"
            >
              <X className="w-5 h-5" />
            </button>

            {/* Scrollable Content */}
            <div className="overflow-y-auto flex-1 overscroll-contain">
              {/* Product Image Area */}
              <div
                className="relative w-full aspect-[16/10] flex items-center justify-center overflow-hidden"
                style={{
                  background: categoryGradients[part.category] || 'linear-gradient(135deg, #fef9ef 0%, #f5f0e8 100%)',
                }}
              >
                <SparepartIllustration name={part.name} category={part.category} className="w-28 h-28 drop-shadow-md" />
                {/* Badge */}
                {part.badge && badgeStyles[part.badge as SparepartBadge] && (
                  <div className={`absolute top-4 left-4 px-3 py-1.5 rounded-lg text-[11px] font-bold tracking-wider uppercase border ${badgeStyles[part.badge as SparepartBadge].bg} ${badgeStyles[part.badge as SparepartBadge].text} ${badgeStyles[part.badge as SparepartBadge].border}`}>
                    {badgeLabels[part.badge as SparepartBadge] || part.badge}
                  </div>
                )}
                {/* Compatibility badge */}
                <div className="absolute bottom-4 left-4 flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-700 text-[11px] font-bold shadow-xs">
                  <CheckCircle className="w-3.5 h-3.5 text-emerald-600" />
                  {activeMoto.id === "universal-motorcycle"
                    ? "Spesifikasi Sesuai Tipe Motor"
                    : `Dijamin 100% Pas untuk ${activeMoto.brand} ${activeMoto.name}`}
                </div>
              </div>

              {/* Details */}
              <div className="p-6 space-y-5">
                {/* Name, Alias & Brand */}
                <div className="space-y-1.5">
                  <p className="text-[11px] text-primary font-bold uppercase tracking-wider">
                    {part.brand} • {rich.subCategory}
                  </p>
                  <h3 className="font-display font-extrabold text-xl text-foreground leading-tight">{part.name}</h3>
                  {rich.aliases.length > 0 && (
                    <p className="text-xs font-semibold text-amber-800 bg-amber-50 border border-amber-200 rounded-lg px-2.5 py-1 inline-block">
                      Alias / Nama Bengkel: {rich.aliases.join(" / ")}
                    </p>
                  )}
                </div>

                {/* Rating */}
                <StarRating rating={part.rating} size="md" />

                {/* Role-Aware Price Tiers */}
                <div className="p-4 rounded-2xl bg-surface-hover/70 border border-border space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-[11px] font-extrabold uppercase tracking-wider text-muted block">
                      {isStaff
                        ? "Rincian 4 Harga Internal (Modal, Bengkel, Bawa & Pasang)"
                        : "Pilihan Harga Transparan (Bawa Pulang / Sekalian Pasang)"}
                    </span>
                    {priceDeltaPercent !== 0 && (
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-black uppercase ${
                          priceDeltaPercent < 0
                            ? "bg-emerald-100 text-emerald-800 border border-emerald-300"
                            : "bg-amber-100 text-amber-800 border border-amber-300"
                        }`}
                      >
                        {priceDeltaPercent < 0 ? `DISKON ${Math.abs(priceDeltaPercent)}%` : `Naik +${priceDeltaPercent}%`}
                      </span>
                    )}
                  </div>

                  {isStaff ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      <div className="p-3 rounded-xl bg-slate-100 border border-slate-300">
                        <span className="text-[10px] font-bold uppercase text-slate-700 block">
                          Harga Modal
                        </span>
                        <span className="font-display font-black text-base text-slate-900">
                          {formatRupiah(part.basePrice ?? part.price ?? 0)}
                        </span>
                        {part.previousBasePrice && Number(part.previousBasePrice) !== Number(part.basePrice ?? part.price ?? 0) && (
                          <span className="text-[11px] text-slate-500 line-through block">
                            {formatRupiah(Number(part.previousBasePrice))}
                          </span>
                        )}
                      </div>
                      <div className="p-3 rounded-xl bg-blue-50/80 border border-blue-200">
                        <span className="text-[10px] font-bold uppercase text-blue-800 block">
                          Bengkel (+{part.workshopPercent ?? rich.workshopPercent}%)
                        </span>
                        <span className="font-display font-black text-base text-blue-700">
                          {formatRupiah(workshopPrice)}
                        </span>
                        {part.previousWorkshopPrice && Number(part.previousWorkshopPrice) !== Number(workshopPrice) && (
                          <span className="text-[11px] text-slate-500 line-through block">
                            {formatRupiah(Number(part.previousWorkshopPrice))}
                          </span>
                        )}
                        <span className="text-[10px] text-blue-700/80 block">Sesama bengkel</span>
                      </div>
                      <div className="p-3 rounded-xl bg-amber-50/80 border border-amber-200">
                        <span className="text-[10px] font-bold uppercase text-amber-900 block">
                          Bawa (+{part.takeawayPercent ?? rich.takeawayPercent}%)
                        </span>
                        <span className="font-display font-black text-base text-amber-800">
                          {formatRupiah(takeawayPrice)}
                        </span>
                        {part.previousTakeawayPrice && Number(part.previousTakeawayPrice) !== Number(takeawayPrice) && (
                          <span className="text-[11px] text-slate-500 line-through block">
                            {formatRupiah(Number(part.previousTakeawayPrice))}
                          </span>
                        )}
                        <span className="text-[10px] text-amber-800/80 block">Bawa pulang</span>
                      </div>
                      <div className="p-3 rounded-xl bg-emerald-50 border-2 border-emerald-300">
                        <span className="text-[10px] font-bold uppercase text-emerald-900 block">
                          Pasang (+{part.installPercent ?? rich.installPercent}%)
                        </span>
                        <span className="font-display font-black text-base text-emerald-700">
                          {formatRupiah(installPrice)}
                        </span>
                        {part.previousInstallPrice && Number(part.previousInstallPrice) !== Number(installPrice) && (
                          <span className="text-[11px] text-slate-500 line-through block">
                            {formatRupiah(Number(part.previousInstallPrice))}
                          </span>
                        )}
                        <span className="text-[10px] text-emerald-800 font-semibold block">
                          Usaha: {part.effortLevel || rich.effortLevel}
                        </span>
                      </div>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      <div className="p-3.5 rounded-xl bg-amber-50/80 border border-amber-200">
                        <span className="text-[10px] font-bold uppercase text-amber-900 block">
                          Beli Bawa Pulang
                        </span>
                        <div className="flex items-baseline gap-2 flex-wrap">
                          <span className="font-display font-black text-lg text-amber-800">
                            {formatRupiah(takeawayPrice)}
                          </span>
                          {part.previousTakeawayPrice && Number(part.previousTakeawayPrice) !== Number(takeawayPrice) && (
                            <span className="text-xs text-muted line-through">
                              {formatRupiah(Number(part.previousTakeawayPrice))}
                            </span>
                          )}
                        </div>
                        <span className="text-[11px] text-amber-800/80 block mt-0.5">Ambil / pasang sendiri</span>
                      </div>
                      <div className="p-3.5 rounded-xl bg-emerald-50 border-2 border-emerald-300">
                        <span className="text-[10px] font-bold uppercase text-emerald-900 block">
                          Sekalian Pasang di Bengkel
                        </span>
                        <div className="flex items-baseline gap-2 flex-wrap">
                          <span className="font-display font-black text-lg text-emerald-700">
                            {formatRupiah(installPrice)}
                          </span>
                          {part.previousInstallPrice && Number(part.previousInstallPrice) !== Number(installPrice) && (
                            <span className="text-xs text-muted line-through">
                              {formatRupiah(Number(part.previousInstallPrice))}
                            </span>
                          )}
                        </div>
                        <span className="text-[11px] text-emerald-800 font-semibold block mt-0.5">
                          Terima beres • Garansi pasang
                        </span>
                      </div>
                    </div>
                  )}

                  {isStaff && Array.isArray(part.priceHistories) && part.priceHistories.length > 0 && (
                    <div className="pt-2 border-t border-border/70 space-y-1">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-muted block">
                        Riwayat Perubahan Harga oleh Admin
                      </span>
                      {part.priceHistories.slice(0, 3).map((h: any, idx: number) => (
                        <div key={h.id || idx} className="flex items-center justify-between text-[11px] text-muted">
                          <span>
                            {h.changePercent < 0 ? `Turun ${Math.abs(h.changePercent)}%` : `Naik +${h.changePercent}%`} •{" "}
                            {new Date(h.changedAt).toLocaleDateString("id-ID", { day: "2-digit", month: "short" })}
                          </span>
                          <span className="font-semibold text-foreground">
                            {formatRupiah(h.oldPrice)} → {formatRupiah(h.newPrice)}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}

                  <p className="text-[11px] text-muted">
                    <strong>Pengerjaan ({part.effortLevel || rich.effortLevel}):</strong> {part.effortNote || rich.effortNote}
                  </p>
                </div>

                {/* Info badges */}
                <div className="flex flex-wrap gap-2">
                  <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-bold">
                    <CheckCircle className="w-3.5 h-3.5 text-emerald-600" />
                    {part.inStock ? "Tersedia di Rak Bengkel" : "Sedang Habis (Bisa Dipesankan)"}
                  </span>
                  <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-blue-50 border border-blue-200 text-blue-700 text-xs font-bold">
                    <Shield className="w-3.5 h-3.5 text-blue-600" />
                    100% Asli & Boleh Tukar
                  </span>
                  <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-surface-hover border border-border text-muted text-xs font-medium">
                    <Package className="w-3.5 h-3.5" />
                    Kategori: {part.category}
                  </span>
                </div>

                {/* Description & Real Compatibility */}
                <div>
                  <h4 className="text-xs uppercase tracking-wider text-muted font-bold mb-2">Penjelasan Produk</h4>
                  <p className="text-sm text-foreground leading-relaxed">{part.description}</p>
                  {part?.realCompatibility && (
                    <p className="text-xs font-semibold text-primary mt-2">
                      Cocok untuk Motor: {part.realCompatibility}
                    </p>
                  )}
                </div>

                {/* Letak / Bagian Mananya Motor? */}
                {(() => {
                  return (
                    <div className={`p-4 rounded-xl border-2 space-y-1.5 ${rich.areaBadgeClass}`}>
                      <div className="flex items-center gap-2">
                        <span className="text-lg">{rich.areaIcon}</span>
                        <div>
                          <span className="text-[10px] font-extrabold uppercase tracking-wider block opacity-80">
                            Bagian Mananya Motor?
                          </span>
                          <h4 className="font-display font-black text-sm">{rich.motorArea}</h4>
                        </div>
                      </div>
                      <p className="text-xs leading-relaxed">
                        <strong>Posisi:</strong> {rich.placementDetail}
                      </p>
                      <p className="text-xs leading-relaxed">
                        <strong>Fungsi:</strong> {rich.functionSummary}
                      </p>
                      <p className="text-[11px] font-semibold pt-1">
                        ⏱️ Estimasi Pasang: {rich.installTime} ({rich.installDifficulty}) • 🛠️ {rich.serviceInterval}
                      </p>
                    </div>
                  );
                })()}

                {/* Compatibility Box */}
                <div className="p-4 rounded-xl bg-surface border-2 border-emerald-500/20">
                  <div className="flex items-center justify-between mb-1">
                    <h4 className="text-xs uppercase tracking-wider text-muted font-bold">Kecocokan Kendaraan</h4>
                    <span className="text-[10px] font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded">Anti Salah Beli</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Bike className="w-4 h-4 text-primary shrink-0" />
                    <span className="text-sm text-foreground font-bold">
                      {activeMoto.id === "universal-motorcycle"
                        ? part?.realCompatibility || "Sesuai daftar tipe motor di atas"
                        : `${activeMoto.brand} ${activeMoto.name} (${activeMoto.cc}cc, ${activeMoto.year})`}
                    </span>
                  </div>
                </div>

                {/* Layanan & Keunggulan Bengkel Bintang Uli Motor */}
                <div className="p-4 rounded-xl bg-surface-hover/70 border border-border text-xs space-y-2">
                  <span className="font-extrabold text-foreground block text-[11px] uppercase tracking-wider">
                    Jaminan Bengkel Bintang Uli Motor:
                  </span>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[11px] text-muted">
                    <div className="flex items-center gap-1.5">
                      <CheckCircle className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                      <span>100% Asli Bersegel Resmi</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                      <span>Estimasi Pasang: ~15 Menit</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <Shield className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                      <span>Garansi Boleh Tukar Toko</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <Wrench className="w-3.5 h-3.5 text-primary shrink-0" />
                      <span>Bisa Dipasang Langsung</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* CTAs (sticky bottom) */}
            <div className="p-5 border-t border-border space-y-3 bg-surface shrink-0">
              {!part.inStock ? (
                <div className="flex flex-col gap-3">
                  <div className="bg-red-50 border border-red-200 rounded-xl p-4 text-center">
                    <p className="text-red-600 font-bold mb-1">STOK RAK SEDANG HABIS</p>
                    <p className="text-xs text-foreground">Jangan khawatir, Anda bisa titip pesan ke kasir bengkel kami dan barang akan disiapkan.</p>
                  </div>
                  <button
                    onClick={async () => {
                      await fetch('/api/stock-request', {
                        method: 'POST',
                        body: JSON.stringify({ productId: part.id, productName: part.name, vehicle: activeMoto.name })
                      });
                      window.open(`https://wa.me/${process.env.NEXT_PUBLIC_WHATSAPP_BENGKEL || '6281234567890'}?text=${encodeURIComponent(`Halo Bengkel Bintang Uli Motor, saya mau titip pesan onderdil ${part.name} untuk motor ${activeMoto.name}. Apakah bisa dibantu? Terima kasih.`)}`, "_blank");
                    }}
                    className="w-full inline-flex items-center justify-center gap-2 font-bold rounded-xl px-6 py-3.5 bg-emerald-600 text-white hover:bg-emerald-500 transition-all cursor-pointer text-sm shadow-md"
                  >
                    <MessageCircle className="w-4 h-4" />
                    Titip Pesan via WhatsApp Bengkel
                  </button>
                  <button
                    onClick={() => onClose()}
                    className="w-full inline-flex items-center justify-center gap-2 font-medium rounded-xl px-6 py-3 bg-surface-hover text-foreground hover:bg-border transition-all cursor-pointer text-sm"
                  >
                    Tutup & Lihat Barang Lain
                  </button>
                </div>
              ) : (
                <div className="space-y-2.5">
                  {/* Opsi 1: Beli Bawa Pulang */}
                  <div>
                    <span className="text-[11px] font-bold text-muted block mb-1">
                      Pilihan 1: Beli Bawa Pulang ({formatRupiah(takeawayPrice)})
                    </span>
                    <DetailAddToCartButton
                      part={partForCart}
                      motorcycleName={activeMoto.id === "universal-motorcycle" ? "Sesuai Motor Pembeli" : `${activeMoto.brand} ${activeMoto.name}`}
                    />
                  </div>

                  {/* Opsi 2: Pasang di Bengkel */}
                  <div>
                    <span className="text-[11px] font-bold text-muted block mb-1">
                      Pilihan 2: Pasang di Bengkel ({formatRupiah(installPrice)} • {rich.effortLevel})
                    </span>
                    <button
                      onClick={() => {
                        onClose();
                        onBooking(part);
                      }}
                      className="w-full group inline-flex items-center justify-center gap-2 font-bold rounded-xl px-6 py-3 bg-primary-light hover:bg-primary/20 text-primary border-2 border-primary/30 transition-all cursor-pointer text-sm"
                      id={`detail-booking-${part.id}`}
                    >
                      <Wrench className="w-4 h-4" />
                      Pasang di Bengkel ({formatRupiah(installPrice)})
                      <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                    </button>
                  </div>

                  {/* Opsi 3: Tanya Mekanik WhatsApp */}
                  <button
                    onClick={() => {
                      const waPhone = process.env.NEXT_PUBLIC_WHATSAPP_BENGKEL || '6281234567890';
                      window.open(`https://wa.me/${waPhone}?text=${encodeURIComponent(`Halo Bengkel Bintang Uli Motor, saya mau tanya apakah onderdil ${part.name} cocok untuk motor saya (${activeMoto.name})?`)}`, "_blank");
                    }}
                    className="w-full inline-flex items-center justify-center gap-2 font-semibold rounded-xl px-4 py-2.5 bg-surface-hover text-emerald-700 hover:bg-emerald-50 border border-emerald-500/30 transition-all cursor-pointer text-xs"
                    id={`detail-wa-${part.id}`}
                  >
                    <MessageCircle className="w-4 h-4 text-emerald-600" />
                    Ragu cocok? Tanya Mekanik via WhatsApp (1-Klik)
                  </button>
                </div>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/* ═══════════════════════════════════════════
   BOOKING CONFIRMATION MODAL
   ═══════════════════════════════════════════ */
function BookingModal({
  isOpen,
  onClose,
  onConfirm,
  onAddAndContinue,
  part,
  motorcycle,
}: {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  onAddAndContinue: () => void;
  part: (WizardSparepart & { installPrice?: number | null; takeawayPrice?: number | null }) | null;
  motorcycle: Motorcycle | null;
}) {
  // Close on Escape
  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", handleKey);
    return () => document.removeEventListener("keydown", handleKey);
  }, [isOpen, onClose]);

  if (!part || !motorcycle) return null;

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25 }}
          className="fixed inset-0 z-[100] flex items-center justify-center p-4"
          onClick={onClose}
          id="booking-modal-overlay"
          role="dialog"
          aria-modal="true"
          aria-label="Konfirmasi booking"
        >
          <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" />

          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 10 }}
            transition={{ type: "spring", stiffness: 350, damping: 28 }}
            onClick={(e) => e.stopPropagation()}
            className="relative z-10 w-full max-w-md rounded-2xl p-6 md:p-8 bg-surface border border-border shadow-2xl"
            id="booking-modal"
          >
            <button
              onClick={onClose}
              className="absolute top-4 right-4 p-1.5 rounded-lg hover:bg-surface-hover text-muted hover:text-foreground transition-all cursor-pointer"
              id="modal-close"
              aria-label="Tutup"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex justify-center mb-5">
              <div className="w-16 h-16 rounded-2xl flex items-center justify-center bg-primary/10 border border-primary/20">
                <Wrench className="w-7 h-7 text-primary" />
              </div>
            </div>

            <h3 className="text-center font-display font-extrabold mb-2 text-lg text-foreground">
              Konfirmasi Booking
            </h3>
            <p className="text-center mb-6 text-sm text-muted">
              Kamu akan booking service dengan sparepart berikut:
            </p>

            <div className="rounded-xl p-4 mb-6 bg-surface border border-border">
              <div className="flex items-center gap-2 mb-3">
                <Bike className="shrink-0 w-4 h-4 text-primary" />
                <span className="font-semibold text-sm text-foreground">
                  {motorcycle.brand} {motorcycle.name}
                </span>
                <span className="ml-auto px-2 py-0.5 rounded-md font-medium text-[11px] bg-surface-hover text-muted border border-border">
                  {motorcycle.cc}cc
                </span>
              </div>
              <div className="mb-3 border-t border-border" />
              <div>
                <p className="font-display font-bold mb-1 text-sm text-foreground">{part.name}</p>
                <p className="mb-2 text-xs text-primary/70">{part.brand}</p>
                {(() => {
                  const pr = getProductPricingTiers(part as any);
                  const liveInstallPrice = part.installPrice ?? pr.installPrice;
                  return (
                    <div className="space-y-0.5">
                      <p className="font-display font-bold text-lg text-primary tabular-nums">
                        {formatRupiah(liveInstallPrice)}
                      </p>
                      <p className="text-[11px] font-semibold text-emerald-700">
                        Termasuk jasa pasang (+{pr.installPercent}% • Usaha Mekanik: {pr.effortLevel})
                      </p>
                    </div>
                  );
                })()}
              </div>
            </div>

            <div className="flex flex-col gap-2.5">
              <button
                onClick={onConfirm}
                className="w-full group inline-flex items-center justify-center gap-2.5 font-semibold rounded-xl px-6 py-3.5 bg-primary text-white hover:bg-primary-hover hover:shadow-[0_4px_16px_rgba(184,134,11,0.15)] text-sm transition-all duration-300 cursor-pointer"
                id="modal-confirm"
              >
                <CheckCircle className="w-4 h-4" />
                Ya, Masuk ke Daftar Pasang &amp; Jadwal Layanan
                <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
              </button>
              <button
                onClick={onAddAndContinue}
                className="w-full inline-flex items-center justify-center gap-2 font-bold rounded-xl px-5 py-2.5 bg-primary-light text-primary hover:bg-primary hover:text-white border border-primary/30 text-xs transition-all cursor-pointer"
                id="modal-add-more-parts"
              >
                + Masukkan Daftar Pasang &amp; Pilih Barang Lain
              </button>
              <button
                onClick={onClose}
                className="w-full inline-flex items-center justify-center gap-2 font-medium rounded-xl px-6 py-2.5 bg-surface-hover text-muted hover:text-foreground border border-border hover:border-primary/20 text-sm transition-all duration-300 cursor-pointer"
                id="modal-cancel"
              >
                Batal
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/* ═══════════════════════════════════════════
   MAIN SPAREPART PAGE — WIZARD
   ═══════════════════════════════════════════ */
export default function SparepartPage() {
  const router = useRouter();
  const { user } = useAuth();
  const {
    getItemCount,
    getSubtotal,
    clearCart,
    guestSessionResetNotice,
    dismissGuestSessionResetNotice,
  } = useCart();
  const cartItemCount = getItemCount();
  const cartSubtotal = getSubtotal();

  /* ── Top Mode Switch: Full Direct Catalog vs 4-Step Wizard ── */
  const [browseMode, setBrowseMode] = useState<"catalog" | "wizard">("catalog");

  /* ── Live Role-Aware Catalog from DB (/api/products) ── */
  const staticFallback = useMemo(() => getCompleteCatalog(), []);
  const [liveProducts, setLiveProducts] = useState<any[]>([]);
  const [roleView, setRoleView] = useState<string>("guest");
  const [catalogBanner, setCatalogBanner] = useState<string>("");
  const [promoOnly, setPromoOnly] = useState<boolean>(false);

  const isStaff = roleView === "admin" || roleView === "cashier";
  const isAdmin = roleView === "admin";

  const fetchLiveProducts = useCallback(() => {
    fetch("/api/products", { cache: "no-store" })
      .then((r) => r.json())
      .then((data) => {
        if (Array.isArray(data.products) && data.products.length > 0) {
          setLiveProducts(data.products);
        }
        if (data.roleView) setRoleView(data.roleView);
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    fetchLiveProducts();
  }, [fetchLiveProducts, user?.userId, user?.role]);

  useRealtimePriceSync(fetchLiveProducts, true);

  useEffect(() => {
    if (guestSessionResetNotice) {
      fetchLiveProducts();
    }
  }, [guestSessionResetNotice, fetchLiveProducts]);

  const handleAdminQuickPriceUpdate = async (productId: string, nextBasePrice: number) => {
    setCatalogBanner("");
    const res = await fetch("/api/admin/inventory", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: productId, newPrice: nextBasePrice }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || "Gagal menyimpan harga baru");
    const pct = data.changePercent || 0;
    setCatalogBanner(
      `Harga "${data.product.name}" di-update (${pct < 0 ? `Diskon ${Math.abs(pct)}%` : pct > 0 ? `Naik +${pct}%` : "Tetap"}). Harga Tamu/Pelanggan & Kasir otomatis tersinkronisasi!`
    );
    fetchLiveProducts();
  };

  /* ── Direct Catalog State ── */
  const allCatalogItems = useMemo(() => {
    if (liveProducts.length > 0) {
      return liveProducts.map((lp) => ({
        ...lp,
        category: lp.categoryName || lp.subCategory || "Sparepart Umum",
        brand: lp.sku || lp.subCategory || "Resmi Bengkel",
        price: lp.takeawayPrice,
        motorcycleIds: (lp.compatibleMotors || []).map((m: any) =>
          motorcycles.find((local) => m.name?.toLowerCase().includes(local.name.toLowerCase()))?.id || ""
        ).filter(Boolean),
        rating: 4.8,
        badge: lp.priceDeltaPercent < 0 ? ("PROMO" as const) : undefined,
      }));
    }
    return staticFallback;
  }, [liveProducts, staticFallback]);

  const [catSubCategory, setCatSubCategory] = useState<CatalogSubCategory>("Semua Jenis");
  const [catMotorcycleId, setCatMotorcycleId] = useState<string>("all");
  const [catSearchQuery, setCatSearchQuery] = useState("");
  const [catSortBy, setCatSortBy] = useState<SortOption>("relevance");
  const [bikeTransmission, setBikeTransmission] = useState<BikeTransmissionType>("matic");
  const [activeBikeZone, setActiveBikeZone] = useState<BikeZoneId>("all");

  /* ── Wizard State ── */
  const [step, setStep] = useState<WizardStep>(1);
  const [selectedBrand, setSelectedBrand] = useState<Brand | null>(null);
  const [selectedTransmission, setSelectedTransmission] = useState<Transmission | null>(null);
  const [selectedMotorcycle, setSelectedMotorcycle] = useState<Motorcycle | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("Semua");
  const [qualityFilter, setQualityFilter] = useState<"all" | "budget" | "oem" | "performance">("all");
  const [sortBy, setSortBy] = useState<SortOption>("relevance");

  /* ── Modal State ── */
  const [bookingModalOpen, setBookingModalOpen] = useState(false);
  const [bookingModalPart, setBookingModalPart] = useState<any | null>(null);
  const [detailModalOpen, setDetailModalOpen] = useState(false);
  const [detailModalPart, setDetailModalPart] = useState<any | null>(null);
  const [queuedBookingCount, setQueuedBookingCount] = useState(0);
  const [queuedToastName, setQueuedToastName] = useState("");

  useEffect(() => {
    const existing = readBookingPartsStorage(user?.userId || null);
    setQueuedBookingCount(existing.reduce((s, it) => s + it.quantity, 0));
  }, [user?.userId]);

  const effortOrder: Record<string, number> = { Ringan: 1, Sedang: 2, Sulit: 3 };

  const zoneCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    const defs = bikeTransmission === "matic" ? MATIC_ZONES : MANUAL_ZONES;
    for (const z of defs) {
      counts[z.id] = allCatalogItems.filter((p) => matchesBikeZone(p, bikeTransmission, z.id)).length;
    }
    return counts;
  }, [allCatalogItems, bikeTransmission]);

  const relatedZoneProducts = useMemo(() => {
    if (activeBikeZone === "all") return [];
    return allCatalogItems
      .filter((p) => matchesBikeZone(p, bikeTransmission, activeBikeZone))
      .slice(0, 6);
  }, [allCatalogItems, bikeTransmission, activeBikeZone]);

  const directCatalogFiltered = useMemo(() => {
    let list = [...allCatalogItems];
    if (activeBikeZone !== "all") {
      list = list.filter((p) => matchesBikeZone(p, bikeTransmission, activeBikeZone));
    }
    if (catSubCategory !== "Semua Jenis") {
      list = list.filter((p) => p.subCategory === catSubCategory);
    }
    if (promoOnly) {
      list = list.filter((p: any) => Number(p.priceDeltaPercent || 0) !== 0);
    }
    if (catMotorcycleId !== "all") {
      const targetMoto = motorcycles.find((m) => m.id === catMotorcycleId);
      list = list.filter(
        (p) =>
          p.motorcycleIds?.includes(catMotorcycleId) ||
          (targetMoto &&
            (p.realCompatibility || "")
              .toLowerCase()
              .includes(targetMoto.name.toLowerCase()))
      );
    }
    if (catSearchQuery.trim()) {
      const q = catSearchQuery.toLowerCase();
      list = list.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          (p.brand || "").toLowerCase().includes(q) ||
          (p.description || "").toLowerCase().includes(q) ||
          (p.realCompatibility || "").toLowerCase().includes(q) ||
          (p.subCategory || "").toLowerCase().includes(q) ||
          (p.aliases || []).some((a: string) => a.toLowerCase().includes(q))
      );
    }
    switch (catSortBy) {
      case "price-asc":
        list.sort((a, b) => a.takeawayPrice - b.takeawayPrice);
        break;
      case "price-desc":
        list.sort((a, b) => b.takeawayPrice - a.takeawayPrice);
        break;
      case "rating":
        list.sort((a, b) => (b.rating || 4.8) - (a.rating || 4.8));
        break;
      case "name":
        list.sort((a, b) => a.name.localeCompare(b.name));
        break;
      case "effort":
        list.sort(
          (a, b) =>
            (effortOrder[a.effortLevel] || 2) - (effortOrder[b.effortLevel] || 2) ||
            (a.installPrice || 0) - (b.installPrice || 0)
        );
        break;
      default:
        list.sort((a: any, b: any) => {
          const aChg = Math.abs(Number(a.priceDeltaPercent || 0));
          const bChg = Math.abs(Number(b.priceDeltaPercent || 0));
          if (aChg !== bChg) return bChg - aChg;
          if (a.badge && !b.badge) return -1;
          if (!a.badge && b.badge) return 1;
          return (b.rating || 4.8) - (a.rating || 4.8);
        });
    }
    return list;
  }, [allCatalogItems, activeBikeZone, bikeTransmission, catSubCategory, promoOnly, catMotorcycleId, catSearchQuery, catSortBy]);

  /* ── Derived Data ── */
  const availableMotorcycles = useMemo(() => {
    if (!selectedBrand || !selectedTransmission) return [];
    return motorcycles.filter(
      (m) => m.brand === selectedBrand && m.transmission === selectedTransmission
    );
  }, [selectedBrand, selectedTransmission]);

  const sparepartsList = useMemo(() => {
    if (!selectedMotorcycle) return [];
    let parts = getSparepartsForMotorcycle(selectedMotorcycle.id);
    if (categoryFilter !== "Semua") {
      parts = parts.filter((p) => p.category === categoryFilter);
    }
    if (qualityFilter === "budget") {
      parts = parts.filter((p) => p.badge === "VALUE PICK" || p.price <= 55000);
    } else if (qualityFilter === "oem") {
      parts = parts.filter(
        (p) =>
          p.badge === "OEM" ||
          p.brand.toLowerCase().includes("honda") ||
          p.brand.toLowerCase().includes("yamaha") ||
          p.brand.toLowerCase().includes("ahm") ||
          p.brand.toLowerCase().includes("suzuki") ||
          p.brand.toLowerCase().includes("kawasaki")
      );
    } else if (qualityFilter === "performance") {
      parts = parts.filter(
        (p) =>
          p.badge === "BEST SELLER" ||
          p.brand.toLowerCase().includes("daytona") ||
          p.brand.toLowerCase().includes("tdr") ||
          p.brand.toLowerCase().includes("motul") ||
          p.brand.toLowerCase().includes("aspira")
      );
    }
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      parts = parts.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.brand.toLowerCase().includes(q) ||
          p.description.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q)
      );
    }
    // Sort
    switch (sortBy) {
      case "price-asc":
        parts = [...parts].sort((a, b) => a.price - b.price);
        break;
      case "price-desc":
        parts = [...parts].sort((a, b) => b.price - a.price);
        break;
      case "rating":
        parts = [...parts].sort((a, b) => b.rating - a.rating);
        break;
      case "name":
        parts = [...parts].sort((a, b) => a.name.localeCompare(b.name));
        break;
      case "effort":
        parts = [...parts].sort((a, b) => {
          const pa = getProductPricingTiers(a);
          const pb = getProductPricingTiers(b);
          return (effortOrder[pa.effortLevel] || 2) - (effortOrder[pb.effortLevel] || 2) || pa.installPercent - pb.installPercent;
        });
        break;
      default: // relevance — badge items first, then rating
        parts = [...parts].sort((a, b) => {
          if (a.badge && !b.badge) return -1;
          if (!a.badge && b.badge) return 1;
          return b.rating - a.rating;
        });
    }
    return parts;
  }, [selectedMotorcycle, categoryFilter, qualityFilter, searchQuery, sortBy]);

  const sparepartCategories = useMemo(() => {
    if (!selectedMotorcycle) return [];
    const parts = getSparepartsForMotorcycle(selectedMotorcycle.id);
    return Array.from(new Set(parts.map((p) => p.category)));
  }, [selectedMotorcycle]);

  const recommendedParts = useMemo(() => {
    if (!selectedMotorcycle) return [];
    const parts = getSparepartsForMotorcycle(selectedMotorcycle.id);
    return parts
      .filter((p) => p.badge === "RECOMMENDED" || p.badge === "BEST SELLER")
      .sort((a, b) => b.rating - a.rating)
      .slice(0, 4);
  }, [selectedMotorcycle]);

  /* ── Navigation Helpers ── */
  function selectBrand(brand: Brand) {
    setSelectedBrand(brand);
    setStep(2);
  }

  function selectTransmission(transmission: Transmission) {
    setSelectedTransmission(transmission);
    setStep(3);
  }

  function selectMotorcycle(motorcycle: Motorcycle) {
    setSelectedMotorcycle(motorcycle);
    setSearchQuery("");
    setCategoryFilter("Semua");
    setQualityFilter("all");
    setSortBy("relevance");
    setStep(4);
  }

  function selectQuickMotorcycle(motorcycle: Motorcycle) {
    setSelectedBrand(motorcycle.brand);
    setSelectedTransmission(motorcycle.transmission);
    setSelectedMotorcycle(motorcycle);
    setSearchQuery("");
    setCategoryFilter("Semua");
    setQualityFilter("all");
    setSortBy("relevance");
    setStep(4);
  }

  function selectOtherMotorcycle(name: string) {
    setSelectedBrand("Lainnya" as Brand);
    setSelectedTransmission("Lainnya" as Transmission);
    setSelectedMotorcycle({
      id: "universal-motorcycle",
      name: name,
      brand: "Merek Lainnya" as Brand,
      transmission: "Matic" as Transmission,
      cc: 0,
      year: "Custom",
      tagline: "Motor Custom",
    });
    setSearchQuery("");
    setCategoryFilter("Semua");
    setQualityFilter("all");
    setSortBy("relevance");
    setStep(4);
  }

  function goBack() {
    if (step === 2) {
      setSelectedBrand(null);
      setStep(1);
    } else if (step === 3) {
      setSelectedTransmission(null);
      setStep(2);
    } else if (step === 4) {
      setSelectedMotorcycle(null);
      setSearchQuery("");
      setCategoryFilter("Semua");
      setQualityFilter("all");
      setSortBy("relevance");
      setStep(3);
    }
  }

  function resetWizard() {
    setStep(1);
    setSelectedBrand(null);
    setSelectedTransmission(null);
    setSelectedMotorcycle(null);
    setSearchQuery("");
    setCategoryFilter("Semua");
    setQualityFilter("all");
    setSortBy("relevance");
  }

  /* ── Booking Modal Handlers ── */
  const handleBookingClick = useCallback((part: CatalogSparepart | WizardSparepart) => {
    setBookingModalPart(part);
    setBookingModalOpen(true);
  }, []);

  const persistSelectedPartForService = useCallback(() => {
    if (!bookingModalPart) return null;
    const pricing = getProductPricingTiers(bookingModalPart as any);
    const installPrice = Number(bookingModalPart.installPrice ?? pricing.installPrice);
    const takeawayPrice = Number(bookingModalPart.takeawayPrice ?? pricing.takeawayPrice);
    const nextList = upsertBookingPartStorage(user?.userId || null, {
      id: String(bookingModalPart.id),
      name: bookingModalPart.name,
      brand: bookingModalPart.brand || bookingModalPart.sku || "Resmi Bengkel",
      category: bookingModalPart.category || bookingModalPart.categoryName || "Produk Bengkel",
      installPrice,
      takeawayPrice,
      quantity: 1,
    });
    setQueuedBookingCount(nextList.reduce((s, it) => s + it.quantity, 0));
    return { installPrice, takeawayPrice };
  }, [bookingModalPart, user?.userId]);

  const handleBookingConfirm = useCallback(() => {
    if (!bookingModalPart) return;
    const activeMoto =
      selectedMotorcycle ||
      (catMotorcycleId !== "all"
        ? motorcycles.find((m) => m.id === catMotorcycleId) || UNIVERSAL_MOTORCYCLE
        : UNIVERSAL_MOTORCYCLE);

    persistSelectedPartForService();

    const params = new URLSearchParams({
      fromProduct: bookingModalPart.name,
      motorcycleId: activeMoto.id,
      motorcycleName: activeMoto.name,
      brand: selectedBrand || activeMoto.brand,
      transmission: selectedTransmission || activeMoto.transmission,
    });

    setBookingModalOpen(false);
    setBookingModalPart(null);
    router.push(`/booking?${params.toString()}#daftar-produk-pasang`);
  }, [bookingModalPart, selectedMotorcycle, selectedBrand, selectedTransmission, catMotorcycleId, persistSelectedPartForService, router]);

  const handleBookingAddMore = useCallback(() => {
    if (!bookingModalPart) return;
    persistSelectedPartForService();
    setQueuedToastName(bookingModalPart.name);
    setBookingModalOpen(false);
    setBookingModalPart(null);
  }, [bookingModalPart, persistSelectedPartForService]);

  const handleBookingClose = useCallback(() => {
    setBookingModalOpen(false);
    setBookingModalPart(null);
  }, []);

  /* ── Product Detail Modal Handlers ── */
  const handleDetailClick = useCallback((part: CatalogSparepart | WizardSparepart) => {
    setDetailModalPart(part);
    setDetailModalOpen(true);
  }, []);

  const handleDetailClose = useCallback(() => {
    setDetailModalOpen(false);
    setDetailModalPart(null);
  }, []);

  /* ─── Render ─── */
  return (
    <div className="min-h-screen bg-background">
      {/* ── Page Header ── */}
      <section className="relative z-10 pt-6 pb-5 md:pb-6 border-b border-border bg-surface">
        <div className="max-w-7xl mx-auto px-5 md:px-10 lg:px-16 flex flex-col lg:flex-row lg:items-end justify-between gap-5">
          <motion.div
            initial="hidden"
            animate="visible"
            variants={stagger}
            className="max-w-3xl"
          >
            <motion.div
              variants={fadeUp}
              custom={0}
              className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full font-medium mb-3 bg-primary-light text-primary border border-primary/20 text-xs tracking-wider uppercase"
            >
              <Sparkles className="w-3.5 h-3.5" />
              Daftar Produk &amp; Layanan Bengkel
            </motion.div>

            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
              <div className="space-y-3">
                {isStaff && (
                  <div className="inline-flex flex-wrap items-center gap-2 px-3.5 py-2 rounded-xl bg-[#2C2416] text-[#FAFAF8] border border-primary/40 text-xs font-bold shadow-sm">
                    <span className="text-[#FDE68A] uppercase tracking-wider">
                      {isAdmin ? "Mode Pemilik / Admin" : "Mode Kasir Bengkel"}
                    </span>
                    <span className="text-white/40">•</span>
                    <Link
                      href={isAdmin ? "/dashboard/admin" : "/dashboard/cashier"}
                      className="inline-flex items-center gap-1 text-[#FDE68A] hover:underline"
                    >
                      <ArrowLeft className="w-3.5 h-3.5" />
                      Kembali ke {isAdmin ? "Dashboard Pemilik" : "Dashboard Kasir"}
                    </Link>
                  </div>
                )}

                {guestSessionResetNotice && (
                  <div className="p-3 rounded-xl bg-amber-50 border border-amber-300 text-amber-950 text-xs font-semibold flex items-center justify-between gap-2 max-w-2xl">
                    <span>
                      Sesi tamu diperbarui otomatis karena 15 menit tidak ada aktivitas. Keranjang &amp; harga terbaru telah disegarkan.
                    </span>
                    <button
                      type="button"
                      onClick={dismissGuestSessionResetNotice}
                      className="p-1 hover:bg-amber-200/60 rounded cursor-pointer shrink-0"
                      aria-label="Tutup pemberitahuan sesi"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                )}
              </div>
            </div>
            <motion.h1
              variants={fadeUp}
              custom={1}
              className="font-display font-extrabold leading-[1.08] tracking-tight mb-2.5 text-2xl md:text-3xl lg:text-[2.35rem]"
            >
              <span className="text-foreground">Produk &amp; Kebutuhan Motor </span>
              <span className="text-primary">Bengkel Bintang Uli Motor</span>
            </motion.h1>

            <motion.p
              variants={fadeUp}
              custom={2}
              className="text-muted text-sm leading-relaxed max-w-2xl"
            >
              Sortir langsung per jenis barang (Oli, Ban Luar, Ban Dalam, Kampas Rem, Busi, Aki, CVT, dll.) lengkap dengan <strong>Alias Bengkel</strong>, kecocokan motor sesungguhnya, serta harga transparan{" "}
              {isStaff ? (
                <span>
                  (<strong>Modal, Sesama Bengkel, Bawa Pulang, & Pasang</strong> untuk {roleView === "admin" ? "Admin" : "Karyawan/Kasir"}).
                </span>
              ) : (
                <span>
                  <strong>Beli Bawa Pulang</strong> vs <strong>Sekalian Pasang</strong> sesuai usaha mekanik.
                </span>
              )}
            </motion.p>
          </motion.div>

          {/* Toggle Mode: Katalog Lengkap vs Wizard per Motor */}
          <div className="flex gap-2 bg-surface-hover p-1.5 rounded-2xl border border-border self-start lg:self-end shrink-0">
            <button
              type="button"
              onClick={() => setBrowseMode("catalog")}
              className={`px-4 py-2.5 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer transition-all ${
                browseMode === "catalog"
                  ? "bg-primary text-white shadow-sm"
                  : "text-foreground hover:bg-surface"
              }`}
            >
              <Package className="w-4 h-4" />
              <span>Katalog Lengkap ({allCatalogItems.length})</span>
            </button>
            <button
              type="button"
              onClick={() => setBrowseMode("wizard")}
              className={`px-4 py-2.5 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer transition-all ${
                browseMode === "wizard"
                  ? "bg-primary text-white shadow-sm"
                  : "text-foreground hover:bg-surface"
              }`}
            >
              <Bike className="w-4 h-4" />
              <span>Cari per Tipe Motor</span>
            </button>
          </div>
        </div>
      </section>

      {/* ── DIRECT FULL PRODUCT CATALOG MODE ── */}
      {browseMode === "catalog" && (
        <section className="relative z-10 py-6 md:py-8">
          <div className="max-w-7xl mx-auto px-5 md:px-10 lg:px-16 space-y-6">
            {/* Direct Category Sorting Pills + Search + Motorcycle Filter */}
            <div className="classic-card p-4 md:p-5 rounded-2xl border-2 border-border space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
                <div className="md:col-span-5 relative">
                  <Search className="w-4 h-4 text-muted absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    placeholder="Cari nama barang, alias bengkel (cth: vanbelt, seher, ban dalem), atau motor..."
                    value={catSearchQuery}
                    onChange={(e) => setCatSearchQuery(e.target.value)}
                    className="w-full bg-surface border border-border rounded-xl pl-10 pr-4 py-2.5 text-xs md:text-sm text-foreground focus:outline-none focus:border-primary"
                  />
                </div>

                <div className="md:col-span-4">
                  <select
                    value={catMotorcycleId}
                    onChange={(e) => {
                      const val = e.target.value;
                      setCatMotorcycleId(val);
                      const picked = motorcycles.find((m) => m.id === val);
                      if (picked) {
                        setBikeTransmission(picked.transmission === "Manual" ? "manual" : "matic");
                      }
                    }}
                    className="w-full bg-surface border border-border rounded-xl px-3.5 py-2.5 text-xs md:text-sm font-semibold text-foreground cursor-pointer"
                  >
                    <option value="all">🏍️ Semua Tipe Motor (Lengkap)</option>
                    {motorcycles.map((m) => (
                      <option key={m.id} value={m.id}>
                        {m.brand} {m.name} ({m.transmission} • {m.cc}cc)
                      </option>
                    ))}
                  </select>
                </div>

                <div className="md:col-span-3">
                  <select
                    value={catSortBy}
                    onChange={(e) => setCatSortBy(e.target.value as SortOption)}
                    className="w-full bg-surface border border-border rounded-xl px-3.5 py-2.5 text-xs md:text-sm font-semibold text-foreground cursor-pointer"
                  >
                    {(Object.keys(sortLabels) as SortOption[]).map((opt) => (
                      <option key={opt} value={opt}>
                        Urutkan: {sortLabels[opt]}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Direct Filter per Jenis Barang (Oli, Ban Dalam, Ban Luar, dll) */}
              <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none pt-2 border-t border-border/60">
                {CATALOG_SUBCATEGORIES.map((sub) => {
                  const count =
                    sub === "Semua Jenis"
                      ? allCatalogItems.length
                      : allCatalogItems.filter((i) => i.subCategory === sub).length;
                  const active = catSubCategory === sub;
                  return (
                    <button
                      key={sub}
                      type="button"
                      onClick={() => setCatSubCategory(sub)}
                      className={`shrink-0 px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer border ${
                        active
                          ? "bg-primary text-white border-primary shadow-xs"
                          : "bg-surface hover:bg-surface-hover text-foreground border-border"
                      }`}
                    >
                      {sub} ({count})
                    </button>
                  );
                })}
              </div>

              {/* Legend Harga per Aktor + Filter Promo/Update Harga */}
              <div className="p-3 rounded-xl bg-primary-light/30 border border-primary/20 flex flex-wrap items-center justify-between gap-2 text-[11px]">
                <div className="flex flex-wrap items-center gap-3">
                  <span className="font-bold text-foreground">Keterangan Harga:</span>
                  {isStaff && (
                    <span className="font-semibold text-blue-800">
                      🏭 <strong>Bengkel</strong>: +5–10% (Khusus Mitra)
                    </span>
                  )}
                  <span className="font-semibold text-amber-800">
                    🛍️ <strong>Bawa Pulang</strong>: Beli langsung
                  </span>
                  <span className="font-semibold text-emerald-800">
                    🔧 <strong>Pasang</strong>: Termasuk usaha bongkar & pasang mekanik
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => setPromoOnly((v) => !v)}
                  className={`px-3 py-1 rounded-lg font-bold border cursor-pointer transition-colors ${
                    promoOnly
                      ? "bg-emerald-600 text-white border-emerald-600"
                      : "bg-surface text-foreground border-border hover:border-primary"
                  }`}
                >
                  🏷️ Promo / Update Harga ({allCatalogItems.filter((p: any) => Number(p.priceDeltaPercent || 0) !== 0).length})
                </button>
              </div>

              {catalogBanner && (
                <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-300 text-emerald-800 text-xs font-bold flex items-center justify-between gap-2">
                  <span>{catalogBanner}</span>
                  <button type="button" onClick={() => setCatalogBanner("")} className="cursor-pointer p-0.5">
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}

              {!isStaff && queuedBookingCount > 0 && (
                <div className="p-3 rounded-xl bg-primary-light/70 border border-primary/40 text-foreground text-xs flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div className="flex items-center gap-2 font-semibold">
                    <Wrench className="w-4 h-4 text-primary shrink-0" />
                    <span>
                      {queuedToastName ? `"${queuedToastName}" ditambahkan ke daftar pasang! ` : ""}
                      Total <strong>{queuedBookingCount} item</strong> siap dipasang di bengkel.
                    </span>
                  </div>
                  <Link
                    href="/booking#daftar-produk-pasang"
                    className="btn-primary text-xs py-1.5 px-3 font-bold inline-flex items-center gap-1.5 shrink-0"
                  >
                    <span>Lanjut ke Jadwal Layanan</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              )}
            </div>

            {/* Interactive Motor Matic vs Manual Blueprint Filter */}
            <InteractiveBikeZoneFilter
              transmission={bikeTransmission}
              onTransmissionChange={setBikeTransmission}
              activeZone={activeBikeZone}
              onZoneChange={setActiveBikeZone}
              zoneCounts={zoneCounts}
              relatedProducts={relatedZoneProducts}
              onSelectProduct={(rp) => handleDetailClick(rp)}
            />

            <div className="flex items-center justify-between text-xs text-muted">
              <span>
                Menampilkan <strong>{directCatalogFiltered.length}</strong> produk
                {catSubCategory !== "Semua Jenis" ? ` (${catSubCategory})` : ""}
              </span>
              {(catSubCategory !== "Semua Jenis" || catMotorcycleId !== "all" || catSearchQuery || activeBikeZone !== "all") && (
                <button
                  type="button"
                  onClick={() => {
                    setCatSubCategory("Semua Jenis");
                    setCatMotorcycleId("all");
                    setCatSearchQuery("");
                    setActiveBikeZone("all");
                  }}
                  className="text-primary font-bold hover:underline cursor-pointer"
                >
                  Reset Filter Katalog
                </button>
              )}
            </div>

            {directCatalogFiltered.length === 0 ? (
              <EmptyState message="Tidak ada barang yang cocok dengan pencarian atau filter motor ini." />
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 md:gap-5">
                {directCatalogFiltered.map((part, idx) => (
                  <SparepartCard
                    key={part.id}
                    part={part}
                    index={idx}
                    motorcycle={
                      catMotorcycleId !== "all"
                        ? motorcycles.find((m) => m.id === catMotorcycleId) || UNIVERSAL_MOTORCYCLE
                        : UNIVERSAL_MOTORCYCLE
                    }
                    onBookingClick={handleBookingClick}
                    onDetailClick={handleDetailClick}
                    isStaff={isStaff}
                    isAdmin={isAdmin}
                    onAdminPriceSave={handleAdminQuickPriceUpdate}
                  />
                ))}
              </div>
            )}
          </div>
        </section>
      )}

      {/* ── WIZARD STEPPER & CONTENT (ONLY IN WIZARD MODE) ── */}
      {browseMode === "wizard" && (
      <>
      {/* ── Stepper Bar ── */}
      <section
        className="relative sticky top-[var(--nav-height)] z-40 bg-surface/95 backdrop-blur-sm border-b border-border shadow-sm"
      >
        <div className="max-w-7xl mx-auto px-5 md:px-10 lg:px-16 py-3">
          <div className="flex items-center gap-2 md:gap-3">
            {/* Back button */}
            {step > 1 && (
              <motion.button
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                onClick={goBack}
                className="shrink-0 p-2 rounded-lg hover:bg-primary-light text-muted hover:text-primary transition-all cursor-pointer"
                id="wizard-back"
                aria-label="Kembali ke langkah sebelumnya"
              >
                <ArrowLeft className="w-4 h-4" />
              </motion.button>
            )}

            {/* Steps */}
            <div className="flex items-center gap-1 md:gap-2 overflow-x-auto flex-1 scrollbar-none">
              {([1, 2, 3, 4] as WizardStep[]).map((s, i) => {
                const isActive = s === step;
                const isCompleted = s < step;
                return (
                  <React.Fragment key={s}>
                    {i > 0 && (
                      <div className={`shrink-0 w-6 md:w-10 h-px ${isCompleted ? "bg-primary/40" : "bg-border"}`} />
                    )}
                    <button
                      onClick={() => {
                        if (isCompleted) {
                          if (s === 1) resetWizard();
                          else if (s === 2) { setSelectedTransmission(null); setSelectedMotorcycle(null); setStep(2); }
                          else if (s === 3) { setSelectedMotorcycle(null); setStep(3); }
                        }
                      }}
                      disabled={!isCompleted && !isActive}
                      className={`
                        shrink-0 flex items-center gap-2 px-3 py-2 rounded-lg font-medium transition-all
                        ${isCompleted ? "cursor-pointer" : isActive ? "cursor-default" : "cursor-not-allowed"}
                        ${
                          isActive
                            ? "bg-primary-light text-primary border border-primary/25 text-xs"
                            : isCompleted
                              ? "text-primary hover:bg-primary-light text-xs"
                              : "text-muted/40 text-xs"
                        }
                      `}
                      id={`step-${s}`}
                      aria-current={isActive ? "step" : undefined}
                      aria-label={`Langkah ${s}: ${stepLabels[s]}${isCompleted ? " (selesai)" : isActive ? " (aktif)" : ""}`}
                    >
                      <span
                        className={`
                          shrink-0 w-6 h-6 rounded-full flex items-center justify-center text-[11px] font-bold
                          ${
                            isActive
                              ? "bg-primary text-white"
                              : isCompleted
                                ? "bg-primary text-white"
                                : "bg-surface-hover text-muted/40"
                          }
                        `}
                      >
                        {isCompleted ? "✓" : s}
                      </span>
                      <span className="hidden sm:inline whitespace-nowrap">{stepLabels[s]}</span>
                    </button>
                  </React.Fragment>
                );
              })}
            </div>

            {/* Reset */}
            {step > 1 && (
              <button
                onClick={resetWizard}
                className="shrink-0 flex items-center gap-1.5 px-3 py-2 rounded-lg font-medium text-xs text-muted hover:text-accent hover:bg-accent-glow border border-transparent hover:border-accent/20 transition-all cursor-pointer"
                id="wizard-reset"
                aria-label="Reset semua pilihan"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Reset</span>
              </button>
            )}
          </div>

          {/* Breadcrumb summary */}
          {step > 1 && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              className="mt-2 flex items-center gap-1.5 flex-wrap text-xs text-muted"
            >
              {selectedBrand && (
                <span className="px-2 py-0.5 rounded bg-surface-hover border border-border">{selectedBrand}</span>
              )}
              {selectedTransmission && (
                <>
                  <ChevronRight className="w-3 h-3 text-muted/30" />
                  <span className="px-2 py-0.5 rounded bg-surface-hover border border-border">{selectedTransmission}</span>
                </>
              )}
              {selectedMotorcycle && (
                <>
                  <ChevronRight className="w-3 h-3 text-muted/30" />
                  <span className="px-2 py-0.5 rounded bg-primary-light text-primary font-medium border border-primary/20">{selectedMotorcycle.name}</span>
                </>
              )}
            </motion.div>
          )}
        </div>
      </section>

      {/* ── Wizard Content ── */}
      <section className="relative z-10 py-8 md:py-10">
        <div className="max-w-7xl mx-auto px-5 md:px-10 lg:px-16">
          <AnimatePresence mode="wait">
            {step === 1 && (
              <motion.div key="step-1" {...pageTransition}>
                <StepBrand
                  onSelect={selectBrand}
                  onSelectOther={selectOtherMotorcycle}
                  onSelectPopular={selectQuickMotorcycle}
                />
              </motion.div>
            )}
            {step === 2 && (
              <motion.div key="step-2" {...pageTransition}>
                <StepTransmission brand={selectedBrand!} onSelect={selectTransmission} />
              </motion.div>
            )}
            {step === 3 && (
              <motion.div key="step-3" {...pageTransition}>
                <StepMotorcycle
                  motorcycles={availableMotorcycles}
                  brand={selectedBrand!}
                  transmission={selectedTransmission!}
                  onSelect={selectMotorcycle}
                />
              </motion.div>
            )}
            {step === 4 && selectedMotorcycle && (
              <motion.div key="step-4" {...pageTransition}>
                <StepSpareparts
                  motorcycle={selectedMotorcycle}
                  spareparts={sparepartsList}
                  categories={sparepartCategories}
                  activeCategory={categoryFilter}
                  onCategoryChange={setCategoryFilter}
                  qualityFilter={qualityFilter}
                  onQualityChange={setQualityFilter}
                  searchQuery={searchQuery}
                  onSearchChange={setSearchQuery}
                  sortBy={sortBy}
                  onSortChange={setSortBy}
                  onBookingClick={handleBookingClick}
                  onDetailClick={handleDetailClick}
                  recommendedParts={recommendedParts}
                  isStaff={isStaff}
                  isAdmin={isAdmin}
                  onAdminPriceSave={handleAdminQuickPriceUpdate}
                />
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </section>
      </>
      )}

      {/* ── Floating Sticky Cart Checkout Bar (Customer & Guest only, never Staff) ── */}
      {!isStaff && cartItemCount > 0 && (
        <motion.aside
          initial={{ y: 60, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 60, opacity: 0 }}
          className="fixed bottom-4 sm:bottom-6 left-1/2 -translate-x-1/2 z-50 w-[calc(100%-1.5rem)] max-w-lg pb-[env(safe-area-inset-bottom,0px)]"
          aria-label="Keranjang Belanja Cepat"
        >
          <div className="bg-surface/95 text-foreground border-2 border-primary/45 rounded-2xl p-3 sm:p-3.5 shadow-[0_14px_38px_rgba(120,88,18,0.18)] flex items-center justify-between gap-3 backdrop-blur-md">
            <div className="flex items-center gap-3 min-w-0">
              <div className="relative w-10 h-10 rounded-xl bg-primary-light border border-primary/30 text-primary flex items-center justify-center shrink-0 shadow-xs">
                <ShoppingCart className="w-5 h-5" />
                <span className="absolute -top-1.5 -right-1.5 bg-accent text-white text-[10px] font-black w-5 h-5 rounded-full flex items-center justify-center border-2 border-surface">
                  {cartItemCount}
                </span>
              </div>
              <div className="min-w-0">
                <p className="text-xs font-bold leading-tight text-foreground truncate">
                  {cartItemCount} Produk di Keranjang
                </p>
                <p className="text-sm font-black text-primary font-display tabular-nums">
                  {formatRupiah(cartSubtotal)}
                </p>
                {!user && (
                  <p className="text-[10px] text-muted leading-none mt-0.5">
                    Sesi tamu aktif • reset otomatis jika 15 mnt diam
                  </p>
                )}
              </div>
            </div>
            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={clearCart}
                title="Kosongkan keranjang"
                aria-label="Kosongkan keranjang"
                className="p-2 rounded-xl bg-surface-hover hover:bg-red-50 text-muted hover:text-red-600 border border-border transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
              <Link
                href="/cart"
                className="btn-primary text-xs py-2 px-3.5 font-bold inline-flex items-center gap-1.5 shadow-sm cursor-pointer"
              >
                <span>Lihat Keranjang</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        </motion.aside>
      )}

      {/* ── Modals ── */}
      <ProductDetailModal
        isOpen={detailModalOpen}
        onClose={handleDetailClose}
        part={detailModalPart}
        motorcycle={
          selectedMotorcycle ||
          (catMotorcycleId !== "all"
            ? motorcycles.find((m) => m.id === catMotorcycleId) || UNIVERSAL_MOTORCYCLE
            : UNIVERSAL_MOTORCYCLE)
        }
        onBooking={handleBookingClick}
        isStaff={isStaff}
      />
      <BookingModal
        isOpen={bookingModalOpen}
        onClose={handleBookingClose}
        onConfirm={handleBookingConfirm}
        onAddAndContinue={handleBookingAddMore}
        part={bookingModalPart}
        motorcycle={
          selectedMotorcycle ||
          (catMotorcycleId !== "all"
            ? motorcycles.find((m) => m.id === catMotorcycleId) || UNIVERSAL_MOTORCYCLE
            : UNIVERSAL_MOTORCYCLE)
        }
      />
    </div>
  );
}

/* ═══════════════════════════════════════════
   STEP 1 — PILIH MEREK MOTOR
   ═══════════════════════════════════════════ */
function StepBrand({
  onSelect,
  onSelectOther,
  onSelectPopular,
}: {
  onSelect: (brand: Brand) => void;
  onSelectOther: (name: string) => void;
  onSelectPopular?: (motorcycle: Motorcycle) => void;
}) {
  const [isOther, setIsOther] = useState(false);
  const [otherName, setOtherName] = useState("");
  const [brandSearch, setBrandSearch] = useState("");
  const [selectedPreview, setSelectedPreview] = useState<Brand | null>(null);

  const popularBikeList = useMemo(() => {
    const popularIds = [
      "honda-beat",
      "honda-vario-125",
      "honda-scoopy",
      "yamaha-nmax",
      "yamaha-aerox",
      "honda-pcx-160",
    ];
    return popularIds
      .map((id) => motorcycles.find((m) => m.id === id))
      .filter(Boolean) as Motorcycle[];
  }, []);

  const filteredBrands = useMemo(() => {
    if (!brandSearch.trim()) return brands;
    const q = brandSearch.toLowerCase();
    return brands.filter(
      (b) => b.name.toLowerCase().includes(q) || b.tagline.toLowerCase().includes(q)
    );
  }, [brandSearch]);

  const handleSubmitOther = (e: React.FormEvent) => {
    e.preventDefault();
    if (otherName.trim()) {
      onSelectOther(otherName.trim());
    }
  };

  return (
    <div>
      <SectionTitle
        title="Pilih Merek Motor"
        subtitle="Pilih brand motor kamu untuk memulai pencarian sparepart"
      />

      {/* ── Jalur Cepat: Motor Paling Sering Masuk Bengkel Bapak ── */}
      <div className="mb-8 p-4 md:p-5 rounded-2xl bg-gradient-to-r from-amber-500/10 via-primary/5 to-amber-500/10 border-2 border-amber-500/30 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-2">
          <div className="flex items-center gap-2">
            <Zap className="w-5 h-5 text-amber-500 fill-amber-500" />
            <h3 className="font-display font-extrabold text-sm md:text-base text-foreground">
              ⚡ Jalur Cepat: Motor Paling Sering Masuk Bengkel
            </h3>
          </div>
          <span className="text-[11px] font-bold text-amber-700 bg-amber-100/90 dark:bg-amber-950/60 dark:text-amber-300 px-2.5 py-0.5 rounded-full w-fit">
            1-Klik Langsung Tampil Onderdil Cocok
          </span>
        </div>
        <p className="text-xs text-muted mb-3.5">
          Punya salah satu motor di bawah ini? Klik motor Anda untuk langsung melihat onderdil yang 100% pas tanpa harus memilih transmisi atau tipe lagi:
        </p>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-2.5">
          {popularBikeList.map((bike) => (
            <button
              key={bike.id}
              type="button"
              onClick={() => onSelectPopular?.(bike)}
              className="flex flex-col items-center p-3 rounded-xl bg-surface border border-border hover:border-primary hover:shadow-md hover:-translate-y-0.5 transition-all cursor-pointer group text-center"
            >
              <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center mb-1.5 group-hover:scale-110 group-hover:bg-primary/20 transition-all">
                <Bike className="w-5 h-5 text-primary" />
              </div>
              <span className="text-xs font-bold text-foreground group-hover:text-primary transition-colors line-clamp-1">
                {bike.brand} {bike.name}
              </span>
              <span className="text-[10px] text-muted">
                {bike.cc}cc • {bike.transmission}
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* Brand Search */}
      <div className="relative max-w-md mb-8">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted pointer-events-none" />
        <input
          type="text"
          placeholder="Cari merek motor..."
          value={brandSearch}
          onChange={(e) => setBrandSearch(e.target.value)}
          className="w-full bg-surface border border-border rounded-xl pl-11 pr-4 py-3 text-sm text-foreground placeholder:text-muted/50 focus:border-primary/30 focus:shadow-[0_0_15px_rgba(59,130,246,0.08)] transition-all outline-none"
          id="brand-search"
          aria-label="Cari merek motor"
        />
      </div>

      <motion.div
        className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4 md:gap-5"
        variants={stagger}
        initial="hidden"
        animate="visible"
      >
        {filteredBrands.map((brand, i) => (
          <motion.button
            key={brand.name}
            variants={fadeUp}
            custom={i}
            onClick={() => onSelect(brand.name)}
            onMouseEnter={() => setSelectedPreview(brand.name)}
            onMouseLeave={() => setSelectedPreview(null)}
            className={`
              group relative flex flex-col items-center gap-3 p-5 md:p-7 rounded-2xl cursor-pointer
              transition-all duration-300
              bg-surface border border-border
              hover:bg-surface-hover hover:border-primary/30
              hover:shadow-[0_4px_20px_rgba(184,134,11,0.12)]
              focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-background
            `}
            style={{
              transform: selectedPreview === brand.name ? "translateY(-4px)" : "translateY(0)",
            }}
            id={`brand-${brand.name.toLowerCase()}`}
            aria-label={`Pilih ${brand.name} - ${brand.tagline}`}
          >
            {/* Brand Logo */}
            <div className="transition-transform duration-300 group-hover:scale-110">
              <BrandLogo brand={brand} size="md" />
            </div>

            {/* Brand name */}
            <div className="text-center">
              <p className="font-display font-bold group-hover:text-primary transition-colors text-sm md:text-base text-foreground">
                {brand.name}
              </p>
              <p className="mt-0.5 text-[11px] text-muted">
                {brand.tagline}
              </p>
            </div>

            {/* Hover CTA */}
            <div className="absolute bottom-3 left-1/2 -translate-x-1/2 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
              <span className="text-[10px] text-primary font-semibold flex items-center gap-1">
                Pilih <ChevronRight className="w-3 h-3" />
              </span>
            </div>
          </motion.button>
        ))}

        {/* No results */}
        {filteredBrands.length === 0 && brandSearch && (
          <div className="col-span-full text-center py-10">
            <p className="text-sm text-muted">Merek &ldquo;{brandSearch}&rdquo; tidak ditemukan</p>
            <button
              onClick={() => setBrandSearch("")}
              className="mt-2 text-xs text-primary hover:text-primary-hover transition-colors cursor-pointer"
            >
              Reset pencarian
            </button>
          </div>
        )}

        {/* Merek Lainnya */}
        <motion.div
          variants={fadeUp}
          custom={brands.length}
          className="group relative flex flex-col items-center justify-center p-4 md:p-6 rounded-2xl transition-all duration-300 bg-surface border border-border hover:border-primary/20"
        >
          {!isOther ? (
            <button
              onClick={() => setIsOther(true)}
              className="w-full h-full flex flex-col items-center justify-center gap-3 cursor-pointer min-h-[120px]"
              aria-label="Pilih merek lainnya"
            >
              <div className="w-12 h-12 rounded-xl flex items-center justify-center bg-surface-hover border border-border group-hover:border-primary/30 transition-colors">
                <Search className="w-5 h-5 text-muted group-hover:text-primary transition-colors" />
              </div>
              <p className="font-display font-bold text-sm text-foreground">Merek Lainnya</p>
              <p className="text-[11px] text-muted">Ketik merek \u0026 tipe</p>
            </button>
          ) : (
            <form onSubmit={handleSubmitOther} className="w-full h-full flex flex-col items-center justify-center gap-3">
              <input
                type="text"
                autoFocus
                placeholder="Merek & Tipe Motor..."
                value={otherName}
                onChange={(e) => setOtherName(e.target.value)}
                className="w-full text-center text-sm rounded-lg p-2.5 outline-none bg-surface-hover border border-border text-foreground focus:border-primary/40 transition-all"
                aria-label="Masukkan merek dan tipe motor"
              />
              <div className="flex gap-2 w-full">
                <button
                  type="button"
                  onClick={() => { setIsOther(false); setOtherName(""); }}
                  className="flex-1 py-2 rounded-lg text-xs font-medium text-muted hover:text-foreground transition-colors cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={!otherName.trim()}
                  className="flex-1 py-2 rounded-lg text-xs font-bold bg-primary text-white hover:bg-primary-hover disabled:opacity-40 transition-colors cursor-pointer"
                >
                  Lanjut
                </button>
              </div>
            </form>
          )}
        </motion.div>
      </motion.div>
    </div>
  );
}

/* ═══════════════════════════════════════════
   STEP 2 — PILIH TRANSMISI
   ═══════════════════════════════════════════ */
function StepTransmission({
  brand,
  onSelect,
}: {
  brand: Brand;
  onSelect: (t: Transmission) => void;
}) {
  const brandInfo = brands.find((b) => b.name === brand);

  const transmissions: { type: Transmission; icon: typeof Zap; label: string; desc: string }[] = [
    {
      type: "Matic",
      icon: Zap,
      label: "Automatic",
      desc: "Scooter & skutik — twist and go",
    },
    {
      type: "Manual",
      icon: Settings,
      label: "Manual",
      desc: "Kopling manual — kontrol penuh",
    },
  ];

  return (
    <div>
      {/* Context header */}
      <div className="mb-8">
        <div className="flex items-center gap-3 mb-4">
          {brandInfo && <BrandLogo brand={brandInfo} size="sm" />}
          <div>
            <p className="text-xs text-muted uppercase tracking-wider font-semibold">Your ride</p>
            <p className="font-display font-bold text-foreground text-lg">{brand}</p>
          </div>
        </div>
        <h2 className="font-display font-extrabold text-xl md:text-2xl text-foreground mb-1">
          Pilih Jenis Transmisi
        </h2>
        <p className="text-sm text-muted">Pilih jenis transmisi motor kamu</p>
      </div>

      <motion.div
        className="grid grid-cols-1 sm:grid-cols-2 gap-5 md:gap-6 max-w-2xl"
        variants={stagger}
        initial="hidden"
        animate="visible"
      >
        {transmissions.map((t, i) => {
          const Icon = t.icon;
          return (
            <motion.button
              key={t.type}
              variants={fadeUp}
              custom={i}
              onClick={() => onSelect(t.type)}
              className="
                group flex flex-col items-center gap-4 p-8 md:p-10 rounded-2xl cursor-pointer
                transition-all duration-300
                bg-surface border border-border
                hover:bg-surface-hover hover:border-primary/30
                hover:shadow-[0_8px_40px_rgba(59,130,246,0.12)]
                focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-background
              "
              id={`transmission-${t.type.toLowerCase()}`}
              aria-label={`Pilih transmisi ${t.label}`}
            >
              <div className="w-20 h-20 md:w-24 md:h-24 rounded-2xl flex items-center justify-center transition-all duration-300 group-hover:scale-110 bg-surface-hover border border-border group-hover:border-cyan-400/30 group-hover:shadow-[0_0_30px_rgba(6,182,212,0.15)]">
                <Icon
                  className="w-8 h-8 md:w-10 md:h-10 text-primary/70 transition-colors group-hover:text-primary"
                  strokeWidth={1.5}
                />
              </div>

              <div className="text-center">
                <p className="font-display font-bold group-hover:text-primary transition-colors text-lg text-foreground">
                  {t.label}
                </p>
                <p className="mt-1.5 text-sm text-muted leading-relaxed">
                  {t.desc}
                </p>
              </div>
            </motion.button>
          );
        })}
      </motion.div>
    </div>
  );
}

/* ═══════════════════════════════════════════
   STEP 3 — PILIH TIPE MOTOR
   ═══════════════════════════════════════════ */
function StepMotorcycle({
  motorcycles: motoList,
  brand,
  transmission,
  onSelect,
}: {
  motorcycles: Motorcycle[];
  brand: Brand;
  transmission: Transmission;
  onSelect: (m: Motorcycle) => void;
}) {
  const [motoSearch, setMotoSearch] = useState("");
  const brandInfo = brands.find((b) => b.name === brand);

  const filteredMotos = useMemo(() => {
    if (!motoSearch.trim()) return motoList;
    const q = motoSearch.toLowerCase();
    return motoList.filter(
      (m) => m.name.toLowerCase().includes(q) || m.tagline.toLowerCase().includes(q)
    );
  }, [motoList, motoSearch]);

  return (
    <div>
      {/* Context header */}
      <div className="mb-6">
        <div className="flex items-center gap-3 mb-4">
          {brandInfo && <BrandLogo brand={brandInfo} size="sm" />}
          <div>
            <p className="text-xs text-muted uppercase tracking-wider font-semibold">Your ride</p>
            <p className="font-display font-bold text-foreground">
              {brand} <span className="text-muted font-normal">•</span> <span className="text-primary">{transmission}</span>
            </p>
          </div>
        </div>
        <h2 className="font-display font-extrabold text-xl md:text-2xl text-foreground mb-1">
          Pilih Tipe Motor
        </h2>
        <p className="text-sm text-muted">{motoList.length} tipe motor tersedia</p>
      </div>

      {/* Motorcycle Search */}
      {motoList.length > 4 && (
        <div className="relative max-w-md mb-6">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted pointer-events-none" />
          <input
            type="text"
            placeholder="Cari tipe motor..."
            value={motoSearch}
            onChange={(e) => setMotoSearch(e.target.value)}
            className="w-full bg-surface border border-border rounded-xl pl-11 pr-4 py-2.5 text-sm text-foreground placeholder:text-muted/50 focus:border-primary/30 focus:shadow-[0_0_12px_rgba(59,130,246,0.08)] transition-all outline-none"
            id="motorcycle-search"
            aria-label="Cari tipe motor"
          />
        </div>
      )}

      {filteredMotos.length === 0 ? (
        <EmptyState message={motoSearch ? `Tipe motor "${motoSearch}" tidak ditemukan` : "Belum ada motor untuk kombinasi ini."} />
      ) : (
        <motion.div
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 md:gap-5"
          variants={stagger}
          initial="hidden"
          animate="visible"
        >
          {filteredMotos.map((moto, i) => (
            <motion.button
              key={moto.id}
              variants={fadeUp}
              custom={i}
              onClick={() => onSelect(moto)}
              className="
                group flex flex-col p-5 rounded-2xl cursor-pointer text-left
                transition-all duration-300
                bg-surface border border-border
                hover:bg-surface-hover hover:border-primary/25
                hover:shadow-[0_8px_30px_rgba(59,130,246,0.1)]
                focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-background
              "
              id={`motorcycle-${moto.id}`}
              aria-label={`Pilih ${moto.name} - ${moto.cc}cc ${moto.year}`}
            >
              {/* Motorcycle placeholder visual */}
              <div className="w-full aspect-[4/3] rounded-xl flex flex-col items-center justify-center mb-4 overflow-hidden relative bg-gradient-to-br from-slate-800/40 to-slate-900/60 border border-border group-hover:border-primary/15 transition-colors">
                <Bike className="w-12 h-12 text-muted group-hover:text-primary/40 transition-colors" />
                <span className="absolute bottom-2 right-2 px-2 py-0.5 rounded text-[10px] font-bold bg-black/50 text-white backdrop-blur-sm border border-white/10">
                  {moto.cc}cc
                </span>
              </div>

              {/* Motor Info */}
              <div className="flex-1">
                <p className="font-display font-bold group-hover:text-primary transition-colors text-base text-foreground">
                  {moto.name}
                </p>
                <p className="mt-1 text-xs text-muted">{moto.tagline}</p>
              </div>

              {/* Year + arrow */}
              <div className="mt-3 flex items-center justify-between">
                <span className="px-2.5 py-1 rounded-md font-semibold text-[11px] bg-surface-hover text-muted border border-border">
                  {moto.year}
                </span>
                <ChevronRight className="w-4 h-4 text-primary/40 transition-transform group-hover:translate-x-1 group-hover:text-primary/70" />
              </div>
            </motion.button>
          ))}
        </motion.div>
      )}
    </div>
  );
}

/* ═══════════════════════════════════════════
   STEP 4 — SPAREPART CATALOG
   ═══════════════════════════════════════════ */
function StepSpareparts({
  motorcycle,
  spareparts,
  categories,
  activeCategory,
  onCategoryChange,
  qualityFilter,
  onQualityChange,
  searchQuery,
  onSearchChange,
  sortBy,
  onSortChange,
  onBookingClick,
  onDetailClick,
  recommendedParts,
  isStaff = false,
  isAdmin = false,
  onAdminPriceSave,
}: {
  motorcycle: Motorcycle;
  spareparts: WizardSparepart[];
  categories: string[];
  activeCategory: string;
  onCategoryChange: (cat: string) => void;
  qualityFilter: "all" | "budget" | "oem" | "performance";
  onQualityChange: (q: "all" | "budget" | "oem" | "performance") => void;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  sortBy: SortOption;
  onSortChange: (s: SortOption) => void;
  onBookingClick: (part: WizardSparepart) => void;
  onDetailClick: (part: WizardSparepart) => void;
  recommendedParts: WizardSparepart[];
  isStaff?: boolean;
  isAdmin?: boolean;
  onAdminPriceSave?: (productId: string, nextBasePrice: number) => Promise<void>;
}) {
  const [sortOpen, setSortOpen] = useState(false);
  const sortRef = useRef<HTMLDivElement>(null);

  // Close sort dropdown on outside click
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (sortRef.current && !sortRef.current.contains(e.target as Node)) {
        setSortOpen(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  return (
    <div>
      {/* Garage Context Bar */}
      <div className="mb-6 p-4 rounded-2xl bg-surface border-2 border-border flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 shadow-xs">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-primary/10 border border-primary/20 flex items-center justify-center shrink-0">
            <Bike className="w-5 h-5 text-primary" />
          </div>
          <div>
            <p className="text-[10px] uppercase tracking-wider text-muted font-bold">Garasi Motor Anda</p>
            <p className="font-display font-extrabold text-foreground text-base">
              {motorcycle.brand} {motorcycle.name}
              {motorcycle.cc > 0 && <span className="text-muted font-normal text-xs ml-1.5">{motorcycle.cc}cc • {motorcycle.year}</span>}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-50 border border-emerald-300 text-emerald-700 text-xs font-bold shadow-xs">
            <CheckCircle className="w-3.5 h-3.5 text-emerald-600" />
            100% PASTI COCOK UNTUK MOTOR INI
          </span>
        </div>
      </div>

      {/* Jaminan Bebas Salah Beli Banner */}
      <div className="mb-6 p-4 md:p-5 rounded-2xl bg-gradient-to-r from-emerald-500/10 via-primary/5 to-emerald-500/10 border-2 border-emerald-500/30 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-emerald-600 text-white flex items-center justify-center shrink-0 shadow-sm">
            <Shield className="w-5 h-5" />
          </div>
          <div>
            <p className="font-display font-black text-sm text-foreground">
              Jaminan 100% Bebas Salah Beli
            </p>
            <p className="text-muted text-xs leading-relaxed">
              Ragu apakah onderdil ini muat di motor Anda? Tenang, barang boleh ditukar langsung di Bengkel Bintang Uli Motor jika ternyata tidak cocok!
            </p>
          </div>
        </div>
        <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-600 text-white font-bold shrink-0 text-xs shadow-xs">
          <Check className="w-4 h-4" />
          <span>Garansi Tukar Toko</span>
        </div>
      </div>

      {/* Symptom Quick Filter (Pencari dari Keluhan Motor) */}
      <div className="mb-6 p-4 rounded-2xl bg-surface border border-border">
        <div className="flex items-center gap-2 mb-3">
          <Wrench className="w-4 h-4 text-primary" />
          <h4 className="font-display font-bold text-xs uppercase tracking-wider text-foreground">
            Bantu Saya: Cari Onderdil Berdasarkan Masalah Motor
          </h4>
        </div>
        <div className="flex flex-wrap gap-2">
          {[
            { label: "✨ Semua Onderdil", cat: "Semua" },
            { label: "🔊 Tarikan Awal Gredek / Bergetar", cat: "Transmisi" },
            { label: "🛑 Rem Kurang Pakem / Berdecit", cat: "Rem" },
            { label: "⚡ Starter Berat / Aki Lemah", cat: "Kelistrikan" },
            { label: "💨 Tarikan Berat & Boros Bensin", cat: "Oli & Pelumas" },
          ].map((sym) => {
            const isSelected = activeCategory === sym.cat;
            return (
              <button
                key={sym.label}
                type="button"
                onClick={() => onCategoryChange(sym.cat)}
                className={`
                  px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer border
                  ${
                    isSelected
                      ? "bg-primary text-white border-primary shadow-xs"
                      : "bg-surface-hover hover:bg-border text-foreground/80 hover:text-foreground border-border"
                  }
                `}
              >
                {sym.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Recommendations */}
      {recommendedParts.length > 0 && activeCategory === "Semua" && !searchQuery && (
        <div className="mb-8">
          <div className="flex items-center gap-2 mb-4">
            <Award className="w-4 h-4 text-amber-400" />
            <h3 className="font-display font-bold text-sm text-foreground">Rekomendasi untuk Motor Kamu</h3>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {recommendedParts.map((part) => (
              <button
                key={`rec-${part.id}`}
                onClick={() => onDetailClick(part)}
                className="group flex items-center gap-3 p-3 rounded-xl bg-gradient-to-r from-amber-500/5 to-transparent border border-amber-500/10 hover:border-amber-500/25 transition-all cursor-pointer text-left"
                aria-label={`Lihat detail ${part.name}`}
              >
                <div className="w-10 h-10 rounded-lg bg-amber-500/10 border border-amber-500/20 flex items-center justify-center shrink-0">
                  <TrendingUp className="w-4 h-4 text-amber-400" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-bold text-foreground truncate group-hover:text-primary transition-colors">{part.name}</p>
                  <p className="text-[11px] text-muted">{formatRupiah(part.price)}</p>
                </div>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Catalog Header */}
      <div className="mb-2">
        <h2 className="font-display font-extrabold text-xl md:text-2xl text-foreground">
          Sparepart <span className="text-primary">{motorcycle.name}</span>
        </h2>
      </div>

      {/* Search + Sort + Filter Controls */}
      <div className="flex flex-col gap-4 mb-6">
        {/* Search + Sort row */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
          {/* Search */}
          <div className="relative flex-1">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted pointer-events-none" />
            <input
              type="text"
              placeholder="Cari sparepart..."
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              id="sparepart-search"
              className="w-full bg-surface border border-border rounded-xl pl-10 pr-4 py-2.5 text-sm text-foreground placeholder:text-muted/50 focus:border-primary/30 focus:shadow-[0_0_12px_rgba(59,130,246,0.08)] transition-all outline-none"
              aria-label="Cari sparepart"
            />
          </div>

          {/* Sort dropdown */}
          <div ref={sortRef} className="relative shrink-0">
            <button
              onClick={() => setSortOpen(!sortOpen)}
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-surface border border-border text-sm text-muted hover:text-foreground hover:border-border transition-all cursor-pointer whitespace-nowrap"
              aria-expanded={sortOpen}
              aria-haspopup="listbox"
              aria-label="Urutkan berdasarkan"
              id="sort-button"
            >
              <SlidersHorizontal className="w-4 h-4" />
              {sortLabels[sortBy]}
              <ChevronDown className={`w-3.5 h-3.5 transition-transform ${sortOpen ? "rotate-180" : ""}`} />
            </button>
            <AnimatePresence>
              {sortOpen && (
                <motion.div
                  initial={{ opacity: 0, y: -8, scale: 0.97 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -8, scale: 0.97 }}
                  transition={{ duration: 0.15 }}
                  className="absolute right-0 top-full mt-2 w-52 py-2 rounded-xl bg-surface border-2 border-border shadow-xl z-50"
                  role="listbox"
                  aria-label="Opsi pengurutan"
                >
                  {(Object.keys(sortLabels) as SortOption[]).map((opt) => (
                    <button
                      key={opt}
                      onClick={() => { onSortChange(opt); setSortOpen(false); }}
                      className={`w-full text-left px-4 py-2 text-sm transition-colors cursor-pointer ${
                        sortBy === opt
                          ? "text-primary bg-primary/8 font-medium"
                          : "text-foreground hover:bg-surface-hover hover:text-foreground"
                      }`}
                      role="option"
                      aria-selected={sortBy === opt}
                    >
                      {sortLabels[opt]}
                    </button>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        {/* Category tabs */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none" role="tablist" aria-label="Kategori sparepart">
          {["Semua", ...categories].map((cat) => {
            const isActive = activeCategory === cat;
            return (
              <button
                key={cat}
                onClick={() => onCategoryChange(cat)}
                id={`filter-${cat.toLowerCase().replace(/\s/g, "-")}`}
                className={`
                  shrink-0 px-3.5 py-2 rounded-lg font-medium transition-all duration-200 cursor-pointer text-xs
                  ${
                    isActive
                      ? "bg-primary text-white shadow-[0_0_12px_rgba(59,130,246,0.2)]"
                      : "bg-surface text-muted hover:text-foreground border border-border hover:border-white/[0.12]"
                  }
                `}
                role="tab"
                aria-selected={isActive}
              >
                {cat}
              </button>
            );
          })}
        </div>

        {/* Taraf Anggaran & Kualitas Onderdil */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none pt-1 border-t border-border/60">
          <span className="text-[11px] font-bold text-muted uppercase tracking-wider shrink-0 flex items-center gap-1 mr-1">
            <Filter className="w-3.5 h-3.5 text-primary" /> Pilihan Taraf:
          </span>
          {[
            { id: "all", label: "Semua Kualitas", desc: "Tampilkan semua pilihan onderdil" },
            { id: "budget", label: "🟢 Pilihan Hemat", desc: "Harga ekonomis & awet harian" },
            { id: "oem", label: "🟡 Asli Dealer Pabrik (OEM)", desc: "Suku cadang resmi pabrikan motor" },
            { id: "performance", label: "🔥 Performa & Tahan Lama", desc: "Kualitas racing dan touring" },
          ].map((tier) => {
            const isSelected = qualityFilter === tier.id;
            return (
              <button
                key={tier.id}
                type="button"
                onClick={() => onQualityChange(tier.id as any)}
                className={`shrink-0 px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer border ${
                  isSelected
                    ? "bg-foreground text-background dark:bg-primary dark:text-white border-foreground dark:border-primary shadow-xs"
                    : "bg-surface hover:bg-surface-hover text-muted hover:text-foreground border-border"
                }`}
                title={tier.desc}
              >
                {tier.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Results count */}
      <p className="mb-5 text-xs text-muted">
        {spareparts.length} produk ditemukan
        {activeCategory !== "Semua" && ` dalam ${activeCategory}`}
        {qualityFilter !== "all" && ` (${qualityFilter === "budget" ? "Pilihan Hemat" : qualityFilter === "oem" ? "Asli Dealer" : "Performa"})`}
        {searchQuery && ` untuk "${searchQuery}"`}
      </p>

      {/* Sparepart Grid */}
      <AnimatePresence mode="wait">
        <motion.div
          key={`${activeCategory}-${qualityFilter}-${searchQuery}-${sortBy}`}
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 md:gap-5"
          initial="hidden"
          animate="visible"
          exit="hidden"
          variants={stagger}
        >
          {spareparts.length === 0 ? (
            <motion.div variants={fadeUp} custom={0} className="col-span-full">
              <EmptyState message="Tidak ada sparepart ditemukan untuk filter ini." />
              <div className="flex justify-center mt-4">
                <button
                  onClick={() => {
                    onCategoryChange("Semua");
                    onSearchChange("");
                  }}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-medium text-primary hover:bg-primary/10 border border-primary/20 transition-all cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  Reset Filter
                </button>
              </div>
            </motion.div>
          ) : (
            spareparts.map((part, index) => (
              <SparepartCard
                key={part.id}
                part={part}
                index={index}
                motorcycle={motorcycle}
                onBookingClick={onBookingClick}
                onDetailClick={onDetailClick}
                isStaff={isStaff}
                isAdmin={isAdmin}
                onAdminPriceSave={onAdminPriceSave}
              />
            ))
          )}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

/* ═══════════════════════════════════════════
   ADD TO CART BUTTONS
   ═══════════════════════════════════════════ */
function CardAddToCartButton({ part, motorcycleName }: { part: WizardSparepart; motorcycleName: string }) {
  const { addItem, isInCart } = useCart();
  const [justAdded, setJustAdded] = useState(false);
  const inCart = isInCart(part.id);

  const handleAdd = () => {
    addItem(part, motorcycleName);
    setJustAdded(true);
    setTimeout(() => setJustAdded(false), 1500);
  };

  if (!part.inStock) {
    return (
      <span className="w-full inline-flex items-center justify-center gap-1.5 font-medium rounded-lg px-3 py-2 bg-surface text-muted border border-border text-[11px] cursor-not-allowed">
        <XCircle className="w-3.5 h-3.5" />
        Stok Habis
      </span>
    );
  }

  return (
    <button
      onClick={handleAdd}
      className={`w-full inline-flex items-center justify-center gap-1.5 font-semibold rounded-lg px-3 py-2.5 text-[11px] transition-all cursor-pointer ${
        justAdded
          ? "bg-emerald-50 text-emerald-600 border border-emerald-200"
          : inCart
            ? "bg-primary/10 text-primary border border-primary/25 hover:bg-primary/20"
            : "bg-primary text-white hover:bg-primary-hover border border-primary shadow-[0_2px_8px_rgba(184,134,11,0.15)]"
      }`}
      id={`add-cart-${part.id}`}
      aria-label={`Tambah ${part.name} ke keranjang`}
    >
      {justAdded ? (
        <>
          <Check className="w-3.5 h-3.5" />
          Ditambahkan!
        </>
      ) : inCart ? (
        <>
          <ShoppingCart className="w-3.5 h-3.5" />
          Tambah Lagi
        </>
      ) : (
        <>
          <ShoppingCart className="w-3.5 h-3.5" />
          Tambah ke Keranjang
        </>
      )}
    </button>
  );
}

function DetailAddToCartButton({ part, motorcycleName }: { part: WizardSparepart; motorcycleName: string }) {
  const { addItem, isInCart } = useCart();
  const [justAdded, setJustAdded] = useState(false);
  const inCart = isInCart(part.id);

  const handleAdd = () => {
    addItem(part, motorcycleName);
    setJustAdded(true);
    setTimeout(() => setJustAdded(false), 1500);
  };

  return (
    <button
      onClick={handleAdd}
      className={`w-full group inline-flex items-center justify-center gap-2.5 font-semibold rounded-xl px-6 py-3.5 transition-all duration-300 cursor-pointer text-sm ${
        justAdded
          ? "bg-emerald-50 text-emerald-600 border border-emerald-200"
          : "bg-primary text-white hover:bg-primary-hover hover:shadow-[0_4px_16px_rgba(184,134,11,0.15)] "
      }`}
      id={`detail-add-cart-${part.id}`}
    >
      {justAdded ? (
        <>
          <Check className="w-4 h-4" />
          Berhasil Ditambahkan!
        </>
      ) : (
        <>
          <ShoppingCart className="w-4 h-4" />
          {inCart ? "Tambah Lagi ke Keranjang" : "Tambah ke Keranjang"}
          <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
        </>
      )}
    </button>
  );
}

/* ═══════════════════════════════════════════
   SPAREPART CARD
   ═══════════════════════════════════════════ */
function SparepartCard({
  part,
  index,
  motorcycle,
  onBookingClick,
  onDetailClick,
  isStaff = false,
  isAdmin = false,
  onAdminPriceSave,
}: {
  part: any;
  index: number;
  motorcycle: Motorcycle;
  onBookingClick: (part: any) => void;
  onDetailClick: (part: any) => void;
  isStaff?: boolean;
  isAdmin?: boolean;
  onAdminPriceSave?: (productId: string, nextBasePrice: number) => Promise<void>;
}) {
  const [editingPrice, setEditingPrice] = useState(false);
  const [draftBasePrice, setDraftBasePrice] = useState<string>(
    String(part.basePrice ?? part.price ?? 0)
  );
  const [savingPrice, setSavingPrice] = useState(false);

  const pricing = getRichProductDetails({
    ...part,
    price: part.basePrice ?? part.price ?? 0,
  });
  const takeawayPrice = part.takeawayPrice ?? pricing.takeawayPrice;
  const installPrice = part.installPrice ?? pricing.installPrice;
  const workshopPrice = part.workshopPrice ?? pricing.workshopPrice;
  const priceDeltaPercent = Number(part.priceDeltaPercent || 0);
  const partForCart: WizardSparepart = { ...part, price: takeawayPrice };

  const effortCls =
    pricing.effortLevel === "Sulit"
      ? "bg-red-50 text-red-700 border-red-200"
      : pricing.effortLevel === "Sedang"
      ? "bg-amber-50 text-amber-800 border-amber-200"
      : "bg-emerald-50 text-emerald-700 border-emerald-200";

  const handleSaveCardPrice = async () => {
    if (!onAdminPriceSave) return;
    const val = Math.max(500, Math.round(parseFloat(draftBasePrice) || 0));
    setSavingPrice(true);
    try {
      await onAdminPriceSave(part.id, val);
      setEditingPrice(false);
    } finally {
      setSavingPrice(false);
    }
  };

  return (
    <motion.div
      variants={fadeUp}
      custom={index}
      className="
        group rounded-2xl overflow-hidden flex flex-col transition-all duration-300
        bg-surface border border-border
        hover:bg-surface-hover hover:border-primary/25
        hover:shadow-[0_6px_20px_rgba(184,134,11,0.10)]
      "
    >
      {/* Product Image Area */}
      <div
        className="relative w-full aspect-[16/10] flex items-center justify-center cursor-pointer overflow-hidden"
        onClick={() => onDetailClick(part)}
        style={{
          background: categoryGradients[part.category] || 'linear-gradient(135deg, #fef9ef 0%, #f5f0e8 100%)',
        }}
      >
        <SparepartIllustration
          name={part.name}
          category={part.category}
          className="w-20 h-20 group-hover:scale-110 transition-transform duration-500 drop-shadow-sm"
        />

        {/* Discount / Price Change Ribbon or Badge */}
        {priceDeltaPercent < 0 ? (
          <div className="absolute top-2.5 left-2.5 px-2.5 py-0.5 rounded-md text-[10px] font-black tracking-wide uppercase border bg-emerald-600 text-white border-emerald-700 shadow-xs">
            🏷️ DISKON {Math.abs(priceDeltaPercent)}%
          </div>
        ) : priceDeltaPercent > 0 ? (
          <div className="absolute top-2.5 left-2.5 px-2.5 py-0.5 rounded-md text-[10px] font-black tracking-wide uppercase border bg-amber-500 text-white border-amber-600 shadow-xs">
            📈 NAIK +{priceDeltaPercent}%
          </div>
        ) : part.badge ? (
          <div className={`absolute top-2.5 left-2.5 px-2.5 py-0.5 rounded-md text-[10px] font-bold tracking-wide uppercase border ${badgeStyles[part.badge as SparepartBadge]?.bg || "bg-amber-50"} ${badgeStyles[part.badge as SparepartBadge]?.text || "text-amber-800"} ${badgeStyles[part.badge as SparepartBadge]?.border || "border-amber-200"}`}>
            {badgeLabels[part.badge as SparepartBadge] || part.badge}
          </div>
        ) : null}

        {/* Effort / Kesulitan badge */}
        <div className={`absolute top-2.5 right-2.5 px-2 py-0.5 rounded-md text-[10px] font-bold border ${effortCls}`}>
          Pasang: {pricing.effortLevel}
        </div>

        {/* Compatibility */}
        <div className="absolute bottom-2 left-2 flex items-center gap-1 px-2 py-0.5 rounded-md bg-emerald-50/95 border border-emerald-300 text-emerald-700 text-[10px] font-bold shadow-xs">
          <CheckCircle className="w-3 h-3 text-emerald-600" />
          {motorcycle.id === "universal-motorcycle" ? pricing.subCategory : `Cocok: ${motorcycle.name}`}
        </div>

        {/* View Detail overlay */}
        <div className="absolute inset-0 bg-black/0 group-hover:bg-black/5 transition-colors flex items-center justify-center opacity-0 group-hover:opacity-100">
          <span className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-surface/90 backdrop-blur-sm text-foreground text-xs font-medium border border-border shadow-sm">
            <Eye className="w-3.5 h-3.5" />
            Lihat Detail
          </span>
        </div>
      </div>

      {/* Card Content */}
      <div className="flex-1 p-4 flex flex-col gap-2">
        {/* Category + Stock */}
        <div className="flex items-center justify-between gap-1">
          <span className="font-medium px-2 py-0.5 rounded text-[10px] tracking-wider uppercase text-muted bg-surface-hover border border-border truncate">
            {pricing.subCategory}
          </span>
          {part.inStock ? (
            part.lowStockWarning ? (
              <span className="flex items-center gap-1 font-bold text-[10px] text-amber-800 bg-amber-50 border border-amber-200 px-2 py-0.5 rounded shrink-0">
                ⚠️ Sisa Sedikit • Chat WA
              </span>
            ) : (
              <span className="flex items-center gap-1 font-bold text-[10px] text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded shrink-0">
                <CheckCircle className="w-3 h-3 text-emerald-600" />
                Ada di Rak
              </span>
            )
          ) : (
            <span className="flex items-center gap-1 font-bold text-[10px] text-amber-600 bg-amber-50 px-2 py-0.5 rounded shrink-0">
              <XCircle className="w-3 h-3 text-amber-500" />
              Pesan Dulu
            </span>
          )}
        </div>

        {/* Product Name, Brand & Alias */}
        <div className="space-y-1">
          <button
            onClick={() => onDetailClick(part)}
            className="text-left cursor-pointer"
            aria-label={`Lihat detail ${part.name}`}
          >
            <h3 className="font-display font-bold text-sm text-foreground leading-snug group-hover:text-primary transition-colors">
              {part.name}
            </h3>
          </button>
          <p className="font-semibold text-[11px] text-primary/80">{part.brand}</p>
          {pricing.aliases.length > 0 && (
            <p className="text-[11px] font-semibold text-amber-800 bg-amber-50/90 border border-amber-200 rounded-md px-2 py-0.5 line-clamp-1">
              Alias: {pricing.aliases.join(" / ")}
            </p>
          )}
        </div>

        {/* Real Motorcycle Compatibility & Description */}
        <div className="flex-1 space-y-1">
          <p className="text-[11px] text-muted leading-relaxed line-clamp-2">
            {part.description}
          </p>
          <p className="text-[11px] font-semibold text-foreground/90 flex items-start gap-1 leading-snug">
            <Bike className="w-3.5 h-3.5 text-primary shrink-0 mt-0.5" />
            <span className="line-clamp-2">
              {part.realCompatibility ||
                (motorcycle.id === "universal-motorcycle"
                  ? pricing.compatibleMotors.map((m) => m.name).join(", ") || "Motor Harian Honda/Yamaha/Suzuki"
                  : `${motorcycle.brand} ${motorcycle.name}`)}
            </span>
          </p>
        </div>

        {/* ROLE-AWARE HARGA DI BAGIAN UJUNG CARD */}
        {!isStaff && part.askPriceViaWa ? (
          <div className="pt-2.5 border-t border-border">
            <a
              href={`https://wa.me/${process.env.NEXT_PUBLIC_WHATSAPP_BENGKEL || "6281234567890"}?text=${encodeURIComponent(
                `Halo Bengkel Bintang Uli Motor, saya ingin tanya harga resmi untuk produk: ${part.name}`
              )}`}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full py-2.5 px-3 rounded-xl bg-emerald-50 hover:bg-emerald-100 border border-emerald-300 text-emerald-800 text-xs font-bold flex items-center justify-center gap-1.5 transition-colors"
            >
              <MessageCircle className="w-3.5 h-3.5 text-emerald-700" />
              <span>Tanya Harga Resmi via WA</span>
            </a>
          </div>
        ) : (
        <div className={`pt-2.5 border-t border-border grid ${isStaff ? "grid-cols-3" : "grid-cols-2"} gap-1.5 text-center tabular-nums`}>
          {isStaff && (
            <div className="p-1.5 rounded-lg bg-blue-50/80 border border-blue-200">
              <span className="text-[9px] font-bold uppercase text-blue-800 block leading-tight">
                🏭 Bengkel
              </span>
              <span className="text-[9px] font-semibold text-blue-700 block">
                +{pricing.workshopPercent}%
              </span>
              {part.previousWorkshopPrice && (
                <span className="text-[9px] line-through text-muted block">
                  {formatRupiah(part.previousWorkshopPrice)}
                </span>
              )}
              <span className="font-display font-black text-[11px] text-blue-800 block mt-0.5">
                {formatRupiah(workshopPrice)}
              </span>
            </div>
          )}

          <div className="p-1.5 rounded-lg bg-amber-50/80 border border-amber-200">
            <span className="text-[9px] font-bold uppercase text-amber-900 block leading-tight">
              🛍️ Bawa Pulang
            </span>
            {isStaff && (
              <span className="text-[9px] font-semibold text-amber-800 block">
                +{pricing.takeawayPercent}%
              </span>
            )}
            {part.previousTakeawayPrice && (
              <span className="text-[9px] line-through text-muted block">
                {formatRupiah(part.previousTakeawayPrice)}
              </span>
            )}
            <span className="font-display font-black text-xs text-amber-900 block mt-0.5">
              {formatRupiah(takeawayPrice)}
            </span>
          </div>

          <div className="p-1.5 rounded-lg bg-emerald-50 border border-emerald-300">
            <span className="text-[9px] font-bold uppercase text-emerald-900 block leading-tight">
              🔧 Pasang ({pricing.effortLevel})
            </span>
            {isStaff && (
              <span className="text-[9px] font-semibold text-emerald-800 block">
                +{pricing.installPercent}%
              </span>
            )}
            {part.previousInstallPrice && (
              <span className="text-[9px] line-through text-muted block">
                {formatRupiah(part.previousInstallPrice)}
              </span>
            )}
            <span className="font-display font-black text-xs text-emerald-800 block mt-0.5">
              {formatRupiah(installPrice)}
            </span>
            {!isStaff && (
              <span className="text-[9px] text-emerald-800/80 block leading-tight">
                Estimasi normal
              </span>
            )}
          </div>
        </div>
        )}

        {/* Admin Price Change Log Strip on Card (Staff Only) */}
        {isStaff && (
          <div className="px-2 py-1 rounded-lg bg-surface-hover border border-border text-[10px] flex items-center justify-between gap-1">
            <span className="text-muted">
              Modal: <strong className="text-foreground">{formatRupiah(part.basePrice ?? part.price ?? 0)}</strong>
            </span>
            {priceDeltaPercent !== 0 && (
              <span className={priceDeltaPercent < 0 ? "text-emerald-700 font-bold" : "text-amber-800 font-bold"}>
                {priceDeltaPercent < 0 ? `Turun ${Math.abs(priceDeltaPercent)}%` : `Naik +${priceDeltaPercent}%`}
              </span>
            )}
          </div>
        )}

        {/* Admin Direct Quick Price Edit Drawer directly inside Catalog Card */}
        {isAdmin && onAdminPriceSave && (
          <div className="space-y-1.5">
            <button
              type="button"
              onClick={() => {
                setDraftBasePrice(String(part.basePrice ?? part.price ?? 0));
                setEditingPrice((v) => !v);
              }}
              className="w-full py-1.5 px-2.5 rounded-lg bg-primary-light hover:bg-primary hover:text-white text-primary border border-primary/30 text-[11px] font-bold cursor-pointer transition-colors"
            >
              {editingPrice ? "Tutup Edit Harga" : "✏️ Edit Harga Langsung (Admin)"}
            </button>

            {editingPrice && (
              <div className="p-2.5 rounded-xl bg-surface-hover border border-primary/30 space-y-2 text-[11px]">
                <div className="flex flex-wrap gap-1">
                  {[-10, -5].map((pct) => (
                    <button
                      key={pct}
                      type="button"
                      onClick={() =>
                        setDraftBasePrice(
                          String(Math.max(500, Math.round((part.basePrice || 0) * (1 + pct / 100))))
                        )
                      }
                      className="px-1.5 py-0.5 rounded bg-emerald-50 border border-emerald-200 text-emerald-800 font-bold cursor-pointer"
                    >
                      {pct}%
                    </button>
                  ))}
                  <button
                    type="button"
                    onClick={() =>
                      setDraftBasePrice(
                        String(Math.max(500, (parseFloat(draftBasePrice) || 0) - 5000))
                      )
                    }
                    className="px-1.5 py-0.5 rounded bg-red-50 border border-red-200 text-red-700 font-bold cursor-pointer"
                  >
                    -5rb
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setDraftBasePrice(String((parseFloat(draftBasePrice) || 0) + 5000))
                    }
                    className="px-1.5 py-0.5 rounded bg-amber-50 border border-amber-200 text-amber-800 font-bold cursor-pointer"
                  >
                    +5rb
                  </button>
                  {[5, 10].map((pct) => (
                    <button
                      key={pct}
                      type="button"
                      onClick={() =>
                        setDraftBasePrice(
                          String(Math.round((part.basePrice || 0) * (1 + pct / 100)))
                        )
                      }
                      className="px-1.5 py-0.5 rounded bg-amber-50 border border-amber-200 text-amber-900 font-bold cursor-pointer"
                    >
                      +{pct}%
                    </button>
                  ))}
                </div>

                <div className="flex items-center gap-1.5">
                  <input
                    type="number"
                    min="500"
                    value={draftBasePrice}
                    onChange={(e) => setDraftBasePrice(e.target.value)}
                    className="w-full bg-surface border border-border rounded-lg px-2 py-1 text-xs font-bold"
                  />
                  <button
                    type="button"
                    disabled={savingPrice}
                    onClick={handleSaveCardPrice}
                    className="btn-primary py-1 px-3 text-[11px] font-bold shrink-0 cursor-pointer"
                  >
                    {savingPrice ? "..." : "Simpan"}
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Actions */}
        <div className="flex flex-col gap-1.5 pt-1">
          {!isStaff && (
            <CardAddToCartButton
              part={partForCart}
              motorcycleName={
                motorcycle.id === "universal-motorcycle"
                  ? "Bawa Pulang"
                  : `${motorcycle.brand} ${motorcycle.name}`
              }
            />
          )}
          <div className="flex gap-1.5">
            <button
              onClick={() => onDetailClick(part)}
              className="flex-1 inline-flex items-center justify-center gap-1 font-medium rounded-lg px-2.5 py-2 bg-surface-hover text-foreground hover:text-primary hover:bg-primary-light border border-border hover:border-primary/20 text-[11px] transition-all cursor-pointer"
              id={`detail-btn-${part.id}`}
              aria-label={`Lihat detail ${part.name}`}
            >
              <Eye className="w-3.5 h-3.5" />
              {isStaff ? "Detail 4 Harga" : "Detail"}
            </button>
            {isStaff ? (
              <Link
                href={isAdmin ? "/dashboard/admin/inventory" : "/dashboard/cashier/pos"}
                className="flex-1 inline-flex items-center justify-center gap-1 font-semibold rounded-lg px-2.5 py-2 bg-surface-hover text-foreground hover:text-primary hover:bg-primary-light border border-border hover:border-primary/20 text-[11px] transition-all"
              >
                <Wrench className="w-3.5 h-3.5" />
                {isAdmin ? "Kelola Stok" : "Kasir POS"}
              </Link>
            ) : (
              <button
                onClick={() => onBookingClick(part)}
                className="flex-1 group/btn inline-flex items-center justify-center gap-1 font-semibold rounded-lg px-2.5 py-2 bg-surface-hover text-foreground hover:text-primary hover:bg-primary-light border border-border hover:border-primary/20 text-[11px] transition-all cursor-pointer"
                id={`booking-btn-${part.id}`}
                aria-label={`Booking service untuk ${part.name}`}
              >
                <Wrench className="w-3.5 h-3.5" />
                Pasang
              </button>
            )}
          </div>
        </div>
      </div>
    </motion.div>
  );
}

/* ═══════════════════════════════════════════
   SHARED UI COMPONENTS
   ═══════════════════════════════════════════ */
function SectionTitle({
  title,
  subtitle,
}: {
  title: string;
  subtitle: string;
}) {
  return (
    <div className="mb-8">
      <h2 className="font-display font-extrabold mb-2 text-xl md:text-2xl text-foreground">
        {title}
      </h2>
      <p className="text-sm text-muted">{subtitle}</p>
    </div>
  );
}

function EmptyState({ message }: { message: string }) {
  return (
    <div className="flex flex-col items-center justify-center py-20 text-center">
      <ShoppingBag className="mb-4 w-12 h-12 text-muted/30" />
      <p className="font-display font-bold mb-2 text-lg">Tidak ditemukan</p>
      <p className="text-muted text-sm">{message}</p>
    </div>
  );
}

/* ═══════════════════════════════════════════
   KLASIK THEME — Original simple layout
   (Preserved from existing code, untouched)
   ═══════════════════════════════════════════ */
function KlasikSparepartPage() {
  const router = useRouter();

  const [step, setStep] = useState<WizardStep>(1);
  const [selectedBrand, setSelectedBrand] = useState<Brand | null>(null);
  const [selectedTransmission, setSelectedTransmission] = useState<Transmission | null>(null);
  const [selectedMotorcycle, setSelectedMotorcycle] = useState<Motorcycle | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("Semua");
  const [modalOpen, setModalOpen] = useState(false);
  const [modalPart, setModalPart] = useState<WizardSparepart | null>(null);

  const availableMotorcycles = useMemo(() => {
    if (!selectedBrand || !selectedTransmission) return [];
    return motorcycles.filter(
      (m) => m.brand === selectedBrand && m.transmission === selectedTransmission
    );
  }, [selectedBrand, selectedTransmission]);

  const sparepartsList = useMemo(() => {
    if (!selectedMotorcycle) return [];
    let parts = getSparepartsForMotorcycle(selectedMotorcycle.id);
    if (categoryFilter !== "Semua") {
      parts = parts.filter((p) => p.category === categoryFilter);
    }
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      parts = parts.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.brand.toLowerCase().includes(q) ||
          p.description.toLowerCase().includes(q)
      );
    }
    return parts;
  }, [selectedMotorcycle, categoryFilter, searchQuery]);

  const sparepartCategories = useMemo(() => {
    if (!selectedMotorcycle) return [];
    const parts = getSparepartsForMotorcycle(selectedMotorcycle.id);
    return Array.from(new Set(parts.map((p) => p.category)));
  }, [selectedMotorcycle]);

  function selectBrand(brand: Brand) { setSelectedBrand(brand); setStep(2); }
  function selectTransmission(transmission: Transmission) { setSelectedTransmission(transmission); setStep(3); }
  function selectMotorcycle(motorcycle: Motorcycle) {
    setSelectedMotorcycle(motorcycle); setSearchQuery(""); setCategoryFilter("Semua"); setStep(4);
  }
  function selectOtherMotorcycle(name: string) {
    setSelectedBrand("Lainnya" as Brand); setSelectedTransmission("Lainnya" as Transmission);
    setSelectedMotorcycle({ id: "universal-motorcycle", name, brand: "Merek Lainnya" as Brand, transmission: "Matic" as Transmission, cc: 0, year: "Custom", tagline: "Motor Custom" });
    setSearchQuery(""); setCategoryFilter("Semua"); setStep(4);
  }
  function goBack() {
    if (step === 2) { setSelectedBrand(null); setStep(1); }
    else if (step === 3) { setSelectedTransmission(null); setStep(2); }
    else if (step === 4) { setSelectedMotorcycle(null); setSearchQuery(""); setCategoryFilter("Semua"); setStep(3); }
  }
  function resetWizard() {
    setStep(1); setSelectedBrand(null); setSelectedTransmission(null); setSelectedMotorcycle(null);
    setSearchQuery(""); setCategoryFilter("Semua");
  }

  const handleBookingClick = useCallback((part: WizardSparepart) => { setModalPart(part); setModalOpen(true); }, []);
  const handleModalConfirm = useCallback(() => {
    if (!modalPart || !selectedMotorcycle || !selectedBrand || !selectedTransmission) return;
    const params = new URLSearchParams({
      sparepartId: modalPart.id, sparepartName: modalPart.name, sparepartBrand: modalPart.brand,
      sparepartPrice: modalPart.price.toString(), sparepartCategory: modalPart.category,
      motorcycleId: selectedMotorcycle.id, motorcycleName: selectedMotorcycle.name,
      brand: selectedBrand, transmission: selectedTransmission,
    });
    setModalOpen(false); router.push(`/booking?${params.toString()}`);
  }, [modalPart, selectedMotorcycle, selectedBrand, selectedTransmission, router]);
  const handleModalClose = useCallback(() => { setModalOpen(false); setModalPart(null); }, []);

  return (
    <div className="min-h-screen">
      <section className="relative pt-10 pb-6 md:pt-14 md:pb-8">
        <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-primary/0 via-primary to-primary/0" />
        <div className="max-w-7xl mx-auto px-6 md:px-10 lg:px-16">
          <motion.div initial="hidden" animate="visible" variants={stagger} className="max-w-3xl mx-auto text-center">
            <motion.div variants={fadeUp} custom={0} className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full font-medium mb-4 bg-primary-light text-primary border-2 border-primary/20 text-sm">
              <Package className="w-4 h-4" />
              Katalog Sparepart Motor
            </motion.div>
            <motion.h1 variants={fadeUp} custom={1} className="font-display font-extrabold leading-[1.1] tracking-tight mb-3 text-3xl md:text-4xl lg:text-5xl">
              <span className="text-foreground">Cari Sparepart </span>
              <span className="text-primary">Motor Anda</span>
            </motion.h1>
            <motion.p variants={fadeUp} custom={2} className="leading-relaxed text-muted text-base md:text-lg">
              Ikuti langkah-langkah sederhana untuk menemukan sparepart yang tepat untuk motor Anda.
            </motion.p>
          </motion.div>
        </div>
      </section>

      {/* Stepper */}
      <section className="relative sticky top-[80px] z-40 bg-surface border-b-2 border-border shadow-sm">
        <div className="max-w-7xl mx-auto px-6 md:px-10 lg:px-16 py-3">
          <div className="flex items-center gap-2 md:gap-3">
            {step > 1 && (
              <motion.button initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} onClick={goBack}
                className="shrink-0 p-2 rounded-lg hover:bg-primary-light text-muted hover:text-primary border-2 border-border hover:border-primary/30 transition-all cursor-pointer"
                id="wizard-back" aria-label="Kembali">
                <ArrowLeft className="w-5 h-5" />
              </motion.button>
            )}
            <div className="flex items-center gap-1.5 md:gap-2 overflow-x-auto flex-1">
              {([1, 2, 3, 4] as WizardStep[]).map((s, i) => {
                const isActive = s === step; const isCompleted = s < step;
                return (
                  <React.Fragment key={s}>
                    {i > 0 && <ChevronRight className="shrink-0 w-4 h-4 text-muted/40" />}
                    <button
                      onClick={() => { if (isCompleted) { if (s === 1) resetWizard(); else if (s === 2) { setSelectedTransmission(null); setSelectedMotorcycle(null); setStep(2); } else if (s === 3) { setSelectedMotorcycle(null); setStep(3); } } }}
                      disabled={!isCompleted && !isActive}
                      className={`shrink-0 flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-medium transition-all ${isCompleted ? "cursor-pointer" : isActive ? "cursor-default" : "cursor-not-allowed"} ${isActive ? "bg-primary text-white text-sm font-bold" : isCompleted ? "bg-primary-light text-primary hover:bg-primary/20 text-sm font-semibold border-2 border-primary/20" : "text-muted/40 text-sm"}`}
                      id={`step-${s}`}>
                      <span className={`shrink-0 w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold ${isActive ? "bg-white text-primary" : isCompleted ? "bg-primary text-white" : "bg-surface-hover text-muted/40"}`}>
                        {isCompleted ? "✓" : s}
                      </span>
                      <span className="hidden sm:inline">{stepLabels[s]}</span>
                    </button>
                  </React.Fragment>
                );
              })}
            </div>
            {step > 1 && (
              <button onClick={resetWizard} className="shrink-0 px-3 py-1.5 rounded-lg font-medium text-sm text-muted hover:text-accent hover:bg-accent-glow border-2 border-transparent hover:border-accent/30 transition-all cursor-pointer" id="wizard-reset">Reset</button>
            )}
          </div>
          {step > 1 && (
            <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} className="mt-2 flex items-center gap-1.5 flex-wrap text-sm text-muted">
              {selectedBrand && <span className="px-2 py-0.5 rounded bg-primary-light text-primary font-semibold">{selectedBrand}</span>}
              {selectedTransmission && (<><ChevronRight className="w-3 h-3 text-muted/40" /><span className="px-2 py-0.5 rounded bg-primary-light text-primary font-semibold">{selectedTransmission}</span></>)}
              {selectedMotorcycle && (<><ChevronRight className="w-3 h-3 text-muted/40" /><span className="px-2 py-0.5 rounded bg-primary-light text-primary font-bold">{selectedMotorcycle.name}</span></>)}
            </motion.div>
          )}
        </div>
      </section>

      {/* Content */}
      <section className="py-8 md:py-12">
        <div className="max-w-7xl mx-auto px-6 md:px-10 lg:px-16">
          <AnimatePresence mode="wait">
            {step === 1 && (
              <motion.div key="k-step-1" {...pageTransition}>
                <KlasikStepBrand onSelect={selectBrand} onSelectOther={selectOtherMotorcycle} />
              </motion.div>
            )}
            {step === 2 && (
              <motion.div key="k-step-2" {...pageTransition}>
                <KlasikStepTransmission brand={selectedBrand!} onSelect={selectTransmission} />
              </motion.div>
            )}
            {step === 3 && (
              <motion.div key="k-step-3" {...pageTransition}>
                <KlasikStepMotorcycle motorcycles={availableMotorcycles} brand={selectedBrand!} transmission={selectedTransmission!} onSelect={selectMotorcycle} />
              </motion.div>
            )}
            {step === 4 && selectedMotorcycle && (
              <motion.div key="k-step-4" {...pageTransition}>
                <KlasikStepSpareparts motorcycle={selectedMotorcycle} spareparts={sparepartsList} categories={sparepartCategories} activeCategory={categoryFilter} onCategoryChange={setCategoryFilter} searchQuery={searchQuery} onSearchChange={setSearchQuery} onBookingClick={handleBookingClick} />
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </section>

      {/* Booking Modal for Klasik */}
      <AnimatePresence>
        {modalOpen && modalPart && selectedMotorcycle && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.25 }} className="fixed inset-0 z-[100] flex items-center justify-center p-4" onClick={handleModalClose} id="booking-modal-overlay">
            <div className="absolute inset-0 bg-black/50" />
            <motion.div initial={{ opacity: 0, scale: 0.85, y: 30 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.9, y: 15 }} transition={{ duration: 0.3, ease: [0.25, 0.46, 0.45, 0.94] }} onClick={(e) => e.stopPropagation()} className="relative z-10 w-full max-w-md rounded-2xl p-6 md:p-8 bg-surface border-2 border-border shadow-2xl" id="booking-modal">
              <button onClick={handleModalClose} className="absolute top-4 right-4 p-1.5 rounded-lg hover:bg-surface-hover text-muted hover:text-foreground border border-transparent hover:border-border transition-all cursor-pointer" id="modal-close" aria-label="Tutup"><X className="w-5 h-5" /></button>
              <div className="flex justify-center mb-5"><div className="w-16 h-16 rounded-2xl flex items-center justify-center bg-primary-light border-2 border-primary/30"><Wrench className="w-8 h-8 text-primary" /></div></div>
              <h3 className="text-center font-display font-extrabold mb-2 text-xl text-foreground">Konfirmasi Pemesanan Service</h3>
              <p className="text-center mb-6 text-base text-muted">Anda akan melakukan booking service dengan sparepart berikut:</p>
              <div className="rounded-xl p-4 mb-6 bg-surface-hover border-2 border-border">
                <div className="flex items-center gap-2 mb-3"><Bike className="shrink-0 w-5 h-5 text-primary" /><span className="font-semibold text-base text-foreground">{selectedMotorcycle.brand} {selectedMotorcycle.name}</span><span className="ml-auto px-2 py-0.5 rounded-md font-medium text-xs bg-primary-light text-primary border border-primary/20">{selectedMotorcycle.cc}cc</span></div>
                <div className="mb-3 border-t-2 border-border" />
                <div><p className="font-display font-bold mb-1 text-base text-foreground">{modalPart.name}</p><p className="mb-2 text-sm text-primary font-medium">{modalPart.brand}</p><p className="font-display font-bold text-xl text-primary">{formatRupiah(modalPart.price)}</p></div>
              </div>
              <div className="flex flex-col gap-3">
                <button onClick={handleModalConfirm} className="w-full group inline-flex items-center justify-center gap-2.5 font-bold rounded-xl px-6 py-4 bg-primary text-white hover:bg-primary-hover shadow-lg hover:shadow-xl text-base transition-all cursor-pointer" id="modal-confirm"><CheckCircle className="w-5 h-5" />Ya, Lanjut Booking<ArrowRight className="w-5 h-5 transition-transform group-hover:translate-x-1" /></button>
                <button onClick={handleModalClose} className="w-full inline-flex items-center justify-center gap-2 font-medium rounded-xl px-6 py-3.5 bg-surface-hover text-muted hover:text-foreground border-2 border-border hover:border-primary/20 text-base transition-all cursor-pointer" id="modal-cancel">Batal</button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/* Klasik sub-components */
function KlasikStepBrand({ onSelect, onSelectOther }: { onSelect: (b: Brand) => void; onSelectOther: (n: string) => void }) {
  const [isOther, setIsOther] = useState(false);
  const [otherName, setOtherName] = useState("");
  const handleSubmitOther = (e: React.FormEvent) => { e.preventDefault(); if (otherName.trim()) onSelectOther(otherName.trim()); };

  return (
    <div>
      <div className="mb-8 text-center">
        <h2 className="font-display font-extrabold mb-2 text-2xl md:text-3xl text-foreground">Pilih Merek Motor Anda</h2>
        <p className="text-base md:text-lg text-muted">Klik merek motor Anda untuk melanjutkan ke langkah berikutnya</p>
      </div>
      <motion.div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4 md:gap-5" variants={stagger} initial="hidden" animate="visible">
        {brands.map((brand, i) => (
          <motion.button key={brand.name} variants={fadeUp} custom={i} onClick={() => onSelect(brand.name)}
            className="group flex flex-col items-center gap-3 p-6 md:p-8 rounded-2xl cursor-pointer transition-all duration-300 bg-surface border-2 border-border hover:border-primary/50 shadow-sm hover:shadow-lg"
            id={`brand-${brand.name.toLowerCase()}`}>
            <div className="w-16 h-16 md:w-20 md:h-20 rounded-2xl flex items-center justify-center p-2 transition-all duration-300 group-hover:scale-110 bg-primary-light border-2 border-primary/20 group-hover:border-primary/40">
              <span className="font-display font-black text-2xl" style={{ color: brand.color }}>{brand.fallbackLetter}</span>
            </div>
            <div className="text-center">
              <p className="font-display font-bold group-hover:text-primary transition-colors text-base md:text-lg text-foreground">{brand.name}</p>
              <p className="mt-0.5 text-xs text-muted font-medium">{brand.tagline}</p>
            </div>
          </motion.button>
        ))}
        <motion.div variants={fadeUp} custom={brands.length} className="group flex flex-col items-center justify-center p-4 md:p-6 rounded-2xl transition-all duration-300 bg-surface border-2 border-border hover:border-primary/50 shadow-sm hover:shadow-lg">
          {!isOther ? (
            <button onClick={() => setIsOther(true)} className="w-full h-full flex flex-col items-center justify-center gap-3 cursor-pointer">
              <div className="w-12 h-12 rounded-full flex items-center justify-center bg-primary-light border-2 border-primary/20"><Search className="w-5 h-5 text-primary" /></div>
              <p className="font-display font-bold text-base text-foreground">Merek Lainnya</p>
            </button>
          ) : (
            <form onSubmit={handleSubmitOther} className="w-full h-full flex flex-col items-center justify-center gap-3">
              <input type="text" autoFocus placeholder="Merek & Tipe Motor..." value={otherName} onChange={(e) => setOtherName(e.target.value)}
                className="w-full text-center text-sm rounded-lg p-2 outline-none bg-white border-2 border-border focus:border-primary" />
              <button type="submit" disabled={!otherName.trim()} className="w-full py-1.5 rounded-lg text-xs font-bold bg-primary text-white hover:bg-primary-hover disabled:opacity-50 transition-colors cursor-pointer">Lanjut</button>
            </form>
          )}
        </motion.div>
      </motion.div>
    </div>
  );
}

function KlasikStepTransmission({ brand, onSelect }: { brand: Brand; onSelect: (t: Transmission) => void }) {
  const transmissions: { type: Transmission; icon: typeof Zap; label: string; desc: string }[] = [
    { type: "Matic", icon: Zap, label: "Matic (CVT)", desc: "Motor matic otomatis, tinggal gas tanpa perlu pindah gigi" },
    { type: "Manual", icon: Settings, label: "Manual", desc: "Motor kopling manual, cocok untuk sport dan bebek" },
  ];
  return (
    <div>
      <div className="mb-8 text-center">
        <h2 className="font-display font-extrabold mb-2 text-2xl md:text-3xl text-foreground">Transmisi untuk {brand}</h2>
        <p className="text-base md:text-lg text-muted">Pilih jenis transmisi motor Anda</p>
      </div>
      <motion.div className="grid grid-cols-1 sm:grid-cols-2 gap-5 md:gap-6 max-w-2xl mx-auto" variants={stagger} initial="hidden" animate="visible">
        {transmissions.map((t, i) => {
          const Icon = t.icon;
          return (
            <motion.button key={t.type} variants={fadeUp} custom={i} onClick={() => onSelect(t.type)}
              className="group flex flex-col items-center gap-4 p-8 md:p-10 rounded-2xl cursor-pointer transition-all duration-300 bg-surface border-2 border-border hover:border-primary/50 shadow-sm hover:shadow-xl"
              id={`transmission-${t.type.toLowerCase()}`}>
              <div className="w-20 h-20 md:w-24 md:h-24 rounded-2xl flex items-center justify-center transition-all duration-300 group-hover:scale-110 bg-primary-light border-2 border-primary/30 group-hover:border-primary/50">
                <Icon className="w-10 h-10 md:w-12 md:h-12 text-primary transition-colors" strokeWidth={2} />
              </div>
              <div className="text-center">
                <p className="font-display font-bold group-hover:text-primary transition-colors text-xl md:text-2xl text-foreground">{t.label}</p>
                <p className="mt-1.5 text-base text-muted leading-relaxed">{t.desc}</p>
              </div>
            </motion.button>
          );
        })}
      </motion.div>
    </div>
  );
}

function KlasikStepMotorcycle({ motorcycles: motoList, brand, transmission, onSelect }: { motorcycles: Motorcycle[]; brand: Brand; transmission: Transmission; onSelect: (m: Motorcycle) => void }) {
  return (
    <div>
      <div className="mb-8 text-center">
        <h2 className="font-display font-extrabold mb-2 text-2xl md:text-3xl text-foreground">{brand} {transmission}</h2>
        <p className="text-base md:text-lg text-muted">Ditemukan {motoList.length} tipe motor {brand} {transmission.toLowerCase()}</p>
      </div>
      {motoList.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <ShoppingBag className="mb-4 w-16 h-16 text-muted/30" />
          <p className="font-display font-bold mb-2 text-xl">Tidak Ditemukan</p>
          <p className="text-muted text-base">Belum ada motor untuk kombinasi ini.</p>
        </div>
      ) : (
        <motion.div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 md:gap-5" variants={stagger} initial="hidden" animate="visible">
          {motoList.map((moto, i) => (
            <motion.button key={moto.id} variants={fadeUp} custom={i} onClick={() => onSelect(moto)}
              className="group flex flex-col p-5 md:p-6 rounded-2xl cursor-pointer text-left transition-all duration-300 bg-surface border-2 border-border hover:border-primary/50 shadow-sm hover:shadow-lg"
              id={`motorcycle-${moto.id}`}>
              <div className="w-full aspect-[4/3] rounded-xl flex flex-col items-center justify-center mb-4 overflow-hidden relative bg-primary-light/50 border-2 border-border group-hover:border-primary/30 transition-all">
                <Bike className="w-12 h-12 text-primary/30" />
                <span className="absolute bottom-2 right-2 px-2 py-0.5 rounded text-[10px] font-bold bg-primary text-white">{moto.cc}cc</span>
              </div>
              <div className="flex-1">
                <p className="font-display font-bold group-hover:text-primary transition-colors text-lg text-foreground">{moto.name}</p>
                <p className="mt-1 text-sm text-muted">{moto.tagline}</p>
              </div>
              <div className="mt-3 flex items-center justify-between">
                <span className="px-2.5 py-1 rounded-md font-semibold text-xs bg-primary-light text-primary border border-primary/20">{moto.year}</span>
                <ChevronRight className="w-5 h-5 text-primary transition-transform group-hover:translate-x-1" />
              </div>
            </motion.button>
          ))}
        </motion.div>
      )}
    </div>
  );
}

function KlasikStepSpareparts({ motorcycle, spareparts, categories, activeCategory, onCategoryChange, searchQuery, onSearchChange, onBookingClick }: {
  motorcycle: Motorcycle; spareparts: WizardSparepart[]; categories: string[]; activeCategory: string;
  onCategoryChange: (c: string) => void; searchQuery: string; onSearchChange: (q: string) => void; onBookingClick: (p: WizardSparepart) => void;
}) {
  return (
    <div>
      <div className="mb-6 text-center">
        <h2 className="font-display font-extrabold text-2xl md:text-3xl text-foreground">
          Sparepart untuk <span className="text-primary">{motorcycle.brand} {motorcycle.name}</span>
        </h2>
        <p className="mt-1 text-base text-muted">{motorcycle.brand} {motorcycle.name} {motorcycle.cc}cc — {motorcycle.tagline}</p>
      </div>
      <div className="flex flex-col md:flex-row items-stretch md:items-center gap-4 mb-6 p-4 rounded-xl bg-surface border-2 border-border">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-5 h-5 text-muted pointer-events-none" />
          <input type="text" placeholder="Cari nama sparepart..." value={searchQuery} onChange={(e) => onSearchChange(e.target.value)} id="sparepart-search"
            className="w-full bg-white border-2 border-border rounded-xl pl-11 pr-4 py-3 text-base text-foreground placeholder:text-muted/60 focus:border-primary/40 outline-none transition-all" />
        </div>
        <div className="flex items-center gap-2 overflow-x-auto pb-1 md:pb-0">
          {["Semua", ...categories].map((cat) => (
            <button key={cat} onClick={() => onCategoryChange(cat)} id={`filter-${cat.toLowerCase().replace(/\s/g, "-")}`}
              className={`shrink-0 px-3.5 py-2 rounded-lg font-medium transition-all duration-200 cursor-pointer ${activeCategory === cat ? "bg-primary text-white text-sm font-bold" : "bg-surface-hover text-muted hover:text-foreground text-sm border-2 border-transparent hover:border-border"}`}>
              {cat}
            </button>
          ))}
        </div>
      </div>
      <p className="mb-5 text-sm text-muted font-medium">Menampilkan {spareparts.length} sparepart{activeCategory !== "Semua" ? ` dalam ${activeCategory}` : ""}</p>
      <AnimatePresence mode="wait">
        <motion.div key={`${activeCategory}-${searchQuery}`} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 md:gap-5" initial="hidden" animate="visible" exit="hidden" variants={stagger}>
          {spareparts.length === 0 ? (
            <motion.div variants={fadeUp} custom={0} className="col-span-full">
              <div className="flex flex-col items-center justify-center py-20 text-center">
                <ShoppingBag className="mb-4 w-16 h-16 text-muted/30" />
                <p className="font-display font-bold mb-2 text-xl">Tidak Ditemukan</p>
                <p className="text-muted text-base">Tidak ada sparepart ditemukan untuk filter ini.</p>
              </div>
            </motion.div>
          ) : spareparts.map((part, index) => (
            <motion.div key={part.id} variants={fadeUp} custom={index}
              className="group rounded-2xl p-5 md:p-6 flex flex-col gap-3 transition-all duration-300 bg-surface border-2 border-border hover:border-primary/40 shadow-sm hover:shadow-lg">
              <div className="flex items-center justify-between">
                <span className="font-semibold px-2.5 py-1 rounded-lg text-xs text-muted bg-surface-hover border border-border">{part.category}</span>
                {part.inStock ? <span className="flex items-center gap-1 font-semibold text-xs text-secondary"><CheckCircle className="w-4 h-4" />Tersedia</span> : <span className="flex items-center gap-1 font-semibold text-xs text-accent"><XCircle className="w-4 h-4" />Pre-Order</span>}
              </div>
              <div className="flex-1">
                <h3 className="font-display font-bold mb-1 group-hover:text-primary transition-colors text-base md:text-lg text-foreground">{part.name}</h3>
                <p className="font-medium mb-2 text-sm text-primary">{part.brand}</p>
                <p className="leading-relaxed text-sm text-muted">{part.description}</p>
              </div>
              <div className="pt-3 space-y-3 border-t-2 border-border">
                <span className="font-display font-bold block text-xl md:text-2xl text-primary">{formatRupiah(part.price)}</span>
                <button onClick={() => onBookingClick(part)}
                  className="w-full group/btn inline-flex items-center justify-center gap-2 font-bold rounded-xl px-4 py-3 bg-primary-light text-primary hover:bg-primary hover:text-white border-2 border-primary/30 hover:border-primary shadow-sm hover:shadow-md text-sm transition-all cursor-pointer"
                  id={`booking-btn-${part.id}`}>
                  <Wrench className="w-4 h-4" />Booking Service dengan Sparepart Ini
                  <ArrowRight className="w-4 h-4 transition-transform group-hover/btn:translate-x-1" />
                </button>
              </div>
            </motion.div>
          ))}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
