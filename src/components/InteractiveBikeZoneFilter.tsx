"use client";

import React from "react";
import { motion } from "framer-motion";
import {
  Bike,
  Layers,
  RotateCcw,
  Sparkles,
  Wrench,
  CheckCircle2,
  Eye,
} from "lucide-react";

export type BikeTransmissionType = "matic" | "manual";
export type BikeZoneId =
  | "all"
  | "front_cockpit"
  | "front_wheel_brake"
  | "engine_oil"
  | "drivetrain"
  | "rear_wheel_susp"
  | "electrical_exhaust";

export interface BikeZoneDefinition {
  id: Exclude<BikeZoneId, "all">;
  pinX: number; // percentage on SVG (0-100)
  pinY: number; // percentage on SVG (0-100)
  number: number;
  shortLabel: string;
  title: string;
  laypersonDesc: string;
  bundleTitle: string;
  bundleReason: string;
  keywords: string[];
  excludeKeywords?: string[];
}

export const MATIC_ZONES: BikeZoneDefinition[] = [
  {
    id: "front_cockpit",
    pinX: 25,
    pinY: 22,
    number: 1,
    shortLabel: "Lampu & Stang",
    title: "Stang, Lampu & Kokpit Depan",
    laypersonDesc: "Bohlam/LED depan, spion, kabel gas, dan pegangan stang.",
    bundleTitle: "Sering dicek bersamaan: Lampu Depan + Kabel Gas/Rem + Spion",
    bundleReason:
      "Saat area kepala motor dibuka untuk ganti lampu atau kabel gas, sekalian cek jarak bebas tuas rem dan posisi spion biar aman berkendara malam.",
    keywords: ["lampu", "bohlam", "spion", "kabel", "handgrip", "visor", "klakson"],
  },
  {
    id: "front_wheel_brake",
    pinX: 19,
    pinY: 73,
    number: 2,
    shortLabel: "Roda & Rem Depan",
    title: "Roda Depan, Ban & Cakram",
    laypersonDesc: "Ban depan, ban dalam, kampas rem cakram depan, laher roda.",
    bundleTitle: "Part Saling Berhubungan: Ban Luar/Dalam + Kampas Rem + Bearing Roda",
    bundleReason:
      "Saat roda depan dilepas untuk ganti ban atau kampas rem, laher (bearing) dan minyak rem mudah sekalian diperiksa supaya setang tidak goyang dan rem pakem.",
    keywords: ["ban", "kampas rem", "cakram", "dispad", "bearing", "laker", "minyak rem"],
    excludeKeywords: ["belakang", "tromol"],
  },
  {
    id: "engine_oil",
    pinX: 49,
    pinY: 57,
    number: 3,
    shortLabel: "Mesin & Oli",
    title: "Mesin Matic, Oli & Ruang Bakar",
    laypersonDesc: "Oli mesin matic, busi, saringan udara, piston, dan radiator.",
    bundleTitle: "Paket Servis Rutin Mesin: Oli Mesin + Busi + Filter Udara",
    bundleReason:
      "Oli melumasi mesin, busi menyalakan api, dan filter udara menjaga napas mesin tetap bersih — ketiganya saling menjaga tarikan motor matic tetap irit dan halus.",
    keywords: ["oli mesin", "pelumas", "busi", "filter", "piston", "seher", "coolant", "injeksi"],
    excludeKeywords: ["gardan"],
  },
  {
    id: "drivetrain",
    pinX: 66,
    pinY: 67,
    number: 4,
    shortLabel: "Box CVT (Matic)",
    title: "Box CVT & Penggerak Belakang Matic",
    laypersonDesc: "V-Belt, roller CVT, per CVT, kampas ganda, dan oli gardan.",
    bundleTitle: "Paket Anti-Gredek CVT: V-Belt + Roller + Oli Gardan + Kampas Ganda",
    bundleReason:
      "Karena bak CVT harus dibongkar pakai kunci khusus, paling hemat sekalian ganti V-Belt, roller yang mulai peyang, dan oli gardan sekaligus dalam satu kali ongkos bongkar.",
    keywords: ["v-belt", "vbelt", "roller", "cvt", "gardan", "kampas ganda", "per cvt", "gear oil"],
  },
  {
    id: "rear_wheel_susp",
    pinX: 79,
    pinY: 71,
    number: 5,
    shortLabel: "Roda & Shock Belakang",
    title: "Ban Belakang, Rem Tromol & Shock",
    laypersonDesc: "Ban belakang, ban dalam, kampas rem belakang, dan shockbreaker.",
    bundleTitle: "Part Berpasangan Belakang: Ban Belakang + Kampas Tromol + Shockbreaker",
    bundleReason:
      "Pada motor matic, membuka roda belakang biasanya melepas knalpot terlebih dahulu — kesempatan pas untuk cek ketebalan kampas rem belakang dan keempukan shock.",
    keywords: ["ban", "tromol", "kampas rem", "shock", "sok", "suspensi"],
  },
  {
    id: "electrical_exhaust",
    pinX: 54,
    pinY: 38,
    number: 6,
    shortLabel: "Aki & Kelistrikan",
    title: "Aki 12V, Kelistrikan & Knalpot",
    laypersonDesc: "Aki kering 12V, relay starter, sekring, kiprok, & paking knalpot.",
    bundleTitle: "Sistem Kelistrikan Stabil: Aki Kering 12V + Relay/Sekring + Busi",
    bundleReason:
      "Starter elektrik motor matic injeksi butuh aki sehat dan relay yang tidak korosi supaya motor tidak mogok mendadak di pagi hari.",
    keywords: ["aki", "relay", "sekring", "kiprok", "knalpot", "paking"],
  },
];

export const MANUAL_ZONES: BikeZoneDefinition[] = [
  {
    id: "front_cockpit",
    pinX: 25,
    pinY: 22,
    number: 1,
    shortLabel: "Lampu, Kabel & Stang",
    title: "Stang, Lampu Depan & Kabel Kopling/Gas",
    laypersonDesc: "Bohlam depan, spion, kabel gas, kabel kopling, dan handgrip.",
    bundleTitle: "Area Kontrol Stang: Kabel Gas + Kabel Kopling + Lampu Depan",
    bundleReason:
      "Kabel kopling dan kabel gas yang mulai seret atau berkarat sebaiknya dicek bareng agar perpindahan gigi motor manual tetap ringan dan tidak putus di jalan.",
    keywords: ["lampu", "bohlam", "spion", "kabel", "handgrip", "visor"],
  },
  {
    id: "front_wheel_brake",
    pinX: 18,
    pinY: 74,
    number: 2,
    shortLabel: "Roda & Rem Depan",
    title: "Ban Depan, Rem Cakram & Bearing",
    laypersonDesc: "Ban depan, ban dalam, kampas rem depan, laher roda, seal shock.",
    bundleTitle: "Part Saling Berhubungan: Ban Luar/Dalam + Kampas Rem + Bearing Roda",
    bundleReason:
      "Saat roda depan dilepas, pemeriksaan kampas rem depan dan bearing roda menjaga kestabilan setang saat mengerem.",
    keywords: ["ban", "kampas rem", "cakram", "dispad", "bearing", "laker", "seal shock"],
    excludeKeywords: ["belakang", "tromol"],
  },
  {
    id: "engine_oil",
    pinX: 48,
    pinY: 60,
    number: 3,
    shortLabel: "Mesin & Kopling",
    title: "Mesin Manual, Oli & Kampas Kopling",
    laypersonDesc: "Oli mesin manual (JASO MA), kampas kopling basah, busi, filter.",
    bundleTitle: "Tenaga Mesin Manual: Oli JASO MA + Kampas Kopling + Busi",
    bundleReason:
      "Motor manual memakai oli yang sama untuk mesin dan kopling basah. Ganti kampas kopling wajib dibarengi oli baru yang sesuai agar kopling tidak selip.",
    keywords: ["oli", "busi", "kopling", "filter", "piston", "seher"],
    excludeKeywords: ["gardan", "matic"],
  },
  {
    id: "drivetrain",
    pinX: 69,
    pinY: 72,
    number: 4,
    shortLabel: "Rantai & Gear Set",
    title: "Gear Depan, Gear Belakang & Rantai Roda",
    laypersonDesc: "Paket Gear Set, rantai roda 428/428H, karet tromol, bos arm.",
    bundleTitle: "Wajib Sepaket: Gir Depan + Gir Belakang + Rantai + Karet Tromol",
    bundleReason:
      "Rantai baru dipasang ke gir yang sudah runcing akan cepat molor lagi. Mengganti gear set + rantai sekaligus bikin tarikan halus, aman, dan awet berbulan-bulan.",
    keywords: ["rantai", "gear", "gir", "tromol", "karet"],
    excludeKeywords: ["cvt", "v-belt", "roller"],
  },
  {
    id: "rear_wheel_susp",
    pinX: 80,
    pinY: 68,
    number: 5,
    shortLabel: "Ban & Shock Belakang",
    title: "Ban Belakang, Kampas Rem & Shock Ganda",
    laypersonDesc: "Ban belakang, ban dalam, kampas rem belakang, shockbreaker.",
    bundleTitle: "Area Roda Belakang: Ban Belakang + Kampas Rem + Bearing Roda",
    bundleReason:
      "Saat menyetel atau ganti rantai belakang, sekalian periksa kampas rem belakang dan keausan ban belakang agar sekali jalan langsung beres.",
    keywords: ["ban", "kampas rem", "tromol", "shock", "sok", "suspensi", "bearing"],
  },
  {
    id: "electrical_exhaust",
    pinX: 52,
    pinY: 41,
    number: 6,
    shortLabel: "Aki, Pengapian & Knalpot",
    title: "Aki 12V, Koil/Kiprok & Knalpot",
    laypersonDesc: "Aki motor bebek/sport, relay/sekring, koil/kiprok, knalpot.",
    bundleTitle: "Kelistrikan & Pengapian: Aki 12V + Relay/Kiprok + Busi",
    bundleReason:
      "Aki dan kiprok yang stabil melindungi lampu dan pengapian motor manual tetap terang meski putaran mesin tinggi.",
    keywords: ["aki", "relay", "sekring", "kiprok", "knalpot", "paking"],
  },
];

export function matchesBikeZone(
  product: {
    name?: string;
    category?: string;
    categoryName?: string;
    subCategory?: string;
    aliases?: string[];
  },
  transmission: BikeTransmissionType,
  zoneId: BikeZoneId
): boolean {
  if (zoneId === "all") return true;
  const zones = transmission === "matic" ? MATIC_ZONES : MANUAL_ZONES;
  const zone = zones.find((z) => z.id === zoneId);
  if (!zone) return true;

  const haystack = [
    product.name || "",
    product.category || "",
    product.categoryName || "",
    product.subCategory || "",
    ...(Array.isArray(product.aliases) ? product.aliases : []),
  ]
    .join(" ")
    .toLowerCase();

  // Strictly keep CVT parts out of Manual drivetrain/engine and Rantai/Gear out of Matic
  if (transmission === "manual" && (haystack.includes("v-belt") || haystack.includes("roller") || haystack.includes("gardan"))) {
    return false;
  }
  if (transmission === "matic" && (haystack.includes("rantai") || haystack.includes("gear set") || haystack.includes("kampas kopling"))) {
    return false;
  }

  if (zone.excludeKeywords?.some((ex) => haystack.includes(ex))) {
    // Allow if another primary keyword strongly indicates this zone
    const strongHit = zone.keywords.some((kw) => haystack.includes(kw));
    if (!strongHit) return false;
  }

  return zone.keywords.some((kw) => haystack.includes(kw));
}

export default function InteractiveBikeZoneFilter({
  transmission,
  onTransmissionChange,
  activeZone,
  onZoneChange,
  zoneCounts,
  relatedProducts = [],
  onSelectProduct,
}: {
  transmission: BikeTransmissionType;
  onTransmissionChange: (t: BikeTransmissionType) => void;
  activeZone: BikeZoneId;
  onZoneChange: (z: BikeZoneId) => void;
  zoneCounts?: Record<string, number>;
  relatedProducts?: Array<{
    id: string;
    name: string;
    subCategory?: string;
    takeawayPrice?: number | null;
    installPrice?: number | null;
    askPriceViaWa?: boolean;
  }>;
  onSelectProduct?: (product: any) => void;
}) {
  const zones = transmission === "matic" ? MATIC_ZONES : MANUAL_ZONES;
  const selectedZoneObj = zones.find((z) => z.id === activeZone) || null;

  return (
    <div className="classic-card rounded-2xl border-2 border-border bg-surface overflow-hidden shadow-sm">
      {/* Header Bar + Matic vs Manual Switcher */}
      <div className="p-4 md:p-5 border-b border-border bg-gradient-to-r from-surface via-primary-light/25 to-surface flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <span className="inline-flex items-center gap-1.5 text-[10px] font-extrabold uppercase tracking-widest text-primary mb-1">
            <Sparkles className="w-3.5 h-3.5" />
            Peta Bagian Motor Interaktif (Ramah Orang Awam)
          </span>
          <h3 className="font-display font-extrabold text-base md:text-lg text-foreground leading-tight">
            Klik Bagian Motor untuk Melihat Produk di Area Itu
          </h3>
          <p className="text-xs text-muted mt-0.5">
            Tidak hafal nama onderdil? Pilih tipe motor lalu ketuk titik di gambar motor di bawah ini.
          </p>
        </div>

        {/* Switch Matic vs Manual */}
        <div className="inline-flex p-1 rounded-xl bg-surface-hover border border-border self-start sm:self-auto shrink-0">
          <button
            type="button"
            onClick={() => {
              onTransmissionChange("matic");
              onZoneChange("all");
            }}
            className={`px-3.5 py-2 rounded-lg text-xs font-bold inline-flex items-center gap-1.5 transition-all cursor-pointer ${
              transmission === "matic"
                ? "bg-primary text-white shadow-xs"
                : "text-muted hover:text-foreground"
            }`}
          >
            <Bike className="w-3.5 h-3.5" />
            <span>Motor Matic</span>
          </button>
          <button
            type="button"
            onClick={() => {
              onTransmissionChange("manual");
              onZoneChange("all");
            }}
            className={`px-3.5 py-2 rounded-lg text-xs font-bold inline-flex items-center gap-1.5 transition-all cursor-pointer ${
              transmission === "manual"
                ? "bg-slate-900 text-amber-300 shadow-xs"
                : "text-muted hover:text-foreground"
            }`}
          >
            <Wrench className="w-3.5 h-3.5" />
            <span>Motor Manual</span>
          </button>
        </div>
      </div>

      {/* Main Content: SVG Schematic + Touch Zone Buttons */}
      <div className="p-4 md:p-5 grid grid-cols-1 lg:grid-cols-12 gap-5 items-center">
        {/* Left: Interactive SVG Diagram with Hotspots */}
        <div className="lg:col-span-6 relative rounded-2xl bg-[#FAF8F3] border border-border/80 p-3 md:p-4 overflow-hidden">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] font-bold text-slate-700 uppercase tracking-wider">
              {transmission === "matic" ? "Skema Motor Matic (Skutik)" : "Skema Motor Manual (Bebek / Sport)"}
            </span>
            {activeZone !== "all" && (
              <button
                type="button"
                onClick={() => onZoneChange("all")}
                className="inline-flex items-center gap-1 text-[11px] font-bold text-primary hover:underline cursor-pointer"
              >
                <RotateCcw className="w-3 h-3" />
                Semua Bagian
              </button>
            )}
          </div>

          <div className="relative w-full aspect-[16/10] max-w-[460px] mx-auto select-none">
            {transmission === "matic" ? (
              <svg viewBox="0 0 320 200" className="w-full h-full" fill="none" aria-label="Skema interaktif motor matic">
                {/* Ground line */}
                <line x1="20" y1="176" x2="300" y2="176" stroke="#E5DEC9" strokeWidth="2" strokeLinecap="round" />
                {/* Front wheel */}
                <circle cx="66" cy="144" r="30" stroke="#1E293B" strokeWidth="10" fill="#FAFAF8" />
                <circle cx="66" cy="144" r="17" stroke="#94A3B8" strokeWidth="2" />
                <circle cx="66" cy="144" r="5" fill="#B8860B" />
                {/* Front brake disc */}
                <circle cx="66" cy="144" r="11" stroke="#B45309" strokeWidth="2" strokeDasharray="3 2" />
                {/* Rear wheel */}
                <circle cx="250" cy="144" r="30" stroke="#1E293B" strokeWidth="10" fill="#FAFAF8" />
                <circle cx="250" cy="144" r="17" stroke="#94A3B8" strokeWidth="2" />
                <circle cx="250" cy="144" r="5" fill="#B8860B" />
                {/* Front fork & shield */}
                <path d="M66 144 L86 58 L98 42" stroke="#334155" strokeWidth="5" strokeLinecap="round" />
                <path d="M74 110 C70 84, 78 58, 96 50 L108 58 L106 124 Z" fill="#E2E8F0" stroke="#475569" strokeWidth="2.5" strokeLinejoin="round" />
                {/* Headlamp & Handlebar */}
                <path d="M84 42 L106 42 L100 32 L86 34 Z" fill="#FEF08A" stroke="#B8860B" strokeWidth="2" />
                <line x1="94" y1="34" x2="108" y2="28" stroke="#1E293B" strokeWidth="3.5" strokeLinecap="round" />
                <circle cx="110" cy="27" r="4" fill="#64748B" />
                {/* Step-through floorboard & engine */}
                <path d="M106 124 L154 128 L164 112 L254 88 L266 102 L198 128 L158 142 L104 136 Z" fill="#CBD5E1" stroke="#334155" strokeWidth="2.5" strokeLinejoin="round" />
                {/* Seat */}
                <path d="M158 84 C180 78, 224 76, 256 86 L252 96 L160 96 Z" fill="#1E293B" />
                {/* Engine center */}
                <rect x="136" y="108" width="38" height="24" rx="5" fill="#94A3B8" stroke="#334155" strokeWidth="2" />
                {/* CVT Box (Matic highlight) */}
                <path d="M174 130 L242 132 C250 132, 256 138, 254 146 C252 154, 244 156, 236 155 L176 149 C168 148, 166 134, 174 130 Z" fill="#FEF3C7" stroke="#B8860B" strokeWidth="2.5" />
                <circle cx="184" cy="141" r="6" fill="#B8860B" />
                <circle cx="242" cy="143" r="6" fill="#B8860B" />
                {/* Rear shock */}
                <line x1="230" y1="98" x2="242" y2="128" stroke="#DC2626" strokeWidth="4" strokeLinecap="round" />
                {/* Battery bay under seat */}
                <rect x="164" y="96" width="24" height="12" rx="2" fill="#FDE047" stroke="#854D0E" strokeWidth="1.5" />
              </svg>
            ) : (
              <svg viewBox="0 0 320 200" className="w-full h-full" fill="none" aria-label="Skema interaktif motor manual">
                {/* Ground line */}
                <line x1="20" y1="176" x2="300" y2="176" stroke="#E5DEC9" strokeWidth="2" strokeLinecap="round" />
                {/* Front wheel */}
                <circle cx="62" cy="144" r="31" stroke="#1E293B" strokeWidth="10" fill="#FAFAF8" />
                <circle cx="62" cy="144" r="18" stroke="#94A3B8" strokeWidth="2" />
                <circle cx="62" cy="144" r="11" stroke="#B45309" strokeWidth="2" strokeDasharray="3 2" />
                <circle cx="62" cy="144" r="5" fill="#B8860B" />
                {/* Rear wheel */}
                <circle cx="252" cy="144" r="31" stroke="#1E293B" strokeWidth="10" fill="#FAFAF8" />
                <circle cx="252" cy="144" r="18" stroke="#94A3B8" strokeWidth="2" />
                <circle cx="252" cy="144" r="5" fill="#B8860B" />
                {/* Front fork & headlamp */}
                <line x1="62" y1="144" x2="94" y2="42" stroke="#334155" strokeWidth="5" strokeLinecap="round" />
                <path d="M76 48 L94 44 L94 58 L76 56 Z" fill="#FEF08A" stroke="#B8860B" strokeWidth="2" />
                <line x1="88" y1="38" x2="108" y2="30" stroke="#1E293B" strokeWidth="3.5" strokeLinecap="round" />
                {/* Tank & Frame & Seat */}
                <path d="M96 58 C118 46, 152 50, 166 74 L144 82 L102 74 Z" fill="#B45309" stroke="#78350F" strokeWidth="2" />
                <path d="M164 76 L262 72 L254 88 L168 88 Z" fill="#1E293B" />
                <path d="M102 74 L164 76 L154 128 L120 124 Z" fill="none" stroke="#475569" strokeWidth="3" />
                {/* Engine & Clutch block */}
                <rect x="128" y="96" width="46" height="36" rx="6" fill="#CBD5E1" stroke="#334155" strokeWidth="2.5" />
                <circle cx="152" cy="116" r="9" fill="#94A3B8" stroke="#475569" strokeWidth="2" />
                {/* Swingarm, Chain & Sprocket Gear Set (Manual highlight) */}
                <line x1="172" y1="126" x2="252" y2="144" stroke="#475569" strokeWidth="4" strokeLinecap="round" />
                <circle cx="174" cy="126" r="7" fill="#FEF3C7" stroke="#B8860B" strokeWidth="2.5" />
                <circle cx="252" cy="144" r="11" fill="#FEF3C7" stroke="#B8860B" strokeWidth="2.5" strokeDasharray="3 2" />
                <line x1="174" y1="119" x2="252" y2="133" stroke="#B8860B" strokeWidth="2.5" strokeDasharray="4 2" />
                <line x1="174" y1="133" x2="252" y2="155" stroke="#B8860B" strokeWidth="2.5" strokeDasharray="4 2" />
                {/* Rear shock */}
                <line x1="232" y1="86" x2="244" y2="130" stroke="#DC2626" strokeWidth="4" strokeLinecap="round" />
                {/* Exhaust */}
                <path d="M144 132 L170 156 L266 150 L268 140 L174 146 L150 128 Z" fill="#94A3B8" stroke="#334155" strokeWidth="1.5" />
              </svg>
            )}

            {/* Clickable Hotspot Pins */}
            {zones.map((z) => {
              const isSelected = activeZone === z.id;
              return (
                <motion.button
                  key={z.id}
                  type="button"
                  onClick={() => onZoneChange(isSelected ? "all" : z.id)}
                  style={{ left: `${z.pinX}%`, top: `${z.pinY}%` }}
                  whileTap={{ scale: 0.92 }}
                  title={`${z.number}. ${z.title}`}
                  className={`absolute -translate-x-1/2 -translate-y-1/2 w-8 h-8 sm:w-9 sm:h-9 rounded-full font-display font-black text-xs flex items-center justify-center border-2 shadow-md transition-all cursor-pointer ${
                    isSelected
                      ? "bg-primary text-white border-white ring-4 ring-primary/35 scale-115 z-20"
                      : "bg-slate-900/90 text-amber-300 border-amber-400 hover:bg-primary hover:text-white z-10"
                  }`}
                >
                  {z.number}
                </motion.button>
              );
            })}
          </div>
        </div>

        {/* Right: Synchronized Thumb-Friendly Zone Buttons + Connected Parts Grouping */}
        <div className="lg:col-span-6 space-y-3">
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {zones.map((z) => {
              const isSelected = activeZone === z.id;
              const cnt = zoneCounts?.[z.id];
              return (
                <button
                  key={z.id}
                  type="button"
                  onClick={() => onZoneChange(isSelected ? "all" : z.id)}
                  className={`text-left p-2.5 rounded-xl border-2 transition-all cursor-pointer flex items-start gap-2 ${
                    isSelected
                      ? "bg-primary-light border-primary text-foreground shadow-xs"
                      : "bg-surface hover:bg-surface-hover border-border text-foreground/85"
                  }`}
                >
                  <span
                    className={`w-6 h-6 rounded-full text-[11px] font-black flex items-center justify-center shrink-0 mt-0.5 ${
                      isSelected ? "bg-primary text-white" : "bg-slate-900 text-amber-300"
                    }`}
                  >
                    {z.number}
                  </span>
                  <div className="min-w-0">
                    <span className="text-xs font-bold block leading-tight">
                      {z.shortLabel}
                    </span>
                    {typeof cnt === "number" && (
                      <span className="text-[10px] text-muted font-medium">
                        {cnt} produk
                      </span>
                    )}
                  </div>
                </button>
              );
            })}
          </div>

          {selectedZoneObj ? (
            <div className="p-3.5 rounded-xl bg-amber-50/80 border-2 border-amber-300 space-y-2.5">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <span className="text-[10px] font-extrabold uppercase tracking-wider text-amber-900 block">
                    Area Dipilih ({selectedZoneObj.number})
                  </span>
                  <h4 className="font-display font-bold text-sm text-foreground">
                    {selectedZoneObj.title}
                  </h4>
                  <p className="text-xs text-muted mt-0.5">
                    {selectedZoneObj.laypersonDesc}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onZoneChange("all")}
                  className="px-2.5 py-1 rounded-lg bg-white border border-amber-300 text-[11px] font-bold text-amber-900 shrink-0 cursor-pointer"
                >
                  Reset
                </button>
              </div>

              <div className="p-3 rounded-lg bg-white/90 border border-amber-200 space-y-2">
                <div className="flex items-center gap-1.5 text-xs font-extrabold text-amber-900">
                  <Layers className="w-3.5 h-3.5 text-primary shrink-0" />
                  <span>{selectedZoneObj.bundleTitle}</span>
                </div>
                <p className="text-[11px] text-muted leading-relaxed">
                  {selectedZoneObj.bundleReason}
                </p>

                {relatedProducts.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {relatedProducts.slice(0, 4).map((rp) => (
                      <button
                        key={rp.id}
                        type="button"
                        onClick={() => onSelectProduct?.(rp)}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-primary-light/70 hover:bg-primary-light border border-primary/25 text-[11px] font-bold text-foreground cursor-pointer transition-colors"
                      >
                        <Eye className="w-3 h-3 text-primary" />
                        <span className="truncate max-w-[160px]">{rp.name}</span>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div className="p-3.5 rounded-xl bg-surface-hover/70 border border-border text-xs text-muted flex items-start gap-2.5">
              <CheckCircle2 className="w-4 h-4 text-secondary shrink-0 mt-0.5" />
              <p className="leading-relaxed">
                Menampilkan semua produk yang cocok untuk{" "}
                <strong>{transmission === "matic" ? "Motor Matic" : "Motor Manual"}</strong>.
                Ketuk angka <strong>1–6</strong> pada gambar motor di samping untuk menyaring berdasarkan lokasi kerusakan atau melihat part yang saling berhubungan.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
