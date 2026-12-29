"use client";

import React, { useState, useEffect } from "react";
import { usePathname } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  AlertTriangle,
  Phone,
  Send,
  X,
  Navigation,
  Loader2,
  CheckCircle2,
  ShieldAlert,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";

const BENGKEL_WA = process.env.NEXT_PUBLIC_WHATSAPP_BENGKEL || "6281234567890";
const BENGKEL_PHONE = "0812-3456-7890";

export default function EmergencySOSModal() {
  const pathname = usePathname();
  const { user } = useAuth();

  const [isOpen, setIsOpen] = useState(false);
  const [motorcycle, setMotorcycle] = useState("");
  const [issue, setIssue] = useState("Mesin Mati Mendadak / Mogok");
  const [customLocation, setCustomLocation] = useState("");
  const [gpsLocation, setGpsLocation] = useState<{
    lat: number;
    lng: number;
    accuracy?: number;
  } | null>(null);
  const [isDetectingLocation, setIsDetectingLocation] = useState(false);
  const [locationError, setLocationError] = useState("");

  // Jangan tampilkan tombol darurat di halaman internal staf ATAU saat sedang login sebagai Admin/Kasir
  const isInternalDashboard =
    pathname?.startsWith("/dashboard") ||
    user?.role === "admin" ||
    user?.role === "cashier";

  // Lock body scroll saat modal aktif agar hemat resource & tidak loncat
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [isOpen]);

  if (isInternalDashboard) {
    return null;
  }

  const quickIssues = [
    "Mesin Mati Mendadak / Mogok",
    "Ban Bocor / Pecah di Jalan",
    "Rantai / V-Belt Putus",
    "Rem Blong / Macet",
    "Aki Drop / Kelistrikan Mati",
  ];

  const handleGetLocation = () => {
    if (!navigator.geolocation) {
      setLocationError("Browser HP Anda tidak mendukung pendeteksi GPS.");
      return;
    }

    setIsDetectingLocation(true);
    setLocationError("");

    navigator.geolocation.getCurrentPosition(
      (position) => {
        setGpsLocation({
          lat: position.coords.latitude,
          lng: position.coords.longitude,
          accuracy: Math.round(position.coords.accuracy),
        });
        setIsDetectingLocation(false);
      },
      (error) => {
        setIsDetectingLocation(false);
        if (error.code === error.PERMISSION_DENIED) {
          setLocationError("Izin lokasi ditolak. Silakan ketik patokan lokasi Anda di bawah.");
        } else {
          setLocationError("Gagal mendeteksi lokasi GPS. Tulis patokan lokasi secara manual.");
        }
      },
      { enableHighAccuracy: true, timeout: 8000, maximumAge: 30000 }
    );
  };

  const handleSendSOS = () => {
    let mapsUrl = "";
    if (gpsLocation) {
      mapsUrl = `https://maps.google.com/?q=${gpsLocation.lat},${gpsLocation.lng}`;
    }

    const message = `🚨 *PANGGILAN DARURAT — MOTOR MOGOK DI JALAN*
Bengkel Bintang Uli Motor

Halo Bengkel, motor saya mengalami kendala darurat di jalan dan butuh pertolongan segera:
• *Kendala:* ${issue}
• *Tipe Motor:* ${motorcycle ? motorcycle : "Belum disebutkan"}
• *Patokan Lokasi:* ${customLocation ? customLocation : "Sesuai titik koordinat GPS"}
${mapsUrl ? `• *Titik Google Maps:* ${mapsUrl} (Akurasi: ±${gpsLocation?.accuracy || 10}m)` : "• *Lokasi GPS:* Belum terdeteksi, mohon hubungi saya"}

Mohon bantuan mekanik atau mobil jemputan bengkel ke lokasi saya secepatnya. Terima kasih!`;

    const encoded = encodeURIComponent(message);
    window.open(`https://wa.me/${BENGKEL_WA}?text=${encoded}`, "_blank");
    setIsOpen(false);
  };

  return (
    <>
      {/* ── Floating SOS Button (GPU Accelerated & Smooth) ── */}
      <div className="fixed bottom-24 sm:bottom-6 left-4 sm:left-6 z-40 transform-gpu">
        <button
          type="button"
          onClick={() => setIsOpen(true)}
          className="group flex items-center gap-2 shadow-xl transition-transform duration-200 active:scale-95 cursor-pointer will-change-transform bg-[#B91C1C] hover:bg-[#991B1B] text-[#FAFAF8] px-4 py-3 rounded-2xl border-2 border-[#FFF3D6]/90 shadow-[0_8px_24px_rgba(185,28,28,0.28)] font-bold"
          id="btn-floating-sos"
        >
          {/* Static Glowing Indicator tanpa CPU Ping */}
          <span className="flex h-2.5 w-2.5 rounded-full bg-amber-300 shadow-[0_0_8px_#fde047]" />
          <ShieldAlert className="w-4 h-4 sm:w-5 sm:h-5 text-white transition-transform group-hover:scale-110" />
          <span className="font-display font-extrabold tracking-wide uppercase text-xs">
            Bantuan Mogok
          </span>
        </button>
      </div>

      {/* ── SOS Modal Window (Ringan, Halus, Anti-Ngeframe) ── */}
      <AnimatePresence>
        {isOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            {/* Warm Charcoal Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              onClick={() => setIsOpen(false)}
              className="absolute inset-0 bg-[#1F1B16]/65 will-change-opacity"
            />

            {/* Modal Card (Warm Automotive Showroom Theme) */}
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 8 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 8 }}
              transition={{ duration: 0.15, ease: "easeOut" }}
              className="relative z-10 w-full max-w-lg rounded-3xl overflow-hidden shadow-2xl transform-gpu will-change-transform bg-surface border-2 border-red-600/80 text-foreground"
            >
              {/* Header */}
              <div className="bg-gradient-to-r from-[#B91C1C] to-[#C4581A] px-6 py-4 text-white flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-white/20 flex items-center justify-center">
                    <AlertTriangle className="w-5 h-5 text-amber-200" />
                  </div>
                  <div>
                    <h3 className="font-display font-black text-lg md:text-xl tracking-tight leading-tight">
                      Layanan Darurat Bengkel
                    </h3>
                    <p className="text-xs text-amber-100 font-medium">
                      Motor mogok di jalan? Kami siap jemput &amp; kirim mekanik!
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  className="w-8 h-8 rounded-full bg-white/15 hover:bg-white/25 flex items-center justify-center transition-colors cursor-pointer"
                >
                  <X className="w-4 h-4 text-white" />
                </button>
              </div>

              {/* Form Body */}
              <div className="p-5 md:p-6 space-y-4 max-h-[75vh] overflow-y-auto">
                {/* 1. Pilih Kendala */}
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider mb-2 text-muted">
                    1. Apa Masalah Utama Motor Anda?
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {quickIssues.map((item) => (
                      <button
                        key={item}
                        type="button"
                        onClick={() => setIssue(item)}
                        className={`px-3 py-2.5 rounded-xl text-xs md:text-sm font-semibold text-left transition-colors cursor-pointer border ${
                          issue === item
                            ? "bg-[#B91C1C] text-white border-[#B91C1C] shadow-sm"
                            : "bg-surface-hover text-foreground border-border hover:border-primary"
                        }`}
                      >
                        {item}
                      </button>
                    ))}
                  </div>
                </div>

                {/* 2. Tipe Motor */}
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider mb-1.5 text-muted">
                    2. Jenis / Tipe Motor Anda
                  </label>
                  <input
                    type="text"
                    value={motorcycle}
                    onChange={(e) => setMotorcycle(e.target.value)}
                    placeholder="Contoh: Honda Beat 2021 / Yamaha NMAX"
                    className="classic-input"
                  />
                </div>

                {/* 3. Lokasi GPS / Patokan */}
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider mb-1.5 text-muted">
                    3. Dimana Titik Lokasi Anda Berhenti?
                  </label>

                  {/* Tombol Deteksi GPS */}
                  <div className="mb-2">
                    <button
                      type="button"
                      onClick={handleGetLocation}
                      disabled={isDetectingLocation}
                      className={`w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl text-xs md:text-sm font-bold transition-all cursor-pointer border ${
                        gpsLocation
                          ? "bg-emerald-50 border-emerald-400 text-emerald-800"
                          : "bg-amber-50/70 hover:bg-amber-50 border-dashed border-accent/60 text-accent"
                      }`}
                    >
                      {isDetectingLocation ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin" />
                          Mendeteksi Titik GPS Handphone...
                        </>
                      ) : gpsLocation ? (
                        <>
                          <CheckCircle2 className="w-4 h-4 text-emerald-700" />
                          GPS Terdeteksi (Akurasi ±{gpsLocation.accuracy}m)
                        </>
                      ) : (
                        <>
                          <Navigation className="w-4 h-4 text-accent" />
                          Klik untuk Deteksi Titik GPS Otomatis
                        </>
                      )}
                    </button>
                    {locationError && (
                      <p className="text-red-700 text-xs mt-1 font-medium">{locationError}</p>
                    )}
                  </div>

                  {/* Patokan Tambahan */}
                  <input
                    type="text"
                    value={customLocation}
                    onChange={(e) => setCustomLocation(e.target.value)}
                    placeholder="Patokan lokasi (contoh: Depan Alfamart jalan raya KM 5)"
                    className="classic-input"
                  />
                </div>

                {/* Direct Action Buttons */}
                <div className="pt-2 space-y-2">
                  <button
                    type="button"
                    onClick={handleSendSOS}
                    className="w-full flex items-center justify-center gap-2 py-3.5 px-6 rounded-2xl bg-[#2E5A3A] hover:bg-[#24472E] text-white font-extrabold text-sm md:text-base shadow-md transition-transform active:scale-98 cursor-pointer"
                  >
                    <Send className="w-4 h-4" />
                    Kirim SOS via WhatsApp Sekarang
                  </button>

                  <a
                    href={`tel:${BENGKEL_PHONE.replace(/-/g, "")}`}
                    className="w-full flex items-center justify-center gap-2 py-2.5 px-6 rounded-2xl text-xs md:text-sm font-bold border border-border bg-surface-hover hover:bg-primary-light text-foreground transition-colors"
                  >
                    <Phone className="w-4 h-4 text-primary" />
                    Telepon Langsung: {BENGKEL_PHONE}
                  </a>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
