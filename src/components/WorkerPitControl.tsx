"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import {
  Wrench,
  Bike,
  Play,
  Pause,
  CheckCircle,
  Clock,
  AlertCircle,
  Package,
  ShieldCheck,
  CheckCircle2,
  Timer,
  ChevronRight,
  Flame,
} from "lucide-react";

interface PitBay {
  id: number;
  bayName: string;
  vehicle: string;
  plate: string;
  service: string;
  mechanic: string;
  status: "working" | "waiting_parts" | "available" | "testing";
  elapsedSeconds: number;
  targetMinutes: number;
  partsNeeded: string[];
}

const initialBays: PitBay[] = [
  {
    id: 1,
    bayName: "Pit 01 — Lift Hidrolik Utama",
    vehicle: "Honda Vario 160",
    plate: "B 3482 UL",
    service: "Servis CVT & Ganti Oli Mesin SPX2",
    mechanic: "Mekanik Utama",
    status: "working",
    elapsedSeconds: 24 * 60 + 35, // 24m 35s
    targetMinutes: 45,
    partsNeeded: ["Oli SPX2 0.8L", "Roller CVT 13g", "Pembersih Injektor"],
  },
  {
    id: 2,
    bayName: "Pit 02 — Lift Hidrolik 2",
    vehicle: "Yamaha NMAX 155",
    plate: "B 6712 PQR",
    service: "Ganti Kampas Rem Depan & Belakang",
    mechanic: "Mekanik Bintang",
    status: "waiting_parts",
    elapsedSeconds: 15 * 60 + 10,
    targetMinutes: 30,
    partsNeeded: ["Kampas Rem Depan NMAX", "Minyak Rem DOT 4"],
  },
  {
    id: 3,
    bayName: "Pit 03 — Express Quick Service",
    vehicle: "Kosong (Tersedia)",
    plate: "—",
    service: "Siap untuk Ganti Oli Cepat / Servis Ringan",
    mechanic: "Standby",
    status: "available",
    elapsedSeconds: 0,
    targetMinutes: 20,
    partsNeeded: [],
  },
];

export default function WorkerPitControl() {
  const [bays, setBays] = useState<PitBay[]>(initialBays);
  const [activePit, setActivePit] = useState<number>(1);
  const [isTimerRunning, setIsTimerRunning] = useState<boolean>(true);

  // Live timer tick for active pit
  useEffect(() => {
    if (!isTimerRunning) return;
    const interval = setInterval(() => {
      setBays((prev) =>
        prev.map((b) =>
          b.id === activePit && b.status === "working"
            ? { ...b, elapsedSeconds: b.elapsedSeconds + 1 }
            : b
        )
      );
    }, 1000);
    return () => clearInterval(interval);
  }, [activePit, isTimerRunning]);

  const currentBay = bays.find((b) => b.id === activePit) || bays[0];

  const formatTimer = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
  };

  const handleStatusChange = (pitId: number, newStatus: PitBay["status"]) => {
    setBays((prev) =>
      prev.map((b) => (b.id === pitId ? { ...b, status: newStatus } : b))
    );
  };

  return (
    <div className="space-y-6">
      {/* Pit Bay Lift Status Selector */}
      <div className="classic-card p-5 border-2 border-primary/20 bg-gradient-to-r from-surface via-surface to-primary-light/10">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-[11px] font-extrabold uppercase tracking-wider text-primary">
                Pit Stop Monitor — Mekanik
              </span>
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-[10px] font-bold">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                Live Bengkel
              </span>
            </div>
            <h2 className="text-xl font-bold text-foreground font-display">
              Kontrol Lift Hidrolik & Timer Servis
            </h2>
          </div>
          <p className="text-xs text-muted">
            Pilih Pit untuk memantau durasi kerja dan kebutuhan onderdil.
          </p>
        </div>

        {/* 3 Pit Tabs */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {bays.map((bay) => {
            const isActive = bay.id === activePit;
            return (
              <button
                key={bay.id}
                onClick={() => setActivePit(bay.id)}
                className={`text-left p-4 rounded-xl border-2 transition-all cursor-pointer ${
                  isActive
                    ? "bg-primary-light border-primary shadow-sm"
                    : "bg-surface hover:bg-surface-hover border-border"
                }`}
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-bold font-mono text-muted">
                    {bay.bayName.split("—")[0].trim()}
                  </span>
                  <span
                    className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase ${
                      bay.status === "working"
                        ? "bg-blue-100 text-blue-700 border border-blue-200"
                        : bay.status === "waiting_parts"
                        ? "bg-amber-100 text-amber-800 border border-amber-200"
                        : bay.status === "testing"
                        ? "bg-purple-100 text-purple-700 border border-purple-200"
                        : "bg-emerald-100 text-emerald-700 border border-emerald-200"
                    }`}
                  >
                    {bay.status === "working"
                      ? "Sedang Dikerjakan"
                      : bay.status === "waiting_parts"
                      ? "Tunggu Part"
                      : bay.status === "testing"
                      ? "Uji Test Drive"
                      : "🟢 Kosong"}
                  </span>
                </div>

                <p className="font-bold text-sm text-foreground truncate">
                  {bay.vehicle}
                </p>
                <p className="text-xs text-muted truncate">{bay.service}</p>

                {bay.status !== "available" && (
                  <div className="mt-3 pt-2 border-t border-border/50 flex items-center justify-between text-xs">
                    <span className="font-mono text-primary font-bold flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5" />
                      {formatTimer(bay.elapsedSeconds)}
                    </span>
                    <span className="text-muted text-[11px]">
                      Target: {bay.targetMinutes} mnt
                    </span>
                  </div>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Active Pit Detail & Stopwatch */}
      <div className="classic-card p-6 border border-border">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 pb-6 border-b border-border">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="font-mono text-xs font-black px-2.5 py-1 rounded-md bg-foreground text-background">
                {currentBay.plate}
              </span>
              <span className="text-sm font-bold text-primary">
                {currentBay.bayName}
              </span>
            </div>
            <h3 className="text-2xl font-black text-foreground font-display">
              {currentBay.vehicle}
            </h3>
            <p className="text-sm text-muted">{currentBay.service}</p>
          </div>

          {/* Stopwatch Box */}
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 bg-surface-hover p-4 rounded-2xl border border-border">
            <div className="space-y-0.5">
              <span className="text-[11px] font-bold text-muted uppercase tracking-wider block">
                Durasi Pengerjaan
              </span>
              <div className="text-3xl font-black font-mono text-primary flex items-center gap-2">
                <Timer className="w-6 h-6 text-primary" />
                {formatTimer(currentBay.elapsedSeconds)}
              </div>
            </div>

            {currentBay.status !== "available" && (
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setIsTimerRunning(!isTimerRunning)}
                  className={`p-3 rounded-xl font-bold text-xs flex items-center gap-1.5 transition-all cursor-pointer ${
                    isTimerRunning
                      ? "bg-amber-500 hover:bg-amber-600 text-white"
                      : "bg-emerald-600 hover:bg-emerald-700 text-white"
                  }`}
                  aria-label="Jeda atau Lanjutkan Timer"
                >
                  {isTimerRunning ? (
                    <>
                      <Pause className="w-4 h-4" /> Jeda Servis
                    </>
                  ) : (
                    <>
                      <Play className="w-4 h-4" /> Lanjutkan
                    </>
                  )}
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Quick Status Buttons (Thumb Friendly) */}
        <div className="py-5 border-b border-border">
          <span className="text-xs font-bold text-muted uppercase tracking-wider block mb-3">
            Ubah Status Motor (Tekan Satu Sentuhan Jempol):
          </span>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            <button
              onClick={() => handleStatusChange(currentBay.id, "working")}
              className={`p-3 rounded-xl text-xs font-bold flex items-center justify-center gap-2 border-2 transition-all cursor-pointer ${
                currentBay.status === "working"
                  ? "bg-blue-600 text-white border-blue-600 shadow-sm"
                  : "bg-surface hover:bg-surface-hover text-foreground border-border"
              }`}
            >
              <Wrench className="w-4 h-4" />
              1. Sedang Dikerjakan
            </button>

            <button
              onClick={() => handleStatusChange(currentBay.id, "waiting_parts")}
              className={`p-3 rounded-xl text-xs font-bold flex items-center justify-center gap-2 border-2 transition-all cursor-pointer ${
                currentBay.status === "waiting_parts"
                  ? "bg-amber-600 text-white border-amber-600 shadow-sm"
                  : "bg-surface hover:bg-surface-hover text-foreground border-border"
              }`}
            >
              <Package className="w-4 h-4" />
              2. Menunggu Sparepart
            </button>

            <button
              onClick={() => handleStatusChange(currentBay.id, "testing")}
              className={`p-3 rounded-xl text-xs font-bold flex items-center justify-center gap-2 border-2 transition-all cursor-pointer ${
                currentBay.status === "testing"
                  ? "bg-purple-600 text-white border-purple-600 shadow-sm"
                  : "bg-surface hover:bg-surface-hover text-foreground border-border"
              }`}
            >
              <Bike className="w-4 h-4" />
              3. Uji Test Drive
            </button>

            <button
              onClick={() => handleStatusChange(currentBay.id, "available")}
              className={`p-3 rounded-xl text-xs font-bold flex items-center justify-center gap-2 border-2 transition-all cursor-pointer ${
                currentBay.status === "available"
                  ? "bg-emerald-600 text-white border-emerald-600 shadow-sm"
                  : "bg-surface hover:bg-surface-hover text-foreground border-border"
              }`}
            >
              <CheckCircle className="w-4 h-4" />
              4. Selesai (Kosongkan)
            </button>
          </div>
        </div>

        {/* Parts Needed & Actions */}
        <div className="pt-5 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="space-y-1">
            <span className="text-xs font-bold text-muted uppercase tracking-wider block">
              Kebutuhan Onderdil:
            </span>
            {currentBay.partsNeeded.length === 0 ? (
              <p className="text-xs text-muted">Tidak ada onderdil tambahan.</p>
            ) : (
              <div className="flex flex-wrap gap-1.5">
                {currentBay.partsNeeded.map((part, i) => (
                  <span
                    key={i}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-surface-hover border border-border text-xs text-foreground font-medium"
                  >
                    <Package className="w-3 h-3 text-primary" />
                    {part}
                  </span>
                ))}
              </div>
            )}
          </div>

          <div className="flex flex-wrap gap-2 w-full md:w-auto">
            <Link
              href="/sparepart"
              className="btn-secondary text-xs py-2.5 px-4 flex-1 md:flex-initial inline-flex items-center justify-center gap-2"
            >
              <Package className="w-4 h-4" />
              Cek Rak Onderdil
            </Link>
            <Link
              href="/dashboard/worker/input"
              className="btn-primary text-xs py-2.5 px-4 flex-1 md:flex-initial inline-flex items-center justify-center gap-2"
            >
              <CheckCircle2 className="w-4 h-4" />
              Buat Nota Servis Selesai
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

