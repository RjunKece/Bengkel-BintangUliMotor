"use client";

import React from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  ShoppingBag,
  Trash2,
  Plus,
  Minus,
  ArrowRight,
  ArrowLeft,
  Package,
  ShoppingCart,
  Bike,
} from "lucide-react";
import { useCart } from "@/context/CartContext";
import { formatRupiah } from "@/data/motorcycles";

export default function CartPage() {
  const {
    items,
    removeItem,
    updateQuantity,
    clearCart,
    getItemCount,
    getSubtotal,
    priceChanges,
    dismissPriceChanges,
    syncPrices,
  } = useCart();

  React.useEffect(() => {
    syncPrices();
  }, [syncPrices]);

  const itemCount = getItemCount();
  const subtotal = getSubtotal();

  return (
    <div className="max-w-5xl mx-auto px-4 md:px-8 py-8 md:py-12">
      {/* Header */}
      <div className="mb-8">
        <Link
          href="/sparepart"
          className="inline-flex items-center gap-1 text-sm text-muted hover:text-primary mb-4 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" /> Kembali ke Sparepart
        </Link>
        <div className="flex items-center justify-between">
          <h1 className="text-2xl md:text-3xl font-bold text-foreground flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-primary-light border border-primary/20 flex items-center justify-center">
              <ShoppingCart className="w-5 h-5 text-primary" />
            </div>
            Keranjang Belanja
          </h1>
          {items.length > 0 && (
            <button
              onClick={clearCart}
              className="text-sm font-medium text-red-500 hover:text-red-600 hover:bg-red-50 px-3 py-1.5 rounded-lg transition-colors cursor-pointer"
            >
              Kosongkan Keranjang
            </button>
          )}
        </div>

        {priceChanges.length > 0 && (
          <div className="mt-4 p-4 rounded-xl bg-amber-50 border-2 border-amber-300 text-xs text-amber-950 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <p className="font-bold">Harga Baru Saja Diperbarui Mengikuti Daftar Resmi Bengkel:</p>
              <ul className="mt-1 space-y-0.5 text-amber-900">
                {priceChanges.map((ch) => (
                  <li key={ch.productId} className="tabular-nums">
                    • <strong>{ch.name}</strong>: <span className="line-through">{formatRupiah(ch.oldPrice)}</span> →{" "}
                    <span className="font-bold">{formatRupiah(ch.newPrice)}</span>
                  </li>
                ))}
              </ul>
            </div>
            <button
              type="button"
              onClick={dismissPriceChanges}
              className="px-3 py-1.5 rounded-lg bg-amber-200/70 hover:bg-amber-200 font-bold text-amber-950 shrink-0 cursor-pointer"
            >
              Mengerti
            </button>
          </div>
        )}
      </div>

      {items.length === 0 ? (
        /* Empty State */
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="classic-card p-12 md:p-16 text-center"
        >
          <div className="w-24 h-24 rounded-2xl bg-surface-hover flex items-center justify-center mx-auto mb-6">
            <ShoppingBag className="w-12 h-12 text-muted/30" />
          </div>
          <h2 className="text-xl font-bold text-foreground mb-2">
            Keranjang kamu masih kosong
          </h2>
          <p className="text-muted mb-8 max-w-md mx-auto">
            Temukan sparepart motor yang kamu butuhkan dan tambahkan ke
            keranjang.
          </p>
          <Link
            href="/sparepart"
            className="btn-primary inline-flex items-center gap-2 text-base py-3 px-6"
          >
            <Package className="w-5 h-5" />
            Cari Sparepart
          </Link>
        </motion.div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Cart Items */}
          <div className="lg:col-span-2 space-y-4">
            {items.map((item, index) => (
              <motion.div
                key={item.product.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
                className="classic-card p-5"
              >
                <div className="flex gap-4">
                  {/* Product visual */}
                  <div className="w-20 h-20 md:w-24 md:h-24 rounded-xl bg-surface-hover border border-border flex items-center justify-center shrink-0">
                    <Package className="w-8 h-8 text-muted/30" />
                  </div>

                  {/* Product info */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <h3 className="font-semibold text-foreground leading-tight">
                          {item.product.name}
                        </h3>
                        <p className="text-sm text-muted mt-0.5">
                          {item.product.brand}
                        </p>
                        {item.motorcycleName && (
                          <p className="text-xs text-primary/70 mt-1 flex items-center gap-1">
                            <Bike className="w-3 h-3" />
                            {item.motorcycleName}
                          </p>
                        )}
                      </div>
                      <button
                        onClick={() => removeItem(item.product.id)}
                        className="p-2 rounded-lg text-muted/50 hover:text-red-500 hover:bg-red-50 transition-colors cursor-pointer shrink-0"
                        aria-label={`Hapus ${item.product.name}`}
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>

                    {/* Price + Quantity */}
                    <div className="flex items-center justify-between mt-4">
                      {/* Quantity controls */}
                      <div className="flex items-center gap-0.5 border border-border rounded-lg overflow-hidden">
                        <button
                          onClick={() =>
                            updateQuantity(item.product.id, item.quantity - 1)
                          }
                          className="w-9 h-9 flex items-center justify-center text-muted hover:text-foreground hover:bg-surface-hover transition-colors cursor-pointer"
                          aria-label="Kurangi jumlah"
                        >
                          <Minus className="w-4 h-4" />
                        </button>
                        <span className="w-12 text-center text-sm font-semibold text-foreground select-none">
                          {item.quantity}
                        </span>
                        <button
                          onClick={() =>
                            updateQuantity(item.product.id, item.quantity + 1)
                          }
                          className="w-9 h-9 flex items-center justify-center text-muted hover:text-foreground hover:bg-surface-hover transition-colors cursor-pointer"
                          aria-label="Tambah jumlah"
                        >
                          <Plus className="w-4 h-4" />
                        </button>
                      </div>

                      {/* Price */}
                      <div className="text-right">
                        {item.quantity > 1 && (
                          <p className="text-xs text-muted">
                            {item.quantity} × {formatRupiah(item.product.price)}
                          </p>
                        )}
                        <p className="text-lg font-bold text-primary font-display">
                          {formatRupiah(item.product.price * item.quantity)}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>

          {/* Order Summary */}
          <div className="lg:col-span-1">
            <div className="classic-card p-6 sticky top-[calc(var(--nav-height)+1.5rem)]">
              <h3 className="font-bold text-foreground text-lg mb-5">
                Ringkasan Pesanan
              </h3>

              <div className="space-y-3 mb-5">
                <div className="flex justify-between text-sm">
                  <span className="text-muted">
                    Subtotal ({itemCount} barang)
                  </span>
                  <span className="font-medium text-foreground">
                    {formatRupiah(subtotal)}
                  </span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted">Ongkir</span>
                  <span className="font-medium text-emerald-600">Gratis</span>
                </div>
              </div>

              <div className="border-t border-border pt-4 mb-6">
                <div className="flex justify-between">
                  <span className="font-semibold text-foreground">Total</span>
                  <span className="text-2xl font-bold text-primary font-display">
                    {formatRupiah(subtotal)}
                  </span>
                </div>
              </div>

              <p className="text-xs text-muted mb-5 leading-relaxed">
                Pembayaran dilakukan langsung di bengkel saat pengambilan barang.
              </p>

              <Link
                href="/checkout"
                className="btn-primary w-full inline-flex items-center justify-center gap-2 py-3 text-base font-semibold"
                id="cart-page-checkout"
              >
                Lanjut ke Checkout
                <ArrowRight className="w-4 h-4" />
              </Link>

              <Link
                href="/sparepart"
                className="btn-secondary w-full inline-flex items-center justify-center gap-2 py-2.5 text-sm mt-3"
              >
                <Package className="w-4 h-4" />
                Lanjut Belanja
              </Link>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
