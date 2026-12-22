"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  ShoppingCart,
  Search,
  Loader2,
  Plus,
  Minus,
  Trash2,
  User,
  Phone,
  Package,
} from "lucide-react";
import { formatRupiah } from "@/data/motorcycles";

export default function AdminAssistedOrderPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [loadingProducts, setLoadingProducts] = useState(true);
  const [error, setError] = useState("");
  const [products, setProducts] = useState<any[]>([]);
  const [search, setSearch] = useState("");
  const [cart, setCart] = useState<
    { productId: string; name: string; price: number; quantity: number; stock: number }[]
  >([]);
  const [customer, setCustomer] = useState({ name: "", phone: "" });

  useEffect(() => {
    fetch("/api/admin/inventory")
      .then((r) => r.json())
      .then((data) =>
        setProducts((data.products || []).filter((p: any) => p.isActive && p.stock > 0))
      )
      .catch(() => {})
      .finally(() => setLoadingProducts(false));
  }, []);

  const addToCart = (p: any) => {
    const existing = cart.find((c) => c.productId === p.id);
    if (existing) {
      if (existing.quantity >= p.stock) return;
      setCart(
        cart.map((c) => (c.productId === p.id ? { ...c, quantity: c.quantity + 1 } : c))
      );
    } else {
      setCart([
        ...cart,
        { productId: p.id, name: p.name, price: p.price, quantity: 1, stock: p.stock },
      ]);
    }
  };

  const updateQty = (productId: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((c) => {
          if (c.productId !== productId) return c;
          const next = c.quantity + delta;
          if (next <= 0) return null;
          if (next > c.stock) return c;
          return { ...c, quantity: next };
        })
        .filter(Boolean) as any
    );
  };

  const removeFromCart = (productId: string) =>
    setCart(cart.filter((c) => c.productId !== productId));

  const total = cart.reduce((sum, c) => sum + c.price * c.quantity, 0);

  const filteredProducts = products.filter(
    (p) =>
      p.name.toLowerCase().includes(search.toLowerCase()) ||
      (p.sku || "").toLowerCase().includes(search.toLowerCase())
  );

  const handleSubmit = async () => {
    if (!customer.name.trim() || !customer.phone.trim()) {
      setError("Nama pelanggan dan nomor telepon/WhatsApp wajib diisi.");
      return;
    }
    if (cart.length === 0) {
      setError("Tambahkan minimal 1 onderdil ke keranjang.");
      return;
    }
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerName: customer.name.trim(),
          customerPhone: customer.phone.trim(),
          source: "admin_assisted",
          items: cart.map((c) => ({ productId: c.productId, quantity: c.quantity })),
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Gagal mencatat pesanan");
      router.push("/dashboard/admin/orders");
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div>
        <Link
          href="/dashboard/admin/orders"
          className="inline-flex items-center gap-1.5 text-xs text-muted hover:text-primary transition-colors mb-2 font-medium"
        >
          <ArrowLeft className="w-3.5 h-3.5" /> Kembali ke Daftar Pesanan
        </Link>
        <h1 className="text-2xl md:text-3xl font-bold text-foreground font-display flex items-center gap-2.5">
          <ShoppingCart className="w-7 h-7 text-primary" />
          Buat Nota Langsung (Bayar di Toko)
        </h1>
        <p className="text-sm text-muted mt-1">
          Catat pembelian onderdil langsung di tempat oleh pelanggan yang datang ke bengkel.
        </p>
      </div>

      {error && (
        <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-semibold">
          {error}
        </div>
      )}

      {/* Customer Info */}
      <div className="classic-card p-5 rounded-2xl border-2 border-border space-y-3">
        <h3 className="font-display font-bold text-sm text-foreground">1. Data Pembeli di Kasir</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="text-xs font-bold text-muted block mb-1">Nama Pelanggan *</label>
            <div className="relative">
              <User className="w-4 h-4 text-muted absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Contoh: Pak Anton"
                value={customer.name}
                onChange={(e) => setCustomer({ ...customer, name: e.target.value })}
                className="w-full bg-surface border border-border text-foreground rounded-xl pl-9 pr-3 py-2.5 text-xs focus:outline-none focus:border-primary"
              />
            </div>
          </div>
          <div>
            <label className="text-xs font-bold text-muted block mb-1">Nomor WhatsApp / HP *</label>
            <div className="relative">
              <Phone className="w-4 h-4 text-muted absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="0812xxxxxxxx"
                value={customer.phone}
                onChange={(e) => setCustomer({ ...customer, phone: e.target.value })}
                className="w-full bg-surface border border-border text-foreground rounded-xl pl-9 pr-3 py-2.5 text-xs focus:outline-none focus:border-primary"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Product Selector */}
      <div className="classic-card p-5 rounded-2xl border-2 border-border space-y-4">
        <h3 className="font-display font-bold text-sm text-foreground">
          2. Pilih Onderdil dari Gudang Tersedia
        </h3>
        <div className="relative">
          <Search className="w-4 h-4 text-muted absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            placeholder="Cari nama sparepart atau SKU..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 bg-surface border border-border text-foreground rounded-xl px-3 py-2.5 text-xs focus:outline-none focus:border-primary"
          />
        </div>

        {loadingProducts ? (
          <div className="py-8 flex justify-center items-center gap-2 text-xs text-muted">
            <Loader2 className="w-4 h-4 animate-spin text-primary" /> Memuat stok gudang...
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 max-h-64 overflow-y-auto pr-1">
            {filteredProducts.slice(0, 24).map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => addToCart(p)}
                className="text-left p-3 bg-surface hover:bg-primary-light/50 border border-border hover:border-primary/40 rounded-xl transition-all flex items-center justify-between gap-2 cursor-pointer"
              >
                <div className="min-w-0">
                  <p className="text-xs font-bold text-foreground truncate">{p.name}</p>
                  <p className="text-[11px] text-muted mt-0.5">
                    <span className="text-primary font-bold">{formatRupiah(p.price)}</span> • Sisa Stok:{" "}
                    <strong>{p.stock}</strong>
                  </p>
                </div>
                <span className="w-7 h-7 rounded-lg bg-primary text-white flex items-center justify-center shrink-0">
                  <Plus className="w-4 h-4" />
                </span>
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Cart Summary */}
      {cart.length > 0 && (
        <div className="classic-card p-5 rounded-2xl border-2 border-primary/40 space-y-4">
          <h3 className="font-display font-bold text-base text-foreground flex items-center gap-2">
            <Package className="w-5 h-5 text-primary" />
            Keranjang Belanja ({cart.length} jenis barang)
          </h3>

          <div className="space-y-2">
            {cart.map((c) => (
              <div
                key={c.productId}
                className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 p-3 bg-surface-hover rounded-xl border border-border"
              >
                <div>
                  <p className="text-xs font-bold text-foreground">{c.name}</p>
                  <p className="text-[11px] text-muted">{formatRupiah(c.price)} / pcs</p>
                </div>

                <div className="flex items-center justify-between sm:justify-end gap-3">
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => updateQty(c.productId, -1)}
                      className="w-7 h-7 rounded-lg bg-surface border border-border flex items-center justify-center hover:bg-border cursor-pointer"
                    >
                      <Minus className="w-3.5 h-3.5" />
                    </button>
                    <span className="text-xs font-extrabold w-6 text-center">{c.quantity}</span>
                    <button
                      type="button"
                      onClick={() => updateQty(c.productId, 1)}
                      className="w-7 h-7 rounded-lg bg-surface border border-border flex items-center justify-center hover:bg-border cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <span className="text-sm font-black text-primary font-display min-w-[90px] text-right">
                    {formatRupiah(c.price * c.quantity)}
                  </span>

                  <button
                    type="button"
                    onClick={() => removeFromCart(c.productId)}
                    className="p-1.5 text-red-600 hover:bg-red-50 rounded-lg cursor-pointer"
                    title="Hapus"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>

          <div className="flex items-center justify-between border-t border-border pt-3">
            <span className="text-sm font-bold text-foreground">Total Tagihan</span>
            <span className="text-2xl font-black text-primary font-display">{formatRupiah(total)}</span>
          </div>
        </div>
      )}

      <button
        type="button"
        onClick={handleSubmit}
        disabled={loading || cart.length === 0}
        className="w-full btn-primary py-3.5 font-bold text-sm inline-flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer"
      >
        {loading ? <Loader2 className="animate-spin w-4 h-4" /> : <ShoppingCart className="w-4 h-4" />}
        <span>Buat Pesanan & Potong Stok Otomatis</span>
      </button>
    </div>
  );
}
