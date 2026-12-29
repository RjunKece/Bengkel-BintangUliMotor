import Link from "next/link";
import { ShieldAlert, ArrowLeft } from "lucide-react";

export default function UnauthorizedPage() {
  return (
    <div className="flex items-center justify-center min-h-[75vh] bg-background text-foreground px-4 py-12">
      <div className="classic-card border-2 border-border p-8 rounded-2xl shadow-lg max-w-md w-full text-center space-y-4">
        <div className="w-14 h-14 rounded-2xl bg-red-50 border border-red-200 flex items-center justify-center mx-auto">
          <ShieldAlert className="w-7 h-7 text-red-600" />
        </div>
        <div>
          <span className="text-xs font-extrabold uppercase tracking-widest text-red-600 block">
            Kode Akses 403
          </span>
          <h1 className="text-2xl font-bold font-display text-foreground mt-1">
            Akses Tidak Diizinkan
          </h1>
          <p className="text-sm text-muted mt-2 leading-relaxed">
            Halaman ini khusus untuk peran akun lain. Anda bisa kembali ke beranda atau masuk memakai akun yang sesuai.
          </p>
        </div>
        <div className="flex flex-col sm:flex-row gap-2.5 pt-2">
          <Link
            href="/"
            className="btn-primary flex-1 inline-flex items-center justify-center gap-1.5 py-2.5 text-sm font-bold"
          >
            <ArrowLeft className="w-4 h-4" />
            Ke Beranda
          </Link>
          <Link
            href="/login"
            className="btn-secondary flex-1 inline-flex items-center justify-center py-2.5 text-sm font-bold"
          >
            Ganti Akun
          </Link>
        </div>
      </div>
    </div>
  );
}
