"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowLeft,
  ShoppingBag,
  Package,
  Bike,
  MapPin,
  Phone,
  User,
  CheckCircle,
  AlertCircle,
  Loader2,
  ShoppingCart,
  ArrowRight,
  MessageCircle,
  Copy,
  Check,
  FileText,
  RefreshCw,
} from "lucide-react";
import { useCart } from "@/context/CartContext";
import { formatRupiah } from "@/data/motorcycles";

type CheckoutStep = "review" | "submitting" | "success" | "error";

interface PriceConflictData {
  serverTotal: number;
  priceChanges: Array<{
    productId: string;
    name: string;
    clientPrice: number;
    serverPrice: number;
  }>;
}

export default function CheckoutPage() {
  const router = useRouter();
  const { items, getItemCount, getSubtotal, clearCart, syncPrices } = useCart();
  const [user, setUser] = useState<any>(null);
  const [loaded, setLoaded] = useState(false);
  const [step, setStep] = useState<CheckoutStep>("review");
  const [orderId, setOrderId] = useState<string | null>(null);
  const [receiptCode, setReceiptCode] = useState<string | null>(null);
  const [waUrl, setWaUrl] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState("");
  const [priceConflict, setPriceConflict] = useState<PriceConflictData | null>(null);

  // Guest Pre-Order fields (when not logged in)
  const [guestName, setGuestName] = useState("");
  const [guestPhone, setGuestPhone] = useState("");
  const [vehicleInfo, setVehicleInfo] = useState("");
  const [notes, setNotes] = useState("");

  const [lastOrder, setLastOrder] = useState<{
    id: string;
    receiptNumber?: string;
    isGuestPreOrder?: boolean;
    customerName: string;
    items: any[];
    total: number;
    date: Date;
  } | null>(null);
  const [copied, setCopied] = useState(false);

  const itemCount = getItemCount();
  const subtotal = getSubtotal();

  useEffect(() => {
    syncPrices();
    fetch("/api/auth/session")
      .then((res) => res.json())
      .then((data) => {
        setUser(data.user);
        setLoaded(true);
      })
      .catch(() => {
        setUser(null);
        setLoaded(true);
      });
  }, [syncPrices]);

  useEffect(() => {
    if (loaded && items.length === 0 && step !== "success") {
      router.replace("/cart");
    }
  }, [loaded, items.length, step, router]);

  const handleSubmitOrder = async (acceptUpdatedPrice = false) => {
    setErrorMsg("");
    setPriceConflict(null);

    if (!user) {
      if (guestName.trim().length < 2) {
        setErrorMsg("Masukkan nama pemesan minimal 2 huruf.");
        setStep("error");
        return;
      }
      if (!guestPhone.trim()) {
        setErrorMsg("Masukkan nomor WhatsApp aktif untuk konfirmasi kasir.");
        setStep("error");
        return;
      }
    }

    setStep("submitting");

    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          items: items.map((item) => ({
            productId: item.product.id,
            productName: item.product.name,
            quantity: item.quantity,
            unitPrice: item.product.price,
          })),
          expectedTotal: subtotal,
          acceptUpdatedPrice,
          customerName: user ? user.name : guestName.trim(),
          customerPhone: user ? undefined : guestPhone.trim(),
          vehicleInfo: vehicleInfo.trim() || items.find((i) => i.motorcycleName)?.motorcycleName || "",
          notes: notes.trim(),
          source: "online",
        }),
      });

      const data = await res.json();

      if (res.status === 409 && data.error === "PRICE_CHANGED") {
        await syncPrices();
        setPriceConflict({
          serverTotal: data.serverTotal,
          priceChanges: data.priceChanges || [],
        });
        setStep("review");
        return;
      }

      if (!res.ok) {
        throw new Error(data.error || "Gagal membuat pesanan");
      }

      const createdId = data.order?.id || null;
      const code = data.order?.receiptNumber || (createdId ? `#${createdId.slice(-6).toUpperCase()}` : null);
      setOrderId(createdId);
      setReceiptCode(code);
      setWaUrl(data.whatsappUrl || null);
      setLastOrder({
        id: createdId || `PO-${Date.now().toString().slice(-6)}`,
        receiptNumber: code || undefined,
        isGuestPreOrder: Boolean(data.isGuestPreOrder),
        customerName: user ? user.name : guestName.trim(),
        items: [...items],
        total: data.order?.total ?? subtotal,
        date: new Date(),
      });
      setStep("success");
      clearCart();
    } catch (err: any) {
      setErrorMsg(err.message || "Terjadi kesalahan. Silakan coba lagi.");
      setStep("error");
    }
  };

  if (!loaded) {
    return (
      <div className="max-w-3xl mx-auto px-4 md:px-8 py-16 text-center">
        <Loader2 className="w-8 h-8 animate-spin text-primary mx-auto" />
      </div>
    );
  }

  if (step === "success") {
    const waPhone = process.env.NEXT_PUBLIC_WHATSAPP_BENGKEL || "6281234567890";
    const orderCode =
      receiptCode ||
      (orderId ? `#${orderId.slice(-6).toUpperCase()}` : "#ORDER-BARU");

    const itemsListText = (lastOrder?.items || [])
      .map(
        (it, idx) =>
          `${idx + 1}. ${it.product.name} (${it.quantity}x) = ${formatRupiah(
            it.product.price * it.quantity
          )}`
      )
      .join("\n");
    const waText = `*${lastOrder?.isGuestPreOrder ? "PRE-ORDER PRODUK" : "PESANAN PRODUK"} - BINTANG ULI MOTOR*
Kode Pesanan: ${orderCode}
Nama Pemesan: ${lastOrder?.customerName || "Pelanggan"}
Tanggal: ${new Date().toLocaleDateString("id-ID", {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric",
    })}

*Daftar Produk:*
${itemsListText}

*Estimasi Total: ${formatRupiah(lastOrder?.total || subtotal)}*
_Mohon konfirmasi ketersediaan & kesiapan barang di rak ya kasir._`;

    const finalWaHref =
      waUrl || `https://wa.me/${waPhone}?text=${encodeURIComponent(waText)}`;

    const handleCopy = () => {
      navigator.clipboard.writeText(waText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    };

    return (
      <div className="max-w-xl mx-auto px-4 md:px-8 py-10">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="classic-card p-6 md:p-8 text-center"
        >
          <div className="w-16 h-16 rounded-full bg-emerald-500/10 border-2 border-emerald-500/30 flex items-center justify-center mx-auto mb-4">
            <CheckCircle className="w-8 h-8 text-emerald-600" />
          </div>

          <span className="inline-block px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 text-xs font-bold mb-2">
            {lastOrder?.isGuestPreOrder
              ? "PRE-ORDER MASUK • KONFIRMASI WA"
              : "PESANAN BERHASIL TERCATAT"}
          </span>
          <h2 className="text-2xl font-bold text-foreground mb-1">
            Terima Kasih, {lastOrder?.customerName || "Pelanggan"}!
          </h2>
          <p className="text-sm text-muted mb-6">
            {lastOrder?.isGuestPreOrder
              ? "Silakan klik tombol WhatsApp di bawah agar kasir menyiapkan barang untuk Anda (stok belum dikunci sampai dikonfirmasi)."
              : "Pesanan produk Anda sudah masuk ke antrean kasir Bengkel Bintang Uli Motor."}
          </p>

          <div className="bg-surface-hover/80 rounded-2xl border border-border p-5 text-left mb-6 space-y-4">
            <div className="flex items-center justify-between border-b border-border pb-3">
              <div className="flex items-center gap-2">
                <FileText className="w-4 h-4 text-primary" />
                <span className="font-bold text-sm text-foreground">
                  Ringkasan Pesanan
                </span>
              </div>
              <span className="font-mono font-bold text-sm text-primary">
                {orderCode}
              </span>
            </div>

            <div className="space-y-2 text-xs">
              {(lastOrder?.items || []).map((it, idx) => (
                <div
                  key={idx}
                  className="flex justify-between items-center text-foreground"
                >
                  <span className="font-medium truncate max-w-[230px]">
                    {it.product.name}{" "}
                    <span className="text-muted">× {it.quantity}</span>
                  </span>
                  <span className="font-semibold text-primary font-display tabular-nums shrink-0 ml-2">
                    {formatRupiah(it.product.price * it.quantity)}
                  </span>
                </div>
              ))}
            </div>

            <div className="border-t border-border pt-3 flex justify-between items-center">
              <span className="text-xs font-bold text-muted uppercase tracking-wider">
                Estimasi Total
              </span>
              <span className="text-lg font-black text-primary font-display tabular-nums">
                {formatRupiah(lastOrder?.total || subtotal)}
              </span>
            </div>
            <p className="text-[11px] text-muted italic">
              * Bayar langsung di kasir bengkel saat mengambil barang atau setelah pemasangan (Tunai / QRIS).
            </p>
          </div>

          <div className="space-y-2.5 mb-6">
            <a
              href={finalWaHref}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full inline-flex items-center justify-center gap-2.5 py-3.5 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-sm shadow-md transition-all cursor-pointer group"
              id="checkout-confirm-wa"
            >
              <MessageCircle className="w-5 h-5 text-white group-hover:scale-110 transition-transform" />
              Konfirmasi Cepat ke WhatsApp Kasir
            </a>

            <button
              onClick={handleCopy}
              className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-surface hover:bg-surface-hover text-muted hover:text-foreground border border-border text-xs font-semibold transition-all cursor-pointer"
            >
              {copied ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-600" />
                  <span className="text-emerald-600">
                    Rincian Berhasil Disalin!
                  </span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  <span>Salin Rincian Pesanan</span>
                </>
              )}
            </button>
          </div>

          <div className="flex flex-col sm:flex-row gap-3">
            {user ? (
              <Link
                href="/account/orders"
                className="btn-primary flex-1 inline-flex items-center justify-center gap-2 py-2.5 text-sm"
              >
                Lihat Pesanan Produk
                <ArrowRight className="w-4 h-4" />
              </Link>
            ) : (
              <Link
                href="/cek-nota"
                className="btn-primary flex-1 inline-flex items-center justify-center gap-2 py-2.5 text-sm"
              >
                Cek Status via Kode Nota
                <ArrowRight className="w-4 h-4" />
              </Link>
            )}
            <Link
              href="/sparepart"
              className="btn-secondary flex-1 inline-flex items-center justify-center gap-2 py-2.5 text-sm"
            >
              Lihat Produk Lain
            </Link>
          </div>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-4 md:px-8 py-8 md:py-12">
      <div className="mb-8">
        <Link
          href="/cart"
          className="inline-flex items-center gap-1 text-sm text-muted hover:text-primary mb-4 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" /> Kembali ke Keranjang
        </Link>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <h1 className="text-2xl md:text-3xl font-bold text-foreground flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-primary-light border border-primary/20 flex items-center justify-center">
              <ShoppingBag className="w-5 h-5 text-primary" />
            </div>
            {user ? "Konfirmasi Pesanan" : "Pesan Cepat Tanpa Login"}
          </h1>
          {!user && (
            <Link
              href={`/login?returnUrl=${encodeURIComponent("/checkout")}`}
              className="text-xs font-semibold text-primary hover:underline"
            >
              Punya akun? Masuk di sini →
            </Link>
          )}
        </div>
      </div>

      {priceConflict && (
        <div className="mb-6 p-5 rounded-2xl bg-amber-50 border-2 border-amber-400 text-amber-950 space-y-3">
          <div className="flex items-start gap-2.5">
            <RefreshCw className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
            <div>
              <h3 className="font-bold text-sm">
                Harga Baru Saja Diperbarui oleh Admin Bengkel
              </h3>
              <p className="text-xs text-amber-900 mt-0.5">
                Demi transparansi, sistem menyesuaikan harga keranjang Anda dengan harga terbaru saat ini:
              </p>
              {priceConflict.priceChanges.length > 0 && (
                <ul className="mt-2 space-y-1 text-xs">
                  {priceConflict.priceChanges.map((ch) => (
                    <li key={ch.productId} className="tabular-nums">
                      • <strong>{ch.name}</strong>:{" "}
                      <span className="line-through">
                        {formatRupiah(ch.clientPrice)}
                      </span>{" "}
                      →{" "}
                      <span className="font-bold text-primary">
                        {formatRupiah(ch.serverPrice)}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
          <button
            type="button"
            onClick={() => handleSubmitOrder(true)}
            className="btn-primary text-xs py-2.5 px-4 font-bold inline-flex items-center gap-2 cursor-pointer"
          >
            Setujui Harga Baru ({formatRupiah(priceConflict.serverTotal)}) &amp; Kirim Pesanan
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          {/* Customer Info */}
          <div className="classic-card p-6">
            <h3 className="font-bold text-foreground mb-4 flex items-center gap-2">
              <User className="w-4 h-4 text-primary" />
              {user ? "Informasi Pembeli" : "Data Singkat Pemesan (Cukup Nama & No. WA)"}
            </h3>

            {user ? (
              <div className="space-y-3">
                <div className="flex items-center gap-3 p-3 rounded-lg bg-surface-hover">
                  <User className="w-4 h-4 text-muted" />
                  <div>
                    <p className="text-xs text-muted">Nama</p>
                    <p className="font-medium text-foreground">{user.name}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3 p-3 rounded-lg bg-surface-hover">
                  <Phone className="w-4 h-4 text-muted" />
                  <div>
                    <p className="text-xs text-muted">WhatsApp</p>
                    <p className="font-medium text-foreground">
                      Terdaftar di akun
                    </p>
                  </div>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-bold text-muted block mb-1.5">
                    Nama Lengkap <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={guestName}
                    onChange={(e) => setGuestName(e.target.value)}
                    placeholder="Contoh: Pak Budi"
                    className="classic-input"
                    id="guest-checkout-name"
                    required
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-muted block mb-1.5">
                    Nomor WhatsApp Aktif <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="tel"
                    value={guestPhone}
                    onChange={(e) => setGuestPhone(e.target.value)}
                    placeholder="Contoh: 081234567890"
                    className="classic-input"
                    id="guest-checkout-phone"
                    required
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="text-xs font-bold text-muted block mb-1.5">
                    Tipe Motor Anda (Opsional)
                  </label>
                  <input
                    type="text"
                    value={vehicleInfo}
                    onChange={(e) => setVehicleInfo(e.target.value)}
                    placeholder="Contoh: Honda Vario 125 / Supra X"
                    className="classic-input"
                    id="guest-checkout-vehicle"
                  />
                </div>
              </div>
            )}
          </div>

          <div className="classic-card p-6">
            <h3 className="font-bold text-foreground mb-4 flex items-center gap-2">
              <MapPin className="w-4 h-4 text-primary" />
              Pengambilan di Bengkel
            </h3>
            <div className="p-4 rounded-xl bg-primary-light border border-primary/20">
              <p className="font-semibold text-foreground mb-1">
                Bengkel Bintang Uli Motor
              </p>
              <p className="text-sm text-muted leading-relaxed">
                {user
                  ? "Pesanan diambil langsung di bengkel. Pembayaran dilakukan di tempat saat pengambilan barang."
                  : "Pre-order tidak langsung mengunci stok sampai kasir mengonfirmasi via WhatsApp. Bayar di tempat saat barang diambil atau dipasang."}
              </p>
            </div>
          </div>

          <div className="classic-card p-6">
            <h3 className="font-bold text-foreground mb-4">
              Catatan (Opsional)
            </h3>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Contoh: sekalian pasang atau ambil sore jam 4..."
              className="classic-textarea min-h-[80px]"
              id="checkout-notes"
            />
          </div>

          <div className="classic-card overflow-hidden">
            <div className="p-5 border-b border-border">
              <h3 className="font-bold text-foreground flex items-center gap-2">
                <ShoppingCart className="w-4 h-4 text-primary" />
                Pesanan ({itemCount} barang)
              </h3>
            </div>
            <ul className="divide-y divide-border">
              {items.map((item) => (
                <li key={item.product.id} className="p-4 flex gap-3">
                  <div className="w-14 h-14 rounded-lg bg-surface-hover border border-border flex items-center justify-center shrink-0">
                    <Package className="w-5 h-5 text-muted/30" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-foreground truncate">
                      {item.product.name}
                    </p>
                    <p className="text-xs text-muted">{item.product.brand}</p>
                    {item.motorcycleName && (
                      <p className="text-[10px] text-primary/70 flex items-center gap-1 mt-0.5">
                        <Bike className="w-3 h-3" />
                        {item.motorcycleName}
                      </p>
                    )}
                  </div>
                  <div className="text-right shrink-0 tabular-nums">
                    <p className="text-sm font-medium text-foreground">
                      {item.quantity}×
                    </p>
                    <p className="text-sm font-bold text-primary">
                      {formatRupiah(item.product.price * item.quantity)}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="lg:col-span-1">
          <div className="classic-card p-6 sticky top-[calc(var(--nav-height)+1.5rem)]">
            <h3 className="font-bold text-foreground text-lg mb-5">
              Ringkasan Estimasi
            </h3>

            <div className="space-y-3 mb-5">
              <div className="flex justify-between text-sm">
                <span className="text-muted">
                  Subtotal ({itemCount} barang)
                </span>
                <span className="font-medium text-foreground tabular-nums">
                  {formatRupiah(subtotal)}
                </span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted">Biaya Pesan</span>
                <span className="font-medium text-emerald-600">Gratis</span>
              </div>
            </div>

            <div className="border-t border-border pt-4 mb-6">
              <div className="flex justify-between items-end">
                <span className="font-semibold text-foreground">
                  Estimasi Bayar
                </span>
                <span className="text-2xl font-bold text-primary font-display tabular-nums">
                  {formatRupiah(subtotal)}
                </span>
              </div>
            </div>

            <AnimatePresence>
              {step === "error" && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  className="mb-4 p-3 rounded-lg bg-red-50 border border-red-200 text-red-600 text-sm flex items-start gap-2"
                >
                  <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
                  <span>{errorMsg}</span>
                </motion.div>
              )}
            </AnimatePresence>

            <button
              onClick={() => handleSubmitOrder(false)}
              disabled={step === "submitting" || items.length === 0}
              className="btn-primary w-full inline-flex items-center justify-center gap-2 py-3.5 text-base font-semibold disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
              id="checkout-submit"
            >
              {step === "submitting" ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  Memproses...
                </>
              ) : (
                <>
                  {user ? "Buat Pesanan" : "Kirim Pre-Order & Chat WA"}
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>

            <p className="text-[11px] text-muted mt-4 leading-relaxed text-center">
              Pembayaran dilakukan langsung di kasir Bengkel Bintang Uli Motor saat barang diambil/dipasang. Harga akhir diverifikasi langsung dari server.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
