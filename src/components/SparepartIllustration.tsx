"use client";

import React from "react";

export type VisualCategory =
  | "oli"
  | "oli_gardan"
  | "ban_luar"
  | "ban_dalam"
  | "kampas_rem"
  | "busi"
  | "aki"
  | "lampu"
  | "vbelt"
  | "roller"
  | "rantai"
  | "filter"
  | "piston"
  | "bearing"
  | "shock"
  | "spion"
  | "knalpot"
  | "kabel"
  | "umum";

export function inferVisualType(name: string, category: string): VisualCategory {
  const n = name.toLowerCase();
  const c = category.toLowerCase();
  if (n.includes("gardan")) return "oli_gardan";
  if (c.includes("oli") || n.includes("oli") || n.includes("coolant")) return "oli";
  if (n.includes("ban dalam")) return "ban_dalam";
  if (c.includes("ban") || n.includes("ban ")) return "ban_luar";
  if (c.includes("rem") || n.includes("kampas rem")) return "kampas_rem";
  if (n.includes("busi")) return "busi";
  if (n.includes("aki")) return "aki";
  if (n.includes("lampu") || n.includes("bohlam") || n.includes("relay")) return "lampu";
  if (n.includes("v-belt") || n.includes("vbelt")) return "vbelt";
  if (n.includes("roller") || n.includes("per cvt")) return "roller";
  if (n.includes("rantai") || n.includes("gear") || n.includes("kopling")) return "rantai";
  if (n.includes("filter")) return "filter";
  if (n.includes("piston") || n.includes("seher")) return "piston";
  if (n.includes("bearing") || n.includes("laker")) return "bearing";
  if (n.includes("shock") || n.includes("sok") || c.includes("suspensi")) return "shock";
  if (n.includes("knalpot")) return "knalpot";
  if (n.includes("spion") || n.includes("handgrip") || n.includes("visor")) return "spion";
  if (n.includes("kabel")) return "kabel";
  return "umum";
}

export default function SparepartIllustration({
  name,
  category,
  className = "w-20 h-20",
}: {
  name: string;
  category: string;
  className?: string;
}) {
  const kind = inferVisualType(name, category);

  switch (kind) {
    case "oli":
    case "oli_gardan":
      return (
        <svg viewBox="0 0 80 80" className={className} fill="none" aria-hidden="true">
          <rect x="24" y="10" width="14" height="7" rx="2" fill="#B45309" />
          <path d="M22 17h18l8 11v38a6 6 0 0 1-6 6H20a6 6 0 0 1-6-6V32l8-15z" fill="#F59E0B" stroke="#78350F" strokeWidth="2.5" />
          <rect x="20" y="34" width="22" height="22" rx="3" fill="#FFFBEB" stroke="#B45309" strokeWidth="1.5" />
          <path d="M31 39c3 4 5 6.5 5 9a5 5 0 1 1-10 0c0-2.5 2-5 5-9z" fill="#D97706" />
          <path d="M40 28h5v34h-5" stroke="#78350F" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );
    case "ban_dalam":
      return (
        <svg viewBox="0 0 80 80" className={className} fill="none" aria-hidden="true">
          <circle cx="40" cy="40" r="26" stroke="#1E293B" strokeWidth="11" />
          <circle cx="40" cy="40" r="26" stroke="#475569" strokeWidth="3" strokeDasharray="6 4" />
          <rect x="38" y="21" width="4" height="9" rx="1.5" fill="#D97706" />
          <circle cx="40" cy="21" r="2.5" fill="#B45309" />
        </svg>
      );
    case "ban_luar":
      return (
        <svg viewBox="0 0 80 80" className={className} fill="none" aria-hidden="true">
          <circle cx="40" cy="40" r="27" stroke="#0F172A" strokeWidth="13" />
          <circle cx="40" cy="40" r="27" stroke="#64748B" strokeWidth="2" strokeDasharray="5 5" />
          <circle cx="40" cy="40" r="14" stroke="#CBD5E1" strokeWidth="2.5" fill="#F8FAFC" />
          <circle cx="40" cy="40" r="4" fill="#334155" />
        </svg>
      );
    case "kampas_rem":
      return (
        <svg viewBox="0 0 80 80" className={className} fill="none" aria-hidden="true">
          <rect x="14" y="22" width="24" height="36" rx="6" fill="#CBD5E1" stroke="#334155" strokeWidth="2.5" />
          <rect x="18" y="27" width="16" height="24" rx="3" fill="#B91C1C" />
          <rect x="42" y="22" width="24" height="36" rx="6" fill="#CBD5E1" stroke="#334155" strokeWidth="2.5" />
          <rect x="46" y="27" width="16" height="24" rx="3" fill="#DC2626" />
          <circle cx="26" cy="18" r="3" fill="#475569" />
          <circle cx="54" cy="18" r="3" fill="#475569" />
        </svg>
      );
    case "busi":
      return (
        <svg viewBox="0 0 80 80" className={className} fill="none" aria-hidden="true">
          <rect x="35" y="10" width="10" height="7" rx="2" fill="#94A3B8" stroke="#334155" strokeWidth="2" />
          <rect x="32" y="17" width="16" height="24" rx="3" fill="#F8FAFC" stroke="#475569" strokeWidth="2" />
          <line x1="33" y1="23" x2="47" y2="23" stroke="#2563EB" strokeWidth="2.5" />
          <rect x="29" y="41" width="22" height="9" rx="2" fill="#94A3B8" stroke="#334155" strokeWidth="2" />
          <rect x="34" y="50" width="12" height="14" rx="1" fill="#64748B" stroke="#1E293B" strokeWidth="2" />
          <path d="M38 64v6h6" stroke="#1E293B" strokeWidth="2.5" strokeLinecap="round" />
        </svg>
      );
    case "aki":
      return (
        <svg viewBox="0 0 80 80" className={className} fill="none" aria-hidden="true">
          <rect x="14" y="24" width="52" height="40" rx="5" fill="#1E293B" stroke="#0F172A" strokeWidth="2.5" />
          <rect x="20" y="17" width="10" height="7" rx="1.5" fill="#EF4444" />
          <rect x="50" y="17" width="10" height="7" rx="1.5" fill="#3B82F6" />
          <path d="M42 32l-7 12h6l-3 10 9-13h-6l1-9z" fill="#FACC15" />
        </svg>
      );
    case "lampu":
      return (
        <svg viewBox="0 0 80 80" className={className} fill="none" aria-hidden="true">
          <path d="M26 36a14 14 0 1 1 28 0c0 6-3 10-5 14H31c-2-4-5-8-5-14z" fill="#FEF08A" stroke="#CA8A04" strokeWidth="2.5" />
          <rect x="32" y="50" width="16" height="14" rx="2" fill="#94A3B8" stroke="#475569" strokeWidth="2" />
          <line x1="40" y1="10" x2="40" y2="15" stroke="#EAB308" strokeWidth="2.5" strokeLinecap="round" />
          <line x1="16" y1="32" x2="21" y2="34" stroke="#EAB308" strokeWidth="2.5" strokeLinecap="round" />
          <line x1="64" y1="32" x2="59" y2="34" stroke="#EAB308" strokeWidth="2.5" strokeLinecap="round" />
        </svg>
      );
    case "vbelt":
      return (
        <svg viewBox="0 0 80 80" className={className} fill="none" aria-hidden="true">
          <ellipse cx="40" cy="40" rx="26" ry="18" stroke="#1E293B" strokeWidth="9" />
          <ellipse cx="40" cy="40" rx="26" ry="18" stroke="#64748B" strokeWidth="2" strokeDasharray="4 4" />
          <circle cx="24" cy="40" r="6" fill="#CBD5E1" stroke="#334155" strokeWidth="2" />
          <circle cx="56" cy="40" r="6" fill="#CBD5E1" stroke="#334155" strokeWidth="2" />
        </svg>
      );
    case "roller":
      return (
        <svg viewBox="0 0 80 80" className={className} fill="none" aria-hidden="true">
          {[
            [26, 28],
            [54, 28],
            [26, 52],
            [54, 52],
            [40, 40],
          ].map(([cx, cy], i) => (
            <g key={i}>
              <circle cx={cx} cy={cy} r="10" fill="#7C3AED" stroke="#4C1D95" strokeWidth="2" />
              <circle cx={cx} cy={cy} r="4.5" fill="#FDE68A" />
            </g>
          ))}
        </svg>
      );
    case "rantai":
      return (
        <svg viewBox="0 0 80 80" className={className} fill="none" aria-hidden="true">
          <circle cx="40" cy="40" r="22" stroke="#475569" strokeWidth="5" strokeDasharray="5 3" fill="#E2E8F0" />
          <circle cx="40" cy="40" r="10" fill="#F8FAFC" stroke="#334155" strokeWidth="2.5" />
          <circle cx="40" cy="40" r="3" fill="#334155" />
        </svg>
      );
    case "filter":
      return (
        <svg viewBox="0 0 80 80" className={className} fill="none" aria-hidden="true">
          <rect x="16" y="20" width="48" height="40" rx="5" fill="#1E293B" stroke="#0F172A" strokeWidth="2.5" />
          <rect x="22" y="26" width="36" height="28" rx="3" fill="#FDE047" />
          {[28, 34, 40, 46, 52].map((x) => (
            <line key={x} x1={x} y1="26" x2={x} y2="54" stroke="#CA8A04" strokeWidth="2" />
          ))}
        </svg>
      );
    case "piston":
      return (
        <svg viewBox="0 0 80 80" className={className} fill="none" aria-hidden="true">
          <rect x="22" y="16" width="36" height="34" rx="4" fill="#CBD5E1" stroke="#334155" strokeWidth="2.5" />
          <line x1="22" y1="24" x2="58" y2="24" stroke="#475569" strokeWidth="2" />
          <line x1="22" y1="29" x2="58" y2="29" stroke="#475569" strokeWidth="2" />
          <circle cx="40" cy="39" r="6" fill="#64748B" />
          <rect x="36" y="45" width="8" height="22" rx="2" fill="#94A3B8" stroke="#334155" strokeWidth="2" />
        </svg>
      );
    case "bearing":
      return (
        <svg viewBox="0 0 80 80" className={className} fill="none" aria-hidden="true">
          <circle cx="40" cy="40" r="24" stroke="#475569" strokeWidth="6" fill="#E2E8F0" />
          <circle cx="40" cy="40" r="10" stroke="#334155" strokeWidth="4" fill="#FFFFFF" />
          {[0, 60, 120, 180, 240, 300].map((deg) => {
            const rad = (deg * Math.PI) / 180;
            const cx = Number((40 + Math.cos(rad) * 17).toFixed(2));
            const cy = Number((40 + Math.sin(rad) * 17).toFixed(2));
            return (
              <circle
                key={deg}
                cx={cx}
                cy={cy}
                r="3.2"
                fill="#64748B"
              />
            );
          })}
        </svg>
      );
    case "shock":
      return (
        <svg viewBox="0 0 80 80" className={className} fill="none" aria-hidden="true">
          <circle cx="40" cy="14" r="5" stroke="#334155" strokeWidth="2.5" fill="#CBD5E1" />
          <rect x="34" y="19" width="12" height="14" rx="2" fill="#DC2626" />
          <path d="M31 33h18l-18 6h18l-18 6h18l-18 6h18" stroke="#1E293B" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
          <rect x="37" y="51" width="6" height="12" fill="#94A3B8" />
          <circle cx="40" cy="66" r="5" stroke="#334155" strokeWidth="2.5" fill="#CBD5E1" />
        </svg>
      );
    case "knalpot":
      return (
        <svg viewBox="0 0 80 80" className={className} fill="none" aria-hidden="true">
          <path d="M14 52c10 0 14-8 20-12l28-10 6 12-30 14H14z" fill="#94A3B8" stroke="#1E293B" strokeWidth="2.5" />
          <rect x="40" y="30" width="24" height="12" rx="4" transform="rotate(-20 40 30)" fill="#475569" />
        </svg>
      );
    case "spion":
      return (
        <svg viewBox="0 0 80 80" className={className} fill="none" aria-hidden="true">
          <ellipse cx="48" cy="28" rx="18" ry="12" fill="#E0F2FE" stroke="#1E293B" strokeWidth="3" />
          <path d="M34 36L22 56v10" stroke="#334155" strokeWidth="3.5" strokeLinecap="round" />
          <rect x="18" y="64" width="8" height="6" rx="1.5" fill="#475569" />
        </svg>
      );
    case "kabel":
      return (
        <svg viewBox="0 0 80 80" className={className} fill="none" aria-hidden="true">
          <circle cx="40" cy="40" r="22" stroke="#1E293B" strokeWidth="5" />
          <circle cx="40" cy="40" r="16" stroke="#475569" strokeWidth="3" />
          <rect x="20" y="56" width="12" height="5" rx="1.5" fill="#D97706" />
          <rect x="48" y="56" width="12" height="5" rx="1.5" fill="#D97706" />
        </svg>
      );
    default:
      return (
        <svg viewBox="0 0 80 80" className={className} fill="none" aria-hidden="true">
          <rect x="18" y="22" width="44" height="36" rx="8" fill="#FEF3C7" stroke="#B45309" strokeWidth="2.5" />
          <circle cx="40" cy="40" r="10" stroke="#D97706" strokeWidth="3" />
          <circle cx="40" cy="40" r="4" fill="#B45309" />
        </svg>
      );
  }
}
