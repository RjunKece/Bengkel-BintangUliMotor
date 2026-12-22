"use client";

import React from "react";
import Link from "next/link";
import { ShieldCheck, Award, QrCode, CheckCircle2, ChevronRight } from "lucide-react";

interface BrandItem {
  name: string;
  category: string;
  badge: string;
}

const genuineBrands: BrandItem[] = [
  { name: "AHM Oil", category: "Oli Resmi Honda", badge: "MPX1, MPX2, SPX2" },
  { name: "Yamalube", category: "Oli Resmi Yamaha", badge: "Super Matic, Silver, Power" },
  { name: "Motul", category: "Oli Premium Prancis", badge: "Scooter LE, 5100, 7100" },
  { name: "Castrol", category: "Oli Performa Tinggi", badge: "Power1, Activ" },
  { name: "Aspira", category: "Suku Cadang Astra", badge: "Kampas, Busi, V-Belt" },
  { name: "Daytona", category: "Performa Balap Harian", badge: "Kampas Ganda & Roller" },
];

export default function OfficialPartners() {
  return (
    <section className="py-12 bg-surface/60 border-t border-border/60">
      <div className="max-w-6xl mx-auto px-6 md:px-10">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-600/10 text-emerald-600 border border-emerald-500/20 text-xs font-black uppercase tracking-wider mb-2">
              <ShieldCheck className="w-3.5 h-3.5" />
              Jaminan 100% Produk Asli
            </div>
            <h3 className="font-display font-black text-xl md:text-2xl text-foreground">
              Mitra Resmi Oli & Suku Cadang Terpercaya
            </h3>
            <p className="text-xs md:text-sm text-muted mt-0.5">
              Bengkel Bintang Uli Motor menolak keras oli palsu. Seluruh produk berlabel resmi dan dapat dicek keasliannya.
            </p>
          </div>

          <Link
            href="/sparepart"
            className="text-xs font-bold text-primary hover:underline flex items-center gap-1 shrink-0"
          >
            Lihat Semua Sparepart <ChevronRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {/* Brand Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 mb-8">
          {genuineBrands.map((brand) => (
            <div
              key={brand.name}
              className="p-4 rounded-2xl bg-surface border-2 border-border hover:border-primary/40 transition-all text-center flex flex-col items-center justify-center shadow-xs"
            >
              <Award className="w-6 h-6 text-primary mb-2 opacity-80" />
              <span className="font-display font-black text-sm text-foreground block">
                {brand.name}
              </span>
              <span className="text-[10px] text-muted block mt-0.5 font-medium">
                {brand.category}
              </span>
              <span className="text-[9px] font-bold text-primary/80 bg-primary/8 px-2 py-0.5 rounded-full mt-2 block">
                {brand.badge}
              </span>
            </div>
          ))}
        </div>

        {/* Anti Fake Guarantee Banner */}
        <div className="p-4 md:p-5 rounded-2xl bg-gradient-to-r from-red-600/10 via-amber-500/10 to-emerald-600/10 border-2 border-primary/20 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-primary text-white flex items-center justify-center shrink-0">
              <QrCode className="w-5 h-5" />
            </div>
            <div>
              <p className="font-display font-bold text-sm text-foreground">
                Garansi Keaslian Uang Kembali 200%
              </p>
              <p className="text-muted text-xs">
                Setiap kemasan oli dilengkapi barcode resmi pabrikan yang bisa Anda scan langsung di depan mekanik kami.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 text-emerald-600 font-bold shrink-0">
            <CheckCircle2 className="w-4 h-4" />
            <span>Tersegel Resmi Pabrik</span>
          </div>
        </div>
      </div>
    </section>
  );
}

