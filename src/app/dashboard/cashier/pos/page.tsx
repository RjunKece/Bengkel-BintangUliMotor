"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import QRCode from "qrcode";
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
  Wrench,
  Wallet,
  QrCode,
  RotateCcw,
  Percent,
  Bike,
  ExternalLink,
  Receipt,
  CheckCircle2,
  Store,
  Briefcase,
  Info,
  History,
} from "lucide-react";
import { formatRupiah } from "@/data/motorcycles";
import ReceiptPrintableView, { ReceiptPayload } from "@/components/ReceiptPrintableView";
import ProductDetailModal from "@/components/ProductDetailModal";
import { useRealtimePriceSync } from "@/hooks/useRealtimePriceSync";

interface ServicePreset {
  id: string;
  name: string;
  difficulty: "ringan" | "sedang" | "sulit";
  defaultFee: number;
  suggestedPercent: number;
  desc: string;
}

const SERVICE_CATALOG: ServicePreset[] = [
  {
    id: "svc-oli",
    name: "Ganti Oli Mesin / Gardan",
    difficulty: "ringan",
    defaultFee: 10000,
    suggestedPercent: 10,
    desc: "Ringan • Cepat 15 menit",
  },
  {
    id: "svc-busi",
    name: "Pasang Busi / Bohlam / Filter",
    difficulty: "ringan",
    defaultFee: 10000,
    suggestedPercent: 10,
    desc: "Ringan • Perawatan harian",
  },
  {
    id: "svc-ringan",
    name: "Servis Ringan + Cek Rem & Rantai",
    difficulty: "ringan",
    defaultFee: 45000,
    suggestedPercent: 10,
    desc: "Ringan • Tune-up ringan",
  },
  {
    id: "svc-rem",
    name: "Ganti Kampas Rem / Piringan",
    difficulty: "sedang",
    defaultFee: 25000,
    suggestedPercent: 20,
    desc: "Sedang • Bongkar kaliper/tromol",
  },
  {
    id: "svc-cvt",
    name: "Servis CVT / Pasang V-Belt & Roller",
    difficulty: "sedang",
    defaultFee: 50000,
    suggestedPercent: 20,
    desc: "Sedang • Bongkar bak CVT",
  },
  {
    id: "svc-injeksi",
    name: "Servis Injeksi & Throttle Body",
    difficulty: "sedang",
    defaultFee: 75000,
    suggestedPercent: 20,
    desc: "Sedang • Pembersihan sensor FI",
  },
  {
    id: "svc-bongkar-mesin",
    name: "Bongkar Mesin Bagian Atas (Head/Klep)",
    difficulty: "sulit",
    defaultFee: 150000,
    suggestedPercent: 35,
    desc: "Sulit • Butuh ketelitian tinggi",
  },
  {
    id: "svc-overhaul",
    name: "Turun Mesin Total / Overhaul & Piston",
    difficulty: "sulit",
    defaultFee: 280000,
    suggestedPercent: 35,
    desc: "Sulit • Pengerjaan berat & lama",
  },
];

const DIFFICULTY_PRESETS = [
  { id: "ringan", label: "🟢 Ringan (Oli/Busi)", percent: 10 },
  { id: "sedang", label: "🟡 Sedang (CVT/Rem)", percent: 20 },
  { id: "sulit", label: "🔴 Sulit (Bongkar Mesin)", percent: 35 },
  { id: "custom", label: "⚙️ Tanpa % / Custom", percent: 0 },
] as const;

export default function CashierPosPage() {
  const [products, setProducts] = useState<any[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [employees, setEmployees] = useState<any[]>([]);
  const [recentReceipts, setRecentReceipts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  // UNIFIED MODE DROPDOWN: 'belanja' (Belanja Barang) vs 'service' (Service & Pasang Barang)
  const [transactionMode, setTransactionMode] = useState<"belanja" | "service">("service");
  const [leftTab, setLeftTab] = useState<"parts" | "services">("parts");
  const [search, setSearch] = useState("");
  const [activeCategory, setActiveCategory] = useState("all");

  // Buyer type / Margin option BEFORE payment confirmation (Umum +20% vs Sesama Bengkel +10%)
  const [buyerType, setBuyerType] = useState<"umum" | "bengkel" | "normal">("normal");
  const [markupPercent, setMarkupPercent] = useState<number>(0);

  // Customer & Motor & Mechanic details recorded by Cashier
  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [vehicleInfo, setVehicleInfo] = useState("");
  const [motorCondition, setMotorCondition] = useState("");
  const [mechanicName, setMechanicName] = useState("");

  // Interactive Catalog & Manual Items (with + and - controls)
  const [cart, setCart] = useState<
    Array<{ productId: string; name: string; sku?: string; price: number; quantity: number; stock: number }>
  >([]);
  const [manualItems, setManualItems] = useState<
    Array<{ id: string; name: string; quantity: number; unitPrice: number }>
  >([]);
  const [showManualItemForm, setShowManualItemForm] = useState(false);
  const [newManualItem, setNewManualItem] = useState({ name: "", quantity: "1", unitPrice: "" });

  // Interactive Services & Difficulty Percentage Fee
  const [selectedServices, setSelectedServices] = useState<
    Array<{ id: string; presetId?: string; name: string; difficulty: "ringan" | "sedang" | "sulit"; fee: number }>
  >([]);
  const [showCustomServiceForm, setShowCustomServiceForm] = useState(false);
  const [newCustomSvc, setNewCustomSvc] = useState({
    name: "",
    difficulty: "sedang" as "ringan" | "sedang" | "sulit",
    fee: "30000",
  });

  const [difficultyLevel, setDifficultyLevel] = useState<string>("ringan");
  const [installFeePercent, setInstallFeePercent] = useState<number>(10);
  const [installFeeBaseMode, setInstallFeeBaseMode] = useState<"items" | "items_plus_services">("items");

  // Extra adjustments (+ tambah biaya / - diskon)
  const [extraAdjustment, setExtraAdjustment] = useState<number>(0);
  const [adjustmentNote, setAdjustmentNote] = useState<string>("");

  // Payment
  const [paymentMethod, setPaymentMethod] = useState<"Tunai" | "QRIS" | "Transfer">("Tunai");
  const [cashReceived, setCashReceived] = useState<string>("");
  const [qrisPreviewUrl, setQrisPreviewUrl] = useState<string>("");

  // Product detail modal
  const [detailProduct, setDetailProduct] = useState<any | null>(null);

  // Completed Receipt + auto-sync info
  const [completedReceipt, setCompletedReceipt] = useState<ReceiptPayload | null>(null);
  const [syncNotice, setSyncNotice] = useState<string>("");

  const fetchPosData = () => {
    setLoading(true);
    fetch("/api/cashier/pos")
      .then((r) => r.json())
      .then((data) => {
        setProducts((data.products || []).filter((p: any) => p.sku !== "JASA-SERVIS-POS"));
        setCategories(data.categories || []);
        setRecentReceipts(data.recentOrders || []);
        const emps = data.employees || [];
        setEmployees(emps);
        if (!mechanicName && emps.length > 0) {
          setMechanicName(emps[0].name);
        }
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchPosData();
  }, []);

  useRealtimePriceSync(() => {
    fetchPosData();
  }, true);

  // Switch between Belanja Barang and Service Barang cleanly
  const handleModeChange = (mode: "belanja" | "service") => {
    setTransactionMode(mode);
    setError("");
    if (mode === "belanja") {
      setLeftTab("parts");
      // Default Umum +20% when entering Belanja Barang
      if (buyerType === "normal") {
        setBuyerType("umum");
        setMarkupPercent(20);
      }
    } else {
      // Service mode keeps existing buyer margin choice or lets Kasir pick
      if (buyerType === "umum" && markupPercent === 20) {
        // Keep flexible or default normal 0% if preferred; let's allow user toggle freely!
      }
    }
  };

  const handleSelectBuyerType = (type: "umum" | "bengkel" | "normal") => {
    setBuyerType(type);
    if (type === "umum") setMarkupPercent(20);
    else if (type === "bengkel") setMarkupPercent(10);
    else setMarkupPercent(0);
  };

  // Catalog Item +/- actions (prevents accidental double-click!)
  const addCatalogItemOnce = (p: any) => {
    const existing = cart.find((c) => c.productId === p.id);
    if (existing) return; // Explicit [+] button handles increments once in cart!
    setCart([
      ...cart,
      { productId: p.id, name: p.name, sku: p.sku, price: p.price, quantity: 1, stock: p.stock },
    ]);
  };

  const updateCatalogQty = (productId: string, delta: number) => {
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

  const removeCatalogItem = (productId: string) => {
    setCart((prev) => prev.filter((c) => c.productId !== productId));
  };

  const handleAddManualItem = () => {
    if (!newManualItem.name.trim()) return;
    setManualItems((prev) => [
      ...prev,
      {
        id: `man-${Date.now()}`,
        name: newManualItem.name.trim(),
        quantity: Math.max(1, parseInt(newManualItem.quantity, 10) || 1),
        unitPrice: Math.max(0, parseFloat(newManualItem.unitPrice) || 0),
      },
    ]);
    setNewManualItem({ name: "", quantity: "1", unitPrice: "" });
    setShowManualItemForm(false);
  };

  const updateManualQty = (id: string, delta: number) => {
    setManualItems((prev) =>
      prev
        .map((m) => {
          if (m.id !== id) return m;
          const next = m.quantity + delta;
          if (next <= 0) return null;
          return { ...m, quantity: next };
        })
        .filter(Boolean) as any
    );
  };

  // Service +/- actions (prevents accidental double-click!)
  const addServicePreset = (preset: ServicePreset) => {
    setSelectedServices((prev) => [
      ...prev,
      {
        id: `${preset.id}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        presetId: preset.id,
        name: preset.name,
        difficulty: preset.difficulty,
        fee: preset.defaultFee,
      },
    ]);
    if (preset.difficulty === "sulit") {
      setDifficultyLevel("sulit");
      setInstallFeePercent(35);
    } else if (preset.difficulty === "sedang" && difficultyLevel !== "sulit") {
      setDifficultyLevel("sedang");
      setInstallFeePercent(20);
    } else if (selectedServices.length === 0) {
      setDifficultyLevel(preset.difficulty);
      setInstallFeePercent(preset.suggestedPercent);
    }
  };

  const removeLastServicePreset = (presetId: string) => {
    setSelectedServices((prev) => {
      const idx = [...prev].reverse().findIndex((s) => s.presetId === presetId);
      if (idx === -1) return prev;
      const realIdx = prev.length - 1 - idx;
      return prev.filter((_, i) => i !== realIdx);
    });
  };

  const updateServiceFee = (id: string, nextFee: number) => {
    setSelectedServices((prev) =>
      prev.map((s) => (s.id === id ? { ...s, fee: Math.max(0, nextFee) } : s))
    );
  };

  const removeService = (id: string) => {
    setSelectedServices((prev) => prev.filter((s) => s.id !== id));
  };

  const handleAddCustomService = () => {
    if (!newCustomSvc.name.trim()) return;
    setSelectedServices((prev) => [
      ...prev,
      {
        id: `csvc-${Date.now()}`,
        name: newCustomSvc.name.trim(),
        difficulty: newCustomSvc.difficulty,
        fee: Math.max(0, parseFloat(newCustomSvc.fee) || 0),
      },
    ]);
    setNewCustomSvc({ name: "", difficulty: "sedang", fee: "30000" });
    setShowCustomServiceForm(false);
  };

  // Live Financial Calculation
  const catalogSubtotal = cart.reduce((s, c) => s + c.price * c.quantity, 0);
  const manualSubtotal = manualItems.reduce((s, m) => s + m.unitPrice * m.quantity, 0);
  const itemsSubtotal = catalogSubtotal + manualSubtotal;
  const markupAmount = itemsSubtotal > 0 ? Math.round((itemsSubtotal * (Number(markupPercent) || 0)) / 100) : 0;
  const itemsWithMarkup = itemsSubtotal + markupAmount;

  const servicesSubtotal =
    transactionMode === "service" ? selectedServices.reduce((s, sv) => s + sv.fee, 0) : 0;

  const installFeeBase =
    installFeeBaseMode === "items_plus_services"
      ? itemsWithMarkup + servicesSubtotal
      : itemsWithMarkup > 0
      ? itemsWithMarkup
      : servicesSubtotal;

  const installFeeAmount =
    transactionMode === "service"
      ? Math.round((installFeeBase * (Number(installFeePercent) || 0)) / 100)
      : 0;

  const grandTotal = Math.max(
    0,
    itemsWithMarkup + servicesSubtotal + installFeeAmount + (Number(extraAdjustment) || 0)
  );

  const cashNum = parseFloat(cashReceived) || 0;
  const cashShortfall = paymentMethod === "Tunai" && cashReceived !== "" ? Math.max(0, grandTotal - cashNum) : 0;
  const changeAmount = paymentMethod === "Tunai" ? Math.max(0, cashNum - grandTotal) : 0;

  useEffect(() => {
    if (paymentMethod === "QRIS" && grandTotal > 0) {
      const qrisPayload = `QRIS://ID.BENGKEL.BINTANGULIMOTOR/PAY/${grandTotal}`;
      QRCode.toDataURL(qrisPayload, { width: 180, margin: 1 })
        .then(setQrisPreviewUrl)
        .catch(() => {});
    } else {
      setQrisPreviewUrl("");
    }
  }, [paymentMethod, grandTotal]);

  const filteredProducts = products.filter((p) => {
    if (activeCategory !== "all" && p.categoryId !== activeCategory) return false;
    if (search.trim()) {
      const q = search.toLowerCase();
      return (
        p.name.toLowerCase().includes(q) ||
        (p.sku || "").toLowerCase().includes(q) ||
        (p.category?.name || "").toLowerCase().includes(q)
      );
    }
    return true;
  });

  const handleCheckout = async () => {
    if (!customerName.trim() || !customerPhone.trim()) {
      setError("Nama pelanggan dan nomor HP/WA wajib diisi.");
      return;
    }
    if (transactionMode === "belanja" && cart.length === 0 && manualItems.length === 0) {
      setError("Mode Belanja Barang membutuhkan minimal 1 barang.");
      return;
    }
    if (
      transactionMode === "service" &&
      cart.length === 0 &&
      manualItems.length === 0 &&
      selectedServices.length === 0
    ) {
      setError("Pilih minimal 1 barang atau 1 pekerjaan servis terlebih dahulu.");
      return;
    }
    if (transactionMode === "service" && !mechanicName.trim()) {
      setError("Pilih mekanik yang mengerjakan agar tercatat ke buku kinerja karyawan.");
      return;
    }
    if (paymentMethod === "Tunai" && cashNum > 0 && cashNum < grandTotal) {
      setError("Uang tunai yang diterima kurang dari total tagihan.");
      return;
    }

    setSubmitting(true);
    setError("");
    setSyncNotice("");
    try {
      const res = await fetch("/api/cashier/pos", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          transactionMode,
          buyerType,
          markupPercent,
          customerName: customerName.trim(),
          customerPhone: customerPhone.trim(),
          vehicleInfo: vehicleInfo.trim(),
          motorCondition: motorCondition.trim(),
          mechanicName: mechanicName.trim(),
          paymentMethod,
          cashReceived: paymentMethod === "Tunai" ? cashNum || grandTotal : grandTotal,
          items: cart.map((c) => ({ productId: c.productId, quantity: c.quantity })),
          manualItems,
          services: transactionMode === "service" ? selectedServices : [],
          difficultyLevel,
          installFeePercent: transactionMode === "service" ? installFeePercent : 0,
          installFeeBaseMode,
          extraAdjustment,
          adjustmentNote,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Gagal menyimpan transaksi");

      let parsed: any = {};
      try {
        parsed = JSON.parse(data.order.receiptDetails || "{}");
      } catch {}

      if (transactionMode === "service" && (data.loggedPerformanceCount || 0) > 0) {
        setSyncNotice(
          `${data.loggedPerformanceCount} aktivitas servis dari transaksi ini otomatis masuk ke Buku Kinerja Harian ${data.mechanicName} hari ini!`
        );
      } else {
        setSyncNotice("");
      }

      setCompletedReceipt({
        orderId: data.order.id,
        receiptNumber: data.order.receiptNumber || `BUM-${data.order.id.slice(-6).toUpperCase()}`,
        issuedAt: parsed.issuedAt || data.order.createdAt,
        transactionMode: parsed.transactionMode || transactionMode,
        buyerType: parsed.buyerType || buyerType,
        markupPercent: parsed.markupPercent ?? markupPercent,
        markupAmount: parsed.markupAmount ?? markupAmount,
        customerName: data.order.customerName,
        customerPhone: data.order.customerPhone,
        cashierName: parsed.cashierName || "Kasir Meja Depan",
        mechanicName: parsed.mechanicName || mechanicName,
        vehicleInfo: parsed.vehicleInfo || vehicleInfo,
        motorCondition: parsed.motorCondition || motorCondition,
        catalogItems: parsed.catalogItems || [],
        manualItems: parsed.manualItems || [],
        services: parsed.services || [],
        difficultyLevel: parsed.difficultyLevel || difficultyLevel,
        installFeePercent: parsed.installFeePercent ?? installFeePercent,
        installFeeBaseMode: parsed.installFeeBaseMode || installFeeBaseMode,
        installFeeBase: parsed.installFeeBase ?? installFeeBase,
        installFeeAmount: parsed.installFeeAmount ?? installFeeAmount,
        itemsSubtotal: parsed.itemsSubtotal ?? itemsSubtotal,
        servicesSubtotal: parsed.servicesSubtotal ?? servicesSubtotal,
        extraAdjustment: parsed.extraAdjustment ?? extraAdjustment,
        adjustmentNote: parsed.adjustmentNote || adjustmentNote,
        grandTotal: data.order.total,
        paymentMethod: data.order.paymentMethod || paymentMethod,
        paidAmount: data.order.paidAmount ?? (cashNum || grandTotal),
        changeAmount: data.order.changeAmount ?? changeAmount,
      });

      // Reset form cleanly
      setCart([]);
      setManualItems([]);
      setSelectedServices([]);
      setExtraAdjustment(0);
      setAdjustmentNote("");
      setCashReceived("");
      setCustomerName("");
      setCustomerPhone("");
      setVehicleInfo("");
      setMotorCondition("");
      fetchPosData();
    } catch (err: any) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      {/* Header + Unified Dropdown Mode */}
      <div className="print:hidden flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <Link
            href="/dashboard/cashier"
            className="inline-flex items-center gap-1.5 text-xs text-muted hover:text-primary transition-colors mb-2 font-medium"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Kembali ke Beranda Kasir
          </Link>
          <h1 className="text-2xl md:text-3xl font-bold text-foreground font-display flex items-center gap-2.5">
            <ShoppingCart className="w-7 h-7 text-primary" />
            Catat Transaksi & Nota Kasir (PDF / QR)
          </h1>
          <p className="text-sm text-muted mt-1">
            Satu halaman terpadu untuk <strong>Belanja Barang</strong> (margin Umum +20% / Sesama Bengkel +10%) dan <strong>Service Barang</strong> (otomatis masuk ke Buku Kinerja Mekanik).
          </p>
        </div>

        {/* DROPDOWN PEMBEDA: BELANJA BARANG VS SERVICE BARANG */}
        <div className="classic-card p-3 rounded-2xl border-2 border-primary/40 bg-primary-light/30 w-full lg:w-auto lg:min-w-[300px]">
          <label className="text-[10px] font-extrabold uppercase tracking-wider text-primary block mb-1">
            Pilih Jenis Transaksi (Dropdown):
          </label>
          <select
            value={transactionMode}
            onChange={(e) => handleModeChange(e.target.value as "belanja" | "service")}
            className="w-full bg-surface border-2 border-primary/40 rounded-xl px-3.5 py-2.5 text-sm font-bold text-foreground cursor-pointer focus:outline-none focus:border-primary"
          >
            <option value="service">🔧 Service & Pasang Barang (Bengkel + Mekanik)</option>
            <option value="belanja">🛒 Belanja Barang Saja (Umum +20% / Bengkel +10%)</option>
          </select>
        </div>
      </div>

      {error && (
        <div className="print:hidden p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-semibold">
          {error}
        </div>
      )}

      {/* COMPLETED RECEIPT PREVIEW */}
      {completedReceipt && (
        <div className="space-y-4">
          {syncNotice && (
            <div className="print:hidden p-4 rounded-2xl bg-blue-50 border-2 border-blue-200 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-blue-900">
              <div className="flex items-center gap-2 font-bold">
                <CheckCircle2 className="w-4 h-4 text-blue-600 shrink-0" />
                <span>{syncNotice}</span>
              </div>
              <Link
                href="/dashboard/cashier/performance"
                className="inline-flex items-center gap-1 font-bold text-blue-700 hover:underline shrink-0"
              >
                <Briefcase className="w-3.5 h-3.5" />
                <span>Lihat di Buku Kinerja Karyawan →</span>
              </Link>
            </div>
          )}

          <ReceiptPrintableView receipt={completedReceipt} showShareActions={true} />

          <div className="print:hidden flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => {
                setCompletedReceipt(null);
                setSyncNotice("");
              }}
              className="btn-secondary text-xs py-2.5 px-5 font-bold inline-flex items-center gap-2 cursor-pointer"
            >
              <RotateCcw className="w-4 h-4 text-primary" />
              <span>Buat Pencatatan / Nota Baru</span>
            </button>
            <Link
              href="/dashboard/cashier/stock?tab=history"
              className="btn-primary text-xs py-2.5 px-5 font-bold inline-flex items-center gap-2"
            >
              <History className="w-4 h-4" />
              <span>Lihat History Penjualan Hari Ini</span>
            </Link>
          </div>
        </div>
      )}

      {/* INTERACTIVE DUAL-COLUMN WORKSPACE */}
      {!completedReceipt && (
        <div className="print:hidden grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* LEFT COLUMN (7 cols): Catalog Spareparts & (in Service mode) Services */}
          <div className="lg:col-span-7 space-y-4">
            {/* Tabs: in Belanja mode only Barang is shown; in Service mode both Barang + Pekerjaan/Servis */}
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setLeftTab("parts")}
                  className={`px-4 py-2.5 rounded-xl text-xs font-bold inline-flex items-center gap-2 cursor-pointer transition-all ${
                    leftTab === "parts"
                      ? "bg-primary text-white shadow-sm"
                      : "bg-surface border border-border text-foreground hover:bg-surface-hover"
                  }`}
                >
                  <Package className="w-4 h-4" />
                  <span>1. Pilih Barang / Spare Part ({products.length})</span>
                </button>
                {transactionMode === "service" && (
                  <button
                    type="button"
                    onClick={() => setLeftTab("services")}
                    className={`px-4 py-2.5 rounded-xl text-xs font-bold inline-flex items-center gap-2 cursor-pointer transition-all ${
                      leftTab === "services"
                        ? "bg-primary text-white shadow-sm"
                        : "bg-surface border border-border text-foreground hover:bg-surface-hover"
                    }`}
                  >
                    <Wrench className="w-4 h-4" />
                    <span>2. Pekerjaan Servis & Kesulitan ({selectedServices.length})</span>
                  </button>
                )}
              </div>
            </div>

            {leftTab === "parts" && (
              <div className="space-y-4">
                <div className="classic-card p-4 rounded-2xl border-2 border-border space-y-3">
                  <div className="flex flex-col sm:flex-row gap-2">
                    <div className="relative flex-1">
                      <Search className="w-4 h-4 text-muted absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        placeholder="Cari nama onderdil, kode SKU, atau kategori..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        className="w-full text-xs bg-surface border border-border rounded-xl pl-9 pr-4 py-2.5 text-foreground focus:outline-none focus:border-primary"
                      />
                    </div>
                    <button
                      type="button"
                      onClick={() => setShowManualItemForm(!showManualItemForm)}
                      className="btn-secondary text-xs py-2.5 px-3.5 font-bold inline-flex items-center gap-1.5 cursor-pointer shrink-0"
                    >
                      <Plus className="w-3.5 h-3.5 text-primary" />
                      <span>Item Khusus Manual</span>
                    </button>
                  </div>

                  {showManualItemForm && (
                    <div className="p-3.5 rounded-xl bg-primary-light/40 border border-primary/30 grid grid-cols-12 gap-2 items-end">
                      <div className="col-span-12 sm:col-span-5">
                        <label className="text-[10px] font-bold text-muted block mb-1">
                          Nama Barang Tambahan
                        </label>
                        <input
                          type="text"
                          placeholder="Misal: Baut blok mesin / lem paking"
                          value={newManualItem.name}
                          onChange={(e) => setNewManualItem({ ...newManualItem, name: e.target.value })}
                          className="w-full bg-surface border border-border rounded-lg px-2.5 py-2 text-xs"
                        />
                      </div>
                      <div className="col-span-4 sm:col-span-2">
                        <label className="text-[10px] font-bold text-muted block mb-1">Qty</label>
                        <input
                          type="number"
                          min="1"
                          value={newManualItem.quantity}
                          onChange={(e) => setNewManualItem({ ...newManualItem, quantity: e.target.value })}
                          className="w-full bg-surface border border-border rounded-lg px-2.5 py-2 text-xs"
                        />
                      </div>
                      <div className="col-span-5 sm:col-span-3">
                        <label className="text-[10px] font-bold text-muted block mb-1">
                          Harga Modal/Dasar (Rp)
                        </label>
                        <input
                          type="number"
                          min="0"
                          placeholder="15000"
                          value={newManualItem.unitPrice}
                          onChange={(e) => setNewManualItem({ ...newManualItem, unitPrice: e.target.value })}
                          className="w-full bg-surface border border-border rounded-lg px-2.5 py-2 text-xs"
                        />
                      </div>
                      <div className="col-span-3 sm:col-span-2">
                        <button
                          type="button"
                          onClick={handleAddManualItem}
                          className="btn-primary w-full py-2 text-xs font-bold cursor-pointer"
                        >
                          + Tambah
                        </button>
                      </div>
                    </div>
                  )}

                  <div className="flex gap-1.5 flex-wrap">
                    <button
                      type="button"
                      onClick={() => setActiveCategory("all")}
                      className={`px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer ${
                        activeCategory === "all"
                          ? "bg-primary text-white"
                          : "bg-surface-hover text-muted border border-border"
                      }`}
                    >
                      Semua
                    </button>
                    {categories
                      .filter((c) => c.name !== "Jasa Bengkel")
                      .map((cat) => (
                        <button
                          key={cat.id}
                          type="button"
                          onClick={() => setActiveCategory(cat.id)}
                          className={`px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer ${
                            activeCategory === cat.id
                              ? "bg-primary text-white"
                              : "bg-surface-hover text-muted border border-border"
                          }`}
                        >
                          {cat.name}
                        </button>
                      ))}
                  </div>
                </div>

                {loading ? (
                  <div className="classic-card p-10 flex justify-center">
                    <Loader2 className="w-6 h-6 animate-spin text-primary" />
                  </div>
                ) : filteredProducts.length === 0 ? (
                  <div className="classic-card p-8 text-center text-sm text-muted">
                    Barang tidak ditemukan atau stok habis.
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {filteredProducts.map((p) => {
                      const inCart = cart.find((c) => c.productId === p.id);
                      return (
                        <div
                          key={p.id}
                          className={`classic-card p-3.5 rounded-2xl border-2 transition-all flex items-center justify-between gap-3 ${
                            inCart
                              ? "border-primary bg-primary-light/25"
                              : "border-border hover:border-primary/50"
                          }`}
                        >
                          <div className="min-w-0">
                            <div className="flex items-center gap-1.5">
                              <span className="text-[10px] font-bold text-muted uppercase block truncate">
                                {p.category?.name || "Umum"} • Stok: {p.stock}
                              </span>
                              <button
                                type="button"
                                onClick={() => setDetailProduct(p)}
                                className="text-[10px] font-bold text-primary hover:underline inline-flex items-center gap-0.5 cursor-pointer shrink-0"
                                title="Lihat detail barang & letak di motor"
                              >
                                <Info className="w-3 h-3" /> Detail
                              </button>
                            </div>
                            <h4 className="font-bold text-sm text-foreground truncate">{p.name}</h4>
                            <p className="font-black text-primary text-sm font-display mt-0.5">
                              {formatRupiah(p.price)}
                            </p>
                          </div>

                          {/* Explicit +/- controls prevent accidental double-clicks */}
                          {inCart ? (
                            <div className="flex items-center gap-1 shrink-0 bg-surface border border-primary/40 rounded-xl p-1 shadow-xs">
                              <button
                                type="button"
                                onClick={() => updateCatalogQty(p.id, -1)}
                                className="w-7 h-7 rounded-lg bg-red-50 hover:bg-red-100 text-red-700 flex items-center justify-center font-bold cursor-pointer"
                                title="Kurangi jumlah"
                              >
                                <Minus className="w-3.5 h-3.5" />
                              </button>
                              <span className="w-6 text-center font-black text-xs text-foreground">
                                {inCart.quantity}
                              </span>
                              <button
                                type="button"
                                onClick={() => updateCatalogQty(p.id, 1)}
                                disabled={inCart.quantity >= p.stock}
                                className="w-7 h-7 rounded-lg bg-primary text-white hover:opacity-90 disabled:opacity-40 flex items-center justify-center font-bold cursor-pointer"
                                title="Tambah jumlah"
                              >
                                <Plus className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          ) : (
                            <button
                              type="button"
                              onClick={() => addCatalogItemOnce(p)}
                              className="px-3 py-2 rounded-xl bg-primary-light hover:bg-primary hover:text-white text-primary border border-primary/30 text-xs font-bold inline-flex items-center gap-1 shrink-0 cursor-pointer transition-colors"
                            >
                              <Plus className="w-3.5 h-3.5" />
                              <span>Pilih</span>
                            </button>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            {transactionMode === "service" && leftTab === "services" && (
              <div className="space-y-4">
                <div className="classic-card p-4 rounded-2xl border-2 border-border flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <p className="text-xs text-muted">
                    Tambah/kurangi pekerjaan servis untuk mekanik <strong>{mechanicName || "terpilih"}</strong>. Klik <strong>−</strong> bila salah tekan agar tidak dobel!
                  </p>
                  <button
                    type="button"
                    onClick={() => setShowCustomServiceForm(!showCustomServiceForm)}
                    className="btn-secondary text-xs py-2 px-3.5 font-bold inline-flex items-center gap-1.5 cursor-pointer shrink-0"
                  >
                    <Plus className="w-3.5 h-3.5 text-primary" />
                    <span>+ Pekerjaan Bebas</span>
                  </button>
                </div>

                {showCustomServiceForm && (
                  <div className="classic-card p-4 rounded-2xl border-2 border-primary/40 grid grid-cols-12 gap-2 items-end">
                    <div className="col-span-12 sm:col-span-5">
                      <label className="text-[10px] font-bold text-muted block mb-1">
                        Nama Pekerjaan Servis
                      </label>
                      <input
                        type="text"
                        placeholder="Misal: Press segitiga / las standar"
                        value={newCustomSvc.name}
                        onChange={(e) => setNewCustomSvc({ ...newCustomSvc, name: e.target.value })}
                        className="w-full bg-surface border border-border rounded-lg px-2.5 py-2 text-xs"
                      />
                    </div>
                    <div className="col-span-6 sm:col-span-3">
                      <label className="text-[10px] font-bold text-muted block mb-1">
                        Tingkat Kesulitan
                      </label>
                      <select
                        value={newCustomSvc.difficulty}
                        onChange={(e) => setNewCustomSvc({ ...newCustomSvc, difficulty: e.target.value as any })}
                        className="w-full bg-surface border border-border rounded-lg px-2 py-2 text-xs"
                      >
                        <option value="ringan">Ringan</option>
                        <option value="sedang">Sedang</option>
                        <option value="sulit">Sulit</option>
                      </select>
                    </div>
                    <div className="col-span-6 sm:col-span-2">
                      <label className="text-[10px] font-bold text-muted block mb-1">Biaya (Rp)</label>
                      <input
                        type="number"
                        value={newCustomSvc.fee}
                        onChange={(e) => setNewCustomSvc({ ...newCustomSvc, fee: e.target.value })}
                        className="w-full bg-surface border border-border rounded-lg px-2.5 py-2 text-xs"
                      />
                    </div>
                    <div className="col-span-12 sm:col-span-2">
                      <button
                        type="button"
                        onClick={handleAddCustomService}
                        className="btn-primary w-full py-2 text-xs font-bold cursor-pointer"
                      >
                        Tambah
                      </button>
                    </div>
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {SERVICE_CATALOG.map((svc) => {
                    const count = selectedServices.filter((s) => s.presetId === svc.id).length;
                    const diffCls =
                      svc.difficulty === "sulit"
                        ? "badge-red"
                        : svc.difficulty === "sedang"
                        ? "badge-orange"
                        : "badge-green";
                    return (
                      <div
                        key={svc.id}
                        className={`classic-card p-4 rounded-2xl border-2 transition-all flex flex-col justify-between gap-2.5 ${
                          count > 0 ? "border-primary bg-primary-light/20" : "border-border"
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <h4 className="font-bold text-sm text-foreground">{svc.name}</h4>
                          <span className={`badge text-[10px] px-2 py-0.5 shrink-0 ${diffCls}`}>
                            {svc.difficulty.toUpperCase()} ({svc.suggestedPercent}%)
                          </span>
                        </div>
                        <p className="text-[11px] text-muted">{svc.desc}</p>
                        <div className="flex items-center justify-between pt-1">
                          <span className="font-black text-primary font-display text-sm">
                            {formatRupiah(svc.defaultFee)}
                          </span>

                          {count > 0 ? (
                            <div className="flex items-center gap-1 bg-surface border border-primary/40 rounded-xl p-1">
                              <button
                                type="button"
                                onClick={() => removeLastServicePreset(svc.id)}
                                className="w-7 h-7 rounded-lg bg-red-50 hover:bg-red-100 text-red-700 flex items-center justify-center cursor-pointer"
                                title="Kurangi / batalkan 1"
                              >
                                <Minus className="w-3.5 h-3.5" />
                              </button>
                              <span className="w-6 text-center font-black text-xs text-foreground">
                                {count}×
                              </span>
                              <button
                                type="button"
                                onClick={() => addServicePreset(svc)}
                                className="w-7 h-7 rounded-lg bg-primary text-white flex items-center justify-center cursor-pointer"
                                title="Tambah lagi"
                              >
                                <Plus className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          ) : (
                            <button
                              type="button"
                              onClick={() => addServicePreset(svc)}
                              className="px-3 py-1.5 rounded-xl bg-primary-light hover:bg-primary hover:text-white text-primary border border-primary/30 text-xs font-bold inline-flex items-center gap-1 cursor-pointer transition-colors"
                            >
                              <Plus className="w-3.5 h-3.5" /> Tambah
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Riwayat Nota Terakhir */}
            {recentReceipts.length > 0 && (
              <div className="classic-card p-4 rounded-2xl border-2 border-border space-y-3">
                <h3 className="font-display font-bold text-sm text-foreground flex items-center gap-2">
                  <Receipt className="w-4 h-4 text-primary" />
                  Nota Terakhir Diterbitkan (Klik untuk Cetak PDF / Scan QR)
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {recentReceipts.slice(0, 4).map((r) => (
                    <Link
                      key={r.id}
                      href={`/nota/${r.id}`}
                      target="_blank"
                      className="p-3 rounded-xl bg-surface-hover/60 hover:bg-primary-light/30 border border-border flex items-center justify-between gap-2 text-xs transition-colors"
                    >
                      <div className="min-w-0">
                        <p className="font-mono font-bold text-foreground truncate">
                          {r.receiptNumber} • {r.customerName}
                        </p>
                        <p className="text-[11px] text-muted truncate">
                          {r.vehicleInfo || "Tanpa ket. motor"} • {formatRupiah(r.total)}
                        </p>
                      </div>
                      <ExternalLink className="w-3.5 h-3.5 text-primary shrink-0" />
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* RIGHT COLUMN (5 cols): Interactive Nota, Margin, Service Fee & Checkout */}
          <div className="lg:col-span-5 classic-card p-5 rounded-2xl border-2 border-primary/30 space-y-4 sticky top-24 shadow-md">
            <h2 className="font-display font-extrabold text-lg text-foreground border-b border-border pb-3 flex items-center justify-between gap-2">
              <span>
                {transactionMode === "belanja"
                  ? "Nota Belanja Barang"
                  : "Nota Servis & Kinerja Mekanik"}
              </span>
              <span className="text-[11px] font-bold text-primary bg-primary-light px-2.5 py-0.5 rounded-full">
                {transactionMode === "belanja" ? "Belanja" : "Service + Auto Kinerja"}
              </span>
            </h2>

            {/* Data Pelanggan + Mekanik (jika Service) */}
            <div className="space-y-2.5 bg-surface-hover/40 p-3 rounded-xl border border-border">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <div className="relative">
                  <User className="w-3.5 h-3.5 text-muted absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    placeholder="Nama Pembeli / Bengkel *"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    className="w-full text-xs bg-surface border border-border rounded-xl pl-8 pr-3 py-2 text-foreground"
                  />
                </div>
                <div className="relative">
                  <Phone className="w-3.5 h-3.5 text-muted absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    placeholder="No. HP / WhatsApp *"
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    className="w-full text-xs bg-surface border border-border rounded-xl pl-8 pr-3 py-2 text-foreground"
                  />
                </div>
              </div>

              {transactionMode === "service" && (
                <>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <div className="relative">
                      <Bike className="w-3.5 h-3.5 text-muted absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        placeholder="Motor & Plat (cth: Vario 160)"
                        value={vehicleInfo}
                        onChange={(e) => setVehicleInfo(e.target.value)}
                        className="w-full text-xs bg-surface border border-border rounded-xl pl-8 pr-3 py-2 text-foreground"
                      />
                    </div>
                    <div>
                      <select
                        value={mechanicName}
                        onChange={(e) => setMechanicName(e.target.value)}
                        className="w-full text-xs font-bold bg-surface border-2 border-primary/40 rounded-xl px-3 py-2 text-foreground cursor-pointer"
                      >
                        <option value="">-- Pilih Mekanik * --</option>
                        {employees.map((emp) => (
                          <option key={emp.id} value={emp.name}>
                            Mekanik: {emp.name}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <textarea
                    rows={2}
                    placeholder="Catatan kondisi motor & pengerjaan (otomatis ikut dicatat)..."
                    value={motorCondition}
                    onChange={(e) => setMotorCondition(e.target.value)}
                    className="w-full text-xs bg-surface border border-border rounded-xl px-3 py-2 text-foreground resize-none"
                  />

                  <p className="text-[11px] text-primary font-semibold bg-primary-light/50 px-2.5 py-1.5 rounded-lg">
                    ✓ Semua pekerjaan di bawah otomatis masuk ke Buku Kinerja Harian{" "}
                    <strong>{mechanicName || "(pilih mekanik)"}</strong> hari ini.
                  </p>
                </>
              )}
            </div>

            {/* Daftar Barang Terpilih (dengan - / + / Hapus) */}
            <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
              <span className="text-[11px] font-extrabold uppercase tracking-wider text-muted block">
                Barang Terpilih ({cart.length + manualItems.length})
              </span>
              {cart.length === 0 && manualItems.length === 0 ? (
                <p className="text-xs text-muted py-1 italic">Belum ada barang dipilih.</p>
              ) : (
                <>
                  {cart.map((c) => (
                    <div
                      key={c.productId}
                      className="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-surface-hover border border-border text-xs"
                    >
                      <div className="min-w-0 flex-1">
                        <p className="font-bold text-foreground truncate">{c.name}</p>
                        <p className="text-[11px] text-muted">
                          {formatRupiah(c.price)} × {c.quantity} ={" "}
                          <strong className="text-primary">{formatRupiah(c.price * c.quantity)}</strong>
                        </p>
                      </div>
                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() => updateCatalogQty(c.productId, -1)}
                          className="w-6 h-6 rounded-lg bg-surface border border-border flex items-center justify-center cursor-pointer"
                          title="Kurangi 1"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <span className="w-5 text-center font-bold">{c.quantity}</span>
                        <button
                          type="button"
                          onClick={() => updateCatalogQty(c.productId, 1)}
                          disabled={c.quantity >= c.stock}
                          className="w-6 h-6 rounded-lg bg-surface border border-border flex items-center justify-center cursor-pointer disabled:opacity-40"
                          title="Tambah 1"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                        <button
                          type="button"
                          onClick={() => removeCatalogItem(c.productId)}
                          className="p-1 text-red-600 cursor-pointer"
                          title="Hapus barang"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                  {manualItems.map((m) => (
                    <div
                      key={m.id}
                      className="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-surface-hover border border-border text-xs"
                    >
                      <div className="min-w-0 flex-1">
                        <p className="font-bold text-foreground truncate">{m.name} (Manual)</p>
                        <p className="text-[11px] text-muted">
                          {formatRupiah(m.unitPrice)} × {m.quantity} ={" "}
                          <strong className="text-primary">{formatRupiah(m.unitPrice * m.quantity)}</strong>
                        </p>
                      </div>
                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() => updateManualQty(m.id, -1)}
                          className="w-6 h-6 rounded-lg bg-surface border border-border flex items-center justify-center cursor-pointer"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <span className="w-5 text-center font-bold">{m.quantity}</span>
                        <button
                          type="button"
                          onClick={() => updateManualQty(m.id, 1)}
                          className="w-6 h-6 rounded-lg bg-surface border border-border flex items-center justify-center cursor-pointer"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setManualItems((prev) => prev.filter((x) => x.id !== m.id))}
                          className="p-1 text-red-600 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </>
              )}
            </div>

            {/* Daftar Layanan Servis (Hanya pada mode Service) */}
            {transactionMode === "service" && (
              <div className="space-y-2 border-t border-border pt-3 max-h-48 overflow-y-auto pr-1">
                <span className="text-[11px] font-extrabold uppercase tracking-wider text-muted block">
                  Pekerjaan & Jasa Servis ({selectedServices.length})
                </span>
                {selectedServices.length === 0 ? (
                  <p className="text-xs text-muted py-1 italic">
                    Pilih pekerjaan di Tab 2 kiri bila ada pengerjaan servis.
                  </p>
                ) : (
                  selectedServices.map((sv) => (
                    <div
                      key={sv.id}
                      className="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-surface-hover border border-border text-xs"
                    >
                      <div className="min-w-0 flex-1">
                        <p className="font-bold text-foreground truncate">{sv.name}</p>
                        <span className="text-[10px] uppercase text-muted">{sv.difficulty}</span>
                      </div>
                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() => updateServiceFee(sv.id, sv.fee - 5000)}
                          className="px-1.5 py-1 rounded bg-surface border border-border text-[10px] font-bold cursor-pointer"
                        >
                          -5rb
                        </button>
                        <input
                          type="number"
                          value={sv.fee}
                          onChange={(e) => updateServiceFee(sv.id, parseFloat(e.target.value) || 0)}
                          className="w-20 text-right bg-surface border border-border rounded-lg px-2 py-1 text-xs font-bold"
                        />
                        <button
                          type="button"
                          onClick={() => updateServiceFee(sv.id, sv.fee + 5000)}
                          className="px-1.5 py-1 rounded bg-surface border border-border text-[10px] font-bold cursor-pointer"
                        >
                          +5rb
                        </button>
                        <button
                          type="button"
                          onClick={() => removeService(sv.id)}
                          className="p-1 text-red-600 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            )}

            {/* OPSI TIPE PEMBELI / MARGIN BARANG DARI MODAL (SEBELUM KONFIRMASI PEMBAYARAN) */}
            {(transactionMode === "belanja" || itemsSubtotal > 0) && (
              <div className="p-3.5 rounded-xl bg-amber-50/70 border border-amber-300 space-y-2.5">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-extrabold text-amber-950 flex items-center gap-1.5">
                    <Store className="w-3.5 h-3.5 text-amber-700" />
                    Opsi Pembeli (Margin Tambahan Barang):
                  </label>
                  <span className="text-xs font-black text-amber-800 font-display">
                    +{formatRupiah(markupAmount)}
                  </span>
                </div>

                <div className={`grid gap-1.5 ${transactionMode === "belanja" ? "grid-cols-2" : "grid-cols-3"}`}>
                  <button
                    type="button"
                    onClick={() => handleSelectBuyerType("umum")}
                    className={`py-2 px-2.5 rounded-xl text-[11px] font-bold border text-left cursor-pointer ${
                      buyerType === "umum"
                        ? "bg-primary text-white border-primary shadow-xs"
                        : "bg-white text-foreground border-border"
                    }`}
                  >
                    👤 Orang Umum (+20%)
                  </button>
                  <button
                    type="button"
                    onClick={() => handleSelectBuyerType("bengkel")}
                    className={`py-2 px-2.5 rounded-xl text-[11px] font-bold border text-left cursor-pointer ${
                      buyerType === "bengkel"
                        ? "bg-primary text-white border-primary shadow-xs"
                        : "bg-white text-foreground border-border"
                    }`}
                  >
                    🏭 Sesama Bengkel (+10%)
                  </button>
                  {transactionMode === "service" && (
                    <button
                      type="button"
                      onClick={() => handleSelectBuyerType("normal")}
                      className={`py-2 px-2.5 rounded-xl text-[11px] font-bold border text-left cursor-pointer ${
                        buyerType === "normal"
                          ? "bg-primary text-white border-primary shadow-xs"
                          : "bg-white text-foreground border-border"
                      }`}
                    >
                      🏷️ Harga Katalog (0%)
                    </button>
                  )}
                </div>

                <div className="flex items-center justify-between gap-2 text-xs pt-0.5">
                  <span className="text-[11px] text-amber-900">Atur Persentase Margin:</span>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => setMarkupPercent((p) => Math.max(0, p - 5))}
                      className="w-7 h-7 rounded-lg bg-white border border-border font-bold text-xs cursor-pointer"
                    >
                      -5%
                    </button>
                    <input
                      type="number"
                      min="0"
                      max="200"
                      value={markupPercent}
                      onChange={(e) => setMarkupPercent(Math.max(0, parseFloat(e.target.value) || 0))}
                      className="w-14 text-center bg-white border border-border rounded-lg py-1 text-xs font-bold"
                    />
                    <span className="font-bold text-amber-900">%</span>
                    <button
                      type="button"
                      onClick={() => setMarkupPercent((p) => Math.min(200, p + 5))}
                      className="w-7 h-7 rounded-lg bg-white border border-border font-bold text-xs cursor-pointer"
                    >
                      +5%
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* KALKULATOR PERSENTASE JASA PASANG (Hanya pada mode Service) */}
            {transactionMode === "service" && (
              <div className="p-3.5 rounded-xl bg-primary-light/40 border border-primary/30 space-y-2.5">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-extrabold text-foreground flex items-center gap-1.5">
                    <Percent className="w-3.5 h-3.5 text-primary" />
                    Jasa Pasang (Sesuai Kesulitan):
                  </label>
                  <span className="text-xs font-black text-primary font-display">
                    +{formatRupiah(installFeeAmount)}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-1.5">
                  {DIFFICULTY_PRESETS.map((dp) => (
                    <button
                      key={dp.id}
                      type="button"
                      onClick={() => {
                        setDifficultyLevel(dp.id);
                        setInstallFeePercent(dp.percent);
                      }}
                      className={`py-1.5 px-2.5 rounded-lg text-[11px] font-bold border text-left cursor-pointer ${
                        difficultyLevel === dp.id
                          ? "bg-primary text-white border-primary"
                          : "bg-surface text-foreground border-border"
                      }`}
                    >
                      {dp.label}
                    </button>
                  ))}
                </div>

                <div className="flex items-center justify-between gap-2 pt-1">
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => setInstallFeePercent((p) => Math.max(0, p - 5))}
                      className="w-7 h-7 rounded-lg bg-surface border border-border font-bold text-xs cursor-pointer"
                    >
                      -5%
                    </button>
                    <input
                      type="number"
                      min="0"
                      max="200"
                      value={installFeePercent}
                      onChange={(e) => {
                        setDifficultyLevel("custom");
                        setInstallFeePercent(Math.max(0, parseFloat(e.target.value) || 0));
                      }}
                      className="w-16 text-center bg-surface border border-border rounded-lg py-1 text-xs font-bold"
                    />
                    <span className="text-xs font-bold text-muted">%</span>
                    <button
                      type="button"
                      onClick={() => setInstallFeePercent((p) => Math.min(200, p + 5))}
                      className="w-7 h-7 rounded-lg bg-surface border border-border font-bold text-xs cursor-pointer"
                    >
                      +5%
                    </button>
                  </div>

                  <select
                    value={installFeeBaseMode}
                    onChange={(e) => setInstallFeeBaseMode(e.target.value as any)}
                    className="bg-surface border border-border rounded-lg px-2 py-1 text-[11px] text-foreground"
                  >
                    <option value="items">Dari Total Barang</option>
                    <option value="items_plus_services">Dari Barang + Jasa</option>
                  </select>
                </div>
              </div>
            )}

            {/* Penyesuaian Tambah / Kurang / Diskon */}
            <div className="p-3 rounded-xl bg-surface-hover/50 border border-border space-y-2">
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="font-bold text-foreground">Penyesuaian / Diskon (+/-):</span>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => setExtraAdjustment((v) => v - 5000)}
                    className="px-2 py-1 rounded bg-surface border border-border text-[10px] font-bold text-red-700 cursor-pointer"
                  >
                    -5rb
                  </button>
                  <input
                    type="number"
                    value={extraAdjustment}
                    onChange={(e) => setExtraAdjustment(parseFloat(e.target.value) || 0)}
                    className="w-20 text-right bg-surface border border-border rounded-lg px-2 py-1 text-xs font-bold"
                  />
                  <button
                    type="button"
                    onClick={() => setExtraAdjustment((v) => v + 5000)}
                    className="px-2 py-1 rounded bg-surface border border-border text-[10px] font-bold text-emerald-700 cursor-pointer"
                  >
                    +5rb
                  </button>
                </div>
              </div>
              <input
                type="text"
                placeholder="Keterangan penyesuaian (opsional, cth: Diskon langganan)"
                value={adjustmentNote}
                onChange={(e) => setAdjustmentNote(e.target.value)}
                className="w-full text-[11px] bg-surface border border-border rounded-lg px-2.5 py-1.5 text-foreground"
              />
            </div>

            {/* Rincian Perhitungan Akhir */}
            <div className="border-t border-border pt-3 space-y-1.5 text-xs">
              <div className="flex justify-between text-muted">
                <span>Subtotal Barang (Modal)</span>
                <span className="font-semibold text-foreground">{formatRupiah(itemsSubtotal)}</span>
              </div>
              {markupAmount > 0 && (
                <div className="flex justify-between text-amber-800">
                  <span>
                    Margin {buyerType === "bengkel" ? "Sesama Bengkel" : "Umum"} ({markupPercent}%)
                  </span>
                  <span className="font-bold">+{formatRupiah(markupAmount)}</span>
                </div>
              )}
              {transactionMode === "service" && (
                <>
                  <div className="flex justify-between text-muted">
                    <span>Biaya Jasa Servis</span>
                    <span className="font-semibold text-foreground">
                      {formatRupiah(servicesSubtotal)}
                    </span>
                  </div>
                  <div className="flex justify-between text-muted">
                    <span>Jasa Pasang ({installFeePercent}%)</span>
                    <span className="font-semibold text-foreground">
                      {formatRupiah(installFeeAmount)}
                    </span>
                  </div>
                </>
              )}
              {extraAdjustment !== 0 && (
                <div className="flex justify-between text-muted">
                  <span>{extraAdjustment < 0 ? "Diskon / Potongan" : "Tambahan Biaya"}</span>
                  <span
                    className={`font-semibold ${
                      extraAdjustment < 0 ? "text-emerald-700" : "text-foreground"
                    }`}
                  >
                    {extraAdjustment > 0 ? "+" : ""}
                    {formatRupiah(extraAdjustment)}
                  </span>
                </div>
              )}
              <div className="flex justify-between items-center pt-2 border-t border-border">
                <span className="font-extrabold text-sm text-foreground">TOTAL AKHIR</span>
                <span className="font-display font-black text-2xl text-primary">
                  {formatRupiah(grandTotal)}
                </span>
              </div>
            </div>

            {/* Pembayaran & Terbitkan Nota */}
            <div className="space-y-3 pt-2 border-t border-border">
              <div className="grid grid-cols-3 gap-1.5">
                {(["Tunai", "QRIS", "Transfer"] as const).map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => setPaymentMethod(m)}
                    className={`py-2 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 border cursor-pointer ${
                      paymentMethod === m
                        ? "bg-primary text-white border-primary"
                        : "bg-surface text-foreground border-border"
                    }`}
                  >
                    {m === "Tunai" ? (
                      <Wallet className="w-3.5 h-3.5" />
                    ) : (
                      <QrCode className="w-3.5 h-3.5" />
                    )}
                    <span>{m}</span>
                  </button>
                ))}
              </div>

              {paymentMethod === "Tunai" && (
                <div className="p-3 rounded-xl bg-surface-hover/60 border border-border space-y-2.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-foreground">Kalkulator Tunai (Rupiah):</span>
                    <button
                      type="button"
                      onClick={() => setCashReceived(String(grandTotal))}
                      className="px-2.5 py-1 rounded-lg bg-primary-light text-primary text-[11px] font-bold cursor-pointer hover:bg-primary hover:text-white transition-colors"
                    >
                      Uang Pas ({formatRupiah(grandTotal)})
                    </button>
                  </div>

                  <div className="flex flex-wrap gap-1.5">
                    {[50000, 100000, 150000, 200000, 500000].map((amt) => (
                      <button
                        key={amt}
                        type="button"
                        onClick={() => setCashReceived(String(amt))}
                        className="px-2 py-1 rounded-lg bg-surface border border-border hover:border-primary text-[11px] font-bold text-foreground cursor-pointer"
                      >
                        {formatRupiah(amt)}
                      </button>
                    ))}
                  </div>

                  <input
                    type="number"
                    placeholder={`Masukkan uang tunai diterima (min ${formatRupiah(grandTotal)})`}
                    value={cashReceived}
                    onChange={(e) => setCashReceived(e.target.value)}
                    className="w-full text-xs font-bold bg-surface border border-border rounded-xl px-3 py-2 text-foreground"
                  />

                  <div className="p-2.5 rounded-xl bg-surface border border-border space-y-1 text-xs">
                    <div className="flex justify-between text-muted">
                      <span>Total Tagihan</span>
                      <span className="font-bold text-foreground">{formatRupiah(grandTotal)}</span>
                    </div>
                    <div className="flex justify-between text-muted">
                      <span>Uang Diterima</span>
                      <span className="font-bold text-foreground">
                        {cashReceived !== "" ? formatRupiah(cashNum) : formatRupiah(grandTotal)}
                      </span>
                    </div>
                    {cashReceived !== "" && cashShortfall > 0 ? (
                      <div className="flex justify-between pt-1 border-t border-border text-red-700 font-black">
                        <span>⚠️ Uang Kurang</span>
                        <span>{formatRupiah(cashShortfall)}</span>
                      </div>
                    ) : (
                      <div className="flex justify-between pt-1 border-t border-border text-emerald-700 font-black">
                        <span>✅ Kembalian</span>
                        <span>
                          {cashReceived !== ""
                            ? changeAmount === 0
                              ? `${formatRupiah(0)} (Uang Pas)`
                              : formatRupiah(changeAmount)
                            : `${formatRupiah(0)} (Uang Pas)`}
                        </span>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {paymentMethod === "QRIS" && (
                <div className="p-3.5 rounded-xl bg-blue-50/70 border-2 border-blue-200 flex items-center gap-3">
                  {qrisPreviewUrl ? (
                    <img
                      src={qrisPreviewUrl}
                      alt="QRIS Pembayaran Bengkel"
                      className="w-20 h-20 rounded-xl bg-white p-1 border border-blue-200 shrink-0"
                    />
                  ) : (
                    <div className="w-20 h-20 rounded-xl bg-white border border-blue-200 flex items-center justify-center shrink-0">
                      <QrCode className="w-8 h-8 text-blue-500" />
                    </div>
                  )}
                  <div className="text-xs space-y-1">
                    <span className="font-black text-blue-900 block uppercase tracking-wide">
                      QRIS Bengkel Bintang Uli Motor
                    </span>
                    <span className="text-blue-800 font-bold text-sm font-display block">
                      Tagihan: {formatRupiah(grandTotal)}
                    </span>
                    <span className="text-[11px] text-blue-700 block">
                      Tunjukkan QR ini ke pembeli untuk scan bayar, lalu klik terbitkan nota (QRIS juga tercetak di nota).
                    </span>
                  </div>
                </div>
              )}

              {paymentMethod === "Transfer" && (
                <div className="p-3 rounded-xl bg-surface-hover border border-border text-xs space-y-1">
                  <span className="font-bold text-foreground block">
                    Transfer Bank Bengkel Bintang Uli Motor
                  </span>
                  <span className="text-muted block">
                    Nominal sesuai nota: <strong className="text-primary">{formatRupiah(grandTotal)}</strong>
                  </span>
                </div>
              )}

              <button
                type="button"
                disabled={submitting || (paymentMethod === "Tunai" && cashReceived !== "" && cashShortfall > 0)}
                onClick={handleCheckout}
                className="btn-primary w-full py-3.5 text-sm font-bold flex items-center justify-center gap-2 shadow-md cursor-pointer disabled:opacity-50"
              >
                {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
                <span>
                  {transactionMode === "belanja"
                    ? "Konfirmasi Bayar & Terbitkan Nota Belanja"
                    : "Simpan, Catat Kinerja & Terbitkan Nota"}
                </span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Mobile Thumb-Zone Sticky Bar when POS active on smartphones */}
      {!completedReceipt && (
        <div className="print:hidden lg:hidden sticky bottom-2 z-30 mt-4">
          <div className="bg-surface/95 text-foreground border-2 border-primary/45 rounded-2xl p-3 shadow-[0_14px_38px_rgba(120,88,18,0.18)] flex items-center justify-between gap-3 backdrop-blur-md">
            <div className="min-w-0">
              <span className="text-[10px] font-bold uppercase tracking-wider text-primary block">
                Total ({paymentMethod})
              </span>
              <span className="font-display font-black text-lg text-foreground tabular-nums block leading-tight">
                {formatRupiah(grandTotal)}
              </span>
            </div>
            <button
              type="button"
              disabled={submitting || (paymentMethod === "Tunai" && cashReceived !== "" && cashShortfall > 0)}
              onClick={handleCheckout}
              className="btn-primary py-2.5 px-4 text-xs font-bold inline-flex items-center gap-1.5 shrink-0 cursor-pointer disabled:opacity-50"
            >
              {submitting && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
              <span>Terbitkan Nota</span>
            </button>
          </div>
        </div>
      )}

      <ProductDetailModal
        product={detailProduct}
        actorRole="cashier"
        onClose={() => setDetailProduct(null)}
        primaryActionLabel="Pilih Barang ke Nota"
        onPrimaryAction={(prod) => addCatalogItemOnce(prod)}
      />
    </div>
  );
}
