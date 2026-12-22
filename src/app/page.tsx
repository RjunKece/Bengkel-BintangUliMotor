"use client";

import React from "react";
import { motion } from "framer-motion";
import {
  Wrench,
  ShieldCheck,
  Clock,
  BadgeDollarSign,
  Star,
  Phone,
  MapPin,
  ChevronRight,
  CircleCheck,
} from "lucide-react";
import Link from "next/link";

import LiquidBackground from "@/components/LiquidBackground";
import OfficialPartners from "@/components/OfficialPartners";
import WorkshopMap from "@/components/WorkshopMap";

/* ─────────────────────────────────────────────
   ANIMATION VARIANTS
   ───────────────────────────────────────────── */
const fadeUp = {
  hidden: { opacity: 0, y: 24 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: {
      delay: i * 0.1,
      duration: 0.6,
      ease: [0.25, 0.46, 0.45, 0.94] as const,
    },
  }),
} as const;

const stagger = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.08 } },
};

const cardHover = {
  rest: { y: 0, scale: 1 },
  hover: {
    y: -6,
    scale: 1.02,
    transition: { type: "spring" as const, stiffness: 300, damping: 20 },
  },
};

const iconPulse = {
  rest: { rotate: 0, scale: 1 },
  hover: {
    rotate: [0, -8, 8, -4, 0],
    scale: 1.15,
    transition: { duration: 0.5, ease: "easeInOut" as const },
  },
};

/* ─────────────────────────────────────────────
   KEUNGGULAN DATA
   ───────────────────────────────────────────── */
const keunggulanData = [
  {
    icon: Wrench,
    title: "Mekanik Berpengalaman",
    desc: "Tim mekanik kami sudah berpengalaman bertahun-tahun menangani berbagai jenis motor. Dikerjakan dengan teliti dan profesional.",
  },
  {
    icon: ShieldCheck,
    title: "Sparepart Original & Bergaransi",
    desc: "Kami hanya menggunakan sparepart original yang berkualitas. Setiap penggantian part dilengkapi garansi resmi.",
  },
  {
    icon: BadgeDollarSign,
    title: "Harga Jujur & Transparan",
    desc: "Sebelum mengerjakan, kami selalu menjelaskan biaya dengan jelas. Tidak ada biaya tersembunyi. Harga bersahabat.",
  },
  {
    icon: Clock,
    title: "Pengerjaan Cepat & Tepat",
    desc: "Kami menghargai waktu Anda. Pengerjaan dilakukan secepat mungkin tanpa mengorbankan kualitas hasil service.",
  },
  {
    icon: MapPin,
    title: "Lokasi Mudah Dijangkau",
    desc: "Bengkel kami terletak di lokasi strategis yang mudah ditemukan. Tempat parkir luas dan nyaman.",
  },
  {
    icon: Phone,
    title: "Konsultasi Gratis",
    desc: "Bingung dengan masalah motor Anda? Silakan konsultasikan secara gratis. Kami siap membantu dengan senang hati.",
  },
];

/* ─────────────────────────────────────────────
   FLOATING ACCENTS — Pure CSS, 0% CPU Overhead
   ───────────────────────────────────────────── */
function FloatingParticles() {
  return (
    <div
      className="absolute inset-0 overflow-hidden pointer-events-none transform-gpu"
      aria-hidden="true"
    >
      <div className="absolute top-1/4 left-1/5 w-2 h-2 rounded-full bg-amber-400/30 blur-[1px]" />
      <div className="absolute top-1/3 right-1/4 w-3 h-3 rounded-full bg-amber-300/25 blur-[1px]" />
      <div className="absolute bottom-1/4 left-1/3 w-2.5 h-2.5 rounded-full bg-amber-500/20 blur-[1px]" />
      <div className="absolute top-1/2 right-1/6 w-2 h-2 rounded-full bg-amber-400/25 blur-[1px]" />
    </div>
  );
}

/* ═══════════════════════════════════════════
   HERO SECTION
   ═══════════════════════════════════════════ */
function Hero() {
  return (
    <section id="hero" className="relative py-16 md:py-24 lg:py-32 overflow-hidden">
      {/* Decorative top border */}
      <div className="absolute top-0 left-0 right-0 h-1.5 overflow-hidden">
        <div className="h-full bg-gradient-to-r from-primary/0 via-primary to-primary/0" />
      </div>

      {/* Floating particles */}
      <FloatingParticles />

      {/* Decorative corner accents */}
      <div className="absolute top-16 left-8 w-32 h-32 rounded-full bg-gradient-to-br from-primary/8 to-transparent blur-2xl pointer-events-none" />
      <div className="absolute bottom-16 right-8 w-40 h-40 rounded-full bg-gradient-to-tl from-primary/6 to-transparent blur-3xl pointer-events-none" />

      <div className="max-w-5xl mx-auto px-6 md:px-10">
        <motion.div
          className="flex flex-col items-center text-center gap-7"
          initial="hidden"
          animate="visible"
          variants={stagger}
        >
          {/* Live Workshop Operational Ribbon */}
          <motion.div
            variants={fadeUp}
            custom={0}
            className="inline-flex flex-wrap items-center justify-center gap-2 px-4 py-1.5 rounded-full bg-surface border-2 border-border shadow-xs text-xs font-bold text-foreground"
          >
            <span className="flex items-center gap-1.5 text-emerald-600">
              <span className="w-2 h-2 rounded-full bg-emerald-500 shadow-[0_0_6px_#10b981]" />
              BENGKEL BUKA HARI INI
            </span>
            <span className="text-muted/40">•</span>
            <span className="text-muted">08.00 - 17.00 WIB</span>
            <span className="text-muted/40">•</span>
            <span className="text-primary">Servis & Onderdil Bergaransi</span>
          </motion.div>

          {/* Badge */}
          <motion.div
            variants={fadeUp}
            custom={1}
            className="relative inline-flex items-center gap-2 px-5 py-2.5 rounded-full font-semibold bg-primary-light text-primary border-2 border-primary/20 text-sm shadow-sm"
          >
            <Star className="w-4.5 h-4.5 relative z-10" />
            <span className="relative z-10">Bengkel Terpercaya & Berpengalaman</span>
          </motion.div>

          {/* Headline — with gold shimmer */}
          <motion.h1
            variants={fadeUp}
            custom={1}
            className="font-display font-bold text-4xl sm:text-5xl md:text-6xl lg:text-7xl leading-[1.1]"
          >
            <span className="text-foreground">Bengkel Motor </span>
            <span className="hero-gold-text">Bintang Uli</span>
            <br />
            <span className="text-foreground">Pilihan Keluarga.</span>
          </motion.h1>

          {/* Subtitle */}
          <motion.p
            variants={fadeUp}
            custom={2}
            className="max-w-2xl text-muted text-lg md:text-xl leading-relaxed"
          >
            Kami menyediakan layanan service motor berkualitas dan sparepart
            original dengan harga yang jujur. Sudah dipercaya oleh ratusan
            pelanggan setia.
          </motion.p>

          {/* CTA Buttons — with animated glow */}
          <motion.div
            variants={fadeUp}
            custom={3}
            className="flex flex-col sm:flex-row items-center gap-4 mt-2"
          >
            <motion.div whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.97 }}>
              <Link
                href="/sparepart"
                id="cta-sparepart"
                className="group relative inline-flex items-center justify-center gap-2.5 px-9 py-4.5 bg-primary text-white font-bold rounded-xl shadow-lg hover:bg-primary-hover hover:shadow-xl transition-all duration-300 text-lg overflow-hidden"
              >
                <span className="relative z-10">Lihat Sparepart</span>
                <ChevronRight className="w-5 h-5 relative z-10 transition-transform group-hover:translate-x-1" />
              </Link>
            </motion.div>

            <motion.div whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.97 }}>
              <Link
                href="/booking"
                id="cta-booking"
                className="group inline-flex items-center justify-center gap-2.5 px-9 py-4.5 border-2 border-primary text-primary hover:bg-primary-light font-bold rounded-xl transition-all duration-300 text-lg"
              >
                <Wrench className="w-5 h-5" />
                Service Sekarang
                <ChevronRight className="w-5 h-5 transition-transform group-hover:translate-x-1" />
              </Link>
            </motion.div>
          </motion.div>

          {/* Trust indicators — staggered entrance */}
          <motion.div
            variants={fadeUp}
            custom={4}
            className="flex flex-wrap items-center justify-center gap-x-8 gap-y-3 mt-4 text-sm text-muted font-medium"
          >
            {[
              { icon: CircleCheck, text: "Sparepart Original" },
              { icon: ShieldCheck, text: "Garansi Service" },
              { icon: Clock, text: "Buka Setiap Hari" },
            ].map(({ icon: Icon, text }, i) => (
              <motion.div
                key={text}
                className="flex items-center gap-2"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.6 + i * 0.15, duration: 0.5 }}
              >
                <Icon className="w-5 h-5 text-secondary" />
                {text}
              </motion.div>
            ))}
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}

/* ═══════════════════════════════════════════
   KEUNGGULAN SECTION
   ═══════════════════════════════════════════ */
function Keunggulan() {
  return (
    <section id="keunggulan" className="relative py-16 md:py-24 overflow-hidden">
      <div className="absolute inset-0 bg-surface-hover/40" />

      {/* Decorative animated gradient orbs behind cards */}
      <motion.div
        className="absolute top-20 -left-20 w-72 h-72 rounded-full bg-gradient-to-br from-primary/8 via-primary-light/20 to-transparent blur-3xl pointer-events-none"
        animate={{ x: [0, 30, 0], y: [0, -20, 0] }}
        transition={{ duration: 12, repeat: Infinity, ease: "easeInOut" }}
      />
      <motion.div
        className="absolute bottom-20 -right-20 w-80 h-80 rounded-full bg-gradient-to-tl from-primary/6 via-primary-light/15 to-transparent blur-3xl pointer-events-none"
        animate={{ x: [0, -25, 0], y: [0, 25, 0] }}
        transition={{ duration: 15, repeat: Infinity, ease: "easeInOut" }}
      />

      <div className="relative max-w-6xl mx-auto px-6 md:px-10">
        {/* Header */}
        <motion.div
          className="text-center mb-14 md:mb-20"
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-80px" }}
          variants={stagger}
        >
          <motion.div
            variants={fadeUp}
            custom={0}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full font-semibold mb-5 bg-secondary/10 text-secondary border-2 border-secondary/20 text-sm"
            whileHover={{ scale: 1.05 }}
          >
            <Star className="w-4 h-4" />
            Mengapa Memilih Kami
          </motion.div>

          <motion.h2
            variants={fadeUp}
            custom={1}
            className="font-display font-bold text-3xl md:text-4xl lg:text-5xl leading-tight"
          >
            <span className="text-foreground">Kenapa Memilih </span>
            <span className="hero-gold-text">Bintang Uli Motor</span>
            <span className="text-foreground">?</span>
          </motion.h2>

          <motion.p
            variants={fadeUp}
            custom={2}
            className="max-w-2xl mx-auto mt-5 text-muted text-base md:text-lg leading-relaxed"
          >
            Kami berkomitmen memberikan layanan terbaik untuk setiap pelanggan.
            Berikut keunggulan kami.
          </motion.p>
        </motion.div>

        {/* Cards Grid — with hover lift + icon animation */}
        <motion.div
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 md:gap-6"
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-50px" }}
          variants={stagger}
        >
          {keunggulanData.map((item, index) => {
            const Icon = item.icon;
            return (
              <motion.div
                key={index}
                variants={fadeUp}
                custom={index}
                initial="rest"
                whileHover="hover"
                animate="rest"
                className="group relative bg-surface border-2 border-border hover:border-primary/40 rounded-2xl p-7 shadow-sm transition-colors duration-300 overflow-hidden"
              >
                {/* Card hover glow */}
                <div className="absolute inset-0 bg-gradient-to-br from-primary/0 via-primary/0 to-primary/0 group-hover:from-primary/3 group-hover:via-transparent group-hover:to-primary/2 transition-all duration-500 pointer-events-none" />

                {/* Top-right decorative corner */}
                <div className="absolute -top-8 -right-8 w-24 h-24 rounded-full bg-primary/0 group-hover:bg-primary/4 blur-2xl transition-all duration-500 pointer-events-none" />

                <motion.div variants={cardHover} className="relative z-10">
                  <motion.div
                    variants={iconPulse}
                    className="flex items-center justify-center w-14 h-14 rounded-xl bg-primary-light border-2 border-primary/15 mb-5 group-hover:bg-primary/10 group-hover:border-primary/30 transition-colors duration-300"
                  >
                    <Icon
                      className="w-7 h-7 text-primary"
                      strokeWidth={2}
                    />
                  </motion.div>
                  <h3 className="font-display font-bold text-xl text-foreground mb-3">
                    {item.title}
                  </h3>
                  <p className="text-muted text-base leading-relaxed">
                    {item.desc}
                  </p>
                </motion.div>
              </motion.div>
            );
          })}
        </motion.div>
      </div>
    </section>
  );
}

/* ═══════════════════════════════════════════
   CTA BANNER
   ═══════════════════════════════════════════ */
function CtaBanner() {
  return (
    <section id="cta-banner" className="py-14 md:py-20">
      <div className="max-w-5xl mx-auto px-6 md:px-10">
        <motion.div
          className="relative overflow-hidden rounded-3xl p-10 md:p-14 lg:p-16 bg-gradient-to-br from-primary-light via-surface to-primary-light border-2 border-primary/20 shadow-md"
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-60px" }}
          transition={{ duration: 0.5, ease: [0.25, 0.46, 0.45, 0.94] }}
        >
          <div className="relative z-10 flex flex-col lg:flex-row items-center gap-10 lg:gap-14">
            {/* Text */}
            <div className="flex-1 text-center lg:text-left">
              <h2 className="font-display font-bold text-3xl md:text-4xl leading-tight mb-4">
                Motornya Sudah Waktunya
                <br />
                <span className="hero-gold-text">Diservice?</span>
              </h2>
              <p className="text-muted text-base md:text-lg leading-relaxed">
                Jangan ditunda-tunda. Booking jadwal service sekarang dan
                nikmati layanan terbaik dari kami.
              </p>
            </div>

            {/* Buttons */}
            <div className="flex flex-col sm:flex-row items-center gap-4">
              <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.97 }}>
                <Link
                  href="/booking"
                  id="cta-banner-booking"
                  className="group relative inline-flex items-center gap-2.5 px-9 py-4.5 bg-primary text-white font-bold rounded-xl shadow-lg hover:bg-primary-hover hover:shadow-xl transition-all duration-300 text-lg overflow-hidden"
                >
                  <Wrench className="w-5 h-5 relative z-10" />
                  <span className="relative z-10">Booking Service</span>
                  <ChevronRight className="w-5 h-5 relative z-10 transition-transform group-hover:translate-x-1" />
                </Link>
              </motion.div>

              <Link
                href="tel:+6281234567890"
                id="cta-banner-call"
                className="inline-flex items-center gap-2 text-secondary hover:text-primary transition-colors duration-300 text-base font-semibold"
              >
                <Phone className="w-5 h-5" />
                Hubungi Kami Langsung
              </Link>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}

/* ═══════════════════════════════════════════
   MAIN PAGE EXPORT
   ═══════════════════════════════════════════ */
export default function Home() {
  return (
    <div className="relative">
      <LiquidBackground />
      <Hero />
      <Keunggulan />
      <OfficialPartners />
      <WorkshopMap />
      <CtaBanner />
    </div>
  );
}
