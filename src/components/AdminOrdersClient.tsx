"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  ShoppingCart,
  Package,
  Clock,
  CheckCircle2,
  XCircle,
  Search,
  X,
  MessageCircle,
  User,
  Phone,
  ArrowRight,
  Loader2,
  Receipt,
} from "lucide-react";
import { formatRupiah } from "@/data/motorcycles";

export interface AdminOrderItem {
  id: string;
  quantity: number;
  unitPrice: number;
  productName: string;
}

export interface AdminOrderData {
  id: string;
  customerName: string;
  customerPhone: string | null;
  status: string;
  total: number;
  formattedDate: string;
  createdAt: string;
  items: AdminOrderItem[];
}

interface AdminOrdersClientProps {
  initialOrders: AdminOrderData[];
  apiEndpoint?: string;
  newOrderHref?: string;
  isCashierView?: boolean;
}

const NEXT_STATUS_ACTION: Record<string, { next: string; label: string }> = {
  pending_wa_confirm: { next: "confirmed", label: "✓ Konfirmasi WA & Kunci Stok" },
  pending: { next: "confirmed", label: "✓ Konfirmasi Pesanan" },
  confirmed: { next: "processing", label: "📦 Siapkan di Rak" },
  processing: { next: "ready", label: "🔔 Tandai Siap Diambil" },
  ready: { next: "completed", label: "✅ Selesaikan & Lunas" },
};

export default function AdminOrdersClient({
  initialOrders,
  apiEndpoint = "/api/admin/orders",
  newOrderHref = "/dashboard/admin/assisted-order",
  isCashierView = false,
}: AdminOrdersClientProps) {
  const [orders, setOrders] = useState<AdminOrderData[]>(initialOrders);
  const [activeTab, setActiveTab] = useState<"all" | "pending" | "active" | "ready" | "completed">("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState("");

  const countPending = orders.filter((o) =>
    ["pending", "pending_wa_confirm"].includes(o.status)
  ).length;
  const countProcessing = orders.filter((o) => ["confirmed", "processing"].includes(o.status)).length;
  const countReady = orders.filter((o) => o.status === "ready").length;
  const countCompleted = orders.filter((o) => o.status === "completed").length;

  const filteredOrders = orders.filter((o) => {
    if (activeTab === "pending" && !["pending", "pending_wa_confirm"].includes(o.status)) return false;
    if (activeTab === "active" && !["confirmed", "processing"].includes(o.status)) return false;
    if (activeTab === "ready" && o.status !== "ready") return false;
    if (activeTab === "completed" && o.status !== "completed") return false;

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const code = `#${o.id.slice(-6).toLowerCase()}`;
      const fullCode = `#${o.id.slice(-8).toLowerCase()}`;
      const matchId = o.id.toLowerCase().includes(q) || code.includes(q) || fullCode.includes(q);
      const matchCust = o.customerName.toLowerCase().includes(q) || (o.customerPhone || "").toLowerCase().includes(q);
      const matchItem = o.items.some((i) => i.productName.toLowerCase().includes(q));
      return matchId || matchCust || matchItem;
    }

    return true;
  });

  const handleUpdateStatus = async (orderId: string, newStatus: string) => {
    setUpdatingId(orderId);
    setErrorMsg("");
    try {
      const res = await fetch(apiEndpoint, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: orderId, status: newStatus }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Gagal memperbarui status pesanan");
      setOrders((prev) => prev.map((o) => (o.id === orderId ? { ...o, status: newStatus } : o)));
    } catch (err: any) {
      setErrorMsg(err.message || "Gagal memperbarui pesanan");
    } finally {
      setUpdatingId(null);
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "pending_wa_confirm":
        return { label: "1. Pre-Order Tamu (Belum Potong Stok)", cls: "badge-orange" };
      case "pending":
        return { label: "1. Baru Masuk (Pending)", cls: "badge-orange" };
      case "confirmed":
        return { label: "2. Dikonfirmasi Kasir", cls: "badge-blue" };
      case "processing":
        return { label: "3. Disiapkan di Rak", cls: "badge-blue" };
      case "ready":
        return { label: "4. SIAP DIAMBIL DI TOKO", cls: "badge-green font-extrabold" };
      case "completed":
        return { label: "✓ Selesai & Lunas", cls: "badge-green" };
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
            <span className="text-2xl font-black text-amber-700 font-display">{countPending}</span>
          </div>
          <Clock className="w-7 h-7 text-amber-600/80" />
        </div>

        <div className="classic-card p-4 rounded-2xl border-2 border-blue-500/30 bg-blue-500/5 flex items-center justify-between">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-muted block">Disiapkan Rak</span>
            <span className="text-2xl font-black text-blue-700 font-display">{countProcessing}</span>
          </div>
          <Package className="w-7 h-7 text-blue-600/80" />
        </div>

        <div className="classic-card p-4 rounded-2xl border-2 border-emerald-500/30 bg-emerald-500/5 flex items-center justify-between">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-muted block">Siap Diambil</span>
            <span className="text-2xl font-black text-emerald-700 font-display">{countReady}</span>
          </div>
          <Receipt className="w-7 h-7 text-emerald-600/80" />
        </div>

        <div className="classic-card p-4 rounded-2xl border-2 border-primary/30 bg-primary/5 flex items-center justify-between">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-muted block">Selesai & Lunas</span>
            <span className="text-2xl font-black text-primary font-display">{countCompleted}</span>
          </div>
          <CheckCircle2 className="w-7 h-7 text-primary/80" />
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
            { id: "all", label: `Semua (${orders.length})` },
            { id: "pending", label: `Baru (${countPending})` },
            { id: "active", label: `Diproses (${countProcessing})` },
            { id: "ready", label: `Siap Diambil (${countReady})` },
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
            placeholder="Cari kode nota, pembeli, onderdil..."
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

      {/* ── Order List ── */}
      {filteredOrders.length === 0 ? (
        <div className="classic-card p-12 text-center border-2 border-dashed border-border rounded-2xl">
          <ShoppingCart className="w-12 h-12 text-muted/30 mx-auto mb-3" />
          <h3 className="font-bold text-foreground text-lg mb-1">Tidak Ada Pesanan</h3>
          <p className="text-sm text-muted max-w-md mx-auto mb-4">
            {searchQuery
              ? `Tidak ditemukan pesanan untuk pencarian "${searchQuery}".`
              : "Belum ada pesanan pada tab status ini."}
          </p>
          <Link
            href={newOrderHref}
            className="btn-primary text-xs py-2.5 px-4 inline-flex items-center gap-2 font-bold"
          >
            + Buat Pesanan Walk-in
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredOrders.map((order) => {
            const badge = getStatusBadge(order.status);
            const nextAction = NEXT_STATUS_ACTION[order.status];
            const orderCode = `#${order.id.slice(-6).toUpperCase()}`;
            const isUpdating = updatingId === order.id;

            const waCleanPhone = order.customerPhone
              ? order.customerPhone.replace(/\D/g, "").replace(/^0/, "62")
              : null;
            const waText = `Halo ${order.customerName}, kami dari Kasir Bengkel Bintang Uli Motor menginformasikan pesanan onderdil ${orderCode} senilai ${formatRupiah(order.total)}. Terima kasih!`;

            return (
              <div
                key={order.id}
                className="classic-card p-5 md:p-6 rounded-2xl border-2 border-border hover:border-primary/40 transition-all shadow-sm space-y-4"
              >
                {/* Header */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-border">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-sm font-extrabold text-primary">{orderCode}</span>
                      <span className="text-xs text-muted font-mono">• {order.formattedDate}</span>
                    </div>
                    <div className="flex flex-wrap items-center gap-3 mt-1">
                      <span className="text-base font-bold text-foreground flex items-center gap-1.5">
                        <User className="w-4 h-4 text-muted" />
                        {order.customerName}
                      </span>
                      {order.customerPhone && (
                        <span className="text-xs text-muted font-mono flex items-center gap-1">
                          <Phone className="w-3.5 h-3.5" />
                          {order.customerPhone}
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="flex flex-col sm:items-end gap-1.5">
                    <span className={`badge text-xs px-3 py-1 uppercase ${badge.cls}`}>{badge.label}</span>
                    <span className="text-lg font-black text-primary font-display">
                      {formatRupiah(order.total)}
                    </span>
                  </div>
                </div>

                {/* Items */}
                <div className="flex flex-wrap gap-2">
                  {order.items.map((item) => (
                    <div
                      key={item.id}
                      className="px-3 py-2 rounded-xl bg-surface-hover border border-border text-xs flex items-center gap-2"
                    >
                      <Package className="w-3.5 h-3.5 text-primary shrink-0" />
                      <span className="font-bold text-foreground">{item.productName}</span>
                      <span className="text-muted">×{item.quantity}</span>
                      <span className="text-primary font-semibold font-mono">
                        ({formatRupiah(item.unitPrice)})
                      </span>
                    </div>
                  ))}
                </div>

                {/* Admin Actions */}
                <div className="pt-3 border-t border-border flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    {nextAction && (
                      <button
                        onClick={() => handleUpdateStatus(order.id, nextAction.next)}
                        disabled={isUpdating}
                        className="btn-primary text-xs py-2 px-4 font-bold inline-flex items-center gap-1.5 shadow-xs cursor-pointer"
                      >
                        {isUpdating ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <ArrowRight className="w-3.5 h-3.5" />}
                        <span>{nextAction.label}</span>
                      </button>
                    )}

                    {waCleanPhone && (
                      <a
                        href={`https://wa.me/${waCleanPhone}?text=${encodeURIComponent(waText)}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn-secondary text-xs py-2 px-3.5 font-bold inline-flex items-center gap-1.5 text-emerald-700 border-emerald-300 hover:bg-emerald-50"
                      >
                        <MessageCircle className="w-3.5 h-3.5 text-emerald-600" />
                        <span>Hubungi WA</span>
                      </a>
                    )}
                  </div>

                  <div className="flex items-center gap-2">
                    <select
                      value={order.status}
                      disabled={isUpdating || (isCashierView && order.status === "completed")}
                      onChange={(e) => handleUpdateStatus(order.id, e.target.value)}
                      aria-label={`Ubah status pesanan ${orderCode}`}
                      title={
                        isCashierView && order.status === "completed"
                          ? "Pesanan lunas hanya bisa diubah oleh Admin/Pemilik"
                          : undefined
                      }
                      className="text-xs bg-surface border border-border rounded-xl px-3 py-2 text-foreground font-semibold focus:outline-none focus:border-primary/40 cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
                    >
                      <option value="pending">1. Menunggu Konfirmasi</option>
                      <option value="confirmed">2. Dikonfirmasi Kasir</option>
                      <option value="processing">3. Disiapkan di Rak</option>
                      <option value="ready">4. Siap Diambil</option>
                      <option value="completed">5. Selesai & Lunas</option>
                      <option value="cancelled">Dibatalkan</option>
                    </select>

                    {order.status !== "cancelled" && order.status !== "completed" && (
                      <button
                        onClick={() => handleUpdateStatus(order.id, "cancelled")}
                        disabled={isUpdating}
                        className="text-xs px-3 py-2 rounded-xl bg-red-50 hover:bg-red-100 text-red-700 border border-red-200 font-bold cursor-pointer"
                        title="Batalkan pesanan"
                      >
                        <XCircle className="w-3.5 h-3.5" />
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
