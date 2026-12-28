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

/* ─── Data ────────────────────────────────── */
const quickLinks = [
  { href: "/", label: "Beranda" },
  { href: "/sparepart", label: "Produk" },
  { href: "/booking", label: "Layanan" },
  { href: "/cek-nota", label: "Cek Nota" },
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
   FOOTER COMPONENT — Classic Mode Only
   ═══════════════════════════════════════════ */
export default function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="relative bg-surface border-t-2 border-border">
      {/* Top accent line */}
      <div className="h-1 bg-gradient-to-r from-primary/0 via-primary to-primary/0" />

      {/* Main footer grid */}
      <div className="max-w-7xl mx-auto px-6 md:px-10 lg:px-16 pt-12 pb-8 md:pt-16 md:pb-10">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10 lg:gap-8">
          {/* ── Col 1: Brand ─────────────── */}
          <div className="lg:col-span-1">
            <Link href="/" className="flex items-center gap-2.5 group mb-5">
              <div className="flex items-center justify-center rounded-xl w-11 h-11 bg-primary-light border-2 border-primary/30">
                <Wrench className="w-5 h-5 text-primary" />
              </div>
              <div>
                <span className="font-display font-bold block leading-tight text-base text-foreground">
                  Bintang Uli
                </span>
                <span className="font-semibold uppercase tracking-wider text-[10px] text-primary">
                  Motor
                </span>
              </div>
            </Link>
            <p className="leading-relaxed mb-6 text-sm text-muted">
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
                  className="flex items-center justify-center rounded-lg w-10 h-10 bg-surface-hover hover:bg-primary-light border-2 border-border hover:border-primary/30 text-muted hover:text-primary transition-colors"
                >
                  <Icon className="w-5 h-5" />
                </motion.a>
              ))}
            </div>
          </div>

          {/* ── Col 2: Quick Links ────────── */}
          <div>
            <h3 className="font-display font-bold mb-4 text-base text-foreground">
              Navigasi
            </h3>
            <ul className="space-y-2.5">
              {quickLinks.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="group flex items-center gap-2 transition-colors text-sm text-muted hover:text-primary"
                  >
                    <ChevronRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5" />
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* ── Col 3: Services ───────────── */}
          <div>
            <h3 className="font-display font-bold mb-4 text-base text-foreground">
              Layanan Kami
            </h3>
            <ul className="space-y-2.5">
              {services.map((svc) => (
                <li key={svc}>
                  <span className="flex items-center gap-2 text-sm text-muted">
                    <Cog className="w-3.5 h-3.5 text-primary/50" />
                    {svc}
                  </span>
                </li>
              ))}
            </ul>
          </div>

          {/* ── Col 4: Contact ────────────── */}
          <div>
            <h3 className="font-display font-bold mb-4 text-base text-foreground">
              Lokasi & Kontak
            </h3>
            <ul className="space-y-3.5">
              <li className="flex items-start gap-2.5 text-sm text-muted">
                <MapPin className="shrink-0 mt-0.5 w-4 h-4 text-primary" />
                <div>
                  <a
                    href="https://maps.app.goo.gl/xMiqfe6F6VUgG3bEA"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-primary transition-colors font-medium flex items-center gap-1 group"
                  >
                    Bintang Uli Motor, Sumatera Utara
                    <ChevronRight className="w-3.5 h-3.5 opacity-60 group-hover:translate-x-0.5 transition-transform" />
                  </a>
                  <span className="text-[11px] text-muted/70 block">
                    (Klik untuk buka rute di Google Maps)
                  </span>
                </div>
              </li>
              <li className="flex items-start gap-2.5 text-sm text-muted">
                <Phone className="shrink-0 mt-0.5 w-4 h-4 text-primary/60" />
                <a
                  href={`https://wa.me/${process.env.NEXT_PUBLIC_WHATSAPP_BENGKEL || '6281234567890'}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-primary transition-colors font-mono font-medium"
                >
                  0812-3456-7890 (WhatsApp Bengkel)
                </a>
              </li>
              <li className="flex items-start gap-2.5 text-sm text-muted">
                <Clock className="shrink-0 mt-0.5 w-4 h-4 text-primary/60" />
                <div>
                  <span className="block font-medium">Senin – Sabtu: 08.00 – 17.00 WIB</span>
                  <span className="text-[11px] text-muted/70">Minggu Libur (Emergency SOS siap)</span>
                </div>
              </li>
            </ul>
          </div>
        </div>
      </div>

      {/* Bottom bar */}
      <div className="border-t border-border px-6 md:px-10 lg:px-16">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3 py-6">
          <p className="text-xs text-muted/70">
            © {year} Bengkel Bintang Uli Motor. All rights reserved.
          </p>
          <p className="text-xs text-muted/50">
            Melayani dengan sepenuh hati ❤️
          </p>
        </div>
      </div>
    </footer>
  );
}
