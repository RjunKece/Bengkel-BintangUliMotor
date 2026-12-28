"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Users,
  Plus,
  Loader2,
  Search,
  X,
  ShieldCheck,
  Wrench,
  User,
} from "lucide-react";

export default function AdminUsersPage() {
  const [users, setUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState("");
  const [roleFilter, setRoleFilter] = useState<"all" | "admin" | "cashier" | "worker" | "buyer">("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [form, setForm] = useState({
    name: "",
    phone: "",
    email: "",
    password: "",
    role: "cashier",
  });

  useEffect(() => {
    fetch("/api/admin/users")
      .then((r) => r.json())
      .then((data) => setUsers(data.users || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name || !form.phone || !form.password) {
      setError("Nama lengkap, nomor WhatsApp/telepon, dan password wajib diisi.");
      return;
    }
    setCreating(true);
    setError("");
    try {
      const res = await fetch("/api/admin/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setUsers((prev) => [
        {
          ...data.user,
          phone: form.phone,
          email: form.email || null,
          createdAt: new Date().toISOString(),
        },
        ...prev,
      ]);
      setShowForm(false);
      setForm({ name: "", phone: "", email: "", password: "", role: "cashier" });
    } catch (err: any) {
      setError(err.message);
    } finally {
      setCreating(false);
    }
  };

  const countAdmin = users.filter((u) => u.role === "admin").length;
  const countCashier = users.filter((u) => u.role === "cashier").length;
  const countBuyer = users.filter((u) => u.role === "buyer").length;

  const filtered = users.filter((u) => {
    if (roleFilter !== "all" && u.role !== roleFilter) return false;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      return (
        (u.name || "").toLowerCase().includes(q) ||
        (u.phone || "").toLowerCase().includes(q) ||
        (u.email || "").toLowerCase().includes(q)
      );
    }
    return true;
  });

  const roleBadge: Record<string, { label: string; cls: string }> = {
    admin: { label: "Pemilik / Admin", cls: "badge-red" },
    cashier: { label: "Kasir Meja Depan", cls: "badge-gold" },
    buyer: { label: "Pelanggan", cls: "badge-green" },
  };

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
            <Users className="w-7 h-7 text-primary" />
            Kelola Akun Pengguna
          </h1>
          <p className="text-sm text-muted mt-1">
            Kelola akun Pemilik/Admin, Kasir Meja Depan, dan pelanggan terdaftar.
          </p>
        </div>

        <button
          onClick={() => setShowForm(!showForm)}
          className="btn-primary text-xs py-2.5 px-4 font-bold inline-flex items-center gap-2 shadow-xs cursor-pointer self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>{showForm ? "Tutup Form" : "+ Tambah Akun Baru"}</span>
        </button>
      </div>

      {/* Create Form */}
      {showForm && (
        <form
          onSubmit={handleCreate}
          className="classic-card p-5 md:p-6 rounded-2xl border-2 border-primary/40 space-y-4 shadow-sm"
        >
          <h3 className="font-display font-bold text-base text-foreground">
            Buat Akun Staf atau Pelanggan Baru
          </h3>
          {error && (
            <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-semibold">
              {error}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-bold text-muted block mb-1">Nama Lengkap *</label>
              <input
                type="text"
                placeholder="Contoh: Budi Mekanik"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="w-full bg-surface border border-border text-foreground rounded-xl px-3.5 py-2.5 text-xs focus:outline-none focus:border-primary"
              />
            </div>
            <div>
              <label className="text-xs font-bold text-muted block mb-1">Nomor WhatsApp / HP *</label>
              <input
                type="text"
                placeholder="0812xxxxxxxx"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                className="w-full bg-surface border border-border text-foreground rounded-xl px-3.5 py-2.5 text-xs focus:outline-none focus:border-primary"
              />
            </div>
            <div>
              <label className="text-xs font-bold text-muted block mb-1">Email (Opsional)</label>
              <input
                type="email"
                placeholder="nama@email.com"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                className="w-full bg-surface border border-border text-foreground rounded-xl px-3.5 py-2.5 text-xs focus:outline-none focus:border-primary"
              />
            </div>
            <div>
              <label className="text-xs font-bold text-muted block mb-1">Password Awal *</label>
              <input
                type="password"
                placeholder="Minimal 6 karakter"
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                className="w-full bg-surface border border-border text-foreground rounded-xl px-3.5 py-2.5 text-xs focus:outline-none focus:border-primary"
              />
            </div>
          </div>

          <div>
            <label className="text-xs font-bold text-muted mb-2 block">Peran / Hak Akses</label>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              {[
                { id: "cashier", label: "💳 Kasir Meja Depan" },
                { id: "admin", label: "👑 Pemilik / Admin" },
                { id: "buyer", label: "🛵 Pelanggan" },
              ].map((role) => (
                <button
                  key={role.id}
                  type="button"
                  onClick={() => setForm({ ...form, role: role.id })}
                  className={`py-2.5 px-3 rounded-xl text-xs font-bold transition-all cursor-pointer border ${
                    form.role === role.id
                      ? "bg-primary text-white border-primary shadow-xs"
                      : "bg-surface hover:bg-surface-hover text-muted border-border"
                  }`}
                >
                  {role.label}
                </button>
              ))}
            </div>
          </div>

          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="btn-secondary text-xs py-2 px-4 cursor-pointer"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={creating}
              className="btn-primary text-xs py-2 px-5 font-bold inline-flex items-center gap-1.5 cursor-pointer"
            >
              {creating && <Loader2 className="animate-spin w-3.5 h-3.5" />}
              <span>Buat Akun</span>
            </button>
          </div>
        </form>
      )}

      {/* Role Summary Counters */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 md:gap-4">
        <div className="classic-card p-4 rounded-2xl border-2 border-red-500/30 bg-red-500/5 flex items-center justify-between">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-muted block">Pemilik & Admin</span>
            <span className="text-2xl font-black text-red-700 font-display">{countAdmin}</span>
          </div>
          <ShieldCheck className="w-7 h-7 text-red-600/80" />
        </div>
        <div className="classic-card p-4 rounded-2xl border-2 border-amber-500/30 bg-amber-500/5 flex items-center justify-between">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-muted block">Kasir Meja Depan</span>
            <span className="text-2xl font-black text-amber-700 font-display">{countCashier}</span>
          </div>
          <Users className="w-7 h-7 text-amber-600/80" />
        </div>
        <div className="classic-card p-4 rounded-2xl border-2 border-emerald-500/30 bg-emerald-500/5 flex items-center justify-between">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-muted block">Pelanggan</span>
            <span className="text-2xl font-black text-emerald-700 font-display">{countBuyer}</span>
          </div>
          <User className="w-7 h-7 text-emerald-600/80" />
        </div>
      </div>

      {/* Filters & Search */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        <div className="flex gap-2 flex-wrap">
          {[
            { id: "all", label: `Semua (${users.length})` },
            { id: "admin", label: `Admin (${countAdmin})` },
            { id: "cashier", label: `Kasir (${countCashier})` },
            { id: "buyer", label: `Pelanggan (${countBuyer})` },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setRoleFilter(tab.id as any)}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                roleFilter === tab.id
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
            placeholder="Cari nama, no HP, atau email..."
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

      {/* User List */}
      {loading ? (
        <div className="classic-card p-12 flex flex-col items-center justify-center gap-2 text-muted text-sm">
          <Loader2 className="animate-spin text-primary w-7 h-7" />
          <span>Memuat daftar pengguna...</span>
        </div>
      ) : filtered.length === 0 ? (
        <div className="classic-card p-12 text-center border-2 border-dashed border-border rounded-2xl">
          <Users className="mx-auto text-muted/30 mb-3 w-12 h-12" />
          <h3 className="text-lg font-bold text-foreground mb-1">Tidak Ada Pengguna</h3>
          <p className="text-sm text-muted">Tidak ada akun yang cocok dengan pencarian Anda.</p>
        </div>
      ) : (
        <div className="space-y-2.5">
          {filtered.map((u) => {
            const rb = roleBadge[u.role] || { label: u.role, cls: "badge-blue" };
            return (
              <div
                key={u.id}
                className="classic-card rounded-2xl border-2 border-border p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:border-primary/40 transition-all"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-10 h-10 bg-primary text-white rounded-full flex items-center justify-center font-bold text-sm shrink-0">
                    {u.name?.charAt(0)?.toUpperCase() || "U"}
                  </div>
                  <div className="min-w-0">
                    <p className="text-foreground font-bold text-sm truncate">{u.name}</p>
                    <p className="text-xs text-muted font-mono truncate">
                      {u.phone} {u.email ? `• ${u.email}` : ""}
                    </p>
                  </div>
                </div>

                <div className="flex sm:flex-col items-center sm:items-end justify-between gap-1 shrink-0">
                  <span className={`badge text-[11px] px-2.5 py-0.5 ${rb.cls}`}>
                    {rb.label}
                  </span>
                  <p className="text-[11px] text-muted font-mono">
                    Terdaftar: {new Date(u.createdAt).toLocaleDateString("id-ID")}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
