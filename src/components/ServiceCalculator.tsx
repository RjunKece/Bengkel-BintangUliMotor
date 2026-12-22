"use client";

import React, { useMemo } from "react";
import { motion } from "framer-motion";
import {
  Calculator,
  Clock,
  ShieldCheck,
  Sparkles,
  Check,
  AlertCircle,
} from "lucide-react";
import { serviceTypes, ServiceType } from "@/data/services";
import { formatRupiah } from "@/data/spareparts";
import { useTheme } from "@/context/ThemeContext";

interface ServiceCalculatorProps {
  selectedServiceIds: string[];
  sparepartPrice?: number;
  sparepartInstallFee?: number;
}

export default function ServiceCalculator({
  selectedServiceIds,
  sparepartPrice = 0,
  sparepartInstallFee = 0,
}: ServiceCalculatorProps) {
  const { theme } = useTheme();
  const isModern = (theme as string) === "modern";

  const selectedServices = useMemo(() => {
    return serviceTypes.filter((s) => selectedServiceIds.includes(s.id));
  }, [selectedServiceIds]);

  const totalServicePrice = useMemo(() => {
    return selectedServices.reduce((sum, s) => sum + s.price, 0);
  }, [selectedServices]);

  const grandTotal = totalServicePrice + sparepartPrice + sparepartInstallFee;

  // Calculate estimated total duration
  const estimatedDuration = useMemo(() => {
    if (selectedServices.length === 0) return "0 Menit";
    if (selectedServices.some((s) => s.id === "svc-002")) return "90 - 120 Menit";
    if (selectedServices.length >= 3) return "60 - 90 Menit";
    if (selectedServices.length === 2) return "45 - 60 Menit";
    return selectedServices[0].duration;
  }, [selectedServices]);

  if (selectedServices.length === 0 && sparepartPrice === 0) {
    return (
      <div
        className={`p-4 rounded-2xl border text-center transition-all ${
          isModern
            ? "bg-slate-900/60 border-slate-800 text-slate-400"
            : "bg-amber-50 border-amber-200 text-amber-800"
        }`}
      >
        <div className="flex items-center justify-center gap-2 text-xs font-semibold uppercase tracking-wider mb-1">
          <Calculator className="w-4 h-4 text-primary" />
          Kalkulator Estimasi Biaya Servis
        </div>
        <p className="text-xs">
          Centang salah satu paket layanan di atas untuk melihat rincian harga & estimasi waktu pengerjaan.
        </p>
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className={`rounded-2xl border p-5 transition-all shadow-lg ${
        isModern
          ? "bg-gradient-to-br from-slate-900 via-slate-900/90 to-blue-950/40 border-primary/30 text-white shadow-primary/5"
          : "bg-white border-2 border-primary/30 text-slate-900 shadow-md"
      }`}
    >
      {/* Header Widget */}
      <div className="flex items-center justify-between pb-3 border-b border-border mb-4">
        <div className="flex items-center gap-2.5">
          <div
            className={`w-9 h-9 rounded-xl flex items-center justify-center ${
              isModern ? "bg-primary/20 text-primary" : "bg-primary-light text-primary"
            }`}
          >
            <Calculator className="w-5 h-5" />
          </div>
          <div>
            <h4 className="font-display font-extrabold text-sm md:text-base leading-tight">
              Rincian Estimasi Biaya
            </h4>
            <p className="text-[11px] text-muted">
              Transparan • Bebas Biaya Tak Terduga
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 text-xs font-bold">
          <Clock className="w-3.5 h-3.5" />
          <span>± {estimatedDuration}</span>
        </div>
      </div>

      {/* Item List */}
      <div className="space-y-2 text-xs md:text-sm mb-4">
        {selectedServices.map((svc) => (
          <div key={svc.id} className="flex items-center justify-between">
            <span className="flex items-center gap-2 text-muted">
              <Check className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
              {svc.name}
            </span>
            <span className="font-semibold text-foreground">
              {formatRupiah(svc.price)}
            </span>
          </div>
        ))}

        {sparepartPrice > 0 && (
          <div className="flex items-center justify-between pt-1">
            <span className="flex items-center gap-2 text-muted">
              <Check className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
              Sparepart Pesanan
            </span>
            <span className="font-semibold text-foreground">
              {formatRupiah(sparepartPrice)}
            </span>
          </div>
        )}

        {sparepartInstallFee > 0 && (
          <div className="flex items-center justify-between">
            <span className="flex items-center gap-2 text-muted">
              <Check className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
              Biaya Pasang Sparepart
            </span>
            <span className="font-semibold text-foreground">
              {formatRupiah(sparepartInstallFee)}
            </span>
          </div>
        )}
      </div>

      {/* Bonus Free Checkup */}
      <div
        className={`px-3 py-2 rounded-xl flex items-center gap-2 text-xs mb-4 ${
          isModern
            ? "bg-blue-500/10 border border-blue-500/20 text-blue-300"
            : "bg-blue-50 border border-blue-200 text-blue-800"
        }`}
      >
        <Sparkles className="w-4 h-4 text-amber-400 shrink-0" />
        <span>
          <strong>Gratis:</strong> Pengecekan tekanan angin ban, pelumasan standar & rantai motor!
        </span>
      </div>

      {/* Total Section */}
      <div className="pt-3 border-t border-border flex items-center justify-between">
        <div>
          <span className="text-xs uppercase font-bold text-muted tracking-wider block">
            Perkiraan Total
          </span>
          <span className="text-[10px] text-muted flex items-center gap-1 mt-0.5">
            <ShieldCheck className="w-3 h-3 text-emerald-400" />
            Garansi servis & suku cadang asli
          </span>
        </div>
        <div className="text-right">
          <span className="font-display font-black text-lg md:text-xl text-primary">
            {formatRupiah(grandTotal)}
          </span>
        </div>
      </div>
    </motion.div>
  );
}

