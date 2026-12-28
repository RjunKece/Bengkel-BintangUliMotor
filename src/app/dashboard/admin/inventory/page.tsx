"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Package,
  AlertTriangle,
  Loader2,
  Save,
  Plus,
  Minus,
  Search,
  X,
  CheckCircle2,
  Edit3,
  ShoppingCart,
  FileSpreadsheet,
  Truck,
  Trash2,
  Check,
  Bike,
  Download,
  ClipboardCheck,
  PauseCircle,
  Info,
} from "lucide-react";
import { formatRupiah } from "@/data/motorcycles";
import { getRichProductDetails } from "@/lib/productDetails";
import ProductDetailModal from "@/components/ProductDetailModal";
import { useRealtimePriceSync } from "@/hooks/useRealtimePriceSync";

interface RestockCartItem {
  productId: string;
  name: string;
  sku: string;
  categoryName: string;
  currentStock: number;
  minimumStock: number;
  quantity: number;
  estimatedPrice: number;
}

export default function AdminInventoryPage() {
  const [activeTab, setActiveTab] = useState<"stock" | "cart" | "batches">("stock");
  const [products, setProducts] = useState<any[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [stockReports, setStockReports] = useState<any[]>([]);
  const [restockPlans, setRestockPlans] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Filters & search
  const [filter, setFilter] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [bannerMsg, setBannerMsg] = useState<{ type: "success" | "error"; text: string } | null>(null);

  // Cashier report review states
  const [reviewingReportId, setReviewingReportId] = useState<string | null>(null);
  const [confirmStockValues, setConfirmStockValues] = useState<Record<string, string>>({});
  const [confirmOrderQty, setConfirmOrderQty] = useState<Record<string, string>>({});
  const [confirmNotes, setConfirmNotes] = useState<Record<string, string>>({});

  // Product quick inspection / edit states
  const [editId, setEditId] = useState<string | null>(null);
  const [editData, setEditData] = useState<any>({});
  const [saving, setSaving] = useState(false);

  // Add new product form
  const [showAddForm, setShowAddForm] = useState(false);
  const [creating, setCreating] = useState(false);
  const [formError, setFormError] = useState("");
  const [newProduct, setNewProduct] = useState({
    name: "",
    sku: "",
    categoryId: "",
    price: "",
    stock: "10",
    minimumStock: "5",
    description: "",
  });

  // Admin Restock Cart states
  const [restockCart, setRestockCart] = useState<RestockCartItem[]>([]);
  const [cartSupplier, setCartSupplier] = useState("Distributor Resmi Onderdil");
  const [cartPriority, setCartPriority] = useState("normal");
  const [cartNotes, setCartNotes] = useState("");
  const [submittingCart, setSubmittingCart] = useState(false);

  // Batch arrival confirmation states
  const [confirmingPlanId, setConfirmingPlanId] = useState<string | null>(null);
  const [receivedQtyMap, setReceivedQtyMap] = useState<Record<string, string>>({});
  const [confirmingProductId, setConfirmingProductId] = useState<string | null>(null);
  const [detailProduct, setDetailProduct] = useState<any | null>(null);

  const fetchAllInventory = () => {
    Promise.all([
      fetch("/api/admin/inventory").then((r) => r.json()),
      fetch("/api/admin/stock-reports").then((r) => r.json()),
      fetch("/api/admin/restock-cart").then((r) => r.json()),
    ])
      .then(([invData, repData, planData]) => {
        const prods = (invData.products || []).filter((p: any) => p.sku !== "JASA-SERVIS-POS");
        setProducts(prods);
        const cats = invData.categories || [];
        setCategories(cats);
        if (cats.length > 0) {
          setNewProduct((prev) => ({ ...prev, categoryId: prev.categoryId || cats[0].id }));
        }

        const reps = repData.reports || [];
        setStockReports(reps);
        const initialVals: Record<string, string> = {};
        const initialOrd: Record<string, string> = {};
        reps.forEach((r: any) => {
          initialVals[r.id] = String(r.reportedStock);
          initialOrd[r.id] = String(Math.max(5, (r.product?.minimumStock || 5) * 2));
        });
        setConfirmStockValues(initialVals);
        setConfirmOrderQty(initialOrd);

        const plans = planData.plans || [];
        setRestockPlans(plans);
        const recMap: Record<string, string> = {};
        plans.forEach((pl: any) => {
          (pl.items || []).forEach((it: any) => {
            recMap[it.id] = String(it.receivedQuantity ?? it.quantity);
          });
        });
        setReceivedQtyMap(recMap);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search);
      const tabParam = params.get("tab");
      const filterParam = params.get("filter");
      if (tabParam === "batches" || tabParam === "cart" || tabParam === "stock") {
        setActiveTab(tabParam);
      }
      if (filterParam) {
        setFilter(filterParam);
      }
    }
    fetchAllInventory();
  }, []);

  useRealtimePriceSync(() => {
    fetchAllInventory();
  }, true);

  // Review cashier stock report & set automatic inspection status
  const handleReviewStockReport = async (
    report: any,
    action: "confirmed" | "rejected",
    inspectionStatus?: "ordered" | "left_empty" | "checked_ok",
    alsoAddToCart?: boolean
  ) => {
    setReviewingReportId(report.id);
    setBannerMsg(null);
    try {
      const editedStock =
        confirmStockValues[report.id] !== undefined
          ? parseInt(confirmStockValues[report.id])
          : report.reportedStock;
      const ordQty = parseInt(confirmOrderQty[report.id]) || 5;

      const res = await fetch("/api/admin/stock-reports", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          reportId: report.id,
          action,
          newStock: editedStock,
          inspectionStatus,
          orderedQuantity: ordQty,
          adminNote: confirmNotes[report.id] || "",
        }),
      });
      if (res.ok) {
        if (alsoAddToCart && report.product) {
          addProductToCart(report.product, ordQty);
        }
        const statusDesc =
          action === "rejected"
            ? "Laporan kasir ditolak."
            : inspectionStatus === "ordered"
            ? "Ditandai SUDAH DIPERIKSA • SEDANG DIPESAN."
            : inspectionStatus === "left_empty"
            ? "Ditandai SUDAH DIPERIKSA • DIBIARKAN KOSONG."
            : "Ditandai SUDAH DIPERIKSA • STOK TERSEDIA.";
        setBannerMsg({
          type: "success",
          text: `${report.product?.name}: ${statusDesc}`,
        });
        fetchAllInventory();
      }
    } catch {
    } finally {
      setReviewingReportId(null);
    }
  };

  const handleQuickPriceSave = async (productId: string, nextPrice: number) => {
    setSaving(true);
    setBannerMsg(null);
    try {
      const res = await fetch("/api/admin/inventory", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: productId, newPrice: nextPrice }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Gagal memperbarui harga");
      setProducts((prev) => prev.map((p) => (p.id === productId ? { ...p, ...data.product } : p)));
      setEditData((prev: any) => ({ ...prev, price: data.product.price }));
      const pct = data.changePercent || 0;
      setBannerMsg({
        type: "success",
        text: `Harga "${data.product.name}" diperbarui ke ${formatRupiah(data.product.price)} (${
          pct < 0 ? `Diskon ${Math.abs(pct)}%` : pct > 0 ? `Naik +${pct}%` : "Tetap"
        }). Katalog pelanggan & notifikasi Kasir otomatis ter-update!`,
      });
    } catch (err: any) {
      setBannerMsg({ type: "error", text: err.message });
    } finally {
      setSaving(false);
    }
  };

  // Quick inspect / update single product directly
  const handleSaveProductEdit = async (overrideInspectionStatus?: "ordered" | "left_empty" | "checked_ok") => {
    if (!editId) return;
    setSaving(true);
    setBannerMsg(null);
    try {
      const res = await fetch("/api/admin/inventory", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: editId,
          price: editData.price,
          stock: editData.stock,
          minimumStock: editData.minimumStock,
          orderedQuantity:
            overrideInspectionStatus === "ordered" ? editData.orderedQuantity || 10 : 0,
          stockInspectionStatus: overrideInspectionStatus || editData.stockInspectionStatus,
          showPublicPrice: editData.showPublicPrice,
          markInspected: true,
        }),
      });
      if (res.ok) {
        const data = await res.json();
        setProducts((prev) => prev.map((p) => (p.id === editId ? { ...p, ...data.product } : p)));
        setEditId(null);
        setBannerMsg({
          type: "success",
          text: `Stok & status "${data.product.name}" berhasil diperbarui dan ditandai Sudah Diperiksa.`,
        });
      }
    } catch {
    } finally {
      setSaving(false);
    }
  };

  // Create new product
  const handleCreateProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newProduct.name || !newProduct.price || !newProduct.categoryId) {
      setFormError("Nama barang, kategori, dan harga wajib diisi.");
      return;
    }
    setCreating(true);
    setFormError("");
    try {
      const res = await fetch("/api/admin/inventory", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newProduct),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Gagal menambah barang");
      setProducts((prev) => [data.product, ...prev]);
      setShowAddForm(false);
      setNewProduct({
        name: "",
        sku: "",
        categoryId: categories[0]?.id || "",
        price: "",
        stock: "10",
        minimumStock: "5",
        description: "",
      });
      setBannerMsg({ type: "success", text: `Barang baru "${data.product.name}" ditambahkan ke stok.` });
    } catch (err: any) {
      setFormError(err.message || "Terjadi kesalahan");
    } finally {
      setCreating(false);
    }
  };

  // Cart helpers
  const isInCart = (productId: string) => restockCart.some((c) => c.productId === productId);

  const addProductToCart = (p: any, customQty?: number) => {
    if (isInCart(p.id)) return;
    const defaultQty = customQty || Math.max(5, (p.minimumStock || 5) * 2 - Math.max(0, p.stock));
    setRestockCart((prev) => [
      ...prev,
      {
        productId: p.id,
        name: p.name,
        sku: p.sku || "-",
        categoryName: p.category?.name || "Umum",
        currentStock: p.stock,
        minimumStock: p.minimumStock || 5,
        quantity: defaultQty,
        estimatedPrice: Math.round((p.price || 0) * 0.75),
      },
    ]);
  };

  const toggleProductCart = (p: any) => {
    if (isInCart(p.id)) {
      setRestockCart((prev) => prev.filter((c) => c.productId !== p.id));
    } else {
      addProductToCart(p);
    }
  };

  const addAllByCondition = (mode: "empty" | "low") => {
    const targets = products.filter((p) =>
      mode === "empty" ? p.stock <= 0 : p.stock > 0 && p.stock <= p.minimumStock
    );
    let added = 0;
    setRestockCart((prev) => {
      const existingIds = new Set(prev.map((c) => c.productId));
      const additions: RestockCartItem[] = [];
      targets.forEach((p) => {
        if (!existingIds.has(p.id)) {
          added += 1;
          additions.push({
            productId: p.id,
            name: p.name,
            sku: p.sku || "-",
            categoryName: p.category?.name || "Umum",
            currentStock: p.stock,
            minimumStock: p.minimumStock || 5,
            quantity: Math.max(5, (p.minimumStock || 5) * 2 - Math.max(0, p.stock)),
            estimatedPrice: Math.round((p.price || 0) * 0.75),
          });
        }
      });
      return [...prev, ...additions];
    });
    setBannerMsg({
      type: "success",
      text:
        added > 0
          ? `${added} barang ${mode === "empty" ? "kosong" : "menipis"} ditambahkan sekaligus ke Keranjang Restock.`
          : `Semua barang ${mode === "empty" ? "kosong" : "menipis"} sudah ada di dalam Keranjang Restock.`,
    });
  };

  const updateCartItem = (productId: string, field: "quantity" | "estimatedPrice", value: number) => {
    setRestockCart((prev) =>
      prev.map((it) => (it.productId === productId ? { ...it, [field]: Math.max(0, value) } : it))
    );
  };

  const handleCheckoutRestockCart = async (e: React.FormEvent) => {
    e.preventDefault();
    if (restockCart.length === 0) return;
    setSubmittingCart(true);
    setBannerMsg(null);
    try {
      const res = await fetch("/api/admin/restock-cart", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          supplier: cartSupplier,
          priority: cartPriority,
          notes: cartNotes,
          items: restockCart,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Gagal menyimpan daftar restock");

      const planId = data.plan.id;
      const batchCode = data.plan.batchCode || planId.slice(-6).toUpperCase();

      // Trigger real .xlsx download automatically
      const link = document.createElement("a");
      link.href = `/api/admin/restock-cart/export?planId=${planId}`;
      link.download = `Restock_${batchCode}_BintangUliMotor.xlsx`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      setRestockCart([]);
      setCartNotes("");
      setActiveTab("batches");
      setBannerMsg({
        type: "success",
        text: `Paket ${batchCode} berhasil disimpan ke Folder Spreadsheet & file .xlsx terunduh! Seluruh barang di paket otomatis berstatus "Sedang Dipesan".`,
      });
      fetchAllInventory();
    } catch (err: any) {
      setBannerMsg({ type: "error", text: err.message });
    } finally {
      setSubmittingCart(false);
    }
  };

  // Confirm entire restock batch "Sudah Sampai & Sudah Disusun"
  const handleConfirmBatchArrived = async (plan: any) => {
    setConfirmingPlanId(plan.id);
    setBannerMsg(null);
    try {
      const receivedItems = (plan.items || []).map((it: any) => ({
        itemId: it.id,
        receivedQuantity:
          receivedQtyMap[it.id] !== undefined ? parseInt(receivedQtyMap[it.id]) : it.quantity,
      }));
      const res = await fetch("/api/admin/restock-cart", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          planId: plan.id,
          receivedItems,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Gagal mengonfirmasi barang sampai");

      setBannerMsg({
        type: "success",
        text: `Paket ${plan.batchCode || ""} dikonfirmasi SUDAH SAMPAI & DISUSUN! Stok gudang otomatis bertambah & Kasir diberi notifikasi.`,
      });
      fetchAllInventory();
    } catch (err: any) {
      setBannerMsg({ type: "error", text: err.message });
    } finally {
      setConfirmingPlanId(null);
    }
  };

  // Confirm single product already marked "ordered" has arrived & been arranged
  const handleConfirmSingleProductArrived = async (p: any) => {
    const qty = p.orderedQuantity > 0 ? p.orderedQuantity : Math.max(5, (p.minimumStock || 5) * 2);
    setConfirmingProductId(p.id);
    setBannerMsg(null);
    try {
      const res = await fetch("/api/admin/restock-cart", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          productId: p.id,
          receivedQuantity: qty,
        }),
      });
      if (res.ok) {
        setBannerMsg({
          type: "success",
          text: `"${p.name}" dikonfirmasi SUDAH SAMPAI & DISUSUN (+${qty} pcs masuk ke stok rak).`,
        });
        fetchAllInventory();
      }
    } catch {
    } finally {
      setConfirmingProductId(null);
    }
  };

  const getInspectionBadge = (p: any) => {
    if (p.stockInspectionStatus === "ordered") {
      return {
        label: `✓ Sudah Diperiksa • Sedang Dipesan${p.orderedQuantity > 0 ? ` (${p.orderedQuantity} pcs)` : ""}`,
        cls: "badge-blue",
      };
    }
    if (p.stockInspectionStatus === "left_empty") {
      return {
        label: "✓ Sudah Diperiksa • Dibiarkan Kosong",
        cls: "bg-surface-hover text-muted border border-border",
      };
    }
    if (p.stockInspectionStatus === "checked_ok" && p.stock > 0) {
      return {
        label: "✓ Sudah Diperiksa • Tersedia & Disusun",
        cls: "badge-green",
      };
    }
    if (p.stock <= 0) {
      return {
        label: "⚠️ Kosong (Belum Diperiksa)",
        cls: "badge-red",
      };
    }
    return {
      label: "Belum Diperiksa",
      cls: "badge-orange",
    };
  };

  const pendingReports = stockReports.filter((r) => r.status === "pending");
  const countOut = products.filter((p) => p.stock <= 0).length;
  const countUninspectedEmpty = products.filter(
    (p) => p.stock <= 0 && p.stockInspectionStatus === "uninspected"
  ).length;
  const countLow = products.filter((p) => p.stock > 0 && p.stock <= p.minimumStock).length;
  const countOrdered = products.filter((p) => p.stockInspectionStatus === "ordered").length;
  const countLeftEmpty = products.filter((p) => p.stockInspectionStatus === "left_empty").length;
  const countOk = products.filter((p) => p.stock > p.minimumStock).length;

  const orderedPlans = restockPlans.filter((pl) => pl.status === "ordered" || pl.status === "planned");
  const receivedPlans = restockPlans.filter((pl) => pl.status === "received" || pl.status === "completed");

  const filtered = products.filter((p) => {
    if (filter === "uninspected" && !(p.stock <= 0 && p.stockInspectionStatus === "uninspected"))
      return false;
    if (filter === "out" && p.stock > 0) return false;
    if (filter === "low" && !(p.stock > 0 && p.stock <= p.minimumStock)) return false;
    if (filter === "ordered" && p.stockInspectionStatus !== "ordered") return false;
    if (filter === "left_empty" && p.stockInspectionStatus !== "left_empty") return false;
    if (filter === "ok" && p.stock <= p.minimumStock) return false;

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      return (
        (p.name || "").toLowerCase().includes(q) ||
        (p.sku || "").toLowerCase().includes(q) ||
        (p.category?.name || "").toLowerCase().includes(q)
      );
    }
    return true;
  });

  const cartTotalEstimated = restockCart.reduce(
    (sum, it) => sum + it.quantity * it.estimatedPrice,
    0
  );

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <Link
            href="/dashboard/admin"
            className="inline-flex items-center gap-1.5 text-xs text-muted hover:text-primary transition-colors mb-2 font-medium"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Kembali ke Beranda Pemilik
          </Link>
          <h1 className="text-2xl md:text-3xl font-bold text-foreground font-display flex items-center gap-2.5">
            <Package className="w-7 h-7 text-primary" />
            Stok Barang & Keranjang Restock
          </h1>
          <p className="text-sm text-muted mt-1">
            Validasi laporan kasir, tandai status pemeriksaan, kumpulkan barang kosong ke Keranjang Restock, lalu unduh Excel (`.xlsx`).
          </p>
        </div>

        <div className="flex flex-wrap gap-2 self-start sm:self-auto">
          <button
            onClick={() => setShowAddForm(!showAddForm)}
            className="btn-primary text-xs py-2.5 px-4 font-bold inline-flex items-center gap-1.5 shadow-xs cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>{showAddForm ? "Tutup Form" : "+ Barang Baru"}</span>
          </button>
        </div>
      </div>

      {/* Feedback Banner */}
      {bannerMsg && (
        <div
          className={`p-4 rounded-xl border text-xs font-bold flex items-center justify-between gap-2 ${
            bannerMsg.type === "success"
              ? "bg-emerald-50 border-emerald-300 text-emerald-800"
              : "bg-red-50 border-red-300 text-red-700"
          }`}
        >
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{bannerMsg.text}</span>
          </div>
          <button onClick={() => setBannerMsg(null)} className="p-1 cursor-pointer">
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Main 3 Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-border pb-3">
        <button
          type="button"
          onClick={() => setActiveTab("stock")}
          className={`px-4 py-2.5 rounded-xl text-xs font-bold inline-flex items-center gap-2 transition-all cursor-pointer ${
            activeTab === "stock"
              ? "bg-primary text-white shadow-sm"
              : "bg-surface border border-border text-foreground hover:bg-surface-hover"
          }`}
        >
          <Package className="w-4 h-4" />
          <span>1. Cek Stok & Laporan Kasir</span>
          {pendingReports.length > 0 && (
            <span className="px-2 py-0.5 rounded-full text-[10px] bg-red-500 text-white font-extrabold">
              {pendingReports.length}
            </span>
          )}
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("cart")}
          className={`px-4 py-2.5 rounded-xl text-xs font-bold inline-flex items-center gap-2 transition-all cursor-pointer ${
            activeTab === "cart"
              ? "bg-primary text-white shadow-sm"
              : "bg-surface border border-border text-foreground hover:bg-surface-hover"
          }`}
        >
          <ShoppingCart className="w-4 h-4" />
          <span>2. Keranjang Belanja Restock</span>
          <span
            className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold ${
              restockCart.length > 0
                ? activeTab === "cart"
                  ? "bg-white text-primary"
                  : "bg-primary text-white"
                : "bg-surface-hover text-muted"
            }`}
          >
            {restockCart.length}
          </span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("batches")}
          className={`px-4 py-2.5 rounded-xl text-xs font-bold inline-flex items-center gap-2 transition-all cursor-pointer ${
            activeTab === "batches"
              ? "bg-primary text-white shadow-sm"
              : "bg-surface border border-border text-foreground hover:bg-surface-hover"
          }`}
        >
          <FileSpreadsheet className="w-4 h-4" />
          <span>3. Folder Spreadsheet & Barang Datang</span>
          {orderedPlans.length > 0 && (
            <span
              className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold ${
                activeTab === "batches" ? "bg-white text-primary" : "bg-blue-600 text-white"
              }`}
            >
              {orderedPlans.length} Dipesan
            </span>
          )}
        </button>
      </div>

      {/* Add Product Form */}
      {showAddForm && (
        <form
          onSubmit={handleCreateProduct}
          className="classic-card p-5 md:p-6 rounded-2xl border-2 border-primary/40 space-y-4 shadow-sm"
        >
          <h3 className="font-display font-bold text-base text-foreground">
            Tambah Barang / Onderdil Baru ke Sistem
          </h3>
          {formError && (
            <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-semibold">
              {formError}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            <div>
              <label className="text-xs font-bold text-muted block mb-1">Nama Barang *</label>
              <input
                type="text"
                value={newProduct.name}
                onChange={(e) => setNewProduct({ ...newProduct, name: e.target.value })}
                placeholder="Contoh: Oli Yamalube Matic 800ml"
                className="w-full text-xs bg-surface border border-border rounded-xl px-3 py-2.5 text-foreground focus:outline-none focus:border-primary"
              />
            </div>
            <div>
              <label className="text-xs font-bold text-muted block mb-1">Kategori *</label>
              <select
                value={newProduct.categoryId}
                onChange={(e) => setNewProduct({ ...newProduct, categoryId: e.target.value })}
                className="w-full text-xs bg-surface border border-border rounded-xl px-3 py-2.5 text-foreground focus:outline-none focus:border-primary"
              >
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="text-xs font-bold text-muted block mb-1">Kode SKU (Opsional)</label>
              <input
                type="text"
                value={newProduct.sku}
                onChange={(e) => setNewProduct({ ...newProduct, sku: e.target.value })}
                placeholder="Contoh: OLI-YML-01"
                className="w-full text-xs bg-surface border border-border rounded-xl px-3 py-2.5 text-foreground focus:outline-none focus:border-primary"
              />
            </div>
            <div>
              <label className="text-xs font-bold text-muted block mb-1">Harga Jual (Rp) *</label>
              <input
                type="number"
                value={newProduct.price}
                onChange={(e) => setNewProduct({ ...newProduct, price: e.target.value })}
                placeholder="55000"
                className="w-full text-xs bg-surface border border-border rounded-xl px-3 py-2.5 text-foreground focus:outline-none focus:border-primary"
              />
            </div>
            <div>
              <label className="text-xs font-bold text-muted block mb-1">Stok Awal</label>
              <input
                type="number"
                value={newProduct.stock}
                onChange={(e) => setNewProduct({ ...newProduct, stock: e.target.value })}
                className="w-full text-xs bg-surface border border-border rounded-xl px-3 py-2.5 text-foreground focus:outline-none focus:border-primary"
              />
            </div>
            <div>
              <label className="text-xs font-bold text-muted block mb-1">Batas Minimum Peringatan</label>
              <input
                type="number"
                value={newProduct.minimumStock}
                onChange={(e) => setNewProduct({ ...newProduct, minimumStock: e.target.value })}
                className="w-full text-xs bg-surface border border-border rounded-xl px-3 py-2.5 text-foreground focus:outline-none focus:border-primary"
              />
            </div>
          </div>

          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowAddForm(false)}
              className="btn-secondary text-xs py-2 px-4 cursor-pointer"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={creating}
              className="btn-primary text-xs py-2 px-5 font-bold inline-flex items-center gap-1.5 cursor-pointer"
            >
              {creating ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Save className="w-3.5 h-3.5" />}
              <span>Simpan Barang</span>
            </button>
          </div>
        </form>
      )}

      {/* ==================== TAB 1: STOK & CEK LAPORAN KASIR ==================== */}
      {activeTab === "stock" && (
        <div className="space-y-6">
          {/* Laporan Kasir Menunggu Validasi Admin */}
          {pendingReports.length > 0 && (
            <div className="classic-card p-5 md:p-6 rounded-2xl border-2 border-amber-500/40 bg-amber-500/5 space-y-4">
              <div>
                <span className="text-[11px] font-extrabold uppercase tracking-wider text-amber-700 block">
                  Laporan Fisik dari Kasir ({pendingReports.length} Barang Menunggu)
                </span>
                <h3 className="font-display font-bold text-lg text-foreground">
                  Cek Langsung, Validasi Jumlah Stok, & Tentukan Status Otomatis
                </h3>
                <p className="text-xs text-muted mt-0.5">
                  Tekan <strong>Sudah Diperiksa</strong> lalu pilih apakah barang akan <strong>Sedang Dipesan</strong>, <strong>Dibiarkan Kosong</strong>, atau langsung masukkan ke Keranjang Restock.
                </p>
              </div>

              <div className="space-y-3">
                {pendingReports.map((rep) => {
                  const editedVal = parseInt(confirmStockValues[rep.id] ?? rep.reportedStock);
                  return (
                    <div
                      key={rep.id}
                      className="p-4 rounded-xl bg-surface border border-border space-y-3"
                    >
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                        <div>
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="font-bold text-base text-foreground">{rep.product?.name}</span>
                            <span
                              className={`badge text-[10px] px-2 py-0.5 ${
                                rep.reportedStatus === "empty"
                                  ? "badge-red"
                                  : rep.reportedStatus === "low"
                                  ? "badge-orange"
                                  : "badge-green"
                              }`}
                            >
                              Kasir Lapor:{" "}
                              {rep.reportedStatus === "empty"
                                ? "HABIS (0)"
                                : rep.reportedStatus === "low"
                                ? "MENIPIS"
                                : "TERSEDIA"}{" "}
                              ({rep.reportedStock} pcs)
                            </span>
                          </div>
                          <p className="text-xs text-muted mt-0.5">
                            Stok sistem sebelum dicek: <strong>{rep.product?.stock ?? 0} pcs</strong> • Dilaporkan oleh{" "}
                            <strong>{rep.cashier?.name || "Kasir"}</strong>
                            {rep.notes ? ` • "${rep.notes}"` : ""}
                          </p>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-end gap-2.5 pt-2 border-t border-border/70">
                        <div>
                          <label className="text-[10px] font-bold text-muted block mb-1">
                            Jumlah Fisik Valid:
                          </label>
                          <input
                            type="number"
                            min="0"
                            value={confirmStockValues[rep.id] ?? rep.reportedStock}
                            onChange={(e) =>
                              setConfirmStockValues({ ...confirmStockValues, [rep.id]: e.target.value })
                            }
                            className="w-24 bg-surface border border-border rounded-lg px-2.5 py-1.5 text-xs font-bold text-foreground"
                          />
                        </div>
                        <div>
                          <label className="text-[10px] font-bold text-muted block mb-1">
                            Qty jika Dipesan:
                          </label>
                          <input
                            type="number"
                            min="1"
                            value={confirmOrderQty[rep.id] ?? "10"}
                            onChange={(e) =>
                              setConfirmOrderQty({ ...confirmOrderQty, [rep.id]: e.target.value })
                            }
                            className="w-20 bg-surface border border-border rounded-lg px-2.5 py-1.5 text-xs text-foreground"
                          />
                        </div>
                        <div className="flex-1 min-w-[160px]">
                          <label className="text-[10px] font-bold text-muted block mb-1">
                            Catatan Pemeriksaan:
                          </label>
                          <input
                            type="text"
                            placeholder="Opsional..."
                            value={confirmNotes[rep.id] || ""}
                            onChange={(e) =>
                              setConfirmNotes({ ...confirmNotes, [rep.id]: e.target.value })
                            }
                            className="w-full bg-surface border border-border rounded-lg px-2.5 py-1.5 text-xs text-foreground"
                          />
                        </div>
                      </div>

                      <div className="flex flex-wrap gap-2">
                        <button
                          type="button"
                          disabled={reviewingReportId === rep.id}
                          onClick={() => handleReviewStockReport(rep, "confirmed", "ordered", true)}
                          className="btn-primary text-xs py-2 px-3.5 font-bold inline-flex items-center gap-1.5 cursor-pointer"
                        >
                          <Truck className="w-3.5 h-3.5" />
                          <span>Sudah Diperiksa → Sedang Dipesan (+ Keranjang)</span>
                        </button>
                        <button
                          type="button"
                          disabled={reviewingReportId === rep.id}
                          onClick={() => handleReviewStockReport(rep, "confirmed", "left_empty")}
                          className="btn-secondary text-xs py-2 px-3.5 font-bold inline-flex items-center gap-1.5 cursor-pointer"
                        >
                          <PauseCircle className="w-3.5 h-3.5 text-muted" />
                          <span>Sudah Diperiksa → Biarkan Kosong</span>
                        </button>
                        {editedVal > 0 && (
                          <button
                            type="button"
                            disabled={reviewingReportId === rep.id}
                            onClick={() => handleReviewStockReport(rep, "confirmed", "checked_ok")}
                            className="px-3.5 py-2 rounded-xl text-xs font-bold bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-300 inline-flex items-center gap-1.5 cursor-pointer"
                          >
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            <span>Sudah Diperiksa → Stok Aman</span>
                          </button>
                        )}
                        <button
                          type="button"
                          disabled={reviewingReportId === rep.id}
                          onClick={() => handleReviewStockReport(rep, "rejected")}
                          className="px-3 py-2 rounded-xl text-xs font-bold text-red-700 hover:bg-red-50 border border-red-200 cursor-pointer ml-auto"
                        >
                          Tolak Laporan
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* 4 Summary Cards */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4">
            <div className="classic-card p-4 rounded-2xl border-2 border-primary/30 bg-primary/5 flex items-center justify-between">
              <div>
                <span className="text-[11px] font-bold uppercase tracking-wider text-muted block">Total Barang</span>
                <span className="text-2xl font-black text-primary font-display">{products.length}</span>
              </div>
              <Package className="w-7 h-7 text-primary/80" />
            </div>
            <div className="classic-card p-4 rounded-2xl border-2 border-red-500/30 bg-red-500/5 flex items-center justify-between">
              <div>
                <span className="text-[11px] font-bold uppercase tracking-wider text-muted block">Kosong Belum Dicek</span>
                <span className="text-2xl font-black text-red-700 font-display">{countUninspectedEmpty}</span>
              </div>
              <AlertTriangle className="w-7 h-7 text-red-600/80" />
            </div>
            <div className="classic-card p-4 rounded-2xl border-2 border-blue-500/30 bg-blue-500/5 flex items-center justify-between">
              <div>
                <span className="text-[11px] font-bold uppercase tracking-wider text-muted block">Sedang Dipesan</span>
                <span className="text-2xl font-black text-blue-700 font-display">{countOrdered}</span>
              </div>
              <Truck className="w-7 h-7 text-blue-600/80" />
            </div>
            <div className="classic-card p-4 rounded-2xl border-2 border-emerald-500/30 bg-emerald-500/5 flex items-center justify-between">
              <div>
                <span className="text-[11px] font-bold uppercase tracking-wider text-muted block">Stok Aman</span>
                <span className="text-2xl font-black text-emerald-700 font-display">{countOk}</span>
              </div>
              <CheckCircle2 className="w-7 h-7 text-emerald-600/80" />
            </div>
          </div>

          {/* Bulk Restock Toolbar */}
          <div className="classic-card p-4 rounded-2xl border-2 border-primary/25 bg-primary-light/30 flex flex-col md:flex-row md:items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => addAllByCondition("empty")}
                className="btn-secondary text-xs py-2 px-3.5 font-bold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <ShoppingCart className="w-3.5 h-3.5 text-red-600" />
                <span>+ Masukkan Semua Barang Kosong ({countOut})</span>
              </button>
              <button
                type="button"
                onClick={() => addAllByCondition("low")}
                className="btn-secondary text-xs py-2 px-3.5 font-bold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <ShoppingCart className="w-3.5 h-3.5 text-amber-600" />
                <span>+ Masukkan Barang Menipis ({countLow})</span>
              </button>
              <a
                href="/api/admin/restock-cart/export"
                className="btn-secondary text-xs py-2 px-3.5 font-bold inline-flex items-center gap-1.5 text-emerald-700 border-emerald-300 hover:bg-emerald-50"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Download Rekap Kosong (.xlsx)</span>
              </a>
            </div>

            {restockCart.length > 0 && (
              <button
                type="button"
                onClick={() => setActiveTab("cart")}
                className="btn-primary text-xs py-2 px-4 font-bold inline-flex items-center gap-1.5 shadow-sm cursor-pointer self-start md:self-auto"
              >
                <ShoppingCart className="w-3.5 h-3.5" />
                <span>Buka Keranjang ({restockCart.length} Barang) →</span>
              </button>
            )}
          </div>

          {/* Filters & Search */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
            <div className="flex gap-1.5 flex-wrap">
              {[
                { v: "all", l: `Semua (${products.length})` },
                { v: "uninspected", l: `⚠️ Kosong Belum Dicek (${countUninspectedEmpty})` },
                { v: "out", l: `🔴 Semua Kosong (${countOut})` },
                { v: "low", l: `🟡 Menipis (${countLow})` },
                { v: "ordered", l: `🚚 Sedang Dipesan (${countOrdered})` },
                { v: "left_empty", l: `⏸️ Biarkan Kosong (${countLeftEmpty})` },
                { v: "ok", l: `🟢 Aman (${countOk})` },
              ].map((f) => (
                <button
                  key={f.v}
                  onClick={() => setFilter(f.v)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                    filter === f.v
                      ? "bg-primary text-white shadow-xs"
                      : "bg-surface hover:bg-surface-hover text-muted border border-border"
                  }`}
                >
                  {f.l}
                </button>
              ))}
            </div>

            <div className="relative w-full sm:w-auto sm:min-w-[230px]">
              <Search className="w-4 h-4 text-muted absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                placeholder="Cari nama barang, SKU..."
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

          {/* Product Cards List */}
          {loading ? (
            <div className="classic-card p-12 flex flex-col items-center justify-center gap-2 text-muted text-sm">
              <Loader2 className="animate-spin text-primary w-7 h-7" />
              <span>Memuat data stok gudang...</span>
            </div>
          ) : filtered.length === 0 ? (
            <div className="classic-card p-12 text-center border-2 border-dashed border-border rounded-2xl">
              <Package className="mx-auto text-muted/30 mb-3 w-12 h-12" />
              <h3 className="text-lg font-bold text-foreground mb-1">Barang Tidak Ditemukan</h3>
              <p className="text-sm text-muted">Coba pilih tab filter lain atau ubah pencarian.</p>
            </div>
          ) : (
            <div className="space-y-3">
              {filtered.map((p) => {
                const badge = getInspectionBadge(p);
                const isEditing = editId === p.id;
                const inCart = isInCart(p.id);

                return (
                  <div
                    key={p.id}
                    className={`classic-card p-4 md:p-5 rounded-2xl border-2 transition-all shadow-sm ${
                      inCart ? "border-primary bg-primary-light/15" : "border-border hover:border-primary/40"
                    }`}
                  >
                    <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                      <div className="flex items-start gap-3 min-w-0">
                        <button
                          type="button"
                          onClick={() => setDetailProduct(p)}
                          className="btn-secondary text-xs py-2 px-3 font-bold inline-flex items-center gap-1 cursor-pointer"
                          title="Lihat letak bagian motor, harga & detail lengkap"
                        >
                          <Info className="w-3.5 h-3.5 text-primary" />
                          <span>Detail</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => toggleProductCart(p)}
                          className={`mt-1 w-6 h-6 rounded-lg border-2 flex items-center justify-center shrink-0 cursor-pointer transition-all ${
                            inCart
                              ? "bg-primary border-primary text-white"
                              : "bg-surface border-border hover:border-primary"
                          }`}
                          title={inCart ? "Keluarkan dari Keranjang Restock" : "Masukkan ke Keranjang Restock"}
                        >
                          {inCart && <Check className="w-4 h-4" />}
                        </button>

                        <div className="min-w-0 space-y-1">
                          <div className="flex items-center gap-2 flex-wrap">
                            <h3 className="font-display font-extrabold text-base text-foreground">
                              {p.name}
                            </h3>
                            <span className={`badge text-[10px] px-2.5 py-0.5 ${badge.cls}`}>
                              {badge.label}
                            </span>
                            {p.previousPrice != null && p.previousPrice > 0 && p.previousPrice !== p.price && (() => {
                              const pct = Math.round((((p.price - p.previousPrice) / p.previousPrice) * 100) * 10) / 10;
                              return (
                                <span className={`badge text-[10px] px-2.5 py-0.5 ${pct < 0 ? "badge-green" : "badge-orange"}`}>
                                  {pct < 0 ? `🔻 Diskon ${Math.abs(pct)}%` : `🔺 Naik +${pct}%`}
                                </span>
                              );
                            })()}
                          </div>
                          {(() => {
                            const r = getRichProductDetails(p);
                            return (
                              <p className="text-xs text-muted">
                                {p.sku ? `SKU: ${p.sku}` : "Tanpa SKU"} • {r.subCategory} •{" "}
                                <span className="font-bold text-foreground">Stok: {p.stock} pcs</span> (Min: {p.minimumStock}) •{" "}
                                <span className="text-blue-700 font-semibold">Bengkel: {formatRupiah(r.workshopPrice)}</span> •{" "}
                                <span className="text-amber-800 font-semibold">Bawa: {formatRupiah(r.takeawayPrice)}</span> •{" "}
                                <span className="text-emerald-700 font-semibold">Pasang: {formatRupiah(r.installPrice)}</span>
                              </p>
                            );
                          })()}
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-2 shrink-0">
                        <span className="text-primary font-black text-base font-display mr-2">
                          {formatRupiah(p.price)}
                        </span>

                        {p.stockInspectionStatus === "ordered" && (
                          <button
                            type="button"
                            disabled={confirmingProductId === p.id}
                            onClick={() => handleConfirmSingleProductArrived(p)}
                            className="px-3 py-2 text-xs bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-300 rounded-xl font-bold inline-flex items-center gap-1 cursor-pointer"
                          >
                            {confirmingProductId === p.id ? (
                              <Loader2 className="w-3.5 h-3.5 animate-spin" />
                            ) : (
                              <CheckCircle2 className="w-3.5 h-3.5" />
                            )}
                            <span>Sudah Sampai & Disusun</span>
                          </button>
                        )}

                        <button
                          type="button"
                          onClick={() => setDetailProduct(p)}
                          className="btn-secondary text-xs py-2 px-3 font-bold inline-flex items-center gap-1 cursor-pointer"
                          title="Lihat letak bagian motor, harga & detail lengkap"
                        >
                          <Info className="w-3.5 h-3.5 text-primary" />
                          <span>Detail</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => toggleProductCart(p)}
                          className={`px-3 py-2 rounded-xl text-xs font-bold inline-flex items-center gap-1 cursor-pointer border ${
                            inCart
                              ? "bg-primary text-white border-primary"
                              : "bg-surface hover:bg-surface-hover text-foreground border-border"
                          }`}
                        >
                          <ShoppingCart className="w-3.5 h-3.5" />
                          <span>{inCart ? "Di Keranjang" : "+ Keranjang"}</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => {
                            setEditId(isEditing ? null : p.id);
                            setEditData({
                              price: p.price,
                              stock: p.stock,
                              minimumStock: p.minimumStock,
                              orderedQuantity: p.orderedQuantity || 10,
                              stockInspectionStatus: p.stockInspectionStatus || "uninspected",
                              showPublicPrice: p.showPublicPrice !== false,
                            });
                          }}
                          className="btn-secondary text-xs py-2 px-3.5 font-bold inline-flex items-center gap-1.5 cursor-pointer"
                        >
                          <ClipboardCheck className="w-3.5 h-3.5 text-primary" />
                          <span>{isEditing ? "Tutup" : "Periksa & Edit"}</span>
                        </button>
                      </div>
                    </div>

                    {/* Inline Inspection & Edit Drawer */}
                    {isEditing && (
                      <div className="mt-4 p-4 bg-surface-hover border border-border rounded-xl space-y-4">
                        <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                          <div>
                            <label className="text-xs font-bold text-muted mb-1 block">Stok Fisik Saat Ini</label>
                            <input
                              type="number"
                              min="0"
                              value={editData.stock}
                              onChange={(e) => setEditData({ ...editData, stock: e.target.value })}
                              className="w-full bg-surface border border-border text-foreground rounded-xl px-3 py-2 text-xs font-bold"
                            />
                          </div>
                          <div>
                            <label className="text-xs font-bold text-muted mb-1 block">Harga Dasar / Modal (Rp)</label>
                            <input
                              type="number"
                              min="0"
                              value={editData.price}
                              onChange={(e) => setEditData({ ...editData, price: e.target.value })}
                              className="w-full bg-surface border border-border text-foreground rounded-xl px-3 py-2 text-xs font-bold"
                            />
                          </div>
                          <div>
                            <label className="text-xs font-bold text-muted mb-1 block">Batas Minimum</label>
                            <input
                              type="number"
                              min="0"
                              value={editData.minimumStock}
                              onChange={(e) => setEditData({ ...editData, minimumStock: e.target.value })}
                              className="w-full bg-surface border border-border text-foreground rounded-xl px-3 py-2 text-xs"
                            />
                          </div>
                          <div>
                            <label className="text-xs font-bold text-muted mb-1 block">Qty Jika Sedang Dipesan</label>
                            <input
                              type="number"
                              min="0"
                              value={editData.orderedQuantity}
                              onChange={(e) => setEditData({ ...editData, orderedQuantity: e.target.value })}
                              className="w-full bg-surface border border-border text-foreground rounded-xl px-3 py-2 text-xs"
                            />
                          </div>
                        </div>

                        {/* Quick Price Adjustment & 3-Tier Live Preview */}
                        {(() => {
                          const draftNum = Math.max(500, Math.round(parseFloat(editData.price || "0") || p.price));
                          const preview = getRichProductDetails({ ...p, price: draftNum });
                          const deltaPct =
                            p.price > 0
                              ? Math.round((((draftNum - p.price) / p.price) * 100) * 10) / 10
                              : 0;
                          return (
                            <div className="p-3.5 rounded-xl bg-surface border border-border space-y-2.5">
                              <div className="flex flex-wrap items-center justify-between gap-2">
                                <span className="text-xs font-bold text-foreground">
                                  Edit Harga Cepat (+/-) & Simulasi ke Katalog:
                                </span>
                                <div className="flex flex-wrap gap-1">
                                  {[-15, -10, -5].map((pct) => (
                                    <button
                                      key={pct}
                                      type="button"
                                      onClick={() =>
                                        setEditData({
                                          ...editData,
                                          price: String(Math.max(500, Math.round(p.price * (1 + pct / 100)))),
                                        })
                                      }
                                      className="px-2 py-1 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 text-[11px] font-bold cursor-pointer"
                                    >
                                      {pct}%
                                    </button>
                                  ))}
                                  <button
                                    type="button"
                                    onClick={() =>
                                      setEditData({
                                        ...editData,
                                        price: String(Math.max(500, draftNum - 5000)),
                                      })
                                    }
                                    className="px-2 py-1 rounded-lg bg-red-50 hover:bg-red-100 text-red-700 border border-red-200 text-[11px] font-bold cursor-pointer"
                                  >
                                    -5rb
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() =>
                                      setEditData({
                                        ...editData,
                                        price: String(draftNum + 5000),
                                      })
                                    }
                                    className="px-2 py-1 rounded-lg bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200 text-[11px] font-bold cursor-pointer"
                                  >
                                    +5rb
                                  </button>
                                  {[5, 10, 15].map((pct) => (
                                    <button
                                      key={pct}
                                      type="button"
                                      onClick={() =>
                                        setEditData({
                                          ...editData,
                                          price: String(Math.round(p.price * (1 + pct / 100))),
                                        })
                                      }
                                      className="px-2 py-1 rounded-lg bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-200 text-[11px] font-bold cursor-pointer"
                                    >
                                      +{pct}%
                                    </button>
                                  ))}
                                </div>
                              </div>

                              <div className="grid grid-cols-1 sm:grid-cols-4 gap-2 text-[11px]">
                                <div className="p-2 rounded-lg bg-surface-hover border border-border">
                                  <span className="text-muted block">Perubahan Harga</span>
                                  <strong className={deltaPct < 0 ? "text-emerald-700" : deltaPct > 0 ? "text-amber-800" : "text-foreground"}>
                                    {deltaPct < 0 ? `Diskon ${Math.abs(deltaPct)}%` : deltaPct > 0 ? `Naik +${deltaPct}%` : "Belum berubah"}
                                  </strong>
                                </div>
                                <div className="p-2 rounded-lg bg-blue-50/70 border border-blue-200">
                                  <span className="text-blue-800 block">Bengkel (+{preview.workshopPercent}%)</span>
                                  <strong className="text-blue-900">{formatRupiah(preview.workshopPrice)}</strong>
                                </div>
                                <div className="p-2 rounded-lg bg-amber-50/70 border border-amber-200">
                                  <span className="text-amber-900 block">Bawa (+{preview.takeawayPercent}%)</span>
                                  <strong className="text-amber-900">{formatRupiah(preview.takeawayPrice)}</strong>
                                </div>
                                <div className="p-2 rounded-lg bg-emerald-50/70 border border-emerald-200">
                                  <span className="text-emerald-900 block">Pasang (+{preview.installPercent}%)</span>
                                  <strong className="text-emerald-800">{formatRupiah(preview.installPrice)}</strong>
                                </div>
                              </div>

                              <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                                <label className="inline-flex items-center gap-2 text-xs font-semibold text-foreground cursor-pointer select-none">
                                  <input
                                    type="checkbox"
                                    checked={editData.showPublicPrice !== false}
                                    onChange={(e) =>
                                      setEditData({ ...editData, showPublicPrice: e.target.checked })
                                    }
                                    className="w-4 h-4 accent-primary rounded cursor-pointer"
                                  />
                                  <span>
                                    Tampilkan Harga di Web Publik{" "}
                                    <span className="text-[11px] text-muted">
                                      (matikan jika ingin tombol &ldquo;Tanya Harga via WA&rdquo;)
                                    </span>
                                  </span>
                                </label>
                                <button
                                  type="button"
                                  disabled={saving}
                                  onClick={() => handleQuickPriceSave(p.id, draftNum)}
                                  className="btn-primary text-xs py-1.5 px-4 font-bold inline-flex items-center gap-1.5 cursor-pointer"
                                >
                                  <Save className="w-3.5 h-3.5" />
                                  <span>Simpan Harga ke Katalog &amp; Notifikasi Kasir</span>
                                </button>
                              </div>
                            </div>
                          );
                        })()}

                        <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-border">
                          <span className="text-xs font-bold text-muted">
                            Tekan tombol di kanan untuk otomatis menandai <strong>Sudah Diperiksa</strong>:
                          </span>
                          <div className="flex flex-wrap gap-2">
                            <button
                              type="button"
                              disabled={saving}
                              onClick={() => handleSaveProductEdit("ordered")}
                              className="btn-primary text-xs py-2 px-3.5 font-bold inline-flex items-center gap-1.5 cursor-pointer"
                            >
                              <Truck className="w-3.5 h-3.5" />
                              <span>Sudah Diperiksa • Sedang Dipesan</span>
                            </button>
                            <button
                              type="button"
                              disabled={saving}
                              onClick={() => handleSaveProductEdit("left_empty")}
                              className="btn-secondary text-xs py-2 px-3.5 font-bold inline-flex items-center gap-1.5 cursor-pointer"
                            >
                              <PauseCircle className="w-3.5 h-3.5 text-muted" />
                              <span>Sudah Diperiksa • Biarkan Kosong</span>
                            </button>
                            <button
                              type="button"
                              disabled={saving}
                              onClick={() => handleSaveProductEdit("checked_ok")}
                              className="px-3.5 py-2 rounded-xl text-xs font-bold bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-300 inline-flex items-center gap-1.5 cursor-pointer"
                            >
                              <CheckCircle2 className="w-3.5 h-3.5" />
                              <span>Sudah Diperiksa • Tersedia</span>
                            </button>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* ==================== TAB 2: KERANJANG BELANJA RESTOCK ADMIN ==================== */}
      {activeTab === "cart" && (
        <div className="space-y-6">
          {restockCart.length === 0 ? (
            <div className="classic-card p-12 text-center border-2 border-dashed border-border rounded-2xl space-y-3">
              <ShoppingCart className="mx-auto text-muted/30 w-12 h-12" />
              <h3 className="text-lg font-bold text-foreground">Keranjang Belanja Restock Kosong</h3>
              <p className="text-sm text-muted max-w-md mx-auto">
                Pilih beberapa barang kosong/menipis di Tab 1 (atau klik tombol 1-klik <strong>Masukkan Semua Barang Kosong</strong>) untuk membuat file daftar belanja Excel.
              </p>
              <div className="flex flex-wrap justify-center gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    addAllByCondition("empty");
                  }}
                  className="btn-primary text-xs py-2.5 px-4 font-bold cursor-pointer"
                >
                  + Masukkan Semua Barang Kosong ({countOut})
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab("stock")}
                  className="btn-secondary text-xs py-2.5 px-4 font-bold cursor-pointer"
                >
                  Pilih Manual di Daftar Stok
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleCheckoutRestockCart} className="space-y-5">
              <div className="classic-card p-5 md:p-6 rounded-2xl border-2 border-border space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-border">
                  <div>
                    <h2 className="font-display font-bold text-lg text-foreground">
                      Daftar Barang Akan Dipesan ({restockCart.length} Jenis Barang)
                    </h2>
                    <p className="text-xs text-muted">
                      Setelah disimpan & diunduh ke Excel (`.xlsx`), seluruh barang di keranjang otomatis berstatus <strong>Sedang Dipesan</strong>.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setActiveTab("stock")}
                    className="btn-secondary text-xs py-2 px-3.5 font-bold cursor-pointer self-start"
                  >
                    + Tambah Barang Lagi
                  </button>
                </div>

                <div className="space-y-3">
                  {restockCart.map((it, idx) => (
                    <div
                      key={it.productId}
                      className="p-4 rounded-xl bg-surface-hover/60 border border-border flex flex-col md:flex-row md:items-center justify-between gap-4"
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-bold text-muted">#{idx + 1}</span>
                          <h4 className="font-bold text-sm text-foreground">{it.name}</h4>
                          <span className="text-[10px] px-2 py-0.5 rounded-full bg-surface border border-border text-muted">
                            Stok kini: {it.currentStock} pcs
                          </span>
                        </div>
                        <p className="text-xs text-muted mt-0.5">
                          SKU: {it.sku} • {it.categoryName}
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center gap-3 shrink-0">
                        <div>
                          <label className="text-[10px] font-bold text-muted block mb-1">Qty Pesan (Pcs)</label>
                          <div className="flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => updateCartItem(it.productId, "quantity", Math.max(1, it.quantity - 1))}
                              className="w-7 h-7 rounded-lg bg-surface border border-border flex items-center justify-center cursor-pointer"
                            >
                              <Minus className="w-3 h-3" />
                            </button>
                            <input
                              type="number"
                              min="1"
                              value={it.quantity}
                              onChange={(e) =>
                                updateCartItem(it.productId, "quantity", parseInt(e.target.value) || 1)
                              }
                              className="w-16 text-center bg-surface border border-border rounded-lg py-1 text-xs font-bold text-foreground"
                            />
                            <button
                              type="button"
                              onClick={() => updateCartItem(it.productId, "quantity", it.quantity + 1)}
                              className="w-7 h-7 rounded-lg bg-surface border border-border flex items-center justify-center cursor-pointer"
                            >
                              <Plus className="w-3 h-3" />
                            </button>
                          </div>
                        </div>

                        <div>
                          <label className="text-[10px] font-bold text-muted block mb-1">Est. Harga Beli/pcs</label>
                          <input
                            type="number"
                            min="0"
                            value={it.estimatedPrice}
                            onChange={(e) =>
                              updateCartItem(it.productId, "estimatedPrice", parseFloat(e.target.value) || 0)
                            }
                            className="w-28 bg-surface border border-border rounded-lg px-2.5 py-1.5 text-xs text-foreground"
                          />
                        </div>

                        <div className="text-right min-w-[100px]">
                          <span className="text-[10px] text-muted block">Subtotal</span>
                          <span className="font-bold text-xs text-primary font-display">
                            {formatRupiah(it.quantity * it.estimatedPrice)}
                          </span>
                        </div>

                        <button
                          type="button"
                          onClick={() =>
                            setRestockCart((prev) => prev.filter((c) => c.productId !== it.productId))
                          }
                          className="p-2 rounded-lg text-red-600 hover:bg-red-50 cursor-pointer"
                          title="Hapus dari keranjang"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Detail Supplier & Tombol Download XLSX */}
              <div className="classic-card p-5 md:p-6 rounded-2xl border-2 border-primary/30 bg-primary/5 space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="text-xs font-bold text-muted block mb-1">Nama Agen / Supplier</label>
                    <input
                      type="text"
                      value={cartSupplier}
                      onChange={(e) => setCartSupplier(e.target.value)}
                      className="w-full bg-surface border border-border rounded-xl px-3.5 py-2.5 text-xs text-foreground"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-bold text-muted block mb-1">Prioritas Belanja</label>
                    <select
                      value={cartPriority}
                      onChange={(e) => setCartPriority(e.target.value)}
                      className="w-full bg-surface border border-border rounded-xl px-3.5 py-2.5 text-xs text-foreground"
                    >
                      <option value="normal">Normal</option>
                      <option value="high">Tinggi</option>
                      <option value="urgent">Darurat (Stok Habis)</option>
                    </select>
                  </div>
                  <div>
                    <label className="text-xs font-bold text-muted block mb-1">Catatan Belanja</label>
                    <input
                      type="text"
                      value={cartNotes}
                      onChange={(e) => setCartNotes(e.target.value)}
                      placeholder="Contoh: Kirim hari Jumat pagi"
                      className="w-full bg-surface border border-border rounded-xl px-3.5 py-2.5 text-xs text-foreground"
                    />
                  </div>
                </div>

                <div className="pt-3 border-t border-border flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <span className="text-xs text-muted block">Total Estimasi Modal Belanja:</span>
                    <span className="text-2xl font-black text-primary font-display">
                      {formatRupiah(cartTotalEstimated)}
                    </span>
                  </div>

                  <button
                    type="submit"
                    disabled={submittingCart}
                    className="btn-primary py-3 px-6 text-sm font-bold inline-flex items-center justify-center gap-2 shadow-md cursor-pointer"
                  >
                    {submittingCart ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <FileSpreadsheet className="w-4 h-4" />
                    )}
                    <span>Simpan & Download Spreadsheet (.xlsx) — Tandai Sedang Dipesan</span>
                  </button>
                </div>
              </div>
            </form>
          )}
        </div>
      )}

      {/* ==================== TAB 3: FOLDER SPREADSHEET & KONFIRMASI BARANG DATANG ==================== */}
      {activeTab === "batches" && (
        <div className="space-y-6">
          {/* Active Batches: Sedang Dipesan */}
          <div className="space-y-4">
            <h2 className="font-display font-bold text-lg text-foreground flex items-center gap-2">
              <Truck className="w-5 h-5 text-blue-600" />
              Paket Pesanan Aktif — Sedang Dipesan ({orderedPlans.length})
            </h2>

            {orderedPlans.length === 0 ? (
              <div className="classic-card p-8 text-center border-2 border-dashed border-border rounded-2xl text-sm text-muted">
                Tidak ada paket pesanan yang sedang dalam perjalanan. Buat daftar belanja baru di Keranjang Restock.
              </div>
            ) : (
              orderedPlans.map((plan) => {
                const code = plan.batchCode || `PO-${plan.id.slice(-6).toUpperCase()}`;
                return (
                  <div
                    key={plan.id}
                    className="classic-card p-5 md:p-6 rounded-2xl border-2 border-blue-500/35 bg-blue-500/5 space-y-4 shadow-sm"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-border">
                      <div>
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="font-mono font-bold text-xs px-2.5 py-0.5 rounded-lg bg-surface border border-border text-foreground">
                            {code}
                          </span>
                          <span className="badge badge-blue text-[11px] px-2.5 py-0.5">
                            🚚 Sedang Dipesan
                          </span>
                          <span className="text-xs text-muted">
                            {new Date(plan.date).toLocaleDateString("id-ID", { dateStyle: "medium" })}
                          </span>
                        </div>
                        <h3 className="font-display font-bold text-base text-foreground mt-1">
                          {plan.supplier || "Distributor Bengkel"}
                        </h3>
                        {plan.notes && <p className="text-xs text-muted mt-0.5">{plan.notes}</p>}
                      </div>

                      <div className="flex flex-wrap gap-2 self-start">
                        <a
                          href={`/api/admin/restock-cart/export?planId=${plan.id}`}
                          className="btn-secondary text-xs py-2 px-4 font-bold inline-flex items-center gap-1.5 text-emerald-700 border-emerald-300 hover:bg-emerald-50"
                        >
                          <FileSpreadsheet className="w-4 h-4" />
                          <span>Download Excel (.xlsx)</span>
                        </a>
                        <a
                          href={`https://wa.me/${process.env.NEXT_PUBLIC_WHATSAPP_BENGKEL || "6281234567890"}?text=${encodeURIComponent(
                            `Halo ${plan.supplier || "Agen Onderdil"}, kami dari Bengkel Bintang Uli Motor ingin Pesan WA stok (${code}):\n` +
                              (plan.items || [])
                                .map((it: any) => `- ${it.name} (${it.quantity} pcs)`)
                                .join("\n") +
                              `\n\nMohon info ketersediaan & totalnya ya. Terima kasih.`
                          )}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="btn-secondary text-xs py-2 px-4 font-bold inline-flex items-center gap-1.5 text-emerald-700 border-emerald-300 hover:bg-emerald-50"
                        >
                          <span>Pesan WA</span>
                        </a>
                      </div>
                    </div>

                    <div className="space-y-2">
                      {(plan.items || []).map((it: any) => (
                        <div
                          key={it.id}
                          className="p-3 rounded-xl bg-surface border border-border flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs"
                        >
                          <div>
                            <p className="font-bold text-foreground">{it.name}</p>
                            <p className="text-muted">
                              Dipesan: <strong>{it.quantity} pcs</strong> • Stok gudang saat ini:{" "}
                              <strong>{it.product?.stock ?? 0} pcs</strong>
                            </p>
                          </div>
                          <div className="flex items-center gap-2 shrink-0">
                            <label className="text-[11px] font-bold text-muted">Jumlah Diterima:</label>
                            <input
                              type="number"
                              min="0"
                              value={receivedQtyMap[it.id] ?? it.quantity}
                              onChange={(e) =>
                                setReceivedQtyMap({ ...receivedQtyMap, [it.id]: e.target.value })
                              }
                              className="w-20 bg-surface-hover border border-border rounded-lg px-2.5 py-1.5 text-xs font-bold text-foreground text-center"
                            />
                          </div>
                        </div>
                      ))}
                    </div>

                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2 border-t border-border">
                      <span className="text-xs text-muted">
                        Estimasi Total: <strong className="text-primary">{formatRupiah(plan.totalEstimated || 0)}</strong>
                      </span>
                      <button
                        type="button"
                        disabled={confirmingPlanId === plan.id}
                        onClick={() => handleConfirmBatchArrived(plan)}
                        className="px-5 py-2.5 rounded-xl text-xs font-bold bg-emerald-600 hover:bg-emerald-700 text-white inline-flex items-center justify-center gap-2 shadow-sm cursor-pointer"
                      >
                        {confirmingPlanId === plan.id ? (
                          <Loader2 className="w-4 h-4 animate-spin" />
                        ) : (
                          <CheckCircle2 className="w-4 h-4" />
                        )}
                        <span>✓ Konfirmasi Barang Sudah Sampai & Sudah Disusun</span>
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>

          {/* Archive: Received Batches */}
          {receivedPlans.length > 0 && (
            <div className="space-y-3 pt-4 border-t border-border">
              <h2 className="font-display font-bold text-base text-foreground flex items-center gap-2">
                <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                Arsip Spreadsheet — Sudah Sampai & Disusun ({receivedPlans.length})
              </h2>

              <div className="space-y-3">
                {receivedPlans.map((plan) => {
                  const code = plan.batchCode || `PO-${plan.id.slice(-6).toUpperCase()}`;
                  return (
                    <div
                      key={plan.id}
                      className="classic-card p-4 md:p-5 rounded-2xl border-2 border-border flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                    >
                      <div>
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="font-mono font-bold text-xs px-2 py-0.5 rounded bg-surface-hover border border-border">
                            {code}
                          </span>
                          <span className="badge badge-green text-[10px] px-2.5 py-0.5">
                            ✓ Sudah Sampai & Disusun
                          </span>
                          <span className="text-xs text-muted">
                            {new Date(plan.receivedAt || plan.date).toLocaleDateString("id-ID", {
                              dateStyle: "medium",
                            })}
                          </span>
                        </div>
                        <p className="font-bold text-sm text-foreground mt-1">
                          {plan.supplier || "Distributor Bengkel"} ({plan.items?.length || 0} jenis barang)
                        </p>
                      </div>

                      <a
                        href={`/api/admin/restock-cart/export?planId=${plan.id}`}
                        className="btn-secondary text-xs py-2 px-3.5 font-bold inline-flex items-center gap-1.5 shrink-0 self-start sm:self-auto"
                      >
                        <Download className="w-3.5 h-3.5 text-primary" />
                        <span>Download Excel (.xlsx)</span>
                      </a>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}

      <ProductDetailModal
        product={detailProduct}
        actorRole="admin"
        onClose={() => setDetailProduct(null)}
        primaryActionLabel="Masukkan ke Keranjang Restock"
        onPrimaryAction={(prod) => {
          if (!isInCart(prod.id)) toggleProductCart(prod);
        }}
      />
    </div>
  );
}
