"use client";

import React, { useMemo } from "react";
import { motion } from "framer-motion";
import {
  Calculator,
  Clock,
  ShieldCheck,
  Sparkles,
  Check,
} from "lucide-react";
import { serviceTypes } from "@/data/services";
import { formatRupiah } from "@/data/spareparts";

interface ServiceCalculatorProps {
  selectedServiceIds: string[];
  sparepartPrice?: number;
  sparepartCount?: number;
}

export default function ServiceCalculator({
  selectedServiceIds,
  sparepartPrice = 0,
  sparepartCount = 0,
}: ServiceCalculatorProps) {
  const selectedServices = useMemo(() => {
    return serviceTypes.filter((s) => selectedServiceIds.includes(s.id));
  }, [selectedServiceIds]);

  const totalServicePrice = useMemo(() => {
    return selectedServices.reduce((sum, s) => sum + s.price, 0);
  }, [selectedServices]);

  const grandTotal = totalServicePrice + sparepartPrice;

  const estimatedDuration = useMemo(() => {
    if (selectedServices.length === 0) return sparepartCount > 0 ? "15 - 45 Menit" : "0 Menit";
    if (selectedServices.some((s) => s.id === "svc-002")) return "90 - 120 Menit";
    if (selectedServices.length >= 3) return "60 - 90 Menit";
    if (selectedServices.length === 2) return "45 - 60 Menit";
    return selectedServices[0].duration;
  }, [selectedServices, sparepartCount]);

  if (selectedServices.length === 0 && sparepartPrice === 0) {
    return (
      <div className="p-4 rounded-2xl border border-amber-200 bg-amber-50/70 text-amber-900 text-center">
        <div className="flex items-center justify-center gap-2 text-xs font-semibold uppercase tracking-wider mb-1">
          <Calculator className="w-4 h-4 text-primary" />
          Kalkulator Estimasi Biaya Layanan
        </div>
        <p className="text-xs text-muted">
          Centang paket layanan di atas atau tambahkan produk yang mau dipasang untuk melihat estimasi biaya dan waktu.
        </p>
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="rounded-2xl border-2 border-primary/30 bg-surface p-5 text-foreground shadow-sm"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-border mb-4">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-primary-light text-primary flex items-center justify-center">
            <Calculator className="w-5 h-5" />
          </div>
          <div>
            <h4 className="font-display font-extrabold text-sm md:text-base leading-tight">
              Rincian Estimasi Biaya Layanan
            </h4>
            <p className="text-[11px] text-muted">
              Transparan • Estimasi Normal (Konfirmasi Sebelum Bongkar)
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-bold">
          <Clock className="w-3.5 h-3.5" />
          <span>± {estimatedDuration}</span>
        </div>
      </div>

      <div className="space-y-2 text-xs md:text-sm mb-4">
        {selectedServices.map((svc) => (
          <div key={svc.id} className="flex items-center justify-between gap-2">
            <span className="flex items-center gap-2 text-muted">
              <Check className="w-3.5 h-3.5 text-secondary shrink-0" />
              {svc.name}
            </span>
            <span className="font-semibold text-foreground tabular-nums">
              {formatRupiah(svc.price)}
            </span>
          </div>
        ))}

        {sparepartPrice > 0 && (
          <div className="flex items-center justify-between gap-2 pt-1">
            <span className="flex items-center gap-2 text-muted">
              <Check className="w-3.5 h-3.5 text-secondary shrink-0" />
              Produk Sekalian Pasang ({sparepartCount > 0 ? `${sparepartCount} item` : "Pesanan"})
            </span>
            <span className="font-semibold text-foreground tabular-nums">
              {formatRupiah(sparepartPrice)}
            </span>
          </div>
        )}
      </div>

      <div className="px-3 py-2 rounded-xl flex items-center gap-2 text-xs mb-4 bg-primary-light/60 border border-primary/25 text-foreground">
        <Sparkles className="w-4 h-4 text-primary shrink-0" />
        <span>
          <strong>Gratis:</strong> Pengecekan tekanan angin ban, pelumasan standar &amp; rantai motor!
        </span>
      </div>

      <div className="pt-3 border-t border-border flex items-center justify-between">
        <div>
          <span className="text-xs uppercase font-bold text-muted tracking-wider block">
            Perkiraan Total
          </span>
          <span className="text-[10px] text-muted flex items-center gap-1 mt-0.5">
            <ShieldCheck className="w-3 h-3 text-secondary" />
            Garansi pasang &amp; suku cadang asli
          </span>
        </div>
        <div className="text-right">
          <span className="font-display font-black text-lg md:text-xl text-primary tabular-nums">
            {formatRupiah(grandTotal)}
          </span>
        </div>
      </div>
    </motion.div>
  );
}
