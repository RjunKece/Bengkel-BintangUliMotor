"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Package,
  Receipt,
  MessageCircle,
  Copy,
  Check,
  RotateCcw,
  MapPin,
  Clock,
  Printer,
  CheckCircle2,
  Search,
  FileText,
  X,
  ExternalLink,
  ShieldCheck,
  ChevronRight,
} from "lucide-react";
import { useCart } from "@/context/CartContext";
import { formatRupiah } from "@/data/motorcycles";

export interface OrderItemData {
  id: string;
  quantity: number;
  unitPrice: number;
  product: {
    id: string;
    name: string;
    description?: string | null;
  };
}

export interface OrderData {
  id: string;
  createdAt: string | Date;
  formattedDate?: string;
  status: string;
  total: number;
  notes?: string | null;
  items: OrderItemData[];
}

interface OrdersListClientProps {
  orders: OrderData[];
  waPhone: string;
}

export default function OrdersListClient({ orders, waPhone }: OrdersListClientProps) {
  const router = useRouter();
  const { addItem } = useCart();
  const [activeTab, setActiveTab] = useState<"all" | "active" | "completed">("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [reorderSuccessId, setReorderSuccessId] = useState<string | null>(null);
  const [modalOrder, setModalOrder] = useState<OrderData | null>(null);

  const filteredOrders = orders.filter((o) => {
    // Tab filter
    if (activeTab === "active" && !["pending", "confirmed", "processing", "ready"].includes(o.status)) {
      return false;
    }
    if (activeTab === "completed" && o.status !== "completed") {
      return false;
    }

    // Search filter
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const codeMatch = o.id.toLowerCase().includes(q) || `#${o.id.slice(-6).toLowerCase()}`.includes(q);
      const itemsMatch = o.items.some((it) => it.product?.name?.toLowerCase().includes(q));
      return codeMatch || itemsMatch;
    }

    return true;
  });

  const handleCopyCode = (orderId: string) => {
    const code = `#${orderId.slice(-6).toUpperCase()}`;
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      navigator.clipboard.writeText(code);
    }
    setCopiedId(orderId);
    setTimeout(() => setCopiedId(null), 2500);
  };

  const handleReorder = (order: OrderData) => {
    order.items.forEach((item) => {
      addItem({
        id: item.product?.id || `item-${item.id}`,
        name: item.product?.name || "Onderdil Motor",
        price: item.unitPrice,
        category: "Sparepart",
        brand: "Bengkel Bintang Uli",
        description: item.product?.description || "Suku cadang resmi Bengkel Bintang Uli Motor",
        rating: 5,
        inStock: true,
        motorcycleIds: [],
      });
    });
    setReorderSuccessId(order.id);
    setTimeout(() => {
      router.push("/cart");
    }, 600);
  };

  const getStepProgress = (status: string) => {
    switch (status) {
      case "pending":
        return 1;
      case "confirmed":
        return 2;
      case "processing":
        return 2.5;
      case "ready":
        return 3;
      case "completed":
        return 4;
      default:
        return 1;
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "pending":
        return {
          label: "1. Menunggu Konfirmasi Kasir",
          cls: "badge-orange",
          desc: "Pesanan baru terkirim. Admin kasir bengkel sedang memeriksa ketersediaan stok fisik di rak.",
        };
      case "confirmed":
        return {
          label: "2. Dikonfirmasi Kasir",
          cls: "badge-blue",
          desc: "Stok tersedia! Mekanik sedang diarahkan untuk mengambil dan memisahkan onderdil ini.",
        };
      case "processing":
        return {
          label: "3. Disiapkan di Rak",
          cls: "badge-blue",
          desc: "Onderdil sedang disiapkan dan diberi label nama Anda di rak kasir.",
        };
      case "ready":
        return {
          label: "4. SIAP DIAMBIL DI TOKO",
          cls: "bg-emerald-500/15 text-emerald-800 border-2 border-emerald-500 font-extrabold animate-pulse",
          desc: "Onderdil sudah aman di meja kasir bengkel! Anda bisa datang kapan saja untuk mengambilnya.",
        };
      case "completed":
        return {
          label: "✓ Selesai & Lunas",
          cls: "badge-green",
          desc: "Barang telah berhasil diambil dan transaksi telah selesai dicatat di kasir bengkel.",
        };
      case "cancelled":
        return {
          label: "Dibatalkan",
          cls: "badge-red",
          desc: "Pesanan ini telah dibatalkan.",
        };
      default:
        return {
          label: status,
          cls: "badge-orange",
          desc: "Status pesanan dalam penanganan.",
        };
    }
  };

  return (
    <div className="space-y-6">
      {/* Search & Filter Header Bar */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        {/* Filter Tabs */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => setActiveTab("all")}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              activeTab === "all"
                ? "bg-primary text-white shadow-xs"
                : "bg-surface hover:bg-surface-hover text-muted border border-border"
            }`}
          >
            Semua Pesanan ({orders.length})
          </button>
          <button
            onClick={() => setActiveTab("active")}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              activeTab === "active"
                ? "bg-primary text-white shadow-xs"
                : "bg-surface hover:bg-surface-hover text-muted border border-border"
            }`}
          >
            Menunggu Diambil (
            {orders.filter((o) => ["pending", "confirmed", "processing", "ready"].includes(o.status)).length}
            )
          </button>
          <button
            onClick={() => setActiveTab("completed")}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              activeTab === "completed"
                ? "bg-primary text-white shadow-xs"
                : "bg-surface hover:bg-surface-hover text-muted border border-border"
            }`}
          >
            Selesai ({orders.filter((o) => o.status === "completed").length})
          </button>
        </div>

        {/* Search Input */}
        <div className="relative min-w-[220px]">
          <Search className="w-4 h-4 text-muted absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            placeholder="Cari nota atau onderdil..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full text-xs bg-surface border border-border rounded-xl pl-9 pr-3 py-2 text-foreground placeholder:text-muted/60 focus:outline-none focus:border-primary/40 transition-colors"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery("")}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted hover:text-foreground text-xs p-0.5"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {filteredOrders.length === 0 ? (
        <div className="classic-card p-12 text-center border-2 border-dashed border-border">
          <Receipt className="w-12 h-12 text-muted/30 mx-auto mb-4" />
          <h3 className="font-bold text-foreground text-lg mb-1">
            {searchQuery ? "Tidak Ada Pesanan yang Cocok" : "Tidak Ada Pesanan di Tab Ini"}
          </h3>
          <p className="text-sm text-muted mb-6 max-w-md mx-auto">
            {searchQuery
              ? `Pencarian "${searchQuery}" tidak menemukan nomor nota atau onderdil terkait.`
              : activeTab === "active"
              ? "Semua pesanan Anda saat ini sudah diambil atau belum ada pesanan aktif."
              : "Belum ada riwayat pesanan onderdil."}
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3">
            {searchQuery && (
              <button
                onClick={() => setSearchQuery("")}
                className="btn-secondary text-xs py-2 px-4 cursor-pointer"
              >
                Hapus Pencarian
              </button>
            )}
            <Link href="/sparepart" className="btn-primary inline-flex items-center gap-2 text-xs py-2 px-4">
              <Package className="w-4 h-4" />
              Cari Onderdil di Katalog
            </Link>
          </div>
        </div>
      ) : (
        <div className="space-y-6">
          {filteredOrders.map((order) => {
            const orderCode = `#${order.id.slice(-6).toUpperCase()}`;
            const step = getStepProgress(order.status);
            const isCancelled = order.status === "cancelled";
            const badgeInfo = getStatusBadge(order.status);
            const displayDate = order.formattedDate || String(order.createdAt);

            const waMsg = `Halo Bengkel Bintang Uli Motor, saya mau tanya pesanan ${orderCode}. Apakah barang sudah siap diambil di bengkel? Terima kasih.`;

            return (
              <div
                key={order.id}
                className="classic-card p-6 border-2 border-border hover:border-primary/40 transition-all shadow-sm rounded-2xl"
              >
                {/* Header Kartu Pesanan */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-border">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-base font-extrabold text-foreground">
                        {orderCode}
                      </span>
                      <button
                        onClick={() => handleCopyCode(order.id)}
                        className="inline-flex items-center gap-1 text-[11px] text-muted hover:text-primary px-2 py-0.5 rounded-lg bg-surface-hover border border-border transition-colors cursor-pointer"
                        title="Salin nomor nota"
                      >
                        {copiedId === order.id ? (
                          <>
                            <Check className="w-3 h-3 text-emerald-600" />
                            <span className="text-emerald-600 font-bold">Disalin</span>
                          </>
                        ) : (
                          <>
                            <Copy className="w-3 h-3" />
                            <span>Salin</span>
                          </>
                        )}
                      </button>
                    </div>
                    <p className="text-xs text-muted mt-1 flex items-center gap-1.5 font-mono" suppressHydrationWarning>
                      <Clock className="w-3.5 h-3.5 text-muted" />
                      {displayDate}
                    </p>
                  </div>

                  <div className="flex flex-col sm:items-end gap-1">
                    <span className={`badge text-xs font-bold px-3 py-1 uppercase ${badgeInfo.cls}`}>
                      {badgeInfo.label}
                    </span>
                    <p className="text-[11px] text-muted max-w-xs sm:text-right hidden sm:block">
                      {badgeInfo.desc}
                    </p>
                  </div>
                </div>

                {/* Visual Stepper Alur Barang */}
                {!isCancelled && (
                  <div className="py-4 border-b border-border">
                    <span className="text-[11px] font-bold text-muted uppercase tracking-wider block mb-3">
                      Tahapan Pesanan:
                    </span>
                    <div className="grid grid-cols-4 gap-2 text-center text-[11px]">
                      <div className="space-y-1">
                        <div
                          className={`h-2 rounded-full ${
                            step >= 1 ? "bg-primary" : "bg-surface-hover"
                          }`}
                        />
                        <span className={step >= 1 ? "font-bold text-foreground" : "text-muted"}>
                          1. Masuk
                        </span>
                      </div>
                      <div className="space-y-1">
                        <div
                          className={`h-2 rounded-full ${
                            step >= 2 ? "bg-primary" : "bg-surface-hover"
                          }`}
                        />
                        <span className={step >= 2 ? "font-bold text-foreground" : "text-muted"}>
                          2. Dikonfirmasi
                        </span>
                      </div>
                      <div className="space-y-1">
                        <div
                          className={`h-2 rounded-full ${
                            step >= 3 ? "bg-emerald-500" : "bg-surface-hover"
                          }`}
                        />
                        <span
                          className={
                            step >= 3
                              ? "font-extrabold text-emerald-600"
                              : "text-muted"
                          }
                        >
                          3. Siap di Rak
                        </span>
                      </div>
                      <div className="space-y-1">
                        <div
                          className={`h-2 rounded-full ${
                            step >= 4 ? "bg-emerald-600" : "bg-surface-hover"
                          }`}
                        />
                        <span className={step >= 4 ? "font-bold text-foreground" : "text-muted"}>
                          4. Diambil & Lunas
                        </span>
                      </div>
                    </div>
                  </div>
                )}

                {/* Daftar Onderdil */}
                <div className="py-4 space-y-2.5">
                  {order.items.map((item) => (
                    <div
                      key={item.id}
                      className="flex items-center justify-between p-3 rounded-xl bg-surface-hover/60 border border-border"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-10 h-10 rounded-lg bg-surface border border-border flex items-center justify-center shrink-0">
                          <Package className="w-5 h-5 text-primary" />
                        </div>
                        <div className="min-w-0">
                          <h4 className="text-sm font-bold text-foreground truncate">
                            {item.product?.name || "Onderdil Motor"}
                          </h4>
                          <p className="text-xs text-muted">
                            {item.quantity} barang × {formatRupiah(item.unitPrice)}
                          </p>
                        </div>
                      </div>
                      <span className="text-sm font-extrabold text-foreground font-display shrink-0 ml-3">
                        {formatRupiah(item.quantity * item.unitPrice)}
                      </span>
                    </div>
                  ))}
                </div>

                {/* Total & Info Pengambilan */}
                <div className="pt-3 border-t border-border flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                  <div>
                    <span className="text-xs text-muted block">Total Tagihan (Bayar Tunai / QRIS di Bengkel)</span>
                    <span className="text-xl font-black text-primary font-display">
                      {formatRupiah(order.total)}
                    </span>
                  </div>

                  {order.status === "ready" ? (
                    <div className="px-3.5 py-2 rounded-xl bg-emerald-50 text-emerald-800 border-2 border-emerald-400 text-xs font-bold flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                      <span>Barang sudah dipisahkan di rak kasir! Sebutkan kode <b>{orderCode}</b> saat datang.</span>
                    </div>
                  ) : (
                    <div className="text-xs text-muted flex items-center gap-1.5">
                      <ShieldCheck className="w-4 h-4 text-primary" />
                      <span>Stok dijamin disiapkan oleh mekanik resmi.</span>
                    </div>
                  )}
                </div>

                {/* Tombol Aksi Nyata */}
                <div className="mt-5 pt-4 border-t border-border flex flex-wrap gap-2">
                  {/* Aksi 0: Lihat Rincian Nota Lengkap */}
                  <button
                    onClick={() => setModalOrder(order)}
                    className="btn-secondary text-xs py-2 px-3.5 inline-flex items-center gap-1.5 font-bold cursor-pointer hover:border-primary/40"
                  >
                    <FileText className="w-3.5 h-3.5 text-primary" />
                    Rincian Nota
                  </button>

                  {/* Aksi 1: Chat WA Tanya Status */}
                  <a
                    href={`https://wa.me/${waPhone}?text=${encodeURIComponent(waMsg)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-secondary text-xs py-2 px-3.5 inline-flex items-center gap-1.5 text-emerald-700 hover:text-emerald-800 hover:bg-emerald-50 border-emerald-300 font-bold"
                  >
                    <MessageCircle className="w-3.5 h-3.5 text-emerald-600" />
                    Tanya Kasir via WA
                  </a>

                  {/* Aksi 2: Pesan Ulang Onderdil */}
                  <button
                    onClick={() => handleReorder(order)}
                    className="btn-secondary text-xs py-2 px-3.5 inline-flex items-center gap-1.5 font-bold cursor-pointer hover:border-primary/40"
                  >
                    <RotateCcw className="w-3.5 h-3.5 text-primary" />
                    {reorderSuccessId === order.id ? "Dimasukkan ke Keranjang!" : "Pesan Ulang Barang Ini"}
                  </button>

                  {/* Aksi 3: Petunjuk Rute Maps */}
                  <a
                    href="https://maps.app.goo.gl/xMiqfe6F6VUgG3bEA"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-secondary text-xs py-2 px-3 inline-flex items-center gap-1.5"
                  >
                    <MapPin className="w-3.5 h-3.5 text-red-600" />
                    Rute ke Bengkel
                  </a>

                  {/* Aksi 4: Cetak Nota */}
                  <button
                    onClick={() => window.print()}
                    className="btn-secondary text-xs py-2 px-3 inline-flex items-center gap-1.5 text-muted hover:text-foreground cursor-pointer"
                    title="Cetak Nota Belanja"
                  >
                    <Printer className="w-3.5 h-3.5" />
                    Cetak
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Modal Rincian Nota Digital */}
      {modalOrder && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-surface border-2 border-border rounded-2xl max-w-lg w-full p-6 shadow-2xl relative max-h-[90vh] overflow-y-auto">
            <button
              onClick={() => setModalOrder(null)}
              className="absolute right-4 top-4 p-1.5 rounded-lg text-muted hover:text-foreground hover:bg-surface-hover cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="text-center pb-4 border-b border-border">
              <span className="text-[10px] tracking-wider uppercase font-bold text-primary block">
                Bengkel Bintang Uli Motor
              </span>
              <h3 className="font-display font-extrabold text-xl text-foreground mt-0.5">
                Rincian Nota Pengambilan
              </h3>
              <p className="font-mono text-sm font-bold text-primary mt-1">
                #{modalOrder.id.slice(-6).toUpperCase()}
              </p>
              <p className="text-xs text-muted mt-0.5" suppressHydrationWarning>
                {modalOrder.formattedDate || String(modalOrder.createdAt)}
              </p>
            </div>

            <div className="py-4 space-y-3">
              <div className="bg-surface-hover p-3 rounded-xl border border-border text-xs flex items-center justify-between">
                <span className="text-muted">Status Pesanan:</span>
                <span className="font-bold text-foreground uppercase">{modalOrder.status}</span>
              </div>

              <div className="border border-border rounded-xl overflow-hidden text-xs">
                <div className="bg-surface-hover p-2.5 font-bold text-muted border-b border-border flex justify-between">
                  <span>Nama Onderdil</span>
                  <span>Subtotal</span>
                </div>
                <div className="divide-y divide-border">
                  {modalOrder.items.map((item) => (
                    <div key={item.id} className="p-2.5 flex items-center justify-between">
                      <div>
                        <p className="font-bold text-foreground">{item.product?.name || "Onderdil"}</p>
                        <p className="text-muted text-[11px]">
                          {item.quantity} × {formatRupiah(item.unitPrice)}
                        </p>
                      </div>
                      <span className="font-bold text-foreground">
                        {formatRupiah(item.quantity * item.unitPrice)}
                      </span>
                    </div>
                  ))}
                </div>
                <div className="bg-surface-hover p-3 border-t border-border flex items-center justify-between font-bold">
                  <span className="text-foreground">Total Tagihan:</span>
                  <span className="text-primary text-base font-black">
                    {formatRupiah(modalOrder.total)}
                  </span>
                </div>
              </div>

              <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/30 text-xs text-amber-900">
                <p className="font-bold mb-1">📍 Cara Pengambilan di Bengkel:</p>
                <ol className="list-decimal list-inside space-y-0.5 text-amber-800">
                  <li>Kunjungi Bengkel Bintang Uli Motor (Buka 08:00 - 17:00 WIB).</li>
                  <li>Tunjukkan kode nota <b>#{modalOrder.id.slice(-6).toUpperCase()}</b> ke kasir.</li>
                  <li>Cek fisik barang bersama montir dan lakukan pembayaran.</li>
                </ol>
              </div>
            </div>

            <div className="pt-3 border-t border-border flex gap-2">
              <button
                onClick={() => window.print()}
                className="btn-secondary flex-1 py-2 text-xs flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Printer className="w-3.5 h-3.5" /> Cetak Nota
              </button>
              <button
                onClick={() => setModalOrder(null)}
                className="btn-primary flex-1 py-2 text-xs flex items-center justify-center cursor-pointer"
              >
                Tutup
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}