"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowLeft,
  User,
  Phone,
  Mail,
  MapPin,
  Edit3,
  Save,
  X,
  Loader2,
  CheckCircle,
  AlertCircle,
  ShieldCheck,
  Award,
  ShoppingCart,
  Receipt,
  Calendar,
  Package,
  Briefcase,
  MessageSquare,
  KeyRound,
  Copy,
  Check,
  ExternalLink,
  Eye,
  EyeOff,
  Activity,
  Users,
  Wallet,
} from "lucide-react";
import { formatRupiah } from "@/data/motorcycles";

interface UserData {
  id: string;
  name: string;
  phone: string;
  email: string | null;
  role: string;
  createdAt: string;
  profile: { address: string | null; avatar: string | null } | null;
}

export default function ActorProfileView({
  overrideBackHref,
  overrideBackLabel,
}: {
  overrideBackHref?: string;
  overrideBackLabel?: string;
}) {
  const [user, setUser] = useState<UserData | null>(null);
  const [roleStats, setRoleStats] = useState<Record<string, any>>({});
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<"overview" | "biodata" | "security">("overview");

  // Edit biodata state
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [editName, setEditName] = useState("");
  const [editEmail, setEditEmail] = useState("");
  const [editAddress, setEditAddress] = useState("");
  const [copiedPhone, setCopiedPhone] = useState(false);

  // Change password state
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [savingPass, setSavingPass] = useState(false);

  const [message, setMessage] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const fetchProfile = async () => {
    try {
      const res = await fetch("/api/auth/profile");
      const data = await res.json();
      if (data.user) {
        setUser(data.user);
        setRoleStats(data.roleStats || {});
        setEditName(data.user.name);
        setEditEmail(data.user.email || "");
        setEditAddress(data.user.profile?.address || "");
      }
    } catch {
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProfile();
  }, []);

  const handleSaveBiodata = async () => {
    setSaving(true);
    setMessage(null);
    try {
      const res = await fetch("/api/auth/profile", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: editName,
          email: editEmail || null,
          address: editAddress || null,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Gagal memperbarui biodata");

      setMessage({ type: "success", text: "Biodata profil berhasil diperbarui!" });
      setEditing(false);
      fetchProfile();
    } catch (err: any) {
      setMessage({ type: "error", text: err.message });
    } finally {
      setSaving(false);
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage(null);
    if (!currentPassword || newPassword.length < 6) {
      setMessage({ type: "error", text: "Password lama wajib diisi dan password baru minimal 6 karakter." });
      return;
    }
    if (newPassword !== confirmPassword) {
      setMessage({ type: "error", text: "Konfirmasi password baru tidak cocok." });
      return;
    }
    setSavingPass(true);
    try {
      const res = await fetch("/api/auth/profile", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ currentPassword, newPassword }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Gagal mengubah password");

      setMessage({ type: "success", text: data.message || "Password berhasil diubah!" });
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
    } catch (err: any) {
      setMessage({ type: "error", text: err.message });
    } finally {
      setSavingPass(false);
    }
  };

  const copyPhone = () => {
    if (!user?.phone) return;
    navigator.clipboard?.writeText(user.phone);
    setCopiedPhone(true);
    setTimeout(() => setCopiedPhone(false), 1800);
  };

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto px-4 md:px-8 py-16 text-center">
        <Loader2 className="w-8 h-8 animate-spin text-primary mx-auto" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="max-w-4xl mx-auto px-4 md:px-8 py-16 text-center">
        <p className="text-muted">Silakan masuk kembali untuk melihat profil Anda.</p>
      </div>
    );
  }

  const backHref =
    overrideBackHref ||
    (user.role === "admin"
      ? "/dashboard/admin"
      : user.role === "cashier"
      ? "/dashboard/cashier"
      : "/account");

  const backLabel =
    overrideBackLabel ||
    (user.role === "admin"
      ? "Beranda Pemilik"
      : user.role === "cashier"
      ? "Beranda Kasir"
      : "Menu Akun");

  const initials = user.name
    .split(" ")
    .map((n) => n.charAt(0))
    .join("")
    .toUpperCase()
    .slice(0, 2);

  const memberCode =
    user.role === "admin"
      ? `BUM-OWN-${user.id.slice(-6).toUpperCase()}`
      : user.role === "cashier"
      ? `BUM-KSR-${user.id.slice(-6).toUpperCase()}`
      : `BUM-PLG-${user.id.slice(-6).toUpperCase()}`;

  const roleMeta =
    user.role === "admin"
      ? {
          title: "Pemilik & Super Admin",
          subtitle: "Otoritas penuh: stok & restock Excel, kinerja karyawan, masukan pelanggan, & akun staf.",
          badge: "👑 Pemilik Bengkel",
          gradient: "from-surface via-surface to-red-500/10 border-red-500/30",
          accent: "text-red-700",
        }
      : user.role === "cashier"
      ? {
          title: "Kasir Meja Depan Bengkel",
          subtitle: "Pencatatan servis & nota PDF/QR, antrean bengkel, cek stok rak, & upload kinerja karyawan.",
          badge: "💳 Kasir Aktif",
          gradient: "from-surface via-surface to-primary/15 border-primary/40",
          accent: "text-primary",
        }
      : {
          title: "Pelanggan Setia Bintang Uli Motor",
          subtitle: "Belanja onderdil bergaransi, booking jadwal servis bengkel, & pantau nota digital.",
          badge: "🛵 Pelanggan Terdaftar",
          gradient: "from-surface via-surface to-amber-500/15 border-amber-500/35",
          accent: "text-amber-700",
        };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <Link
            href={backHref}
            className="inline-flex items-center gap-1.5 text-xs text-muted hover:text-primary mb-2 transition-colors font-medium"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Kembali ke {backLabel}
          </Link>
          <h1 className="text-2xl md:text-3xl font-bold text-foreground font-display flex items-center gap-2.5">
            <User className="w-7 h-7 text-primary" />
            Profil Akun & Ringkasan Peran
          </h1>
        </div>

        <button
          type="button"
          onClick={() => {
            setActiveTab("biodata");
            setEditing(true);
          }}
          className="btn-secondary inline-flex items-center gap-2 text-xs py-2.5 px-4 font-bold cursor-pointer self-start sm:self-auto"
        >
          <Edit3 className="w-3.5 h-3.5 text-primary" />
          <span>Ubah Biodata</span>
        </button>
      </div>

      {/* Toast Message */}
      <AnimatePresence>
        {message && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            className={`p-4 rounded-xl flex items-center gap-3 text-xs font-bold shadow-sm ${
              message.type === "success"
                ? "bg-emerald-50 text-emerald-800 border border-emerald-200"
                : "bg-red-50 text-red-800 border border-red-200"
            }`}
          >
            {message.type === "success" ? (
              <CheckCircle className="w-4 h-4 text-emerald-600 shrink-0" />
            ) : (
              <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
            )}
            <span className="flex-1">{message.text}</span>
            <button onClick={() => setMessage(null)} className="p-1 cursor-pointer">
              <X className="w-3.5 h-3.5" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* HERO IDENTITY CARD */}
      <div className={`classic-card p-6 md:p-7 rounded-2xl border-2 bg-gradient-to-br ${roleMeta.gradient} shadow-md space-y-6`}>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-border/80">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-2xl bg-primary text-white flex items-center justify-center text-2xl font-black font-display shadow-md shrink-0">
              {initials}
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <span className={`text-[11px] font-black uppercase tracking-wider ${roleMeta.accent}`}>
                  {roleMeta.badge}
                </span>
                <span className="text-[11px] text-muted">
                  • Bergabung{" "}
                  {new Date(user.createdAt).toLocaleDateString("id-ID", {
                    month: "short",
                    year: "numeric",
                  })}
                </span>
              </div>
              <h2 className="text-xl md:text-2xl font-extrabold text-foreground font-display mt-0.5">
                {user.name}
              </h2>
              <p className="text-xs text-muted mt-0.5 max-w-xl">{roleMeta.subtitle}</p>
            </div>
          </div>

          <div className="sm:text-right bg-surface/90 px-3.5 py-2.5 rounded-xl border border-border shrink-0 self-start sm:self-auto">
            <span className="text-[10px] font-bold uppercase tracking-wider text-muted block">
              Kode Identitas
            </span>
            <span className="font-mono font-extrabold text-sm text-primary block">{memberCode}</span>
            <button
              type="button"
              onClick={copyPhone}
              className="mt-1 inline-flex items-center gap-1 text-[11px] text-muted hover:text-primary font-mono cursor-pointer"
              title="Salin nomor WhatsApp login"
            >
              <span>{user.phone}</span>
              {copiedPhone ? <Check className="w-3 h-3 text-emerald-600" /> : <Copy className="w-3 h-3" />}
            </button>
          </div>
        </div>

        {/* LIVE ROLE-RELEVANT METRICS */}
        {user.role === "buyer" && (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="p-3.5 rounded-xl bg-surface border border-border">
              <span className="text-[10px] font-bold uppercase text-muted block">Total Pesanan</span>
              <span className="text-xl font-black text-foreground font-display">
                {roleStats.totalOrders ?? 0}x
              </span>
            </div>
            <div className="p-3.5 rounded-xl bg-surface border border-border">
              <span className="text-[10px] font-bold uppercase text-muted block">Jadwal Servis</span>
              <span className="text-xl font-black text-primary font-display">
                {roleStats.totalBookings ?? 0}x
              </span>
            </div>
            <div className="p-3.5 rounded-xl bg-surface border border-border">
              <span className="text-[10px] font-bold uppercase text-muted block">Total Transaksi</span>
              <span className="text-base font-black text-emerald-700 font-display">
                {formatRupiah(roleStats.totalSpent ?? 0)}
              </span>
            </div>
            <div className="p-3.5 rounded-xl bg-surface border border-border">
              <span className="text-[10px] font-bold uppercase text-muted block">Masukan Terkirim</span>
              <span className="text-xl font-black text-foreground font-display">
                {roleStats.feedbackCount ?? 0}
              </span>
            </div>
          </div>
        )}

        {user.role === "cashier" && (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="p-3.5 rounded-xl bg-surface border border-border">
              <span className="text-[10px] font-bold uppercase text-muted block">Nota Hari Ini</span>
              <span className="text-xl font-black text-primary font-display">
                {roleStats.todayTransactions ?? 0}
              </span>
            </div>
            <div className="p-3.5 rounded-xl bg-surface border border-border">
              <span className="text-[10px] font-bold uppercase text-muted block">Masuk Shift Ini</span>
              <span className="text-base font-black text-emerald-700 font-display">
                {formatRupiah(roleStats.todayRevenue ?? 0)}
              </span>
            </div>
            <div className="p-3.5 rounded-xl bg-surface border border-border">
              <span className="text-[10px] font-bold uppercase text-muted block">Laporan Stok</span>
              <span className="text-xl font-black text-foreground font-display">
                {roleStats.stockReportsCount ?? 0}
              </span>
            </div>
            <div className="p-3.5 rounded-xl bg-surface border border-border">
              <span className="text-[10px] font-bold uppercase text-muted block">Kinerja Di-Upload</span>
              <span className="text-xl font-black text-foreground font-display">
                {roleStats.perfReportsCount ?? 0}
              </span>
            </div>
          </div>
        )}

        {user.role === "admin" && (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="p-3.5 rounded-xl bg-surface border border-border">
              <span className="text-[10px] font-bold uppercase text-muted block">Omzet Hari Ini</span>
              <span className="text-base font-black text-emerald-700 font-display">
                {formatRupiah(roleStats.todayRevenue ?? 0)}
              </span>
            </div>
            <div className="p-3.5 rounded-xl bg-surface border border-border">
              <span className="text-[10px] font-bold uppercase text-muted block">Stok Belum Dicek</span>
              <span className="text-xl font-black text-red-700 font-display">
                {(roleStats.outOfStockUninspected ?? 0) + (roleStats.pendingStockReports ?? 0)}
              </span>
            </div>
            <div className="p-3.5 rounded-xl bg-surface border border-border">
              <span className="text-[10px] font-bold uppercase text-muted block">Paket Dipesan</span>
              <span className="text-xl font-black text-blue-700 font-display">
                {roleStats.orderedPlansCount ?? 0}
              </span>
            </div>
            <div className="p-3.5 rounded-xl bg-surface border border-border">
              <span className="text-[10px] font-bold uppercase text-muted block">Kinerja Baru</span>
              <span className="text-xl font-black text-amber-700 font-display">
                {roleStats.unreviewedPerfReports ?? 0}
              </span>
            </div>
          </div>
        )}
      </div>

      {/* INTERACTIVE TABS */}
      <div className="flex flex-wrap gap-2 border-b border-border pb-3">
        {[
          { id: "overview", label: "Ringkasan & Aksi Cepat", icon: Activity },
          { id: "biodata", label: "Biodata & Kontak", icon: User },
          { id: "security", label: "Keamanan Password", icon: KeyRound },
        ].map((t) => {
          const Icon = t.icon;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setActiveTab(t.id as any)}
              className={`px-4 py-2.5 rounded-xl text-xs font-bold inline-flex items-center gap-2 cursor-pointer transition-all ${
                activeTab === t.id
                  ? "bg-primary text-white shadow-sm"
                  : "bg-surface border border-border text-foreground hover:bg-surface-hover"
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{t.label}</span>
            </button>
          );
        })}
      </div>

      {/* TAB 1: OVERVIEW & ROLE-RELEVANT INTERACTIVE TOOLS */}
      {activeTab === "overview" && (
        <div className="space-y-5">
          {/* Quick Role Shortcuts */}
          <div className="classic-card p-5 rounded-2xl border-2 border-border space-y-4">
            <h3 className="font-display font-bold text-base text-foreground">
              Pintasan Cepat Sesuai Peran Anda
            </h3>

            {user.role === "buyer" && (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                <Link href="/sparepart" className="p-3.5 rounded-xl bg-surface-hover hover:bg-primary-light border border-border flex items-center gap-2.5 text-xs font-bold">
                  <Package className="w-4 h-4 text-primary shrink-0" /> Lihat Produk
                </Link>
                <Link href="/booking" className="p-3.5 rounded-xl bg-surface-hover hover:bg-primary-light border border-border flex items-center gap-2.5 text-xs font-bold">
                  <Calendar className="w-4 h-4 text-primary shrink-0" /> Pesan Layanan
                </Link>
                <Link href="/account/orders" className="p-3.5 rounded-xl bg-surface-hover hover:bg-primary-light border border-border flex items-center gap-2.5 text-xs font-bold">
                  <Receipt className="w-4 h-4 text-primary shrink-0" /> Pesanan Produk
                </Link>
                <Link href="/account/feedback" className="p-3.5 rounded-xl bg-surface-hover hover:bg-primary-light border border-border flex items-center gap-2.5 text-xs font-bold">
                  <MessageSquare className="w-4 h-4 text-primary shrink-0" /> Saran &amp; Masukan
                </Link>
              </div>
            )}

            {user.role === "cashier" && (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                <Link href="/dashboard/cashier/pos" className="p-3.5 rounded-xl bg-surface-hover hover:bg-primary-light border border-border flex items-center gap-2.5 text-xs font-bold">
                  <ShoppingCart className="w-4 h-4 text-primary shrink-0" /> Kasir &amp; Nota
                </Link>
                <Link href="/dashboard/cashier/requests" className="p-3.5 rounded-xl bg-surface-hover hover:bg-primary-light border border-border flex items-center gap-2.5 text-xs font-bold">
                  <Calendar className="w-4 h-4 text-primary shrink-0" /> Pesanan &amp; Layanan ({roleStats.pendingBookingsCount ?? 0})
                </Link>
                <Link href="/dashboard/cashier/stock" className="p-3.5 rounded-xl bg-surface-hover hover:bg-primary-light border border-border flex items-center gap-2.5 text-xs font-bold">
                  <Package className="w-4 h-4 text-primary shrink-0" /> Stok &amp; Penjualan
                </Link>
                <Link href="/dashboard/cashier/performance" className="p-3.5 rounded-xl bg-surface-hover hover:bg-primary-light border border-border flex items-center gap-2.5 text-xs font-bold">
                  <Briefcase className="w-4 h-4 text-primary shrink-0" /> Catatan Kerja
                </Link>
              </div>
            )}

            {user.role === "admin" && (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                <Link href="/dashboard/admin/inventory" className="p-3.5 rounded-xl bg-surface-hover hover:bg-primary-light border border-border flex items-center gap-2.5 text-xs font-bold">
                  <Package className="w-4 h-4 text-primary shrink-0" /> Stok &amp; Belanja (.xlsx)
                </Link>
                <Link href="/dashboard/admin/recap" className="p-3.5 rounded-xl bg-surface-hover hover:bg-primary-light border border-border flex items-center gap-2.5 text-xs font-bold">
                  <Briefcase className="w-4 h-4 text-primary shrink-0" /> Catatan Kerja
                </Link>
                <Link href="/dashboard/admin/feedback" className="p-3.5 rounded-xl bg-surface-hover hover:bg-primary-light border border-border flex items-center gap-2.5 text-xs font-bold">
                  <MessageSquare className="w-4 h-4 text-primary shrink-0" /> Saran ({roleStats.newFeedbackCount ?? 0} baru)
                </Link>
                <Link href="/dashboard/admin/users" className="p-3.5 rounded-xl bg-surface-hover hover:bg-primary-light border border-border flex items-center gap-2.5 text-xs font-bold">
                  <Users className="w-4 h-4 text-primary shrink-0" /> Daftar Akun ({roleStats.staffCount ?? 0} staf)
                </Link>
              </div>
            )}
          </div>

          {/* Buyer: Recent Receipts / Orders */}
          {user.role === "buyer" && (
            <div className="classic-card p-5 rounded-2xl border-2 border-border space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="font-display font-bold text-base text-foreground flex items-center gap-2">
                  <Receipt className="w-4 h-4 text-primary" />
                  Riwayat Transaksi & Nota Digital Anda
                </h3>
                <Link href="/account/orders" className="text-xs font-bold text-primary hover:underline">
                  Lihat Semua →
                </Link>
              </div>
              {(!roleStats.recentOrders || roleStats.recentOrders.length === 0) ? (
                <p className="text-xs text-muted py-3">Belum ada transaksi tercatat.</p>
              ) : (
                <div className="space-y-2">
                  {roleStats.recentOrders.map((ord: any) => (
                    <div
                      key={ord.id}
                      className="p-3 rounded-xl bg-surface-hover/60 border border-border flex items-center justify-between gap-2 text-xs"
                    >
                      <div>
                        <p className="font-bold text-foreground font-mono">
                          {ord.receiptNumber || `#${ord.id.slice(-6).toUpperCase()}`}
                        </p>
                        <p className="text-[11px] text-muted">
                          {new Date(ord.createdAt).toLocaleDateString("id-ID", { dateStyle: "medium" })} •{" "}
                          {ord.status.toUpperCase()}
                        </p>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="font-black text-primary font-display">
                          {formatRupiah(ord.total || 0)}
                        </span>
                        <Link
                          href={`/nota/${ord.id}`}
                          className="btn-secondary text-[11px] py-1.5 px-2.5 font-bold inline-flex items-center gap-1"
                        >
                          <span>Nota PDF/QR</span>
                          <ExternalLink className="w-3 h-3 text-primary" />
                        </Link>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Cashier: Shift Summary & Responsibilities */}
          {user.role === "cashier" && (
            <div className="classic-card p-5 rounded-2xl border-2 border-border space-y-3">
              <h3 className="font-display font-bold text-base text-foreground flex items-center gap-2">
                <Wallet className="w-4 h-4 text-primary" />
                Ringkasan Tugas & Wewenang Kasir Meja Depan
              </h3>
              <ul className="text-xs text-muted space-y-2 list-disc pl-5 leading-relaxed">
                <li>Mencatat seluruh transaksi barang & jasa servis beserta kondisi motor, menghitung persentase jasa pasang, serta menerbitkan <strong>Nota PDF & QR Code</strong>.</li>
                <li>Memproses pesanan onderdil online pelanggan dan mengatur antrean booking bengkel.</li>
                <li>Melaporkan kondisi fisik stok rak (habis/menipis/tersedia) agar dikonfirmasi Admin.</li>
                <li>Mengisi dan mengunggah laporan kinerja tiap karyawan per orang untuk diperiksa Pemilik.</li>
              </ul>
            </div>
          )}

          {/* Admin: Recent Audit Trail */}
          {user.role === "admin" && (
            <div className="classic-card p-5 rounded-2xl border-2 border-border space-y-3">
              <h3 className="font-display font-bold text-base text-foreground flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-primary" />
                Aktivitas Sistem Terakhir (Audit Keamanan)
              </h3>
              {(!roleStats.recentAudits || roleStats.recentAudits.length === 0) ? (
                <p className="text-xs text-muted">Belum ada catatan aktivitas.</p>
              ) : (
                <div className="space-y-2">
                  {roleStats.recentAudits.map((log: any) => (
                    <div
                      key={log.id}
                      className="p-3 rounded-xl bg-surface-hover/60 border border-border flex flex-col sm:flex-row sm:items-center justify-between gap-1 text-xs"
                    >
                      <div className="min-w-0">
                        <span className="font-mono font-bold text-primary mr-2">{log.action}</span>
                        <span className="text-foreground">{log.details}</span>
                      </div>
                      <span className="text-[11px] text-muted shrink-0">
                        {new Date(log.createdAt).toLocaleString("id-ID", {
                          dateStyle: "short",
                          timeStyle: "short",
                        })}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* TAB 2: BIODATA & KONTAK (EDIT INTERAKTIF) */}
      {activeTab === "biodata" && (
        <div className="classic-card p-6 md:p-7 rounded-2xl border-2 border-border space-y-5">
          <div className="flex items-center justify-between border-b border-border pb-3">
            <h3 className="font-display font-bold text-lg text-foreground">
              Data Pribadi & Kontak
            </h3>
            {!editing && (
              <button
                type="button"
                onClick={() => setEditing(true)}
                className="btn-primary text-xs py-2 px-4 font-bold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Edit3 className="w-3.5 h-3.5" />
                <span>Edit Biodata</span>
              </button>
            )}
          </div>

          <div className="space-y-4">
            <div className="p-4 rounded-xl bg-surface-hover/60 border border-border">
              <label className="text-xs font-bold uppercase tracking-wider text-muted block mb-1">
                Nama Lengkap
              </label>
              {editing ? (
                <input
                  type="text"
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  className="classic-input font-bold"
                  placeholder="Nama lengkap"
                />
              ) : (
                <p className="text-sm font-bold text-foreground">{user.name}</p>
              )}
            </div>

            <div className="flex items-start gap-3 p-4 rounded-xl bg-surface-hover/60 border border-border">
              <Phone className="w-5 h-5 text-primary mt-0.5 shrink-0" />
              <div className="flex-1">
                <p className="text-xs font-bold uppercase tracking-wider text-muted">
                  Nomor WhatsApp (ID Login)
                </p>
                <p className="text-sm font-mono font-bold text-foreground mt-0.5">{user.phone}</p>
                <p className="text-[11px] text-muted mt-0.5">
                  Dipakai untuk masuk ke akun dan menerima notifikasi resmi bengkel.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3 p-4 rounded-xl bg-surface-hover/60 border border-border">
              <Mail className="w-5 h-5 text-primary mt-0.5 shrink-0" />
              <div className="flex-1">
                <p className="text-xs font-bold uppercase tracking-wider text-muted">Email</p>
                {editing ? (
                  <input
                    type="email"
                    value={editEmail}
                    onChange={(e) => setEditEmail(e.target.value)}
                    className="classic-input mt-1.5"
                    placeholder="contoh@gmail.com"
                  />
                ) : (
                  <p className="text-sm font-medium text-foreground mt-0.5">
                    {user.email || "Belum ditambahkan"}
                  </p>
                )}
              </div>
            </div>

            <div className="flex items-start gap-3 p-4 rounded-xl bg-surface-hover/60 border border-border">
              <MapPin className="w-5 h-5 text-primary mt-0.5 shrink-0" />
              <div className="flex-1">
                <p className="text-xs font-bold uppercase tracking-wider text-muted">Alamat</p>
                {editing ? (
                  <textarea
                    value={editAddress}
                    onChange={(e) => setEditAddress(e.target.value)}
                    className="classic-textarea mt-1.5 min-h-[80px]"
                    placeholder="Masukkan alamat lengkap..."
                  />
                ) : (
                  <p className="text-sm font-medium text-foreground mt-0.5 leading-relaxed">
                    {user.profile?.address || "Belum ditambahkan alamat."}
                  </p>
                )}
              </div>
            </div>
          </div>

          {editing && (
            <div className="flex gap-3 pt-3 border-t border-border">
              <button
                type="button"
                onClick={handleSaveBiodata}
                disabled={saving || !editName.trim()}
                className="btn-primary flex-1 py-3 text-xs font-bold inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                <span>Simpan Perubahan</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setEditing(false);
                  setEditName(user.name);
                  setEditEmail(user.email || "");
                  setEditAddress(user.profile?.address || "");
                }}
                className="btn-secondary py-3 px-5 text-xs font-bold cursor-pointer"
              >
                Batal
              </button>
            </div>
          )}
        </div>
      )}

      {/* TAB 3: KEAMANAN PASSWORD (GANTI PASSWORD INTERAKTIF) */}
      {activeTab === "security" && (
        <form
          onSubmit={handleChangePassword}
          className="classic-card p-6 md:p-7 rounded-2xl border-2 border-border space-y-4"
        >
          <div className="flex items-center justify-between border-b border-border pb-3">
            <div>
              <h3 className="font-display font-bold text-lg text-foreground flex items-center gap-2">
                <KeyRound className="w-5 h-5 text-primary" />
                Ubah Password Akun
              </h3>
              <p className="text-xs text-muted mt-0.5">
                Perbarui password secara berkala agar akun Anda tetap aman.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowPass(!showPass)}
              className="btn-secondary text-xs py-1.5 px-3 font-bold inline-flex items-center gap-1.5 cursor-pointer"
            >
              {showPass ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
              <span>{showPass ? "Sembunyikan" : "Lihat"}</span>
            </button>
          </div>

          <div className="space-y-3">
            <div>
              <label className="text-xs font-bold text-muted block mb-1">Password Saat Ini *</label>
              <input
                type={showPass ? "text" : "password"}
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                placeholder="Masukkan password saat ini"
                className="classic-input text-xs"
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-bold text-muted block mb-1">Password Baru * (min 6 karakter)</label>
                <input
                  type={showPass ? "text" : "password"}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Minimal 6 karakter"
                  className="classic-input text-xs"
                />
              </div>
              <div>
                <label className="text-xs font-bold text-muted block mb-1">Ulangi Password Baru *</label>
                <input
                  type={showPass ? "text" : "password"}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Ketik ulang password baru"
                  className="classic-input text-xs"
                />
              </div>
            </div>
          </div>

          <button
            type="submit"
            disabled={savingPass}
            className="btn-primary py-3 px-6 text-xs font-bold inline-flex items-center gap-2 cursor-pointer"
          >
            {savingPass ? <Loader2 className="w-4 h-4 animate-spin" /> : <ShieldCheck className="w-4 h-4" />}
            <span>Simpan Password Baru</span>
          </button>
        </form>
      )}
    </div>
  );
}
