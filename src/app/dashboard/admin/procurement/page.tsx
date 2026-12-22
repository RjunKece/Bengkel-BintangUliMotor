"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Plus,
  Trash2,
  Loader2,
  ShoppingBag,
  CheckCircle2,
  Clock,
  MessageCircle,
  ClipboardList,
} from "lucide-react";
import { formatRupiah } from "@/data/motorcycles";

export default function AdminProcurementPage() {
  const [plans, setPlans] = useState<any[]>([]);
  const [loadingPlans, setLoadingPlans] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  const [form, setForm] = useState({
    date: new Date().toISOString().split("T")[0],
    supplier: "",
    priority: "normal",
    notes: "",
  });
  const [items, setItems] = useState([
    { name: "", quantity: "1", estimatedPrice: "", type: "admin_purchase" },
  ]);

  const fetchPlans = () => {
    setLoadingPlans(true);
    fetch("/api/admin/procurement")
      .then((r) => r.json())
      .then((data) => setPlans(data.plans || []))
      .catch(() => {})
      .finally(() => setLoadingPlans(false));
  };

  useEffect(() => {
    fetchPlans();
  }, []);

  const addItem = () =>
    setItems([...items, { name: "", quantity: "1", estimatedPrice: "", type: "admin_purchase" }]);
  const removeItem = (i: number) => setItems(items.filter((_, idx) => idx !== i));
  const updateItem = (i: number, field: string, value: string) => {
    const updated = [...items];
    (updated[i] as any)[field] = value;
    setItems(updated);
  };

  const liveEstimatedTotal = items.reduce(
    (sum, it) => sum + (parseFloat(it.estimatedPrice) || 0) * (parseInt(it.quantity) || 0),
    0
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (items.some((item) => !item.name.trim())) {
      setError("Semua nama barang pengadaan wajib diisi");
      return;
    }
    setSubmitting(true);
    setError("");
    setSuccessMsg("");
    try {
      const res = await fetch("/api/admin/procurement", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, items }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Gagal menyimpan rencana pengadaan");

      setSuccessMsg("Rencana pengadaan berhasil dicatat!");
      setForm({
        date: new Date().toISOString().split("T")[0],
        supplier: "",
        priority: "normal",
        notes: "",
      });
      setItems([{ name: "", quantity: "1", estimatedPrice: "", type: "admin_purchase" }]);
      fetchPlans();
    } catch (err: any) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleUpdateStatus = async (id: string, status: string) => {
    setUpdatingId(id);
    try {
      const res = await fetch("/api/admin/procurement", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, status }),
      });
      if (res.ok) {
        setPlans((prev) => prev.map((p) => (p.id === id ? { ...p, status } : p)));
      }
    } catch {
    } finally {
      setUpdatingId(null);
    }
  };

  const getPriorityBadge = (p: string) => {
    switch (p) {
      case "urgent":
        return { label: "Darurat", cls: "badge-red" };
      case "high":
        return { label: "Tinggi", cls: "badge-orange" };
      case "low":
        return { label: "Rendah", cls: "bg-surface-hover text-muted border border-border" };
      default:
        return { label: "Normal", cls: "badge-blue" };
    }
  };

  const getStatusBadge = (s: string) => {
    switch (s) {
      case "ordered":
        return { label: "Sudah Dipesan ke Agen", cls: "badge-blue" };
      case "received":
      case "completed":
        return { label: "✓ Barang Diterima", cls: "badge-green" };
      case "cancelled":
        return { label: "Dibatalkan", cls: "badge-red" };
      default:
        return { label: "Rencana / Draft", cls: "badge-orange" };
    }
  };

  const waPhone = process.env.NEXT_PUBLIC_WHATSAPP_BENGKEL || "6281234567890";

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      {/* Header */}
      <div>
        <Link
          href="/dashboard/admin"
          className="inline-flex items-center gap-1.5 text-xs text-muted hover:text-primary transition-colors mb-2 font-medium"
        >
          <ArrowLeft className="w-3.5 h-3.5" /> Kembali ke Beranda Pemilik
        </Link>
        <h1 className="text-2xl md:text-3xl font-bold text-foreground font-display flex items-center gap-2.5">
          <ShoppingBag className="w-7 h-7 text-primary" />
          Pesan WA & Belanja Stok Bengkel
        </h1>
        <p className="text-sm text-muted mt-1">
          Buat daftar Pesan WA onderdil ke agen/distributor dan pantau barang yang sudah masuk gudang.
        </p>
      </div>

      {error && (
        <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-semibold">
          {error}
        </div>
      )}
      {successMsg && (
        <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-semibold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4" />
          <span>{successMsg}</span>
        </div>
      )}

      {/* Form Pengadaan Baru */}
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="classic-card p-5 md:p-6 rounded-2xl border-2 border-border space-y-4">
          <h3 className="font-display font-bold text-base text-foreground">
            Buat Rencana Pesan WA / Belanja Baru
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="text-xs font-bold text-muted mb-1 block">Tanggal Rencana</label>
              <input
                type="date"
                value={form.date}
                onChange={(e) => setForm({ ...form, date: e.target.value })}
                className="w-full bg-surface border border-border text-foreground rounded-xl px-3.5 py-2.5 text-xs focus:outline-none focus:border-primary"
              />
            </div>
            <div>
              <label className="text-xs font-bold text-muted mb-1 block">Nama Agen / Supplier</label>
              <input
                type="text"
                value={form.supplier}
                onChange={(e) => setForm({ ...form, supplier: e.target.value })}
                placeholder="Contoh: Toko Jaya Motor / Distributor AHM"
                className="w-full bg-surface border border-border text-foreground rounded-xl px-3.5 py-2.5 text-xs focus:outline-none focus:border-primary"
              />
            </div>
            <div>
              <label className="text-xs font-bold text-muted mb-1 block">Prioritas Belanja</label>
              <select
                value={form.priority}
                onChange={(e) => setForm({ ...form, priority: e.target.value })}
                className="w-full bg-surface border border-border text-foreground rounded-xl px-3.5 py-2.5 text-xs focus:outline-none focus:border-primary"
              >
                <option value="low">Rendah</option>
                <option value="normal">Normal</option>
                <option value="high">Tinggi</option>
                <option value="urgent">Darurat (Stok Kritis)</option>
              </select>
            </div>
          </div>
          <div>
            <label className="text-xs font-bold text-muted mb-1 block">Catatan Tambahan</label>
            <textarea
              rows={2}
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
              placeholder="Catatan merek atau ukuran khusus..."
              className="w-full bg-surface border border-border text-foreground rounded-xl px-3.5 py-2.5 text-xs focus:outline-none focus:border-primary resize-none"
            />
          </div>

          <div className="pt-2 border-t border-border space-y-3">
            <div className="flex items-center justify-between">
              <h4 className="font-bold text-sm text-foreground">Daftar Barang yang Akan Dibeli</h4>
              <button
                type="button"
                onClick={addItem}
                className="btn-secondary text-xs py-1.5 px-3 font-bold inline-flex items-center gap-1 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5 text-primary" /> Tambah Baris
              </button>
            </div>

            {items.map((item, i) => (
              <div key={i} className="grid grid-cols-12 gap-2 items-end">
                <div className="col-span-12 sm:col-span-5">
                  <label className="text-[11px] text-muted mb-1 block">Nama Onderdil / Alat *</label>
                  <input
                    type="text"
                    value={item.name}
                    onChange={(e) => updateItem(i, "name", e.target.value)}
                    placeholder="Contoh: Oli MPX2 1 Dus"
                    className="w-full bg-surface border border-border text-foreground rounded-xl px-3 py-2 text-xs"
                  />
                </div>
                <div className="col-span-4 sm:col-span-2">
                  <label className="text-[11px] text-muted mb-1 block">Jumlah</label>
                  <input
                    type="number"
                    min="1"
                    value={item.quantity}
                    onChange={(e) => updateItem(i, "quantity", e.target.value)}
                    className="w-full bg-surface border border-border text-foreground rounded-xl px-3 py-2 text-xs"
                  />
                </div>
                <div className="col-span-6 sm:col-span-4">
                  <label className="text-[11px] text-muted mb-1 block">Est. Harga Satuan (Rp)</label>
                  <input
                    type="number"
                    value={item.estimatedPrice}
                    onChange={(e) => updateItem(i, "estimatedPrice", e.target.value)}
                    placeholder="0"
                    className="w-full bg-surface border border-border text-foreground rounded-xl px-3 py-2 text-xs"
                  />
                </div>
                <div className="col-span-2 sm:col-span-1 flex justify-end">
                  {items.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeItem(i)}
                      className="p-2 text-red-600 hover:bg-red-50 rounded-xl border border-red-200 cursor-pointer"
                      title="Hapus baris"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>
            ))}

            <div className="pt-3 border-t border-border flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <span className="text-xs text-muted block">Estimasi Total Belanja:</span>
                <span className="text-xl font-black text-primary font-display">
                  {formatRupiah(liveEstimatedTotal)}
                </span>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="btn-primary text-xs py-3 px-6 font-bold inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                {submitting ? (
                  <Loader2 className="animate-spin w-4 h-4" />
                ) : (
                  <ShoppingBag className="w-4 h-4" />
                )}
                <span>Simpan Rencana Pengadaan</span>
              </button>
            </div>
          </div>
        </div>
      </form>

      {/* Riwayat Rencana Pengadaan */}
      <div className="space-y-4">
        <h2 className="font-display font-extrabold text-lg text-foreground flex items-center gap-2">
          <ClipboardList className="w-5 h-5 text-primary" />
          Daftar Rencana Pengadaan ({plans.length})
        </h2>

        {loadingPlans ? (
          <div className="classic-card p-10 flex justify-center items-center gap-2 text-sm text-muted">
            <Loader2 className="w-5 h-5 animate-spin text-primary" />
            <span>Memuat riwayat pengadaan...</span>
          </div>
        ) : plans.length === 0 ? (
          <div className="classic-card p-10 text-center border-2 border-dashed border-border rounded-2xl text-sm text-muted">
            Belum ada rencana pengadaan yang tercatat.
          </div>
        ) : (
          <div className="space-y-3">
            {plans.map((plan) => {
              const pBadge = getPriorityBadge(plan.priority);
              const sBadge = getStatusBadge(plan.status);
              const itemsText = (plan.items || [])
                .map((it: any) => `- ${it.name} (${it.quantity} pcs)`)
                .join("\n");
              const waMsg = `Halo ${plan.supplier || "Distributor Onderdil"}, saya dari Bengkel Bintang Uli Motor mau order stok:\n${itemsText}\n\nMohon konfirmasi total & ketersediaannya ya. Terima kasih.`;

              return (
                <div
                  key={plan.id}
                  className="classic-card p-5 rounded-2xl border-2 border-border space-y-3"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-border">
                    <div>
                      <div className="flex flex-wrap items-center gap-2 mb-1">
                        <span className={`badge text-[10px] px-2.5 py-0.5 ${pBadge.cls}`}>
                          {pBadge.label}
                        </span>
                        <span className={`badge text-[10px] px-2.5 py-0.5 ${sBadge.cls}`}>
                          {sBadge.label}
                        </span>
                      </div>
                      <h4 className="font-bold text-base text-foreground">
                        {plan.supplier || "Supplier Umum"}
                      </h4>
                      <p className="text-xs text-muted flex items-center gap-1.5 mt-0.5">
                        <Clock className="w-3.5 h-3.5" />
                        {new Date(plan.date).toLocaleDateString("id-ID", { dateStyle: "long" })}
                        {plan.admin?.name ? ` • Oleh: ${plan.admin.name}` : ""}
                      </p>
                    </div>
                    <div className="text-left sm:text-right">
                      <span className="text-[11px] text-muted block">Estimasi Total</span>
                      <span className="text-lg font-black text-primary font-display">
                        {formatRupiah(plan.totalEstimated || 0)}
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    {(plan.items || []).map((it: any) => (
                      <span
                        key={it.id}
                        className="px-2.5 py-1 rounded-lg bg-surface-hover border border-border text-xs font-semibold text-foreground"
                      >
                        {it.name} ×{it.quantity}
                        {it.estimatedPrice > 0 && ` (@ ${formatRupiah(it.estimatedPrice)})`}
                      </span>
                    ))}
                  </div>

                  {plan.notes && (
                    <p className="text-xs text-muted italic">Catatan: {plan.notes}</p>
                  )}

                  <div className="pt-2 border-t border-border flex flex-wrap items-center justify-between gap-2">
                    <a
                      href={`https://wa.me/${waPhone}?text=${encodeURIComponent(waMsg)}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn-secondary text-xs py-1.5 px-3 font-bold text-emerald-700 border-emerald-300 hover:bg-emerald-50 inline-flex items-center gap-1.5"
                    >
                      <MessageCircle className="w-3.5 h-3.5 text-emerald-600" />
                      Pesan WA
                    </a>

                    <select
                      value={plan.status || "draft"}
                      disabled={updatingId === plan.id}
                      onChange={(e) => handleUpdateStatus(plan.id, e.target.value)}
                      className="text-xs bg-surface border border-border rounded-xl px-3 py-1.5 text-foreground font-semibold cursor-pointer"
                    >
                      <option value="draft">Rencana / Draft</option>
                      <option value="ordered">Sudah Dipesan</option>
                      <option value="received">✓ Barang Diterima</option>
                      <option value="cancelled">Dibatalkan</option>
                    </select>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
