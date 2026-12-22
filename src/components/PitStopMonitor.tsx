"use client";

import React from "react";
import Link from "next/link";
import {
  Wrench,
  Clock,
  Sparkles,
  ArrowRight,
  ShieldCheck,
  Bike,
  Activity,
  UserCheck,
  CheckCircle2,
  Zap,
  Radio,
} from "lucide-react";

interface PitBay {
  id: string;
  bayNumber: string;
  name: string;
  type: string;
  status: "working" | "waiting" | "available";
  motorcycle: string;
  plate: string;
  service: string;
  mechanic: string;
  progressPercent: number;
  remainingTime: string;
}

const mockBays: PitBay[] = [
  {
    id: "pit-1",
    bayNumber: "01",
    name: "Pit Lift Utama",
    type: "Lift Hidrolik 1",
    status: "working",
    motorcycle: "Honda Vario 160",
    plate: "B 4912 KFX",
    service: "Servis CVT & Ganti Kampas Rem",
    mechanic: "Andi (Kepala Mekanik)",
    progressPercent: 70,
    remainingTime: "Sisa ± 20 Menit",
  },
  {
    id: "pit-2",
    bayNumber: "02",
    name: "Pit Lift Injeksi",
    type: "Lift Hidrolik 2",
    status: "waiting",
    motorcycle: "Yamaha NMAX 155",
    plate: "B 3820 TZX",
    service: "Tune Up Injeksi & Kalibrasi Busi",
    mechanic: "Budi (Teknisi Injeksi)",
    progressPercent: 20,
    remainingTime: "Mulai ± 10 Menit lagi",
  },
  {
    id: "pit-3",
    bayNumber: "03",
    name: "Pit Servis Kilat",
    type: "Express Bay (Tanpa Antre)",
    status: "available",
    motorcycle: "Slot Kosong / Siap Masuk",
    plate: "SLOT BEBAS",
    service: "Khusus Ganti Oli Mesin & Gardan 15 Menit",
    mechanic: "Mekanik Standby di Bengkel",
    progressPercent: 0,
    remainingTime: "Langsung Dikerjakan!",
  },
];

export default function PitStopMonitor() {
  return (
    <section className="py-10 md:py-14 border-y border-border/70 bg-gradient-to-b from-surface/80 via-surface/40 to-surface/80 relative overflow-hidden">
      <div className="max-w-6xl mx-auto px-6 md:px-10 relative z-10">
        {/* Header Widget Pit Stop */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-5 mb-8">
          <div>
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-red-600/10 text-red-600 border border-red-500/25 text-xs font-black uppercase tracking-wider mb-2.5">
              <Radio className="w-3.5 h-3.5 animate-pulse text-red-600" />
              <span>Telemetry Pit Stop Live</span>
              <span className="w-1.5 h-1.5 rounded-full bg-red-600" />
              <span className="text-[10px] text-muted normal-case font-bold">Sinkron Meja Bengkel</span>
            </div>
            <h2 className="font-display font-black text-2xl md:text-3xl lg:text-4xl text-foreground tracking-tight flex items-center gap-2.5">
              <Activity className="w-7 h-7 text-primary shrink-0 hidden sm:block" />
              Pantau Antrean Lift Bengkel Hari Ini
            </h2>
            <p className="text-sm md:text-base text-muted mt-1.5 max-w-2xl leading-relaxed">
              Kondisi riil 3 stasiun pengerjaan motor di bengkel. Pelanggan bisa melihat kapan lift kosong sebelum berangkat ke lokasi.
            </p>
          </div>

          {/* Legend Badges */}
          <div className="flex items-center gap-2.5 sm:gap-3 bg-surface p-2.5 rounded-2xl border border-border shadow-xs shrink-0 self-start md:self-auto text-xs font-bold">
            <span className="flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-emerald-500/10 text-emerald-600 border border-emerald-500/20">
              <span className="w-2 h-2 rounded-full bg-emerald-500 shadow-[0_0_6px_#10b981]" />
              Tersedia
            </span>
            <span className="flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-amber-500/10 text-amber-600 border border-amber-500/20">
              <span className="w-2 h-2 rounded-full bg-amber-500" />
              Antrean
            </span>
            <span className="flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-red-500/10 text-red-600 border border-red-500/20">
              <span className="w-2 h-2 rounded-full bg-red-500" />
              Dikerjakan
            </span>
          </div>
        </div>

        {/* 3 Pit Bay Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {mockBays.map((bay) => {
            const isAvailable = bay.status === "available";
            const isWorking = bay.status === "working";

            return (
              <div
                key={bay.id}
                className={`
                  relative rounded-3xl p-6 border-2 transition-all flex flex-col justify-between overflow-hidden shadow-lg
                  ${
                    isAvailable
                      ? "bg-emerald-50/70 border-emerald-400 shadow-md"
                      : isWorking
                      ? "bg-surface border-red-500/30 shadow-md"
                      : "bg-surface border-amber-500/30 shadow-md"
                  }
                `}
              >
                {/* Top Racing Header */}
                <div>
                  <div className="flex items-center justify-between pb-4 border-b border-border/60 mb-4">
                    <div className="flex items-center gap-3">
                      <div
                        className={`w-11 h-11 rounded-2xl flex flex-col items-center justify-center font-display font-black shadow-sm ${
                          isAvailable
                            ? "bg-emerald-600 text-white"
                            : isWorking
                            ? "bg-red-600 text-white"
                            : "bg-amber-600 text-white"
                        }`}
                      >
                        <span className="text-[9px] uppercase tracking-wider leading-none">PIT</span>
                        <span className="text-base leading-none font-black">{bay.bayNumber}</span>
                      </div>
                      <div>
                        <h4 className="font-display font-black text-base text-foreground leading-tight">
                          {bay.name}
                        </h4>
                        <span className="text-xs text-muted block mt-0.5 font-medium">
                          {bay.type}
                        </span>
                      </div>
                    </div>

                    <span
                      className={`text-xs font-black uppercase px-3 py-1 rounded-full border tracking-wide flex items-center gap-1.5 ${
                        isAvailable
                          ? "bg-emerald-600/15 border-emerald-500/40 text-emerald-500"
                          : isWorking
                          ? "bg-red-600/15 border-red-500/40 text-red-500"
                          : "bg-amber-600/15 border-amber-500/40 text-amber-500"
                      }`}
                    >
                      <span
                        className={`w-1.5 h-1.5 rounded-full ${
                          isAvailable
                            ? "bg-emerald-500 shadow-[0_0_6px_#10b981]"
                            : isWorking
                            ? "bg-red-500"
                            : "bg-amber-500"
                        }`}
                      />
                      {isAvailable
                        ? "SIAP MASUK"
                        : isWorking
                        ? "DIKERJAKAN"
                        : "MENUNGGU"}
                    </span>
                  </div>

                  {/* Motor Info Plate & Name */}
                  <div className="space-y-3 mb-5">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <div className={`p-2 rounded-xl ${isAvailable ? "bg-emerald-500/15 text-emerald-500" : "bg-primary/10 text-primary"}`}>
                          <Bike className="w-5 h-5" />
                        </div>
                        <p className="font-display font-black text-base md:text-lg text-foreground tracking-tight">
                          {bay.motorcycle}
                        </p>
                      </div>

                      <span className="font-mono text-[11px] font-bold px-2 py-0.5 rounded-md bg-surface-hover border border-border text-muted">
                        {bay.plate}
                      </span>
                    </div>

                    <div className="flex items-start gap-2 text-xs md:text-sm text-muted bg-surface/80 p-3 rounded-xl border border-border/50">
                      <Wrench className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                      <span className="font-medium">{bay.service}</span>
                    </div>

                    {/* Progress Bar (Jika sedang dikerjakan atau menunggu) */}
                    {!isAvailable && (
                      <div className="space-y-1.5 pt-1">
                        <div className="flex justify-between text-[11px] font-bold">
                          <span className="text-muted">Progres Pengerjaan</span>
                          <span className={isWorking ? "text-red-500" : "text-amber-500"}>
                            {bay.progressPercent}%
                          </span>
                        </div>
                        <div className="w-full h-2 rounded-full bg-border overflow-hidden">
                          <div
                            className={`h-full rounded-full transition-all duration-500 ${
                              isWorking
                                ? "bg-gradient-to-r from-red-600 to-rose-500"
                                : "bg-gradient-to-r from-amber-500 to-yellow-400"
                            }`}
                            style={{ width: `${bay.progressPercent}%` }}
                          />
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                {/* Bottom: Mechanic & Timing */}
                <div className="pt-4 border-t border-border/60">
                  <div className="flex items-center justify-between text-xs mb-3.5">
                    <span className="flex items-center gap-1.5 text-muted font-medium">
                      <UserCheck className="w-4 h-4 text-primary" />
                      {bay.mechanic}
                    </span>
                    <span
                      className={`font-black flex items-center gap-1.5 ${
                        isAvailable
                          ? "text-emerald-600"
                          : isWorking
                          ? "text-red-500"
                          : "text-amber-500"
                      }`}
                    >
                      <Clock className="w-4 h-4" />
                      {bay.remainingTime}
                    </span>
                  </div>

                  {isAvailable ? (
                    <Link
                      href="/booking?urgency=standar"
                      className="w-full py-3 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold text-sm flex items-center justify-center gap-2 shadow-md shadow-emerald-600/20 transition-all active:scale-98"
                    >
                      <Sparkles className="w-4 h-4" />
                      Booking Slot Kosong Ini Sekarang
                    </Link>
                  ) : (
                    <Link
                      href="/booking"
                      className="w-full py-2.5 px-4 rounded-xl bg-surface-hover hover:bg-surface border border-border text-foreground/80 hover:text-foreground text-xs font-bold flex items-center justify-center gap-1.5 transition-colors"
                    >
                      <span>Booking Antrean Berikutnya</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* Footer info banner */}
        <div className="mt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-muted bg-surface p-4 md:p-5 rounded-2xl border-2 border-border shadow-xs">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-xl bg-emerald-500/15 text-emerald-600 flex items-center justify-center shrink-0">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <p className="font-display font-bold text-sm text-foreground">
                Garansi Pengerjaan Servis Resmi
              </p>
              <p className="text-muted text-xs">
                Setiap motor yang diservis di Pit Bintang Uli Motor bergaransi setel gratis selama 14 hari kerja.
              </p>
            </div>
          </div>

          <Link
            href="/booking"
            className="font-extrabold text-primary hover:text-primary-hover flex items-center gap-1 shrink-0 text-sm"
          >
            Lihat Jadwal Lengkap <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </section>
  );
}
