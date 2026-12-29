"use client";

import React from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import {
  X,
  ShoppingBag,
  Trash2,
  Plus,
  Minus,
  ArrowRight,
  Package,
} from "lucide-react";
import { useCart } from "@/context/CartContext";
import { formatRupiah } from "@/data/motorcycles";

export default function CartDrawer() {
  const {
    items,
    removeItem,
    updateQuantity,
    clearCart,
    getItemCount,
    getSubtotal,
    isCartOpen,
    closeCart,
    guestSessionResetNotice,
    dismissGuestSessionResetNotice,
  } = useCart();

  const itemCount = getItemCount();
  const subtotal = getSubtotal();

  return (
    <AnimatePresence>
      {isCartOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            className="fixed inset-0 z-[60] bg-black/50 backdrop-blur-sm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={closeCart}
          />

          {/* Drawer Panel */}
          <motion.aside
            className="fixed top-0 right-0 z-[61] h-full w-full max-w-md flex flex-col bg-surface border-l border-border shadow-2xl"
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", stiffness: 300, damping: 30 }}
          >
            {/* Header */}
            <div className="flex items-center justify-between p-5 border-b border-border">
              <div className="flex items-center gap-2.5">
                <div className="w-10 h-10 rounded-xl bg-primary-light border border-primary/20 flex items-center justify-center">
                  <ShoppingBag className="w-5 h-5 text-primary" />
                </div>
                <div>
                  <h2 className="font-display font-bold text-foreground text-lg">
                    Keranjang
                  </h2>
                  <p className="text-xs text-muted">
                    {itemCount} {itemCount === 1 ? "barang" : "barang"}
                  </p>
                </div>
              </div>
              <button
                onClick={closeCart}
                className="p-2 rounded-lg hover:bg-surface-hover text-muted hover:text-foreground transition-colors cursor-pointer"
                aria-label="Tutup keranjang"
                id="cart-drawer-close"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Cart Items */}
            <div className="flex-1 overflow-y-auto">
              {guestSessionResetNotice && (
                <div className="m-4 p-3 rounded-xl bg-amber-50 border border-amber-300 text-xs text-amber-950 flex items-start justify-between gap-2">
                  <span>
                    Keranjang tamu dikosongkan otomatis setelah 15 menit tidak ada aktivitas agar harga selalu terbaru.
                  </span>
                  <button
                    type="button"
                    onClick={dismissGuestSessionResetNotice}
                    className="p-0.5 hover:bg-amber-200/70 rounded cursor-pointer shrink-0"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}
              {items.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-full text-center p-8">
                  <div className="w-20 h-20 rounded-2xl bg-surface-hover flex items-center justify-center mb-5">
                    <ShoppingBag className="w-10 h-10 text-muted/30" />
                  </div>
                  <p className="font-display font-bold text-foreground mb-1">
                    Keranjang kosong
                  </p>
                  <p className="text-sm text-muted mb-6">
                    Yuk, cari sparepart untuk motor kamu!
                  </p>
                  <Link
                    href="/sparepart"
                    onClick={closeCart}
                    className="btn-primary inline-flex items-center gap-2 text-sm"
                  >
                    <Package className="w-4 h-4" />
                    Cari Sparepart
                  </Link>
                </div>
              ) : (
                <ul className="divide-y divide-border">
                  {items.map((item) => (
                    <li key={item.product.id} className="p-4">
                      <div className="flex gap-3">
                        {/* Product icon area */}
                        <div className="w-16 h-16 rounded-xl bg-surface-hover border border-border flex items-center justify-center shrink-0">
                          <Package className="w-6 h-6 text-muted/40" />
                        </div>

                        {/* Product info */}
                        <div className="flex-1 min-w-0">
                          <h3 className="text-sm font-semibold text-foreground leading-tight truncate">
                            {item.product.name}
                          </h3>
                          <p className="text-xs text-muted mt-0.5">
                            {item.product.brand}
                          </p>
                          {item.motorcycleName && (
                            <p className="text-[10px] text-primary/60 mt-0.5">
                              Untuk {item.motorcycleName}
                            </p>
                          )}
                          <p className="text-sm font-bold text-primary mt-1.5">
                            {formatRupiah(item.product.price)}
                          </p>
                        </div>

                        {/* Remove button */}
                        <button
                          onClick={() => removeItem(item.product.id)}
                          className="self-start p-1.5 rounded-lg text-muted/50 hover:text-red-500 hover:bg-red-50 transition-colors cursor-pointer"
                          aria-label={`Hapus ${item.product.name} dari keranjang`}
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>

                      {/* Quantity controls */}
                      <div className="flex items-center justify-between mt-3">
                        <div className="flex items-center gap-0.5 border border-border rounded-lg overflow-hidden">
                          <button
                            onClick={() =>
                              updateQuantity(
                                item.product.id,
                                item.quantity - 1
                              )
                            }
                            className="w-8 h-8 flex items-center justify-center text-muted hover:text-foreground hover:bg-surface-hover transition-colors cursor-pointer"
                            aria-label="Kurangi jumlah"
                          >
                            <Minus className="w-3.5 h-3.5" />
                          </button>
                          <span className="w-10 text-center text-sm font-semibold text-foreground select-none">
                            {item.quantity}
                          </span>
                          <button
                            onClick={() =>
                              updateQuantity(
                                item.product.id,
                                item.quantity + 1
                              )
                            }
                            className="w-8 h-8 flex items-center justify-center text-muted hover:text-foreground hover:bg-surface-hover transition-colors cursor-pointer"
                            aria-label="Tambah jumlah"
                          >
                            <Plus className="w-3.5 h-3.5" />
                          </button>
                        </div>
                        <p className="text-sm font-bold text-foreground">
                          {formatRupiah(item.product.price * item.quantity)}
                        </p>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {/* Footer — Summary & Actions */}
            {items.length > 0 && (
              <div className="border-t border-border p-5 space-y-4">
                {/* Subtotal */}
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-muted">
                    Subtotal ({itemCount} barang)
                  </span>
                  <span className="text-xl font-bold text-primary font-display">
                    {formatRupiah(subtotal)}
                  </span>
                </div>

                <p className="text-[11px] text-muted leading-relaxed">
                  Pembayaran dilakukan di bengkel saat pengambilan barang.
                </p>

                {/* Action buttons */}
                <div className="flex flex-col gap-2">
                  <Link
                    href="/checkout"
                    onClick={closeCart}
                    className="btn-primary inline-flex items-center justify-center gap-2 py-3 text-base font-semibold"
                    id="cart-checkout-btn"
                  >
                    Checkout
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                  <div className="flex gap-2">
                    <Link
                      href="/cart"
                      onClick={closeCart}
                      className="flex-1 btn-secondary inline-flex items-center justify-center gap-2 py-2.5 text-sm"
                      id="cart-view-full-btn"
                    >
                      Lihat Keranjang
                    </Link>
                    <button
                      onClick={clearCart}
                      className="px-4 py-2.5 rounded-lg text-sm font-medium text-red-500 hover:bg-red-50 border border-red-200 transition-colors cursor-pointer"
                      id="cart-clear-btn"
                    >
                      Kosongkan
                    </button>
                  </div>
                </div>
              </div>
            )}
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
