"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  MapPin,
  Clock,
  Phone,
  Navigation,
  ExternalLink,
  Star,
  CheckCircle,
  ShieldCheck,
  Wrench,
  Bike,
  MessageCircle,
  AlertTriangle,
  Sparkles,
  Layers,
  Calendar,
  Package,
} from "lucide-react";

const GOOGLE_MAPS_URL = "https://maps.app.goo.gl/xMiqfe6F6VUgG3bEA";
const LATITUDE = 2.2902028;
const LONGITUDE = 98.8772346;

export default function WorkshopMap() {
  const [userRole, setUserRole] = useState<string>("guest");
  const [userName, setUserName] = useState<string>("");
  const [mapType, setMapType] = useState<"roadmap" | "satellite">("roadmap");
  const [isOpenNow, setIsOpenNow] = useState<boolean>(true);

  // Check real business operating hours (Senin - Sabtu: 08:00 - 17:00 WIB, Minggu Tutup)
  useEffect(() => {
    const checkOperatingHours = () => {
      // Create date object in Asia/Jakarta timezone
      const now = new Date();
      const options: Intl.DateTimeFormatOptions = {
        timeZone: "Asia/Jakarta",
        hour: "numeric",
        weekday: "short",
      };
      const formatter = new Intl.DateTimeFormat("en-US", options);
      const parts = formatter.formatToParts(now);

      const weekdayPart = parts.find((p) => p.type === "weekday")?.value || "";
      const hourPart = parseInt(parts.find((p) => p.type === "hour")?.value || "10", 10);

      const isSunday = weekdayPart.toLowerCase().startsWith("sun");
      const isWithinHours = hourPart >= 8 && hourPart < 17;

      setIsOpenNow(!isSunday && isWithinHours);
    };

    checkOperatingHours();
  }, []);

  // Fetch current session role for adaptive visit features
  useEffect(() => {
    fetch("/api/auth/session")
      .then((res) => res.json())
      .then((data) => {
        if (data.user) {
          setUserRole(data.user.role || "buyer");
          setUserName(data.user.name || "");
        }
      })
      .catch(() => {
        setUserRole("guest");
      });
  }, []);

  const waNumber = process.env.NEXT_PUBLIC_WHATSAPP_BENGKEL || "6281234567890";
  const waQueueMessage = encodeURIComponent(
    `Halo Bengkel Bintang Uli Motor, saya mau tanya apakah antrean servis di bengkel hari ini sedang ramai atau longgar? Saya berencana mau berkunjung. Terima kasih.`
  );

  return (
    <section id="lokasi-bengkel" className="relative py-16 md:py-24 bg-surface">
      <div className="max-w-7xl mx-auto px-6 md:px-10 lg:px-16">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-12 md:mb-16">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-xs font-bold bg-primary-light text-primary border border-primary/20 mb-3">
            <MapPin className="w-4 h-4 text-primary" />
            Lokasi Fisik Terverifikasi
          </div>
          <h2 className="text-3xl md:text-4xl lg:text-5xl font-black text-foreground font-display tracking-tight">
            Kunjungi Bengkel <span className="hero-gold-text">Bintang Uli Motor</span>
          </h2>
          <p className="text-muted text-base md:text-lg mt-3 leading-relaxed">
            Temukan bengkel kami dengan mudah melalui navigasi resmi Google Maps.
            Kami siap melayani kebutuhan servis rutin, perbaikan motor, dan pembelian suku cadang asli.
          </p>
        </div>

        {/* Main Grid: Business Profile Card + Interactive Google Map */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          {/* ── Left Column: Business Profile Card (5 Cols) ── */}
          <div className="lg:col-span-5 flex flex-col justify-between classic-card p-6 md:p-8 border-2 border-border shadow-md">
            <div className="space-y-6">
              {/* Official Store Title & Google Verified Badge */}
              <div>
                <div className="flex items-center justify-between gap-2 mb-2">
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold bg-blue-50 text-blue-700 border border-blue-200">
                    <ShieldCheck className="w-3.5 h-3.5 text-blue-600" />
                    Terdaftar di Google Bisnisku
                  </span>

                  {/* Status Buka / Tutup Dinamis */}
                  <span
                    className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-black ${
                      isOpenNow
                        ? "bg-emerald-50 text-emerald-700 border border-emerald-300"
                        : "bg-amber-50 text-amber-800 border border-amber-300"
                    }`}
                  >
                    <span
                      className={`w-2 h-2 rounded-full ${
                        isOpenNow ? "bg-emerald-500 animate-pulse" : "bg-amber-500"
                      }`}
                    />
                    {isOpenNow ? "Buka Sekarang" : "Tutup Sementara"}
                  </span>
                </div>

                <h3 className="text-2xl md:text-3xl font-black text-foreground font-display">
                  Bintang Uli Motor
                </h3>
                <p className="text-xs text-muted mt-1 font-medium">
                  Bengkel Servis Motor & Toko Onderdil Terpercaya
                </p>

                {/* Rating Bintang */}
                <div className="flex items-center gap-2 mt-3">
                  <div className="flex items-center gap-0.5 text-amber-500">
                    {[1, 2, 3, 4, 5].map((s) => (
                      <Star key={s} className="w-4 h-4 fill-amber-400 text-amber-400" />
                    ))}
                  </div>
                  <span className="text-xs font-bold text-foreground">5.0</span>
                  <span className="text-xs text-muted font-medium">
                    (Ulasan Pelanggan Terverifikasi Google)
                  </span>
                </div>
              </div>

              {/* Fasilitas Bengkel Nyata */}
              <div className="p-4 rounded-2xl bg-surface-hover/80 border border-border space-y-2.5 text-xs">
                <span className="font-extrabold text-foreground uppercase tracking-wider block text-[11px]">
                  Fasilitas Bengkel Kami:
                </span>
                <div className="grid grid-cols-2 gap-2 text-foreground font-medium">
                  <span className="flex items-center gap-1.5">
                    <CheckCircle className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                    3 Lift Pit Hidrolik
                  </span>
                  <span className="flex items-center gap-1.5">
                    <CheckCircle className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                    Ruang Tunggu Teduh
                  </span>
                  <span className="flex items-center gap-1.5">
                    <CheckCircle className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                    Oli & Part Asli Dealer
                  </span>
                  <span className="flex items-center gap-1.5">
                    <CheckCircle className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                    Bayar Tunai & QRIS
                  </span>
                </div>
              </div>

              {/* Rincian Operasional & Alamat */}
              <div className="space-y-3 text-xs">
                <div className="flex items-start gap-2.5 text-muted">
                  <Clock className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                  <div>
                    <span className="font-bold text-foreground block">Jam Operasional:</span>
                    <span>Senin – Sabtu: 08.00 – 17.00 WIB</span>
                    <span className="block text-[11px] text-muted/80">Minggu: Libur (Panggilan Darurat Tersedia)</span>
                  </div>
                </div>

                <div className="flex items-start gap-2.5 text-muted">
                  <MapPin className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                  <div>
                    <span className="font-bold text-foreground block">Lokasi Bengkel:</span>
                    <span className="leading-relaxed">
                      Bintang Uli Motor, Sumatera Utara (Kawasan Danau Toba / Porsea)
                    </span>
                  </div>
                </div>

                <div className="flex items-start gap-2.5 text-muted">
                  <Phone className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                  <div>
                    <span className="font-bold text-foreground block">Kontak WhatsApp Bengkel:</span>
                    <span className="font-mono text-foreground font-semibold">
                      +{waNumber.slice(0, 2)} {waNumber.slice(2, 5)}-{waNumber.slice(5, 9)}-{waNumber.slice(9)}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* ── Role-Adaptive Visit Actions ── */}
            <div className="mt-6 pt-5 border-t border-border space-y-2.5">
              <span className="text-[11px] font-bold text-muted uppercase tracking-wider block">
                {userRole === "admin"
                  ? "Fitur Pemilik Bengkel:"
                  : userRole === "cashier"
                  ? "Fitur Kasir Meja Depan:"
                  : userRole === "worker"
                  ? "Fitur Teknisi / Mekanik:"
                  : userRole === "buyer"
                  ? `Halo, ${userName || "Pelanggan Setia"} — Mau ke Bengkel?`
                  : "Rencana Berkunjung ke Bengkel?"}
              </span>

              {/* Aksi untuk Calon Pelanggan / Tamu (Guest) */}
              {userRole === "guest" && (
                <div className="space-y-2">
                  <a
                    href={GOOGLE_MAPS_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-primary w-full inline-flex items-center justify-center gap-2 py-3 text-sm font-bold shadow-md"
                    id="maps-navigate-guest"
                  >
                    <Navigation className="w-4 h-4" />
                    Buka Rute di Aplikasi Google Maps
                    <ExternalLink className="w-3.5 h-3.5 opacity-80" />
                  </a>

                  <div className="grid grid-cols-2 gap-2">
                    <a
                      href={`https://wa.me/${waNumber}?text=${waQueueMessage}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn-secondary text-xs py-2 px-3 inline-flex items-center justify-center gap-1.5 text-emerald-700 hover:bg-emerald-50 border-emerald-300 font-semibold"
                    >
                      <MessageCircle className="w-3.5 h-3.5 text-emerald-600" />
                      Tanya Antrean via WA
                    </a>

                    <Link
                      href="/booking"
                      className="btn-secondary text-xs py-2 px-3 inline-flex items-center justify-center gap-1.5 text-primary font-semibold"
                    >
                      <Calendar className="w-3.5 h-3.5" />
                      Booking Servis Dulu
                    </Link>
                  </div>
                </div>
              )}

              {/* Aksi untuk Pelanggan Terdaftar (Buyer) */}
              {userRole === "buyer" && (
                <div className="space-y-2">
                  <a
                    href={GOOGLE_MAPS_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-primary w-full inline-flex items-center justify-center gap-2 py-3 text-sm font-bold shadow-md"
                    id="maps-navigate-buyer"
                  >
                    <Navigation className="w-4 h-4" />
                    Mulai Navigasi ke Bengkel
                    <ExternalLink className="w-3.5 h-3.5 opacity-80" />
                  </a>

                  <div className="grid grid-cols-2 gap-2">
                    <Link
                      href="/booking"
                      className="btn-secondary text-xs py-2 px-3 inline-flex items-center justify-center gap-1.5 font-bold"
                    >
                      <Wrench className="w-3.5 h-3.5 text-primary" />
                      Jadwalkan Servis
                    </Link>

                    <Link
                      href="/account/orders"
                      className="btn-secondary text-xs py-2 px-3 inline-flex items-center justify-center gap-1.5 font-bold"
                    >
                      <Package className="w-3.5 h-3.5 text-primary" />
                      Cek Pesanan Diambil
                    </Link>
                  </div>
                </div>
              )}

              {/* Aksi untuk Mekanik (Worker) */}
              {userRole === "worker" && (
                <div className="space-y-2">
                  <a
                    href={GOOGLE_MAPS_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-secondary w-full inline-flex items-center justify-center gap-2 py-2.5 text-xs font-bold"
                  >
                    <Navigation className="w-4 h-4 text-primary" />
                    Patokan Rute Titik Bengkel (Jemput Servis)
                  </a>

                  <Link
                    href="/dashboard/worker"
                    className="btn-primary w-full inline-flex items-center justify-center gap-2 py-2.5 text-xs font-bold"
                  >
                    <Wrench className="w-4 h-4" />
                    Buka Monitor Lift Hidrolik Mekanik
                  </Link>
                </div>
              )}

              {/* Aksi untuk Kasir Meja Depan (Cashier) */}
              {userRole === "cashier" && (
                <div className="space-y-2">
                  <a
                    href={GOOGLE_MAPS_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-secondary w-full inline-flex items-center justify-center gap-2 py-2.5 text-xs font-bold"
                  >
                    <ExternalLink className="w-4 h-4 text-primary" />
                    Lihat Pin Lokasi Bengkel di Maps
                  </a>

                  <Link
                    href="/dashboard/cashier"
                    className="btn-primary w-full inline-flex items-center justify-center gap-2 py-2.5 text-xs font-bold"
                  >
                    <ShieldCheck className="w-4 h-4" />
                    Buka Panel Kasir Meja Depan
                  </Link>
                </div>
              )}

              {/* Aksi untuk Admin / Pemilik Bapak (Admin) */}
              {userRole === "admin" && (
                <div className="space-y-2">
                  <a
                    href={GOOGLE_MAPS_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-secondary w-full inline-flex items-center justify-center gap-2 py-2.5 text-xs font-bold"
                  >
                    <ExternalLink className="w-4 h-4 text-primary" />
                    Lihat Profil Bisnis di Google Maps
                  </a>

                  <Link
                    href="/dashboard/admin"
                    className="btn-primary w-full inline-flex items-center justify-center gap-2 py-2.5 text-xs font-bold"
                  >
                    <ShieldCheck className="w-4 h-4" />
                    Buka Control Center Admin
                  </Link>
                </div>
              )}
            </div>
          </div>

          {/* ── Right Column: Interactive Map Display (7 Cols) ── */}
          <div className="lg:col-span-7 flex flex-col classic-card overflow-hidden border-2 border-border shadow-md">
            {/* Map Top Bar */}
            <div className="p-4 bg-surface-hover/80 border-b border-border flex items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-full bg-red-500 animate-pulse" />
                <span className="text-xs font-extrabold text-foreground font-mono">
                  PIN LOKASI: 2.2902° N, 98.8772° E
                </span>
              </div>

              {/* Mode Toggle */}
              <div className="flex items-center gap-1 bg-surface p-1 rounded-xl border border-border">
                <button
                  onClick={() => setMapType("roadmap")}
                  className={`px-3 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                    mapType === "roadmap"
                      ? "bg-primary text-white shadow-xs"
                      : "text-muted hover:text-foreground"
                  }`}
                >
                  Peta Jalan
                </button>
                <button
                  onClick={() => setMapType("satellite")}
                  className={`px-3 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                    mapType === "satellite"
                      ? "bg-primary text-white shadow-xs"
                      : "text-muted hover:text-foreground"
                  }`}
                >
                  Satelit
                </button>
              </div>
            </div>

            {/* Embedded Responsive Map */}
            <div className="relative w-full h-[400px] md:h-[480px] bg-surface-hover">
              <iframe
                title="Peta Lokasi Bengkel Bintang Uli Motor"
                src={`https://maps.google.com/maps?q=${LATITUDE},${LONGITUDE}&hl=id&z=16&t=${
                  mapType === "satellite" ? "k" : "m"
                }&output=embed`}
                width="100%"
                height="100%"
                style={{ border: 0 }}
                allowFullScreen={false}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                className="w-full h-full filter contrast-[1.02]"
              />

              {/* Floating Quick Action Overlay on Map */}
              <div className="absolute bottom-4 right-4 z-10 flex items-center gap-2">
                <a
                  href={GOOGLE_MAPS_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-4 py-2.5 rounded-xl bg-foreground text-background text-xs font-bold shadow-xl hover:bg-foreground/90 transition-all flex items-center gap-2"
                >
                  <Navigation className="w-3.5 h-3.5 text-primary" />
                  Buka Rute Google Maps
                  <ExternalLink className="w-3 h-3 opacity-70" />
                </a>
              </div>
            </div>

            {/* Map Bottom Bar Notice */}
            <div className="p-3.5 bg-surface text-center border-t border-border text-xs text-muted">
              📍 Titik koordinat resmi terhubung langsung ke Google Maps & GPS smartphone Anda.
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
