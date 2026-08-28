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
  Zap,
  Sparkles,
  CircleCheck,
  Gauge,
  Users,
  Award,
  Timer,
  ArrowRight,
} from "lucide-react";
import { useTheme } from "@/context/ThemeContext";
import Link from "next/link";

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

const fadeLeft = {
  hidden: { opacity: 0, x: -30 },
  visible: (i: number) => ({
    opacity: 1,
    x: 0,
    transition: {
      delay: i * 0.1,
      duration: 0.6,
      ease: [0.25, 0.46, 0.45, 0.94] as const,
    },
  }),
} as const;

const scaleIn = {
  hidden: { opacity: 0, scale: 0.9 },
  visible: (i: number) => ({
    opacity: 1,
    scale: 1,
    transition: {
      delay: i * 0.08,
      duration: 0.5,
      ease: [0.25, 0.46, 0.45, 0.94] as const,
    },
  }),
} as const;

const stagger = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.08 } },
};

/* ─────────────────────────────────────────────
   STATS DATA
   ───────────────────────────────────────────── */
const statsData = [
  { value: "500+", label: "Motor Diservis", icon: Gauge },
  { value: "100%", label: "Sparepart Original", icon: ShieldCheck },
  { value: "5.0", label: "Rating Pelanggan", icon: Star },
  { value: "7+", label: "Tahun Pengalaman", icon: Timer },
];

/* ═══════════════════════════════════════════
   HERO SECTION — MODERN
   Adobe/Stripe inspired: left-aligned, aurora bg,
   gradient text, stats bar
   ═══════════════════════════════════════════ */
function HeroModern() {
  return (
    <section
      id="hero"
      className="aurora-bg dot-grid relative"
    >
      {/* All hero content is relative z-10 to sit above aurora/dots */}
      <div className="relative z-10 w-full max-w-7xl mx-auto px-6 md:px-10 lg:px-16 pb-16 md:pb-24 lg:pb-28">
        <div className="flex flex-col lg:flex-row items-start lg:items-center gap-12 lg:gap-20">
          {/* Left Column — Text */}
          <motion.div
            className="flex-1 max-w-2xl"
            initial="hidden"
            animate="visible"
            variants={stagger}
          >
            {/* Badge */}
            <motion.div
              variants={fadeLeft}
              custom={0}
              className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-medium tracking-wider uppercase mb-8 bg-primary/8 text-primary border border-primary/15"
            >
              <Zap className="w-3.5 h-3.5 text-secondary" />
              Bengkel Motor Terpercaya
            </motion.div>

            {/* Headline */}
            <motion.h1
              variants={fadeLeft}
              custom={1}
              className="font-display font-extrabold text-4xl sm:text-5xl md:text-6xl lg:text-[4.25rem] leading-[1.08] tracking-tight mb-6"
            >
              <span className="text-foreground">Service Motor{" "}</span>
              <span className="gradient-text">Level Pro</span>
              <span className="text-foreground"> di </span>
              <span className="gradient-text-warm">Bintang Uli</span>
              <span className="text-foreground">.</span>
            </motion.h1>

            {/* Subtitle — with left accent bar */}
            <motion.div
              variants={fadeLeft}
              custom={2}
              className="flex items-stretch gap-4 mb-10"
            >
              <div className="w-0.5 rounded-full bg-gradient-to-b from-primary via-accent to-primary/0 shrink-0" />
              <p className="text-muted text-base md:text-lg leading-relaxed">
                Sparepart original, mekanik berpengalaman, dan harga transparan.
                Booking online, datang, motor kamu siap ngebut lagi.
              </p>
            </motion.div>

            {/* CTA Buttons */}
            <motion.div
              variants={fadeLeft}
              custom={3}
              className="flex flex-col sm:flex-row items-start gap-4 mb-12"
            >
              <Link
                href="/booking"
                id="cta-booking"
                className="shimmer-btn group inline-flex items-center justify-center gap-2.5 px-7 py-3.5 bg-primary text-white font-semibold rounded-xl transition-all duration-300 hover:bg-primary-hover hover:shadow-[0_0_30px_rgba(59,130,246,0.3)] text-sm"
              >
                <Wrench className="w-4 h-4" />
                Booking Service
                <ChevronRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
              </Link>

              <Link
                href="/sparepart"
                id="cta-sparepart"
                className="group inline-flex items-center justify-center gap-2.5 px-7 py-3.5 border border-border text-foreground/80 hover:text-foreground hover:border-primary/30 hover:bg-primary/5 font-semibold rounded-xl transition-all duration-300 text-sm"
              >
                Cek Sparepart
                <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
              </Link>
            </motion.div>

            {/* Trust row */}
            <motion.div
              variants={fadeLeft}
              custom={4}
              className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-muted"
            >
              {[
                { icon: CircleCheck, text: "Sparepart ORI", color: "text-accent" },
                { icon: ShieldCheck, text: "Garansi Service", color: "text-primary" },
                { icon: Clock, text: "Buka Setiap Hari", color: "text-secondary" },
              ].map(({ icon: Icon, text, color }) => (
                <div key={text} className="flex items-center gap-1.5">
                  <Icon className={`w-3.5 h-3.5 ${color}`} />
                  {text}
                </div>
              ))}
            </motion.div>
          </motion.div>

          {/* Right Column — Stats Grid */}
          <motion.div
            className="w-full lg:w-auto lg:min-w-[320px]"
            initial="hidden"
            animate="visible"
            variants={stagger}
          >
            <div className="grid grid-cols-2 gap-3">
              {statsData.map((stat, i) => {
                const Icon = stat.icon;
                return (
                  <motion.div
                    key={stat.label}
                    variants={scaleIn}
                    custom={i + 2}
                    className="glass-card gradient-border rounded-2xl p-5 flex flex-col gap-3"
                  >
                    <Icon className="w-5 h-5 text-primary/60" strokeWidth={1.5} />
                    <div>
                      <div className="font-display font-bold text-2xl lg:text-3xl text-foreground">
                        {stat.value}
                      </div>
                      <div className="text-muted text-xs mt-0.5">
                        {stat.label}
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}

/* ═══════════════════════════════════════════
   HERO SECTION — KLASIK
   Clean, centered, warm, large CTA
   ═══════════════════════════════════════════ */
function HeroKlasik() {
  return (
    <section
      id="hero"
      className="relative py-16 md:py-24 lg:py-32"
    >
      {/* Decorative top border */}
      <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-primary/0 via-primary to-primary/0" />

      <div className="max-w-5xl mx-auto px-6 md:px-10">
        <motion.div
          className="flex flex-col items-center text-center gap-8"
          initial="hidden"
          animate="visible"
          variants={stagger}
        >
          {/* Badge */}
          <motion.div
            variants={fadeUp}
            custom={0}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full font-semibold bg-primary-light text-primary border-2 border-primary/20 text-sm"
          >
            <Star className="w-4.5 h-4.5" />
            Bengkel Terpercaya & Berpengalaman
          </motion.div>

          {/* Headline */}
          <motion.h1
            variants={fadeUp}
            custom={1}
            className="font-display font-bold text-4xl sm:text-5xl md:text-6xl lg:text-7xl leading-[1.1]"
          >
            <span className="text-foreground">Bengkel Motor{" "}</span>
            <span className="text-primary">Bintang Uli</span>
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

          {/* CTA Buttons */}
          <motion.div
            variants={fadeUp}
            custom={3}
            className="flex flex-col sm:flex-row items-center gap-4 mt-2"
          >
            <Link
              href="/booking"
              id="cta-booking"
              className="group inline-flex items-center justify-center gap-2.5 px-9 py-4.5 bg-primary text-white font-bold rounded-xl shadow-lg hover:bg-primary-hover hover:shadow-xl transition-all duration-300 text-lg"
            >
              <Wrench className="w-5 h-5" />
              Service Sekarang
              <ChevronRight className="w-5 h-5 transition-transform group-hover:translate-x-1" />
            </Link>

            <Link
              href="/sparepart"
              id="cta-sparepart"
              className="group inline-flex items-center justify-center gap-2.5 px-9 py-4.5 border-2 border-primary text-primary hover:bg-primary-light font-bold rounded-xl transition-all duration-300 text-lg"
            >
              Beli Sparepart
              <ChevronRight className="w-5 h-5 transition-transform group-hover:translate-x-1" />
            </Link>
          </motion.div>

          {/* Trust indicators */}
          <motion.div
            variants={fadeUp}
            custom={4}
            className="flex flex-wrap items-center justify-center gap-x-8 gap-y-3 mt-4 text-sm text-muted font-medium"
          >
            {[
              { icon: CircleCheck, text: "Sparepart Original" },
              { icon: ShieldCheck, text: "Garansi Service" },
              { icon: Clock, text: "Buka Setiap Hari" },
            ].map(({ icon: Icon, text }) => (
              <div key={text} className="flex items-center gap-2">
                <Icon className="w-5 h-5 text-secondary" />
                {text}
              </div>
            ))}
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}

/* ─────────────────────────────────────────────
   KEUNGGULAN DATA
   ───────────────────────────────────────────── */
const keunggulanData = [
  {
    icon: Wrench,
    titleKlasik: "Mekanik Berpengalaman",
    titleModern: "Expert Mechanics",
    descKlasik:
      "Tim mekanik kami sudah berpengalaman bertahun-tahun menangani berbagai jenis motor. Dikerjakan dengan teliti dan profesional.",
    descModern:
      "Mekanik certified yang ngerti motor kamu luar-dalam. Diagnosis akurat, penanganan cepat, hasil rapi.",
    accentColor: "from-primary/20 to-accent/10",
  },
  {
    icon: ShieldCheck,
    titleKlasik: "Sparepart Original & Bergaransi",
    titleModern: "100% Genuine Parts",
    descKlasik:
      "Kami hanya menggunakan sparepart original yang berkualitas. Setiap penggantian part dilengkapi garansi resmi.",
    descModern:
      "No KW, no drama — cuma sparepart asli bergaransi. Tahan lama, performa terjaga.",
    accentColor: "from-accent/20 to-primary/10",
  },
  {
    icon: BadgeDollarSign,
    titleKlasik: "Harga Jujur & Transparan",
    titleModern: "No Hidden Fees",
    descKlasik:
      "Sebelum mengerjakan, kami selalu menjelaskan biaya dengan jelas. Tidak ada biaya tersembunyi. Harga bersahabat.",
    descModern:
      "Estimasi upfront sebelum mulai. Transparan, fair, ga ada biaya siluman.",
    accentColor: "from-secondary/20 to-primary/10",
  },
  {
    icon: Clock,
    titleKlasik: "Pengerjaan Cepat & Tepat",
    titleModern: "Fast Turnaround",
    descKlasik:
      "Kami menghargai waktu Anda. Pengerjaan dilakukan secepat mungkin tanpa mengorbankan kualitas hasil service.",
    descModern:
      "Waktu kamu berharga. Proses servis cepat dan efisien, motor siap jalan lagi.",
    accentColor: "from-primary/20 to-secondary/10",
  },
  {
    icon: MapPin,
    titleKlasik: "Lokasi Mudah Dijangkau",
    titleModern: "Easy Access",
    descKlasik:
      "Bengkel kami terletak di lokasi strategis yang mudah ditemukan. Tempat parkir luas dan nyaman.",
    descModern:
      "Lokasi strategis, gampang ditemuin. Parkiran luas, tinggal gas datang.",
    accentColor: "from-accent/20 to-secondary/10",
  },
  {
    icon: Phone,
    titleKlasik: "Konsultasi Gratis",
    titleModern: "Free Consultation",
    descKlasik:
      "Bingung dengan masalah motor Anda? Silakan konsultasikan secara gratis. Kami siap membantu dengan senang hati.",
    descModern:
      "Ada keluhan soal motor? Chat atau datang langsung, konsultasi gratis. We got you.",
    accentColor: "from-secondary/20 to-accent/10",
  },
];

/* Bento layout: which cards span 2 columns on lg */
const bentoSpanIndices = new Set([0, 4]);

/* ═══════════════════════════════════════════
   KEUNGGULAN SECTION — MODERN
   Bento glass cards, gradient borders, glow icons
   ═══════════════════════════════════════════ */
function KeunggulanModern() {
  return (
    <section id="keunggulan" className="relative py-24 md:py-32">
      {/* Subtle radial spotlight from top */}
      <div
        className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[400px] pointer-events-none"
        style={{
          background:
            "radial-gradient(ellipse, rgba(59,130,246,0.06) 0%, transparent 70%)",
        }}
      />

      <div className="relative max-w-7xl mx-auto px-6 md:px-10 lg:px-16">
        {/* Header */}
        <motion.div
          className="max-w-2xl mb-16 md:mb-20"
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-80px" }}
          variants={stagger}
        >
          <motion.div
            variants={fadeLeft}
            custom={0}
            className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-medium tracking-wider uppercase mb-5 bg-accent/8 text-accent border border-accent/15"
          >
            <Sparkles className="w-3.5 h-3.5" />
            Why Choose Us
          </motion.div>

          <motion.h2
            variants={fadeLeft}
            custom={1}
            className="font-display font-extrabold text-3xl md:text-4xl lg:text-5xl leading-[1.1] tracking-tight mb-4"
          >
            <span className="text-foreground">Kenapa </span>
            <span className="gradient-text">Bintang Uli</span>
            <span className="text-foreground">?</span>
          </motion.h2>

          <motion.p
            variants={fadeLeft}
            custom={2}
            className="text-muted text-sm md:text-base leading-relaxed"
          >
            Bukan cuma bengkel biasa. Ini alasan kenapa customer keep coming
            back — quality, honesty, dan speed yang konsisten.
          </motion.p>
        </motion.div>

        {/* Bento Grid */}
        <motion.div
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4"
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-50px" }}
          variants={stagger}
        >
          {keunggulanData.map((item, index) => {
            const Icon = item.icon;
            const isWide = bentoSpanIndices.has(index);

            return (
              <motion.div
                key={index}
                variants={scaleIn}
                custom={index}
                className={`
                  group glass-card gradient-border rounded-2xl p-6 md:p-7
                  ${isWide ? "lg:col-span-2" : ""}
                `}
              >
                <div className={`flex ${isWide ? "flex-row items-start gap-6" : "flex-col gap-5"}`}>
                  {/* Icon with glow ring */}
                  <div
                    className={`
                      flex items-center justify-center rounded-xl shrink-0
                      w-12 h-12 bg-gradient-to-br ${item.accentColor}
                      transition-all duration-300 group-hover:shadow-[0_0_20px_rgba(59,130,246,0.15)]
                    `}
                  >
                    <Icon
                      className="w-5 h-5 text-primary transition-colors duration-300 group-hover:text-accent"
                      strokeWidth={1.5}
                    />
                  </div>

                  <div className="flex-1">
                    <h3 className="font-display font-bold text-base text-foreground mb-2">
                      {item.titleModern}
                    </h3>
                    <p className="text-muted text-sm leading-relaxed">
                      {item.descModern}
                    </p>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </motion.div>
      </div>
    </section>
  );
}

/* ═══════════════════════════════════════════
   KEUNGGULAN SECTION — KLASIK
   Clean uniform grid, warm cards
   ═══════════════════════════════════════════ */
function KeunggulanKlasik() {
  return (
    <section id="keunggulan" className="relative py-16 md:py-24">
      <div className="absolute inset-0 bg-surface-hover/40" />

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
            <span className="text-primary">Bintang Uli Motor</span>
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

        {/* Cards Grid */}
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
                className="group bg-surface border-2 border-border hover:border-primary/40 rounded-2xl p-7 shadow-sm hover:shadow-lg transition-all duration-300"
              >
                <div className="flex items-center justify-center w-14 h-14 rounded-xl bg-primary-light border-2 border-primary/15 mb-5 group-hover:bg-primary/10 transition-colors duration-300">
                  <Icon className="w-7 h-7 text-primary" strokeWidth={2} />
                </div>
                <h3 className="font-display font-bold text-xl text-foreground mb-3">
                  {item.titleKlasik}
                </h3>
                <p className="text-muted text-base leading-relaxed">
                  {item.descKlasik}
                </p>
              </motion.div>
            );
          })}
        </motion.div>
      </div>
    </section>
  );
}

/* ═══════════════════════════════════════════
   CTA BANNER — MODERN
   Full-width gradient, floating orbs, bold text
   ═══════════════════════════════════════════ */
function CtaModern() {
  return (
    <section id="cta-banner" className="relative py-20 md:py-28 overflow-hidden">
      {/* Gradient background */}
      <div className="absolute inset-0 bg-gradient-to-br from-primary/[0.06] via-bg to-accent/[0.04]" />

      {/* Floating orbs */}
      <motion.div
        className="absolute top-10 right-[15%] w-72 h-72 rounded-full pointer-events-none"
        style={{
          background:
            "radial-gradient(circle, rgba(59,130,246,0.12) 0%, transparent 60%)",
        }}
        animate={{
          y: [0, -20, 10, 0],
          x: [0, 10, -10, 0],
        }}
        transition={{ duration: 10, repeat: Infinity, ease: "easeInOut" }}
      />
      <motion.div
        className="absolute bottom-10 left-[10%] w-56 h-56 rounded-full pointer-events-none"
        style={{
          background:
            "radial-gradient(circle, rgba(249,115,22,0.08) 0%, transparent 60%)",
        }}
        animate={{
          y: [0, 15, -10, 0],
          x: [0, -15, 10, 0],
        }}
        transition={{ duration: 13, repeat: Infinity, ease: "easeInOut" }}
      />

      <div className="relative max-w-5xl mx-auto px-6 md:px-10 text-center">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-60px" }}
          transition={{ duration: 0.7, ease: [0.25, 0.46, 0.45, 0.94] }}
          className="flex flex-col items-center gap-6"
        >
          <h2 className="font-display font-extrabold text-3xl md:text-4xl lg:text-5xl leading-[1.1] tracking-tight">
            <span className="text-foreground">Motor Bermasalah?</span>
            <br />
            <span className="gradient-text">Kita Handle.</span>
          </h2>

          <p className="max-w-xl text-muted text-sm md:text-base leading-relaxed">
            Booking online, pilih jadwal, datang, selesai. Sesimpel itu.
            Mekanik profesional siap menangani motor kamu.
          </p>

          <div className="flex flex-col sm:flex-row items-center gap-4 mt-2">
            <Link
              href="/booking"
              id="cta-banner-booking"
              className="shimmer-btn group inline-flex items-center gap-2.5 px-8 py-4 bg-primary text-white font-semibold rounded-xl hover:bg-primary-hover hover:shadow-[0_0_30px_rgba(59,130,246,0.3)] transition-all duration-300 text-sm"
            >
              <Wrench className="w-4 h-4" />
              Booking Sekarang
              <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
            </Link>

            <Link
              href="tel:+6281234567890"
              id="cta-banner-call"
              className="inline-flex items-center gap-2 text-secondary hover:text-primary transition-colors duration-300 text-sm font-medium"
            >
              <Phone className="w-4 h-4" />
              Hubungi Langsung
            </Link>
          </div>
        </motion.div>
      </div>
    </section>
  );
}

/* ═══════════════════════════════════════════
   CTA BANNER — KLASIK
   Warm gradient card, large buttons
   ═══════════════════════════════════════════ */
function CtaKlasik() {
  return (
    <section id="cta-banner" className="py-14 md:py-20">
      <div className="max-w-5xl mx-auto px-6 md:px-10">
        <motion.div
          className="relative overflow-hidden rounded-3xl p-10 md:p-14 lg:p-16 bg-gradient-to-br from-primary-light via-surface to-primary-light border-2 border-primary/20"
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-60px" }}
          transition={{ duration: 0.7, ease: [0.25, 0.46, 0.45, 0.94] }}
        >
          <div className="flex flex-col lg:flex-row items-center gap-10 lg:gap-14">
            {/* Text */}
            <div className="flex-1 text-center lg:text-left">
              <h2 className="font-display font-bold text-3xl md:text-4xl leading-tight mb-4">
                Motornya Sudah Waktunya
                <br />
                <span className="text-primary">Diservice?</span>
              </h2>
              <p className="text-muted text-base md:text-lg leading-relaxed">
                Jangan ditunda-tunda. Booking jadwal service sekarang dan
                nikmati layanan terbaik dari kami.
              </p>
            </div>

            {/* Buttons */}
            <div className="flex flex-col sm:flex-row items-center gap-4">
              <Link
                href="/booking"
                id="cta-banner-booking"
                className="group inline-flex items-center gap-2.5 px-9 py-4.5 bg-primary text-white font-bold rounded-xl shadow-lg hover:bg-primary-hover hover:shadow-xl transition-all duration-300 text-lg"
              >
                <Wrench className="w-5 h-5" />
                Booking Service
                <ChevronRight className="w-5 h-5 transition-transform group-hover:translate-x-1" />
              </Link>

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
   Renders completely different layouts per theme
   ═══════════════════════════════════════════ */
export default function Home() {
  const { theme } = useTheme();
  const isModern = theme === "modern";

  return (
    <div>
      {isModern ? <HeroModern /> : <HeroKlasik />}
      {isModern ? <KeunggulanModern /> : <KeunggulanKlasik />}
      {isModern ? <CtaModern /> : <CtaKlasik />}
    </div>
  );
}
