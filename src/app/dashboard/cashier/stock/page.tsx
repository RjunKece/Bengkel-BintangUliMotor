"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Package,
  AlertTriangle,
  CheckCircle2,
  Loader2,
  Search,
  X,
  Send,
  Clock,
  Info,
  History,
  Receipt,
  Calendar,
  ExternalLink,
  Wallet,
  QrCode,
} from "lucide-react";
import { formatRupiah } from "@/data/motorcycles";
import { toWibDateKey } from "@/lib/performanceLedger";
import { getRichProductDetails } from "@/lib/productDetails";
import ProductDetailModal from "@/components/ProductDetailModal";
import { useRealtimePriceSync } from "@/hooks/useRealtimePriceSync";

export default function CashierStockAndSalesPage() {
  const [activeMode, setActiveMode] = useState<"stock" | "history">("stock");
  const [selectedDate, setSelectedDate] = useState<string>(() => toWibDateKey(new Date()));
  const [todayKey, setTodayKey] = useState<string>(() => toWibDateKey(new Date()));

  const [products, setProducts] = useState<any[]>([]);
  const [reports, setReports] = useState<any[]>([]);
  const [dailySales, setDailySales] = useState<any[]>([]);
  const [dailySummary, setDailySummary] = useState<any>({
    totalOrders: 0,
    totalRevenue: 0,
    cashTotal: 0,
    qrisTotal: 0,
    transferTotal: 0,
    totalItemsSold: 0,
  });

  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<"all" | "empty" | "low" | "available" | "price_changed">("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [historySearch, setHistorySearch] = useState("");

  // Detail modal across products
  const [detailProduct, setDetailProduct] = useState<any | null>(null);

  // Stock report form
  const [reportingProduct, setReportingProduct] = useState<any | null>(null);
  const [reportedStatus, setReportedStatus] = useState<"empty" | "low" | "available">("empty");
  const [reportedStock, setReportedStock] = useState<string>("0");
  const [notes, setNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [successMsg, setSuccessMsg] = useState("");
  const [errorMsg, setErrorMsg] = useState("");

  const fetchData = (dateStr?: string) => {
    setLoading(true);
    const qDate = dateStr || selectedDate;
    fetch(`/api/cashier/stock?date=${encodeURIComponent(qDate)}`)
      .then((r) => r.json())
      .then((data) => {
        setProducts(data.products || []);
        setReports(data.reports || []);
        setDailySales(data.dailySales || []);
        if (data.dailySummary) setDailySummary(data.dailySummary);
        if (data.todayKey) setTodayKey(data.todayKey);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search);
      if (params.get("tab") === "history") {
        setActiveMode("history");
      }
    }
    fetchData();
  }, []);

  useRealtimePriceSync(() => {
    fetchData(selectedDate);
  }, true);

  const handleDateChange = (nextDate: string) => {
    setSelectedDate(nextDate);
    fetchData(nextDate);
  };

  const countEmpty = products.filter((p) => p.stock <= 0).length;
  const countLow = products.filter((p) => p.stock > 0 && p.stock <= p.minimumStock).length;
  const countAvailable = products.filter((p) => p.stock > p.minimumStock).length;
  const countPriceChanged = products.filter(
    (p) => p.previousPrice != null && p.previousPrice > 0 && p.previousPrice !== p.price
  ).length;

  const filteredProducts = products.filter((p) => {
    if (filter === "empty" && p.stock > 0) return false;
    if (filter === "low" && !(p.stock > 0 && p.stock <= p.minimumStock)) return false;
    if (filter === "available" && p.stock <= p.minimumStock) return false;
    if (
      filter === "price_changed" &&
      !(p.previousPrice != null && p.previousPrice > 0 && p.previousPrice !== p.price)
    ) {
      return false;
    }
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      return (
        (p.name || "").toLowerCase().includes(q) ||
        (p.sku || "").toLowerCase().includes(q) ||
        (p.aliases || "").toLowerCase().includes(q) ||
        (p.category?.name || "").toLowerCase().includes(q)
      );
    }
    return true;
  });

  const filteredSales = dailySales.filter((o) => {
    if (!historySearch.trim()) return true;
    const q = historySearch.toLowerCase();
    return (
      (o.receiptNumber || "").toLowerCase().includes(q) ||
      (o.customerName || o.customer?.name || "").toLowerCase().includes(q) ||
      (o.vehicleInfo || "").toLowerCase().includes(q) ||
      (o.mechanicName || "").toLowerCase().includes(q)
    );
  });

  const openReportForm = (product: any) => {
    setReportingProduct(product);
    const defaultStatus =
      product.stock <= 0 ? "empty" : product.stock <= product.minimumStock ? "low" : "available";
    setReportedStatus(defaultStatus);
    setReportedStock(String(product.stock));
    setNotes("");
    setErrorMsg("");
    setSuccessMsg("");
  };

  const handleSubmitReport = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reportingProduct) return;
    setSubmitting(true);
    setErrorMsg("");
    try {
      const res = await fetch("/api/cashier/stock", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          productId: reportingProduct.id,
          reportedStatus,
          reportedStock: reportedStatus === "empty" ? 0 : parseInt(reportedStock) || 0,
          notes,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Gagal mengirim laporan stok");

      setSuccessMsg(
        `Laporan stok "${reportingProduct.name}" terkirim ke Admin! Menunggu konfirmasi Admin untuk mengubah stok resmi sistem.`
      );
      setReportingProduct(null);
      fetchData();
    } catch (err: any) {
      setErrorMsg(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <Link
            href="/dashboard/cashier"
            className="inline-flex items-center gap-1.5 text-xs text-muted hover:text-primary transition-colors mb-2 font-medium"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Kembali ke Beranda
          </Link>
          <h1 className="text-2xl md:text-3xl font-bold text-foreground font-display flex items-center gap-2.5">
            <Package className="w-7 h-7 text-primary" />
            Stok &amp; Penjualan
          </h1>
          <p className="text-sm text-muted mt-1">
            Cek stok &amp; info produk lengkap (letak di motor, harga, kecocokan) serta lihat daftar penjualan hari ini.
          </p>
        </div>

        {/* 2 MODE TABS */}
        <div className="flex gap-2 bg-surface-hover p-1.5 rounded-2xl border border-border self-start sm:self-auto">
          <button
            type="button"
            onClick={() => setActiveMode("stock")}
            className={`px-4 py-2 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer transition-all ${
              activeMode === "stock"
                ? "bg-primary text-white shadow-sm"
                : "text-foreground hover:bg-surface"
            }`}
          >
            <Package className="w-3.5 h-3.5" />
            <span>1. Stok &amp; Detail Produk ({products.length})</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveMode("history")}
            className={`px-4 py-2 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer transition-all ${
              activeMode === "history"
                ? "bg-primary text-white shadow-sm"
                : "text-foreground hover:bg-surface"
            }`}
          >
            <History className="w-3.5 h-3.5" />
            <span>2. Penjualan Hari Ini ({dailySummary.totalOrders})</span>
          </button>
        </div>
      </div>

      {/* MODE 1: STOK BARANG & INFO DETAIL LENGKAP */}
      {activeMode === "stock" && (
        <div className="space-y-6">
          <div className="p-4 rounded-2xl bg-primary-light/60 border border-primary/25 text-xs flex items-start gap-2.5">
            <Info className="w-4 h-4 text-primary shrink-0 mt-0.5" />
            <p className="text-foreground leading-relaxed">
              <strong>Kontrol Stok & Info Produk:</strong> Klik <strong>Detail Barang</strong> pada item mana saja untuk melihat letak pemasangan di motor, fungsi komponen, kecocokan motor, serta harga umum (+20%) / sesama bengkel (+10%).
            </p>
          </div>

          {successMsg && (
            <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-300 text-emerald-800 text-xs font-bold flex items-center gap-2">
              <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
              <span>{successMsg}</span>
            </div>
          )}

          {/* Counters */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 md:gap-4">
            <div className="classic-card p-4 rounded-2xl border-2 border-red-500/30 bg-red-500/5 flex items-center justify-between">
              <div>
                <span className="text-[11px] font-bold uppercase tracking-wider text-muted block">
                  Stok Habis
                </span>
                <span className="text-2xl font-black text-red-700 font-display">{countEmpty} Barang</span>
              </div>
              <AlertTriangle className="w-7 h-7 text-red-600/80" />
            </div>
            <div className="classic-card p-4 rounded-2xl border-2 border-amber-500/30 bg-amber-500/5 flex items-center justify-between">
              <div>
                <span className="text-[11px] font-bold uppercase tracking-wider text-muted block">
                  Menipis
                </span>
                <span className="text-2xl font-black text-amber-700 font-display">{countLow} Barang</span>
              </div>
              <AlertTriangle className="w-7 h-7 text-amber-600/80" />
            </div>
            <div className="classic-card p-4 rounded-2xl border-2 border-emerald-500/30 bg-emerald-500/5 flex items-center justify-between">
              <div>
                <span className="text-[11px] font-bold uppercase tracking-wider text-muted block">
                  Stok Tersedia
                </span>
                <span className="text-2xl font-black text-emerald-700 font-display">
                  {countAvailable} Barang
                </span>
              </div>
              <CheckCircle2 className="w-7 h-7 text-emerald-600/80" />
            </div>
          </div>

          {/* Inline Form Laporan Stok Fisik */}
          {reportingProduct && (
            <form
              onSubmit={handleSubmitReport}
              className="classic-card p-5 md:p-6 rounded-2xl border-2 border-primary space-y-4 shadow-md"
            >
              <div className="flex items-start justify-between gap-3 border-b border-border pb-3">
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-primary">
                    Ajukan Info Update Stok ke Admin
                  </span>
                  <h3 className="font-display font-extrabold text-lg text-foreground">
                    {reportingProduct.name}
                  </h3>
                  <p className="text-xs text-muted">
                    Stok tercatat di sistem saat ini: <strong>{reportingProduct.stock} pcs</strong>
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setReportingProduct(null)}
                  className="p-1.5 rounded-lg hover:bg-surface-hover text-muted cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {errorMsg && (
                <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-semibold">
                  {errorMsg}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-bold text-muted block mb-1.5">Status Barang di Rak:</label>
                  <div className="grid grid-cols-3 gap-2">
                    {[
                      { id: "empty", label: "🔴 Habis" },
                      { id: "low", label: "🟡 Menipis" },
                      { id: "available", label: "🟢 Tersedia" },
                    ].map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => {
                          setReportedStatus(opt.id as any);
                          if (opt.id === "empty") setReportedStock("0");
                        }}
                        className={`py-2 px-2.5 rounded-xl text-xs font-bold border cursor-pointer ${
                          reportedStatus === opt.id
                            ? "bg-primary text-white border-primary"
                            : "bg-surface text-foreground border-border"
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="text-xs font-bold text-muted block mb-1.5">
                    Jumlah Fisik Aktual di Rak (pcs):
                  </label>
                  <input
                    type="number"
                    min="0"
                    disabled={reportedStatus === "empty"}
                    value={reportedStatus === "empty" ? "0" : reportedStock}
                    onChange={(e) => setReportedStock(e.target.value)}
                    className="w-full bg-surface border border-border rounded-xl px-3.5 py-2 text-xs text-foreground disabled:opacity-60"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-muted block mb-1">
                  Keterangan untuk Admin (Opsional):
                </label>
                <input
                  type="text"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Contoh: Barang di etalase depan tinggal 2 pcs..."
                  className="w-full bg-surface border border-border rounded-xl px-3.5 py-2.5 text-xs text-foreground"
                />
              </div>

              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setReportingProduct(null)}
                  className="btn-secondary text-xs py-2 px-4 cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="btn-primary text-xs py-2 px-5 font-bold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  {submitting ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Send className="w-3.5 h-3.5" />
                  )}
                  <span>Kirim Info Stok ke Admin</span>
                </button>
              </div>
            </form>
          )}

          {/* Filter & Search */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
            <div className="flex gap-2 flex-wrap">
              {[
                { id: "all", label: `Semua (${products.length})` },
                { id: "price_changed", label: `📈 Update Harga Admin (${countPriceChanged})` },
                { id: "empty", label: `🔴 Habis (${countEmpty})` },
                { id: "low", label: `🟡 Menipis (${countLow})` },
                { id: "available", label: `🟢 Tersedia (${countAvailable})` },
              ].map((t) => (
                <button
                  key={t.id}
                  onClick={() => setFilter(t.id as any)}
                  className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                    filter === t.id
                      ? "bg-primary text-white shadow-xs"
                      : "bg-surface hover:bg-surface-hover text-muted border border-border"
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>

            <div className="relative w-full sm:w-auto sm:min-w-[230px]">
              <Search className="w-4 h-4 text-muted absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                placeholder="Cari onderdil atau SKU..."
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

          {/* Product Stock List with Rich Detail Button */}
          {loading ? (
            <div className="classic-card p-12 flex items-center justify-center gap-2 text-sm text-muted">
              <Loader2 className="w-6 h-6 animate-spin text-primary" /> Memuat data stok barang...
            </div>
          ) : (
            <div className="space-y-3">
              {filteredProducts.map((p) => {
                const rich = getRichProductDetails(p);
                const badge =
                  p.stock <= 0
                    ? { label: "HABIS", cls: "badge-red" }
                    : p.stock <= p.minimumStock
                    ? { label: "MENIPIS", cls: "badge-orange" }
                    : { label: "TERSEDIA", cls: "badge-green" };

                const adminStatusBadge =
                  p.stockInspectionStatus === "ordered"
                    ? {
                        label: `🚚 Sedang Dipesan Admin (${p.orderedQuantity || 0} pcs)`,
                        cls: "badge-blue",
                      }
                    : p.stockInspectionStatus === "left_empty"
                    ? {
                        label: "⏸️ Dibiarkan Kosong Admin",
                        cls: "bg-surface-hover text-muted border border-border",
                      }
                    : p.stockInspectionStatus === "checked_ok" && p.stock > 0
                    ? { label: "✓ Sudah Disusun Admin", cls: "badge-green" }
                    : p.stock <= 0
                    ? { label: "⚠️ Belum Diperiksa Admin", cls: "badge-red" }
                    : null;

                return (
                  <div
                    key={p.id}
                    className="classic-card p-4 md:p-5 rounded-2xl border-2 border-border hover:border-primary/40 transition-all flex flex-col lg:flex-row lg:items-center justify-between gap-3"
                  >
                    <div className="min-w-0 space-y-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <h3 className="font-bold text-base text-foreground">{p.name}</h3>
                        <span className={`badge text-[10px] px-2.5 py-0.5 ${badge.cls}`}>
                          {badge.label}
                        </span>
                        {p.previousPrice != null && p.previousPrice > 0 && p.previousPrice !== p.price && (() => {
                          const pct = Math.round((((p.price - p.previousPrice) / p.previousPrice) * 100) * 10) / 10;
                          return (
                            <span
                              className={`badge text-[10px] px-2.5 py-0.5 ${
                                pct < 0 ? "badge-green" : "badge-orange"
                              }`}
                            >
                              {pct < 0 ? `🔻 Diskon Admin ${Math.abs(pct)}%` : `🔺 Naik Admin +${pct}%`} ({formatRupiah(p.previousPrice)} → {formatRupiah(p.price)})
                            </span>
                          );
                        })()}
                        {adminStatusBadge && (
                          <span className={`badge text-[10px] px-2.5 py-0.5 ${adminStatusBadge.cls}`}>
                            {adminStatusBadge.label}
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-muted">
                        {p.sku || "Tanpa SKU"} • {rich.subCategory} • Modal:{" "}
                        <strong className="text-foreground">{formatRupiah(p.price)}</strong> •{" "}
                        <span className="text-blue-700 font-semibold">
                          Bengkel (+{rich.workshopPercent}%): {formatRupiah(rich.workshopPrice)}
                        </span>{" "}
                        •{" "}
                        <span className="text-amber-800 font-semibold">
                          Bawa (+{rich.takeawayPercent}%): {formatRupiah(rich.takeawayPrice)}
                        </span>{" "}
                        •{" "}
                        <span className="text-emerald-700 font-semibold">
                          Pasang (+{rich.installPercent}%): {formatRupiah(rich.installPrice)}
                        </span>
                      </p>
                      <p className="text-[11px] text-primary font-semibold">
                        {rich.areaIcon} Letak Motor: {rich.motorArea}
                        {rich.aliases.length > 0 ? ` • Alias: ${rich.aliases.join(" / ")}` : ""}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      <div className="text-left sm:text-right mr-2">
                        <span className="text-[10px] text-muted uppercase font-bold block">Stok Sistem</span>
                        <span className="text-base font-black text-foreground font-mono">
                          {p.stock} pcs
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => setDetailProduct(p)}
                        className="btn-secondary text-xs py-2 px-3.5 font-bold inline-flex items-center gap-1.5 cursor-pointer"
                      >
                        <Info className="w-3.5 h-3.5 text-primary" />
                        <span>Detail Barang</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => openReportForm(p)}
                        className="btn-primary text-xs py-2 px-3.5 font-bold inline-flex items-center gap-1.5 cursor-pointer"
                      >
                        <Send className="w-3.5 h-3.5" />
                        <span>Update / Lapor Stok</span>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Riwayat Laporan Kasir */}
          {reports.length > 0 && (
            <div className="space-y-3 pt-4 border-t border-border">
              <h2 className="font-display font-bold text-base text-foreground flex items-center gap-2">
                <Clock className="w-4 h-4 text-primary" />
                Riwayat Laporan Stok ke Admin ({reports.length})
              </h2>
              <div className="space-y-2.5">
                {reports.map((r) => (
                  <div
                    key={r.id}
                    className="classic-card p-4 rounded-xl border border-border flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs"
                  >
                    <div>
                      <p className="font-bold text-foreground">
                        {r.product?.name} — Dilaporkan: <strong>{r.reportedStock} pcs</strong> (
                        {r.reportedStatus === "empty"
                          ? "Habis"
                          : r.reportedStatus === "low"
                          ? "Menipis"
                          : "Tersedia"}
                        )
                      </p>
                      <p className="text-muted mt-0.5">
                        Oleh {r.cashier?.name || "Kasir"} •{" "}
                        {new Date(r.createdAt).toLocaleDateString("id-ID", { dateStyle: "medium" })}
                        {r.notes ? ` • Catatan: "${r.notes}"` : ""}
                      </p>
                      {r.adminNote && (
                        <p className="text-primary font-semibold mt-0.5">Catatan Admin: {r.adminNote}</p>
                      )}
                    </div>

                    <span
                      className={`badge text-[10px] px-2.5 py-0.5 self-start sm:self-auto ${
                        r.status === "confirmed"
                          ? "badge-green"
                          : r.status === "rejected"
                          ? "badge-red"
                          : "badge-orange"
                      }`}
                    >
                      {r.status === "confirmed"
                        ? "✓ Dikonfirmasi & Diedit Admin"
                        : r.status === "rejected"
                        ? "Ditolak Admin"
                        : "Menunggu Konfirmasi Admin"}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* MODE 2: HISTORY PENJUALAN SATU HARI */}
      {activeMode === "history" && (
        <div className="space-y-6">
          {/* Date Selector & Search */}
          <div className="classic-card p-4 rounded-2xl border-2 border-primary/30 bg-primary-light/20 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-3 flex-wrap">
              <div className="flex items-center gap-2">
                <Calendar className="w-4 h-4 text-primary" />
                <label className="text-xs font-bold text-foreground">
                  Tanggal History Penjualan (1 Hari):
                </label>
              </div>
              <input
                type="date"
                value={selectedDate}
                max={todayKey}
                onChange={(e) => handleDateChange(e.target.value)}
                className="bg-surface border border-border rounded-xl px-3 py-2 text-xs font-bold text-foreground"
              />
              {selectedDate !== todayKey && (
                <button
                  type="button"
                  onClick={() => handleDateChange(todayKey)}
                  className="btn-secondary text-xs py-1.5 px-3 font-bold cursor-pointer"
                >
                  Kembali ke Hari Ini
                </button>
              )}
            </div>

            <div className="relative w-full sm:w-auto sm:min-w-[230px]">
              <Search className="w-4 h-4 text-muted absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                placeholder="Cari no. nota, pembeli, mekanik..."
                value={historySearch}
                onChange={(e) => setHistorySearch(e.target.value)}
                className="w-full text-xs bg-surface border border-border rounded-xl pl-9 pr-4 py-2 text-foreground"
              />
            </div>
          </div>

          {/* 4 KPI Summary Cards for 1 Day */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <div className="classic-card p-4 rounded-2xl border-2 border-border">
              <span className="text-[10px] font-bold uppercase text-muted block">
                Transaksi (1 Hari)
              </span>
              <span className="text-2xl font-black text-foreground font-display mt-1 block">
                {dailySummary.totalOrders} Nota
              </span>
              <span className="text-[11px] text-muted">
                {dailySummary.totalItemsSold} pcs barang terjual
              </span>
            </div>

            <div className="classic-card p-4 rounded-2xl border-2 border-primary/30 bg-primary-light/25">
              <span className="text-[10px] font-bold uppercase text-primary block">
                Total Omzet Penjualan
              </span>
              <span className="text-xl font-black text-primary font-display mt-1 block">
                {formatRupiah(dailySummary.totalRevenue)}
              </span>
              <span className="text-[11px] text-muted">Tanggal {selectedDate}</span>
            </div>

            <div className="classic-card p-4 rounded-2xl border-2 border-emerald-500/30 bg-emerald-500/5">
              <span className="text-[10px] font-bold uppercase text-emerald-800 block flex items-center gap-1">
                <Wallet className="w-3 h-3" /> Tunai / Cash
              </span>
              <span className="text-xl font-black text-emerald-700 font-display mt-1 block">
                {formatRupiah(dailySummary.cashTotal)}
              </span>
              <span className="text-[11px] text-muted">Uang fisik di laci kasir</span>
            </div>

            <div className="classic-card p-4 rounded-2xl border-2 border-blue-500/30 bg-blue-500/5">
              <span className="text-[10px] font-bold uppercase text-blue-800 block flex items-center gap-1">
                <QrCode className="w-3 h-3" /> QRIS & Transfer
              </span>
              <span className="text-xl font-black text-blue-700 font-display mt-1 block">
                {formatRupiah((dailySummary.qrisTotal || 0) + (dailySummary.transferTotal || 0))}
              </span>
              <span className="text-[11px] text-muted">
                QRIS: {formatRupiah(dailySummary.qrisTotal || 0)} • TF:{" "}
                {formatRupiah(dailySummary.transferTotal || 0)}
              </span>
            </div>
          </div>

          {/* 1-Day Sales History List */}
          {loading ? (
            <div className="classic-card p-12 flex justify-center">
              <Loader2 className="w-6 h-6 animate-spin text-primary" />
            </div>
          ) : filteredSales.length === 0 ? (
            <div className="classic-card p-12 text-center border-2 border-dashed border-border rounded-2xl text-sm text-muted">
              Belum ada transaksi penjualan pada tanggal {selectedDate}.
            </div>
          ) : (
            <div className="space-y-3">
              {filteredSales.map((order) => {
                let parsed: any = {};
                try {
                  parsed = JSON.parse(order.receiptDetails || "{}");
                } catch {}
                const modeLabel =
                  parsed.transactionMode === "belanja"
                    ? `🛒 Belanja (${parsed.buyerType === "bengkel" ? "Sesama Bengkel" : "Umum"})`
                    : "🔧 Service & Pasang";

                return (
                  <div
                    key={order.id}
                    className="classic-card p-4 md:p-5 rounded-2xl border-2 border-border space-y-3"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                      <div>
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="font-mono font-black text-sm text-primary">
                            {order.receiptNumber || `#${order.id.slice(-6).toUpperCase()}`}
                          </span>
                          <span className="badge badge-orange text-[10px] px-2.5 py-0.5">
                            {modeLabel}
                          </span>
                          <span
                            className={`badge text-[10px] px-2.5 py-0.5 ${
                              order.paymentMethod === "QRIS"
                                ? "badge-blue"
                                : order.paymentMethod === "Tunai"
                                ? "badge-green"
                                : "bg-surface-hover text-foreground border border-border"
                            }`}
                          >
                            {order.paymentMethod || "Tunai"}
                          </span>
                        </div>
                        <p className="text-sm font-bold text-foreground mt-1">
                          {order.customer?.name || order.customerName || "Pembeli Langsung"}
                          {order.vehicleInfo ? ` • ${order.vehicleInfo}` : ""}
                        </p>
                        <p className="text-xs text-muted">
                          {new Date(order.createdAt).toLocaleTimeString("id-ID", {
                            timeZone: "Asia/Jakarta",
                            hour: "2-digit",
                            minute: "2-digit",
                          })}{" "}
                          WIB
                          {order.mechanicName ? ` • Mekanik: ${order.mechanicName}` : ""}
                        </p>
                      </div>

                      <div className="sm:text-right space-y-1">
                        <span className="font-display font-black text-xl text-primary block">
                          {formatRupiah(order.total)}
                        </span>
                        {order.paymentMethod === "Tunai" && order.paidAmount != null && (
                          <span className="text-[11px] text-emerald-700 font-semibold block">
                            Bayar: {formatRupiah(order.paidAmount)} • Kembali:{" "}
                            {formatRupiah(order.changeAmount || 0)}
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Items in this order (clickable for product detail modal) */}
                    <div className="flex flex-wrap gap-1.5 pt-2 border-t border-border/60">
                      {(order.items || []).map((it: any) => {
                        const isPosService = it.product?.sku === "JASA-SERVIS-POS";
                        if (isPosService) {
                          return (
                            <span
                              key={it.id}
                              className="px-2.5 py-1 rounded-lg bg-surface-hover border border-border text-[11px] font-semibold text-muted"
                            >
                              🛠️ Jasa / Margin ({formatRupiah(it.unitPrice)})
                            </span>
                          );
                        }
                        return (
                          <button
                            key={it.id}
                            type="button"
                            onClick={() => it.product && setDetailProduct(it.product)}
                            className="px-2.5 py-1 rounded-lg bg-primary-light/40 hover:bg-primary-light border border-primary/25 text-[11px] font-bold text-foreground inline-flex items-center gap-1 cursor-pointer"
                            title="Klik untuk lihat detail barang ini"
                          >
                            <Package className="w-3 h-3 text-primary" />
                            <span>
                              {it.product?.name || "Barang"} × {it.quantity}
                            </span>
                          </button>
                        );
                      })}
                    </div>

                    <div className="flex justify-end pt-1">
                      <Link
                        href={`/nota/${order.id}`}
                        target="_blank"
                        className="btn-secondary text-xs py-1.5 px-3.5 font-bold inline-flex items-center gap-1.5"
                      >
                        <Receipt className="w-3.5 h-3.5 text-primary" />
                        <span>Buka Nota (Cetak PDF / QR)</span>
                        <ExternalLink className="w-3 h-3" />
                      </Link>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Rich Product Detail Modal */}
      <ProductDetailModal
        product={detailProduct}
        actorRole="cashier"
        onClose={() => setDetailProduct(null)}
        primaryActionLabel={activeMode === "stock" ? "Laporkan / Update Stok Barang Ini" : undefined}
        onPrimaryAction={activeMode === "stock" ? (prod) => openReportForm(prod) : undefined}
      />
    </div>
  );
}
