"use client";

import { useState, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { UserPlus, Wrench } from "lucide-react";
import { clearClientWorkshopStorage } from "@/context/AuthContext";

function RegisterForm() {
  const searchParams = useSearchParams();
  const returnUrl = searchParams.get("returnUrl") || "";
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    const formData = new FormData(e.currentTarget);
    const password = formData.get("password") as string;
    const confirmPassword = formData.get("confirmPassword") as string;

    if (password !== confirmPassword) {
      setError("Password dan Konfirmasi Password tidak cocok.");
      setLoading(false);
      return;
    }

    const payload = {
      name: formData.get("name"),
      phone: formData.get("phone"),
      email: formData.get("email"),
      password: password,
      address: formData.get("address"),
    };

    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Gagal mendaftar");
      }

      clearClientWorkshopStorage(false);
      localStorage.removeItem("bintang-uli-cart:guest");
      sessionStorage.setItem("login_success", "1");

      window.location.replace(returnUrl || data.redirect || "/");
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Gagal mendaftar");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4 py-12">
      <div className="w-full max-w-md bg-surface border-2 border-border rounded-2xl shadow-lg overflow-hidden relative">
        {/* Gold accent line */}
        <div className="h-1.5 bg-gradient-to-r from-primary/0 via-primary to-primary/0" />

        <div className="p-8">
          {/* Logo */}
          <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center w-14 h-14 rounded-xl bg-primary-light border-2 border-primary/30 mb-4">
              <Wrench className="w-7 h-7 text-primary" />
            </div>
            <h1 className="text-2xl font-bold text-foreground mb-1">
              Daftar Akun Baru
            </h1>
            <p className="text-muted text-sm">Bergabung dengan Bintang Uli Motor</p>
          </div>

          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 p-3 rounded-lg mb-6 text-sm text-center">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-foreground mb-1">
                Nama Lengkap *
              </label>
              <input
                type="text"
                name="name"
                required
                className="classic-input"
                placeholder="Budi Santoso"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-foreground mb-1">
                Nomor WhatsApp *
              </label>
              <input
                type="tel"
                name="phone"
                required
                className="classic-input"
                placeholder="081234567890"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-foreground mb-1">
                Email <span className="text-muted">(Opsional)</span>
              </label>
              <input
                type="email"
                name="email"
                className="classic-input"
                placeholder="budi@contoh.com"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-foreground mb-1">
                Password *
              </label>
              <input
                type="password"
                name="password"
                required
                minLength={6}
                className="classic-input"
                placeholder="Minimal 6 karakter"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-foreground mb-1">
                Konfirmasi Password *
              </label>
              <input
                type="password"
                name="confirmPassword"
                required
                minLength={6}
                className="classic-input"
                placeholder="Ulangi password Anda"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-foreground mb-1">
                Alamat <span className="text-muted">(Opsional)</span>
              </label>
              <textarea
                name="address"
                rows={2}
                className="classic-textarea"
                placeholder="Alamat lengkap"
              ></textarea>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="btn-primary w-full flex items-center justify-center gap-2 py-3 text-base mt-6"
            >
              {loading ? (
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <>
                  <UserPlus size={18} /> Daftar
                </>
              )}
            </button>
          </form>

          <div className="mt-8 text-center text-sm text-muted">
            Sudah punya akun?{" "}
            <Link
              href={`/login${returnUrl ? `?returnUrl=${encodeURIComponent(returnUrl)}` : ""}`}
              className="text-primary hover:text-primary-hover font-semibold transition-colors"
            >
              Masuk
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function RegisterPage() {
  return (
    <Suspense fallback={<div className="min-h-screen flex items-center justify-center bg-background"><div className="w-8 h-8 border-2 border-primary/30 border-t-primary rounded-full animate-spin" /></div>}>
      <RegisterForm />
    </Suspense>
  );
}
