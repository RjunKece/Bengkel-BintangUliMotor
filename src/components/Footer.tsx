"use client";

import React from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  Wrench,
  Cog,
  MapPin,
  Phone,
  Clock,
  Mail,
  Instagram,
  Facebook,
  ChevronRight,
} from "lucide-react";
import { useTheme } from "@/context/ThemeContext";

/* ─── Data ────────────────────────────────── */
const quickLinks = [
  { href: "/", label: "Beranda" },
  { href: "/sparepart", label: "Katalog Sparepart" },
  { href: "/booking", label: "Booking Service" },
];

const services = [
  "Service Ringan",
  "Service Besar",
  "Ganti Oli",
  "Service Injeksi",
  "Ganti Ban",
  "Tune Up Mesin",
];

/* ═══════════════════════════════════════════
   FOOTER COMPONENT
   ═══════════════════════════════════════════ */
export default function Footer() {
  const { theme } = useTheme();
  const isModern = theme === "modern";
  const year = new Date().getFullYear();

  return (
    <footer
      className={`
        relative
        ${
          isModern
            ? "bg-background border-t border-border"
            : "bg-surface border-t-2 border-border"
        }
      `}
    >
      {/* Top accent line */}
      {isModern ? (
        <div className="h-px bg-gradient-to-r from-transparent via-primary/50 to-transparent" />
      ) : (
        <div className="h-1 bg-gradient-to-r from-primary/0 via-primary to-primary/0" />
      )}

      {/* Main footer grid */}
      <div className="max-w-7xl mx-auto px-6 md:px-10 lg:px-16 pt-12 pb-8 md:pt-16 md:pb-10">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10 lg:gap-8">
          {/* ── Col 1: Brand ─────────────── */}
          <div className="lg:col-span-1">
            <Link href="/" className="flex items-center gap-2.5 group mb-5">
              <div
                className={`
                  flex items-center justify-center rounded-xl
                  ${
                    isModern
                      ? "w-10 h-10 bg-primary/15 border border-primary/30"
                      : "w-11 h-11 bg-primary-light border-2 border-primary/30"
                  }
                `}
              >
                <Wrench
                  className={`${
                    isModern ? "w-5 h-5 text-primary" : "w-5 h-5 text-primary"
                  }`}
                />
              </div>
              <div>
                <span
                  className={`font-display font-bold block leading-tight ${
                    isModern ? "text-sm text-foreground" : "text-base text-foreground"
                  }`}
                >
                  Bintang Uli
                </span>
                <span
                  className={`font-semibold uppercase tracking-wider ${
                    isModern ? "text-[9px] text-secondary" : "text-[10px] text-primary"
                  }`}
                >
                  Motor
                </span>
              </div>
            </Link>
            <p
              className={`leading-relaxed mb-6 ${
                isModern ? "text-xs text-muted" : "text-sm text-muted"
              }`}
            >
              Bengkel motor terpercaya yang mengutamakan kualitas, kejujuran,
              dan kepuasan pelanggan. Melayani dengan sepenuh hati sejak 2015.
            </p>

            {/* Social */}
            <div className="flex items-center gap-3">
              {[
                { icon: Instagram, label: "Instagram" },
                { icon: Facebook, label: "Facebook" },
              ].map(({ icon: Icon, label }) => (
                <motion.a
                  key={label}
                  href="#"
                  aria-label={label}
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.95 }}
                  className={`
                    flex items-center justify-center rounded-lg transition-colors
                    ${
                      isModern
                        ? "w-9 h-9 bg-surface hover:bg-primary/15 border border-border hover:border-primary/30 text-muted hover:text-primary"
                        : "w-10 h-10 bg-surface-hover hover:bg-primary-light border-2 border-border hover:border-primary/30 text-muted hover:text-primary"
                    }
                  `}
                >
                  <Icon className={isModern ? "w-4 h-4" : "w-5 h-5"} />
                </motion.a>
              ))}
            </div>
          </div>

          {/* ── Col 2: Quick Links ────────── */}
          <div>
            <h3
              className={`font-display font-bold mb-4 ${
                isModern ? "text-xs uppercase tracking-wider text-foreground" : "text-base text-foreground"
              }`}
            >
              {isModern ? "Navigation" : "Navigasi"}
            </h3>
            <ul className="space-y-2.5">
              {quickLinks.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className={`
                      group flex items-center gap-2 transition-colors
                      ${
                        isModern
                          ? "text-xs text-muted hover:text-primary"
                          : "text-sm text-muted hover:text-primary"
                      }
                    `}
                  >
                    <ChevronRight
                      className={`transition-transform group-hover:translate-x-0.5 ${
                        isModern ? "w-3 h-3" : "w-4 h-4"
                      }`}
                    />
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* ── Col 3: Services ───────────── */}
          <div>
            <h3
              className={`font-display font-bold mb-4 ${
                isModern ? "text-xs uppercase tracking-wider text-foreground" : "text-base text-foreground"
              }`}
            >
              {isModern ? "Services" : "Layanan Kami"}
            </h3>
            <ul className="space-y-2.5">
              {services.map((svc) => (
                <li key={svc}>
                  <span
                    className={`flex items-center gap-2 ${
                      isModern ? "text-xs text-muted" : "text-sm text-muted"
                    }`}
                  >
                    <Cog className={isModern ? "w-3 h-3 text-primary/50" : "w-3.5 h-3.5 text-primary/50"} />
                    {svc}
                  </span>
                </li>
              ))}
            </ul>
          </div>

          {/* ── Col 4: Contact ────────────── */}
          <div>
            <h3
              className={`font-display font-bold mb-4 ${
                isModern ? "text-xs uppercase tracking-wider text-foreground" : "text-base text-foreground"
              }`}
            >
              {isModern ? "Contact Us" : "Hubungi Kami"}
            </h3>
            <ul className="space-y-3.5">
              {[
                {
                  icon: MapPin,
                  text: "Jl. Contoh Alamat No. 123, Kota, Indonesia",
                },
                { icon: Phone, text: "0812-3456-7890" },
                { icon: Mail, text: "info@bintangulimotor.com" },
                {
                  icon: Clock,
                  text: "Senin – Sabtu: 08.00 – 17.00 WIB",
                },
              ].map(({ icon: Icon, text }) => (
                <li
                  key={text}
                  className={`flex items-start gap-2.5 ${
                    isModern ? "text-xs text-muted" : "text-sm text-muted"
                  }`}
                >
                  <Icon
                    className={`shrink-0 mt-0.5 ${
                      isModern ? "w-3.5 h-3.5 text-primary/60" : "w-4 h-4 text-primary/60"
                    }`}
                  />
                  <span>{text}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      {/* Bottom bar */}
      <div
        className={`
          border-t px-6 md:px-10 lg:px-16
          ${isModern ? "border-border" : "border-border"}
        `}
      >
        <div
          className={`
            max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3
            ${isModern ? "py-5" : "py-6"}
          `}
        >
          <p
            className={`${
              isModern ? "text-[11px] text-muted/60" : "text-xs text-muted/70"
            }`}
          >
            © {year} Bengkel Bintang Uli Motor. All rights reserved.
          </p>
          <p
            className={`${
              isModern ? "text-[11px] text-muted/40" : "text-xs text-muted/50"
            }`}
          >
            {isModern
              ? "Crafted with precision ⚙️"
              : "Melayani dengan sepenuh hati ❤️"}
          </p>
        </div>
      </div>
    </footer>
  );
}
