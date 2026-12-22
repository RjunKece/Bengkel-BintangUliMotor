"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Gauge,
  CheckCircle2,
  ArrowRight,
  Sparkles,
  Wrench,
  Clock,
  ShieldCheck,
} from "lucide-react";
import { useTheme } from "@/context/ThemeContext";

interface KmTier {
  km: number;
  label: string;
  tagline: string;
  price: string;
  duration: string;
  items: string[];
  recommendedFor: string;
}

const kmTiers: KmTier[] = [
  {
    km: 2000,
    label: "2.000 KM",
    tagline: "Ganti Oli Rutin & Pengecekan Ringan",
    price: "Rp 50.000",
    duration: "15 - 30 Menit",
    recommendedFor: "Motor harian, ojek online, dan komuter kantor",
    items: [
      "Kuras oli mesin lama & isi oli baru",
      "Pengecekan oli gardan / transmisi",
      "Cek tekanan angin ban depan & belakang",
      "Penyetelan & pelumasan rem",
      "Pemeriksaan lampu & klakson",
    ],
  },
  {
    km: 6000,
    label: "6.000 KM",
    tagline: "Tune Up Injeksi & Kelistrikan",
    price: "Rp 95.000",
    duration: "45 - 60 Menit",
    recommendedFor: "Menjaga tarikan motor tetap responsif & bensin irit",
    items: [
      "Semua item paket 2.000 KM",
      "Semprot & bersihkan throttle body / karburator",
      "Pembersihan & kalibrasi busi",
      "Pengecekan voltase aki / baterai",
      "Reset ECU / sensor injeksi digital",
    ],
  },
  {
    km: 10000,
    label: "10.000 KM",
    tagline: "Servis CVT / Rantai & Filter Udara",
    price: "Rp 150.000",
    duration: "60 - 90 Menit",
    recommendedFor: "Menghilangkan gredek pada matic & rantai berisik",
    items: [
      "Semua item paket 6.000 KM",
      "Bongkar & bersihkan mangkok ganda CVT / rantai",
      "Pemberian grease / gemuk CVT tahan panas",
      "Pembersihan / ganti filter udara",
      "Penyetelan stang & komstir",
    ],
  },
  {
    km: 20000,
    label: "20.000 KM",
    tagline: "Servis Besar Menyeluruh (Total Overhaul)",
    price: "Rp 250.000",
    duration: "2 - 3 Jam",
    recommendedFor: "Peremajaan motor agar tenaga kembali seperti baru keluar dealer",
    items: [
      "Semua item paket 10.000 KM",
      "Skir klep & bersihkan kerak ruang bakar mesin",
      "Kuras minyak rem depan & belakang",
      "Penggantian air radiator / coolant",
      "Inspeksi total v-belt, roller & lahar roda",
    ],
  },
];

export default function OdometerSelector() {
  const { theme } = useTheme();
  const isModern = (theme as string) === "modern";

  const [activeKm, setActiveKm] = useState<number>(2000);
  const currentTier = kmTiers.find((t) => t.km === activeKm) || kmTiers[0];

  return (
    <section className="py-12 md:py-16">
      <div className="max-w-6xl mx-auto px-6 md:px-10">
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto mb-10">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-amber-500/10 text-amber-600 border border-amber-500/20 text-xs font-black uppercase tracking-wider mb-3">
            <Gauge className="w-3.5 h-3.5" />
            Panduan Servis Odometer
          </div>
          <h2 className="font-display font-black text-2xl md:text-4xl text-foreground tracking-tight">
            Sudah Berapa Kilometer Motor Anda Jalan?
          </h2>
          <p className="text-sm md:text-base text-muted mt-2">
            Pilih angka kilometer di speedometer Anda. Kami berikan rekomendasi servis yang tepat sasaran tanpa mengada-ada.
          </p>
        </div>

        {/* Speedometer Odometer Tabs */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-8">
          {kmTiers.map((tier) => {
            const isActive = tier.km === activeKm;
            return (
              <button
                key={tier.km}
                type="button"
                onClick={() => setActiveKm(tier.km)}
                className={`
                  p-4 rounded-2xl border-2 transition-all cursor-pointer text-left flex flex-col justify-between
                  ${
                    isActive
                      ? isModern
                        ? "bg-primary/15 border-primary shadow-lg shadow-primary/10"
                        : "bg-primary-light border-primary shadow-md"
                      : isModern
                      ? "bg-slate-900 border-slate-800 hover:border-slate-700"
                      : "bg-white border-border hover:border-primary/40"
                  }
                `}
              >
                <div className="flex items-center justify-between mb-2">
                  <Gauge
                    className={`w-5 h-5 ${
                      isActive ? "text-primary" : "text-muted"
                    }`}
                  />
                  {isActive && (
                    <span className="w-2 h-2 rounded-full bg-primary" />
                  )}
                </div>
                <div>
                  <span className="font-display font-black text-lg md:text-xl text-foreground block">
                    {tier.label}
                  </span>
                  <span className="text-[11px] text-muted block mt-0.5 truncate">
                    {tier.tagline.split("&")[0]}
                  </span>
                </div>
              </button>
            );
          })}
        </div>

        {/* Selected Tier Detail Card */}
        <div
          className={`
            rounded-3xl p-6 md:p-8 border-2 transition-all shadow-xl
            ${
              isModern
                ? "bg-gradient-to-br from-slate-900 via-slate-900/90 to-slate-950 border-primary/30"
                : "bg-white border-primary/20 shadow-primary/5"
            }
          `}
        >
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 pb-6 border-b border-border/60">
            <div>
              <div className="flex items-center gap-2 text-xs font-bold text-primary uppercase tracking-wider mb-1">
                <Sparkles className="w-3.5 h-3.5" />
                Paket Rekomendasi Odometer: {currentTier.label}
              </div>
              <h3 className="font-display font-black text-xl md:text-2xl text-foreground">
                {currentTier.tagline}
              </h3>
              <p className="text-xs md:text-sm text-muted mt-1">
                🎯 {currentTier.recommendedFor}
              </p>
            </div>

            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 shrink-0">
              <div className="text-left sm:text-right">
                <span className="text-[11px] uppercase font-bold text-muted tracking-wider block">
                  Estimasi Biaya Jasa
                </span>
                <span className="font-display font-black text-2xl md:text-3xl text-primary block">
                  {currentTier.price}
                </span>
                <span className="text-xs text-muted flex items-center sm:justify-end gap-1 mt-0.5 font-medium">
                  <Clock className="w-3 h-3 text-emerald-500" />
                  ± {currentTier.duration}
                </span>
              </div>

              <Link
                href="/booking"
                className="py-3.5 px-6 rounded-2xl bg-primary hover:bg-primary-hover text-white font-extrabold text-sm flex items-center gap-2 shadow-lg shadow-primary/25 transition-all"
              >
                Booking Paket Ini
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>

          {/* List of services in this tier */}
          <div className="pt-6">
            <h4 className="text-xs font-bold uppercase tracking-wider text-muted mb-4">
              Item Pengerjaan Termasuk:
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {currentTier.items.map((item) => (
                <div
                  key={item}
                  className="flex items-start gap-2.5 text-xs md:text-sm font-medium text-foreground"
                >
                  <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                  <span>{item}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

