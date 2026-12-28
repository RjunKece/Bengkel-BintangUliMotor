"use client";

import React, { useState, useCallback, useMemo, useEffect, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  User,
  Phone,
  MapPin,
  Bike,
  Wrench,
  CalendarDays,
  FileText,
  AlertCircle,
  CheckCircle,
  Clock,
  ArrowRight,
  ChevronRight,
  Building2,
  Truck,
  Zap,
  Timer,
  Shield,
  Package,
  Hash,
  RotateCcw,
  Play,
  CircleDot,
  Loader2,
  AlertTriangle,
  Receipt,
  ShoppingBag,
  Info,
  Send,
} from "lucide-react";
import ServiceCalculator from "@/components/ServiceCalculator";
import { useTheme } from "@/context/ThemeContext";
import { serviceTypes } from "@/data/services";
import { formatRupiah } from "@/data/spareparts";
import {
  brands,
  motorcycles,
  type Brand,
  type Transmission,
  type Motorcycle,
} from "@/data/motorcycles";

/* ─── Animation ───────────────────────────── */
const fadeUp = {
  hidden: { opacity: 0, y: 30 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: {
      delay: i * 0.08,
      type: "spring" as const,
      stiffness: 280,
      damping: 24,
    },
  }),
} as const;

const stagger = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.08, delayChildren: 0.05 } },
};

/* ─── Types ───────────────────────────────── */
type HandlingMethod = "self" | "pickup" | "";
type UrgencyLevel = "santai" | "standar" | "darurat" | "";
type TicketStatus = "pending" | "diterima" | "dikerjakan" | "selesai";
type SparepartInstallOption = "install" | "takeaway";

const INSTALL_FEE = 35000; // Biaya jasa pasang dummy

interface BookingFormData {
  // Section 1: Data Diri
  name: string;
  whatsapp: string;
  address: string;
  // Section 2: Kendaraan & Layanan
  brand: Brand | "";
  transmission: Transmission | "";
  motorcycleId: string;
  selectedServices: string[]; // service IDs
  // Section 3: Metode
  handlingMethod: HandlingMethod;
  // Section 4: Waktu & Urgensi
  date: string;
  urgency: UrgencyLevel;
  notes: string;
  // Section 5: Sparepart install option
  sparepartInstallOption: SparepartInstallOption;
}

interface FormErrors {
  name?: string;
  whatsapp?: string;
  address?: string;
  brand?: string;
  transmission?: string;
  motorcycleId?: string;
  selectedServices?: string;
  handlingMethod?: string;
  date?: string;
  urgency?: string;
}

interface SparepartFromURL {
  id: string;
  name: string;
  brand: string;
  price: number;
  category: string;
}

interface TicketData {
  ticketId: string;
  formData: BookingFormData;
  motorcycleName: string;
  sparepartInfo: SparepartFromURL | null;
  sparepartInstallOption: SparepartInstallOption;
  status: TicketStatus;
  submittedAt: string;
}

const initialForm: BookingFormData = {
  name: "",
  whatsapp: "",
  address: "",
  brand: "",
  transmission: "",
  motorcycleId: "",
  selectedServices: [],
  handlingMethod: "",
  date: "",
  urgency: "",
  notes: "",
  sparepartInstallOption: "install",
};

/* ─── Helpers ─────────────────────────────── */
function getTodayString(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

function generateTicketId(): string {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let result = "BUM-";
  for (let i = 0; i < 6; i++) result += chars.charAt(Math.floor(Math.random() * chars.length));
  return result;
}

function validateForm(data: BookingFormData): FormErrors {
  const errors: FormErrors = {};

  if (!data.name.trim() || data.name.trim().length < 3) {
    errors.name = "Nama minimal 3 karakter";
  }

  const phoneClean = data.whatsapp.replace(/\s|-/g, "");
  if (!phoneClean) {
    errors.whatsapp = "Nomor WhatsApp wajib diisi";
  } else if (!/^(08|628)\d{8,12}$/.test(phoneClean)) {
    errors.whatsapp = "Format nomor tidak valid (contoh: 08123456789)";
  }

  if (!data.address.trim() || data.address.trim().length < 5) {
    errors.address = "Alamat minimal 5 karakter";
  }

  if (!data.brand) errors.brand = "Pilih merek motor";
  if (!data.transmission) errors.transmission = "Pilih transmisi";
  if (!data.motorcycleId) errors.motorcycleId = "Pilih model motor";

  if (data.selectedServices.length === 0) {
    errors.selectedServices = "Pilih minimal 1 jenis layanan";
  }

  if (!data.handlingMethod) {
    errors.handlingMethod = "Pilih metode penanganan";
  }

  if (!data.date) {
    errors.date = "Pilih tanggal service";
  } else {
    const selected = new Date(data.date);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    if (selected < today) errors.date = "Tanggal tidak boleh di masa lalu";
  }

  if (!data.urgency) errors.urgency = "Pilih tingkat urgensi";

  return errors;
}

const statusConfig: Record<TicketStatus, { label: string; icon: typeof Clock; colorModern: string; colorKlasik: string; desc: string }> = {
  pending: {
    label: "Pending",
    icon: Clock,
    colorModern: "text-yellow-400",
    colorKlasik: "text-yellow-600",
    desc: "Menunggu konfirmasi admin bengkel",
  },
  diterima: {
    label: "Diterima",
    icon: CheckCircle,
    colorModern: "text-blue-400",
    colorKlasik: "text-blue-600",
    desc: "Booking telah dikonfirmasi oleh admin",
  },
  dikerjakan: {
    label: "Sedang Dikerjakan",
    icon: Wrench,
    colorModern: "text-orange-400",
    colorKlasik: "text-orange-600",
    desc: "Motor sedang dalam proses pengerjaan",
  },
  selesai: {
    label: "Selesai",
    icon: Shield,
    colorModern: "text-emerald-400",
    colorKlasik: "text-emerald-600",
    desc: "Service selesai — motor siap diambil",
  },
};

const statusOrder: TicketStatus[] = ["pending", "diterima", "dikerjakan", "selesai"];

/* ═══════════════════════════════════════════
   BOOKING PAGE (with Suspense boundary)
   ═══════════════════════════════════════════ */
export default function BookingPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center">
          <Loader2 className="w-8 h-8 text-primary animate-spin" />
        </div>
      }
    >
      <BookingContent />
    </Suspense>
  );
}

/* ═══════════════════════════════════════════
   BOOKING CONTENT
   ═══════════════════════════════════════════ */
function BookingContent() {
  const { theme } = useTheme();
  const isModern = (theme as string) === "modern";
  const searchParams = useSearchParams();

  /* ── Parse URL Params (from Sparepart page) ── */
  const sparepartFromURL: SparepartFromURL | null = useMemo(() => {
    const id = searchParams.get("sparepartId");
    const name = searchParams.get("sparepartName");
    const brand = searchParams.get("sparepartBrand");
    const price = searchParams.get("sparepartPrice");
    const category = searchParams.get("sparepartCategory");
    if (id && name && brand && price && category) {
      return { id, name, brand, price: Number(price), category };
    }
    return null;
  }, [searchParams]);

  const urlBrand = searchParams.get("brand") as Brand | null;
  const urlTransmission = searchParams.get("transmission") as Transmission | null;
  const urlMotorcycleId = searchParams.get("motorcycleId");

  /* ── Form State ── */
  const [form, setForm] = useState<BookingFormData>(() => {
    const base = { ...initialForm };
    if (urlBrand) base.brand = urlBrand;
    if (urlTransmission) base.transmission = urlTransmission;
    if (urlMotorcycleId) base.motorcycleId = urlMotorcycleId;
    return base;
  });
  const [errors, setErrors] = useState<FormErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  /* ── Ticket State ── */
  const [ticket, setTicket] = useState<TicketData | null>(null);

  /* ── Auto-fill from URL on mount ── */
  useEffect(() => {
    if (urlBrand || urlTransmission || urlMotorcycleId) {
      setForm((prev) => ({
        ...prev,
        brand: urlBrand || prev.brand,
        transmission: urlTransmission || prev.transmission,
        motorcycleId: urlMotorcycleId || prev.motorcycleId,
      }));
    }
  }, [urlBrand, urlTransmission, urlMotorcycleId]);

  /* ── Derived motorcycle lists ── */
  const filteredTransmissions = useMemo((): Transmission[] => {
    if (!form.brand) return [];
    const available = motorcycles.filter((m) => m.brand === form.brand);
    return Array.from(new Set(available.map((m) => m.transmission)));
  }, [form.brand]);

  const filteredMotorcycles = useMemo((): Motorcycle[] => {
    if (!form.brand || !form.transmission) return [];
    return motorcycles.filter(
      (m) => m.brand === form.brand && m.transmission === form.transmission
    );
  }, [form.brand, form.transmission]);

  const selectedMotorcycle = useMemo(() => {
    return motorcycles.find((m) => m.id === form.motorcycleId) || null;
  }, [form.motorcycleId]);

  /* ── Handlers ── */
  const updateField = useCallback(
    <K extends keyof BookingFormData>(field: K, value: BookingFormData[K]) => {
      setForm((prev) => {
        const next = { ...prev, [field]: value };
        // Reset dependent fields
        if (field === "brand") {
          next.transmission = "";
          next.motorcycleId = "";
        } else if (field === "transmission") {
          next.motorcycleId = "";
        }
        return next;
      });
      if (errors[field as keyof FormErrors]) {
        setErrors((prev) => {
          const next = { ...prev };
          delete next[field as keyof FormErrors];
          return next;
        });
      }
    },
    [errors]
  );

  const toggleService = useCallback(
    (serviceId: string) => {
      setForm((prev) => {
        const current = prev.selectedServices;
        const updated = current.includes(serviceId)
          ? current.filter((id) => id !== serviceId)
          : [...current, serviceId];
        return { ...prev, selectedServices: updated };
      });
      if (errors.selectedServices) {
        setErrors((prev) => {
          const next = { ...prev };
          delete next.selectedServices;
          return next;
        });
      }
    },
    [errors]
  );

  const handleSubmit = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault();

      const validationErrors = validateForm(form);
      if (Object.keys(validationErrors).length > 0) {
        setErrors(validationErrors);
        return;
      }

      setIsSubmitting(true);
      await new Promise((resolve) => setTimeout(resolve, 1800));

      const motoName = selectedMotorcycle
        ? `${selectedMotorcycle.brand} ${selectedMotorcycle.name}`
        : form.motorcycleId;

      const ticketData: TicketData = {
        ticketId: generateTicketId(),
        formData: { ...form },
        motorcycleName: motoName,
        sparepartInfo: sparepartFromURL,
        sparepartInstallOption: form.sparepartInstallOption,
        status: "pending",
        submittedAt: new Date().toLocaleString("id-ID", {
          dateStyle: "full",
          timeStyle: "short",
        }),
      };

      setTicket(ticketData);
      setIsSubmitting(false);
    },
    [form, selectedMotorcycle, sparepartFromURL]
  );

  const resetAll = useCallback(() => {
    setTicket(null);
    setForm(initialForm);
    setErrors({});
  }, []);

  /* ── Shared Styles ── */
  const inputClass = (fieldName: keyof FormErrors) =>
    isModern
      ? `futuristic-input ${errors[fieldName] ? "input-error" : ""}`
      : `w-full rounded-xl transition-all duration-200 outline-none bg-surface border-2 ${
            errors[fieldName]
              ? "border-accent"
              : "border-border focus:border-primary/40"
          } pl-12 pr-4 py-3.5 text-base text-foreground placeholder:text-muted/50`;

  const selectClass = (fieldName: keyof FormErrors) =>
    isModern
      ? `futuristic-input-select ${errors[fieldName] ? "input-error" : ""}`
      : `w-full rounded-xl transition-all duration-200 outline-none bg-surface border-2 ${
            errors[fieldName]
              ? "border-accent"
              : "border-border focus:border-primary/40"
          } pl-12 pr-4 py-3.5 text-base text-foreground placeholder:text-muted/50 appearance-none cursor-pointer`;

  const textareaClass = (fieldName?: keyof FormErrors) =>
    isModern
      ? `futuristic-textarea ${fieldName && errors[fieldName] ? "input-error" : ""}`
      : `w-full rounded-xl transition-all duration-200 outline-none resize-none bg-surface border-2 ${
            fieldName && errors[fieldName] ? "border-accent" : "border-border focus:border-primary/40"
          } pl-12 pr-4 py-3.5 text-base text-foreground placeholder:text-muted/50`;

  const labelClass = isModern
    ? "block text-xs font-medium text-muted/70 uppercase tracking-wider mb-2"
    : "block text-sm font-semibold text-foreground mb-2";

  const errorClass = isModern
    ? "text-secondary text-[11px] mt-1.5 flex items-center gap-1"
    : "text-accent text-xs mt-2 flex items-center gap-1 font-medium";

  const sectionTitleClass = isModern
    ? "font-display font-bold text-base text-foreground flex items-center gap-2 mb-5"
    : "font-display font-extrabold text-lg text-foreground flex items-center gap-2.5 mb-5";

  const cardClass = isModern
    ? "modern-glass-container radial-accent rounded-2xl p-6 md:p-7 overflow-hidden"
    : "bg-surface border-2 border-border shadow-sm rounded-2xl p-6 md:p-8";

  /* ═══════════════════════════════════════════
     RENDER: TICKET VIEW (after submission)
     ═══════════════════════════════════════════ */
  if (ticket) {
    return (
      <div className={isModern ? "aurora-bg dot-grid min-h-screen bg-slate-950" : "min-h-screen"}>
        <section className={isModern ? "relative z-10 py-8 md:py-12" : "py-10 md:py-14"}>
          <div className="max-w-3xl mx-auto px-6 md:px-10">
            <AnimatePresence mode="wait">
              <motion.div
                key="ticket-view"
                initial={{ opacity: 0, scale: 0.9, y: 40, filter: "blur(8px)" }}
                animate={{ opacity: 1, scale: 1, y: 0, filter: "blur(0px)" }}
                transition={{ type: "spring", stiffness: 200, damping: 25, delay: 0.1 }}
              >
                <TicketView
                  ticket={ticket}
                  isModern={isModern}
                  onStatusChange={(status) => setTicket((prev) => (prev ? { ...prev, status } : null))}
                  onReset={resetAll}
                  cardClass={cardClass}
                />
              </motion.div>
            </AnimatePresence>
          </div>
        </section>
      </div>
    );
  }

  /* ═══════════════════════════════════════════
     RENDER: BOOKING FORM
     ═══════════════════════════════════════════ */
  return (
    <div className={isModern ? "aurora-bg dot-grid min-h-screen bg-slate-950" : "min-h-screen"}>
      <section className={isModern ? "relative z-10 pb-12 md:pb-16" : "relative pt-10 pb-12 md:pt-14 md:pb-16"}>
        {!isModern && (
          <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-primary/0 via-primary to-primary/0" />
        )}

        <div className="max-w-4xl mx-auto px-6 md:px-10 lg:px-16">
          {/* ── Header ── */}
          <motion.div
            initial="hidden"
            animate="visible"
            variants={stagger}
            className={`mb-8 md:mb-10 ${isModern ? "max-w-2xl" : "max-w-3xl mx-auto text-center"}`}
          >
            <motion.div
              variants={fadeUp}
              custom={0}
              className={`
                inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full font-medium mb-4
                ${
                  isModern
                    ? "bg-accent/8 text-accent border border-accent/15 text-xs tracking-wider uppercase"
                    : "bg-primary-light text-primary border-2 border-primary/20 text-sm"
                }
              `}
            >
              <CalendarDays className={isModern ? "w-3.5 h-3.5" : "w-4 h-4"} />
              {isModern ? "Layanan Bengkel" : "Layanan Servis Bengkel"}
            </motion.div>

            <motion.h1
              variants={fadeUp}
              custom={1}
              className={`
                font-display font-extrabold leading-[1.1] tracking-tight mb-3
                ${isModern ? "text-2xl md:text-3xl lg:text-4xl" : "text-3xl md:text-4xl lg:text-5xl"}
              `}
            >
              {isModern ? (
                <>
                  <span className="text-foreground">Pesan </span>
                  <span className="gradient-text">Layanan Motor</span>
                  <span className="text-foreground"> Kamu</span>
                </>
              ) : (
                <>
                  <span className="text-foreground">Pesan </span>
                  <span className="text-primary">Layanan Bengkel</span>
                </>
              )}
            </motion.h1>

            <motion.p
              variants={fadeUp}
              custom={2}
              className={`leading-relaxed ${isModern ? "text-muted text-sm" : "text-muted text-base md:text-lg"}`}
            >
              {isModern
                ? "Isi form di bawah, pilih jadwal, dan motor kamu akan ditangani mekanik profesional."
                : "Silakan isi form di bawah ini untuk mendaftarkan jadwal service motor Anda."}
            </motion.p>

            {/* Sparepart Banner (if from sparepart page) */}
            {sparepartFromURL && (
              <motion.div
                variants={fadeUp}
                custom={3}
                className={`
                  mt-5 rounded-xl p-4 flex items-center gap-3
                  ${
                    isModern
                      ? "bg-primary/8 border border-primary/20"
                      : "bg-primary-light border-2 border-primary/25"
                  }
                `}
                id="sparepart-banner"
              >
                <Package className={isModern ? "w-5 h-5 text-primary shrink-0" : "w-6 h-6 text-primary shrink-0"} />
                <div className="flex-1 min-w-0">
                  <p className={`font-semibold ${isModern ? "text-sm text-foreground" : "text-base text-foreground"}`}>
                    {sparepartFromURL.name}
                  </p>
                  <p className={isModern ? "text-xs text-muted" : "text-sm text-muted"}>
                    {sparepartFromURL.brand} — {formatRupiah(sparepartFromURL.price)}
                  </p>
                </div>
                <CheckCircle className={isModern ? "w-5 h-5 text-accent shrink-0" : "w-5 h-5 text-secondary shrink-0"} />
              </motion.div>
            )}
          </motion.div>

          {/* ── Form ── */}
          <motion.form
            onSubmit={handleSubmit}
            initial="hidden"
            animate="visible"
            variants={stagger}
            noValidate
            className="space-y-6"
          >
            {/* ═══ SECTION 1: Data Diri Pelanggan ═══ */}
            <motion.div variants={fadeUp} custom={0} className={cardClass}>
              <div className={sectionTitleClass}>
                <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${
                  isModern ? "bg-primary/10 border border-primary/20" : "bg-primary-light border-2 border-primary/20"
                }`}>
                  <User className={isModern ? "w-4 h-4 text-primary" : "w-5 h-5 text-primary"} />
                </div>
                {isModern ? "Data Diri" : "Data Diri Pelanggan"}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {/* Nama */}
                <div>
                  <label htmlFor="booking-name" className={labelClass}>
                    {isModern ? "Nama Lengkap" : "Nama Lengkap"}
                  </label>
                  <div className="relative">
                    <User className={`absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none ${
                      isModern ? "w-4 h-4 text-muted/50" : "w-5 h-5 text-muted/50"
                    }`} />
                    <input
                      type="text"
                      id="booking-name"
                      placeholder="Masukkan nama lengkap"
                      value={form.name}
                      onChange={(e) => updateField("name", e.target.value)}
                      className={inputClass("name")}
                  />
                  </div>
                  {errors.name && <p className={errorClass}><AlertCircle className="w-3 h-3 shrink-0" />{errors.name}</p>}
                </div>

                {/* WhatsApp */}
                <div>
                  <label htmlFor="booking-wa" className={labelClass}>
                    {isModern ? "Nomor WhatsApp" : "Nomor WhatsApp"}
                  </label>
                  <div className="relative">
                    <Phone className={`absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none ${
                      isModern ? "w-4 h-4 text-muted/50" : "w-5 h-5 text-muted/50"
                    }`} />
                    <input
                      type="tel"
                      id="booking-wa"
                      placeholder="08xxxxxxxxxx"
                      value={form.whatsapp}
                      onChange={(e) => updateField("whatsapp", e.target.value)}
                      className={inputClass("whatsapp")}
                    />
                  </div>
                  {errors.whatsapp && <p className={errorClass}><AlertCircle className="w-3 h-3 shrink-0" />{errors.whatsapp}</p>}
                </div>

                {/* Alamat */}
                <div className="md:col-span-2">
                  <label htmlFor="booking-address" className={labelClass}>
                    {isModern ? "Alamat / Patokan Jalan" : "Alamat atau Patokan Jalan"}
                  </label>
                  <div className="relative">
                    <MapPin className={`absolute left-3.5 top-3 pointer-events-none ${
                      isModern ? "w-4 h-4 text-muted/50" : "w-5 h-5 text-muted/50"
                    }`} />
                    <textarea
                      id="booking-address"
                      rows={2}
                      placeholder="Tuliskan alamat lengkap atau patokan jalan..."
                      value={form.address}
                      onChange={(e) => updateField("address", e.target.value)}
                      className={textareaClass("address")}
                    />
                  </div>
                  {errors.address && <p className={errorClass}><AlertCircle className="w-3 h-3 shrink-0" />{errors.address}</p>}
                </div>
              </div>
            </motion.div>

            {/* ═══ SECTION 2: Detail Kendaraan & Layanan ═══ */}
            <motion.div variants={fadeUp} custom={1} className={cardClass}>
              <div className={sectionTitleClass}>
                <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${
                  isModern ? "bg-primary/10 border border-primary/20" : "bg-primary-light border-2 border-primary/20"
                }`}>
                  <Bike className={isModern ? "w-4 h-4 text-primary" : "w-5 h-5 text-primary"} />
                </div>
                {isModern ? "Kendaraan & Layanan" : "Detail Kendaraan dan Layanan"}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-6">
                {/* Merek */}
                <div>
                  <label htmlFor="booking-brand" className={labelClass}>Merek Motor</label>
                  <div className="relative">
                    <Bike className={`absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none ${
                      isModern ? "w-4 h-4 text-muted/50" : "w-5 h-5 text-muted/50"
                    }`} />
                    <select
                      id="booking-brand"
                      value={form.brand}
                      onChange={(e) => updateField("brand", e.target.value as Brand | "")}
                      className={selectClass("brand")}
                    >
                      <option value="">-- Pilih Merek --</option>
                      {brands.map((b) => (
                        <option key={b.name} value={b.name}>{b.name}</option>
                      ))}
                    </select>
                  </div>
                  {errors.brand && <p className={errorClass}><AlertCircle className="w-3 h-3 shrink-0" />{errors.brand}</p>}
                </div>

                {/* Transmisi */}
                <div>
                  <label htmlFor="booking-transmission" className={labelClass}>Transmisi</label>
                  <div className="relative">
                    <Zap className={`absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none ${
                      isModern ? "w-4 h-4 text-muted/50" : "w-5 h-5 text-muted/50"
                    }`} />
                    <select
                      id="booking-transmission"
                      value={form.transmission}
                      onChange={(e) => updateField("transmission", e.target.value as Transmission | "")}
                      disabled={!form.brand}
                      className={selectClass("transmission")}
                    >
                      <option value="">-- Pilih Transmisi --</option>
                      {filteredTransmissions.map((t) => (
                        <option key={t} value={t}>{t}</option>
                      ))}
                    </select>
                  </div>
                  {errors.transmission && <p className={errorClass}><AlertCircle className="w-3 h-3 shrink-0" />{errors.transmission}</p>}
                </div>

                {/* Model Motor */}
                <div>
                  <label htmlFor="booking-model" className={labelClass}>Model Motor</label>
                  <div className="relative">
                    <Bike className={`absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none ${
                      isModern ? "w-4 h-4 text-muted/50" : "w-5 h-5 text-muted/50"
                    }`} />
                    <select
                      id="booking-model"
                      value={form.motorcycleId}
                      onChange={(e) => updateField("motorcycleId", e.target.value)}
                      disabled={!form.transmission}
                      className={selectClass("motorcycleId")}
                    >
                      <option value="">-- Pilih Model --</option>
                      {filteredMotorcycles.map((m) => (
                        <option key={m.id} value={m.id}>{m.name} ({m.cc}cc)</option>
                      ))}
                    </select>
                  </div>
                  {errors.motorcycleId && <p className={errorClass}><AlertCircle className="w-3 h-3 shrink-0" />{errors.motorcycleId}</p>}
                </div>
              </div>

              {/* Jenis Layanan (Multi-select checkboxes) */}
              <div>
                <label className={labelClass}>
                  {isModern ? "Jenis Layanan (pilih satu atau lebih)" : "Jenis Layanan — Pilih Satu atau Lebih"}
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {serviceTypes.map((svc) => {
                    const isSelected = form.selectedServices.includes(svc.id);
                    return (
                      <button
                        key={svc.id}
                        type="button"
                        onClick={() => toggleService(svc.id)}
                        className={`
                          group w-full text-left rounded-xl p-4 flex items-start gap-3 transition-all duration-200 cursor-pointer
                          ${
                            isSelected
                              ? isModern
                                ? "bg-primary/10 border border-primary/30 shadow-[0_0_15px_rgba(59,130,246,0.1)]"
                                : "bg-primary-light border-2 border-primary/40 shadow-sm"
                              : isModern
                                ? "bg-surface border border-border hover:border-primary/15 hover:bg-surface-hover"
                                : "bg-surface-hover border-2 border-border hover:border-primary/20"
                          }
                        `}
                        id={`service-${svc.id}`}
                      >
                        {/* Checkbox indicator */}
                        <div className={`
                          shrink-0 w-5 h-5 rounded-md mt-0.5 flex items-center justify-center transition-all
                          ${
                            isSelected
                              ? isModern
                                ? "bg-primary text-white"
                                : "bg-primary text-white"
                              : isModern
                                ? "bg-surface-hover border border-border"
                                : "bg-surface border-2 border-border"
                          }
                        `}>
                          {isSelected && <CheckCircle className="w-3.5 h-3.5" />}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between gap-2">
                            <span className={`font-semibold ${isModern ? "text-sm text-foreground" : "text-base text-foreground"}`}>
                              {svc.name}
                            </span>
                            <span className={`font-display font-bold shrink-0 ${isModern ? "text-sm text-primary" : "text-base text-primary"}`}>
                              {formatRupiah(svc.price)}
                            </span>
                          </div>
                          <span className={`block mt-0.5 ${isModern ? "text-[11px] text-muted" : "text-xs text-muted"}`}>
                            {svc.duration} • {svc.description.slice(0, 60)}...
                          </span>
                        </div>
                      </button>
                    );
                  })}
                </div>
                {errors.selectedServices && <p className={errorClass}><AlertCircle className="w-3 h-3 shrink-0" />{errors.selectedServices}</p>}
              </div>

              {/* Kalkulator Transparansi Estimasi Servis */}
              <div className="mt-6">
                <ServiceCalculator
                  selectedServiceIds={form.selectedServices}
                  sparepartPrice={sparepartFromURL ? sparepartFromURL.price : 0}
                  sparepartInstallFee={
                    sparepartFromURL && form.sparepartInstallOption === "install"
                      ? INSTALL_FEE
                      : 0
                  }
                />
              </div>
            </motion.div>

            {/* ═══ SECTION 3: Metode Penanganan ═══ */}
            <motion.div variants={fadeUp} custom={2} className={cardClass}>
              <div className={sectionTitleClass}>
                <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${
                  isModern ? "bg-primary/10 border border-primary/20" : "bg-primary-light border-2 border-primary/20"
                }`}>
                  <Truck className={isModern ? "w-4 h-4 text-primary" : "w-5 h-5 text-primary"} />
                </div>
                {isModern ? "Metode Penanganan" : "Metode Penanganan"}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Bawa Sendiri */}
                <button
                  type="button"
                  onClick={() => updateField("handlingMethod", "self")}
                  className={`
                    group flex flex-col items-center gap-3 p-6 rounded-2xl cursor-pointer transition-all duration-300
                    ${
                      form.handlingMethod === "self"
                        ? isModern
                          ? "bg-primary/10 border border-primary/30 shadow-[0_0_20px_rgba(59,130,246,0.15)]"
                          : "bg-primary-light border-2 border-primary/40 shadow-md"
                        : isModern
                          ? "bg-surface border border-border hover:border-primary/15 hover:bg-surface-hover"
                          : "bg-surface-hover border-2 border-border hover:border-primary/20"
                    }
                  `}
                  id="method-self"
                >
                  <div className={`
                    w-14 h-14 rounded-xl flex items-center justify-center transition-all duration-300
                    ${
                      form.handlingMethod === "self"
                        ? isModern
                          ? "bg-primary/20 border border-primary/30"
                          : "bg-primary/15 border-2 border-primary/30"
                        : isModern
                          ? "bg-surface-hover border border-border group-hover:border-primary/20"
                          : "bg-surface border-2 border-border group-hover:border-primary/20"
                    }
                  `}>
                    <Building2 className={`${
                      form.handlingMethod === "self"
                        ? "text-primary"
                        : isModern ? "text-muted/60" : "text-muted/60"
                    } ${isModern ? "w-6 h-6" : "w-7 h-7"}`} />
                  </div>
                  <div className="text-center">
                    <p className={`font-display font-bold ${
                      isModern ? "text-sm text-foreground" : "text-base text-foreground"
                    }`}>
                      {isModern ? "Bawa ke Bengkel" : "Bawa Motor Sendiri ke Bengkel"}
                    </p>
                    <p className={`mt-1 ${isModern ? "text-xs text-muted" : "text-sm text-muted"}`}>
                      Antar motor langsung ke lokasi bengkel
                    </p>
                  </div>
                  {form.handlingMethod === "self" && (
                    <CheckCircle className={isModern ? "w-5 h-5 text-primary" : "w-6 h-6 text-primary"} />
                  )}
                </button>

                {/* Dijemput */}
                <button
                  type="button"
                  onClick={() => updateField("handlingMethod", "pickup")}
                  className={`
                    group flex flex-col items-center gap-3 p-6 rounded-2xl cursor-pointer transition-all duration-300
                    ${
                      form.handlingMethod === "pickup"
                        ? isModern
                          ? "bg-primary/10 border border-primary/30 shadow-[0_0_20px_rgba(59,130,246,0.15)]"
                          : "bg-primary-light border-2 border-primary/40 shadow-md"
                        : isModern
                          ? "bg-surface border border-border hover:border-primary/15 hover:bg-surface-hover"
                          : "bg-surface-hover border-2 border-border hover:border-primary/20"
                    }
                  `}
                  id="method-pickup"
                >
                  <div className={`
                    w-14 h-14 rounded-xl flex items-center justify-center transition-all duration-300
                    ${
                      form.handlingMethod === "pickup"
                        ? isModern
                          ? "bg-primary/20 border border-primary/30"
                          : "bg-primary/15 border-2 border-primary/30"
                        : isModern
                          ? "bg-surface-hover border border-border group-hover:border-primary/20"
                          : "bg-surface border-2 border-border group-hover:border-primary/20"
                    }
                  `}>
                    <Truck className={`${
                      form.handlingMethod === "pickup"
                        ? "text-primary"
                        : isModern ? "text-muted/60" : "text-muted/60"
                    } ${isModern ? "w-6 h-6" : "w-7 h-7"}`} />
                  </div>
                  <div className="text-center">
                    <p className={`font-display font-bold ${
                      isModern ? "text-sm text-foreground" : "text-base text-foreground"
                    }`}>
                      {isModern ? "Dijemput / Panggil Mekanik" : "Minta Dijemput / Panggil Mekanik"}
                    </p>
                    <p className={`mt-1 ${isModern ? "text-xs text-muted" : "text-sm text-muted"}`}>
                      Mekanik datang ke lokasi Anda
                    </p>
                  </div>
                  {form.handlingMethod === "pickup" && (
                    <CheckCircle className={isModern ? "w-5 h-5 text-primary" : "w-6 h-6 text-primary"} />
                  )}
                </button>
              </div>
              {errors.handlingMethod && <p className={`mt-3 ${errorClass}`}><AlertCircle className="w-3 h-3 shrink-0" />{errors.handlingMethod}</p>}
            </motion.div>

            {/* ═══ SECTION 4: Waktu & Urgensi ═══ */}
            <motion.div variants={fadeUp} custom={3} className={cardClass}>
              <div className={sectionTitleClass}>
                <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${
                  isModern ? "bg-primary/10 border border-primary/20" : "bg-primary-light border-2 border-primary/20"
                }`}>
                  <Timer className={isModern ? "w-4 h-4 text-primary" : "w-5 h-5 text-primary"} />
                </div>
                {isModern ? "Waktu & Urgensi" : "Waktu dan Urgensi"}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-5">
                {/* Tanggal */}
                <div>
                  <label htmlFor="booking-date" className={labelClass}>Tanggal Service</label>
                  <div className="relative">
                    <CalendarDays className={`absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none ${
                      isModern ? "w-4 h-4 text-muted/50" : "w-5 h-5 text-muted/50"
                    }`} />
                    <input
                      type="date"
                      id="booking-date"
                      min={getTodayString()}
                      value={form.date}
                      onChange={(e) => updateField("date", e.target.value)}
                      className={`${inputClass("date")} cursor-pointer`}
                    />
                  </div>
                  {errors.date && <p className={errorClass}><AlertCircle className="w-3 h-3 shrink-0" />{errors.date}</p>}
                </div>

                {/* Urgensi */}
                <div>
                  <label htmlFor="booking-urgency" className={labelClass}>Tingkat Urgensi</label>
                  <div className="relative">
                    <AlertTriangle className={`absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none ${
                      isModern ? "w-4 h-4 text-muted/50" : "w-5 h-5 text-muted/50"
                    }`} />
                    <select
                      id="booking-urgency"
                      value={form.urgency}
                      onChange={(e) => updateField("urgency", e.target.value as UrgencyLevel)}
                      className={selectClass("urgency")}
                    >
                      <option value="">-- Pilih Urgensi --</option>
                      <option value="santai">🟢 Santai / Ditinggal</option>
                      <option value="standar">🟡 Standar / Ditungguin</option>
                      <option value="darurat">🔴 Darurat</option>
                    </select>
                  </div>
                  {errors.urgency && <p className={errorClass}><AlertCircle className="w-3 h-3 shrink-0" />{errors.urgency}</p>}
                </div>
              </div>

              {/* Catatan Keluhan */}
              <div>
                <label htmlFor="booking-notes" className={labelClass}>
                  {isModern ? "Catatan Keluhan (Opsional)" : "Catatan Keluhan (Opsional)"}
                </label>
                <div className="relative">
                  <FileText className={`absolute left-3.5 top-3 pointer-events-none ${
                    isModern ? "w-4 h-4 text-muted/50" : "w-5 h-5 text-muted/50"
                  }`} />
                  <textarea
                    id="booking-notes"
                    rows={3}
                    placeholder="Jelaskan keluhan motor atau catatan khusus..."
                    value={form.notes}
                    onChange={(e) => updateField("notes", e.target.value)}
                    className={textareaClass()}
                  />
                </div>
              </div>
            </motion.div>

            {/* ═══ SECTION 5: Estimasi Biaya & Ringkasan (Receipt) ═══ */}
            <motion.div variants={fadeUp} custom={4}>
              <OrderSummaryReceipt
                isModern={isModern}
                form={form}
                selectedMotorcycle={selectedMotorcycle}
                sparepartFromURL={sparepartFromURL}
                onInstallOptionChange={(opt) => updateField("sparepartInstallOption", opt)}
              />
            </motion.div>

            {/* ═══ SUBMIT BUTTON ═══ */}
            <motion.div variants={fadeUp} custom={5}>
              <button
                type="submit"
                disabled={isSubmitting}
                id="booking-submit"
                className={`
                  w-full group inline-flex items-center justify-center gap-2.5 font-semibold rounded-xl
                  transition-all duration-300 cursor-pointer disabled:opacity-60 disabled:cursor-wait
                  ${
                    isModern
                      ? "shimmer-btn px-7 py-4 bg-primary text-white hover:bg-primary-hover hover:shadow-[0_0_30px_rgba(59,130,246,0.3)] text-sm"
                      : "px-9 py-5 bg-primary text-white hover:bg-primary-hover shadow-lg hover:shadow-xl text-lg font-bold"
                  }
                `}
              >
                {isSubmitting ? (
                  <>
                    <motion.div
                      animate={{ rotate: 360 }}
                      transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                    >
                      <Loader2 className={isModern ? "w-4 h-4" : "w-5 h-5"} />
                    </motion.div>
                    {isModern ? "Processing..." : "Memproses Booking..."}
                  </>
                ) : (
                  <>
                    <Wrench className={isModern ? "w-4 h-4" : "w-5 h-5"} />
                    {isModern ? "Konfirmasi Booking" : "Booking Sekarang"}
                    <ArrowRight className={`transition-transform group-hover:translate-x-1 ${isModern ? "w-4 h-4" : "w-5 h-5"}`} />
                  </>
                )}
              </button>
            </motion.div>
          </motion.form>
        </div>
      </section>
    </div>
  );
}

/* ═══════════════════════════════════════════
   ORDER SUMMARY RECEIPT — Estimasi Biaya
   ═══════════════════════════════════════════ */
function OrderSummaryReceipt({
  isModern,
  form,
  selectedMotorcycle,
  sparepartFromURL,
  onInstallOptionChange,
}: {
  isModern: boolean;
  form: BookingFormData;
  selectedMotorcycle: Motorcycle | null;
  sparepartFromURL: SparepartFromURL | null;
  onInstallOptionChange: (opt: SparepartInstallOption) => void;
}) {
  const selectedServices = serviceTypes.filter((s) =>
    form.selectedServices.includes(s.id)
  );

  const serviceCost = selectedServices.reduce((sum, s) => sum + s.price, 0);
  const sparepartCost = sparepartFromURL?.price || 0;
  const installCost =
    sparepartFromURL && form.sparepartInstallOption === "install"
      ? INSTALL_FEE
      : 0;
  const totalCost = serviceCost + sparepartCost + installCost;

  const hasContent =
    selectedMotorcycle || selectedServices.length > 0 || sparepartFromURL;

  if (!hasContent) {
    return (
      <div
        className={`
          rounded-2xl p-6 text-center
          ${
            isModern
              ? "holographic-panel"
              : "bg-white border-2 border-dashed border-gray-300"
          }
        `}
      >
        <Receipt
          className={`w-10 h-10 mx-auto mb-3 ${
            isModern ? "text-muted/30" : "text-gray-300"
          }`}
        />
        <p
          className={`font-display font-bold ${
            isModern ? "text-sm text-muted/50" : "text-base text-gray-400"
          }`}
        >
          Estimasi Biaya &amp; Ringkasan
        </p>
        <p
          className={`mt-1 ${
            isModern ? "text-xs text-muted/30" : "text-sm text-gray-400"
          }`}
        >
          Isi form di atas untuk melihat ringkasan estimasi biaya
        </p>
      </div>
    );
  }

  return (
    <div
      className={`
        rounded-2xl overflow-hidden
        ${
          isModern
            ? "holographic-panel"
            : "bg-white border-2 border-gray-800 shadow-lg"
        }
      `}
    >
      {/* ── Header Struk ── */}
      <div
        className={`
          px-6 py-4 text-center
          ${
            isModern
              ? "border-b border-white/[0.06] bg-white/[0.02]"
              : "border-b-2 border-gray-800 border-dashed bg-gray-50"
          }
        `}
      >
        <div className="flex items-center justify-center gap-2 mb-1">
          <Receipt
            className={
              isModern ? "w-4 h-4 text-primary" : "w-5 h-5 text-gray-700"
            }
          />
          <h3
            className={`font-display font-extrabold uppercase tracking-wider ${
              isModern
                ? "text-sm gradient-text"
                : "text-base text-gray-800"
            }`}
          >
            Estimasi Biaya &amp; Ringkasan
          </h3>
        </div>
        <p
          className={
            isModern ? "text-[10px] text-muted/50" : "text-xs text-gray-500"
          }
        >
          Bengkel Umar Motor — Nota Estimasi
        </p>
      </div>

      {/* ── Body ── */}
      <div className="px-6 py-5 space-y-4">
        {/* Kendaraan */}
        {selectedMotorcycle && (
          <div>
            <p
              className={`font-semibold mb-2 flex items-center gap-1.5 ${
                isModern
                  ? "text-[10px] text-muted uppercase tracking-wider"
                  : "text-xs text-gray-500 uppercase tracking-wide font-bold"
              }`}
            >
              <Bike
                className={
                  isModern
                    ? "w-3 h-3 text-primary"
                    : "w-3.5 h-3.5 text-gray-600"
                }
              />
              Kendaraan
            </p>
            <p
              className={`font-display font-bold ${
                isModern ? "text-sm text-foreground" : "text-base text-gray-800"
              }`}
            >
              {selectedMotorcycle.brand} {selectedMotorcycle.name}
            </p>
            <p
              className={
                isModern ? "text-xs text-muted" : "text-sm text-gray-500"
              }
            >
              {selectedMotorcycle.transmission === "Matic"
                ? "Matic"
                : selectedMotorcycle.transmission === "Manual"
                ? "Manual"
                : "Kopling"}
            </p>
          </div>
        )}

        {/* Daftar Layanan */}
        {selectedServices.length > 0 && (
          <div
            className={`pt-3 ${
              isModern
                ? "border-t border-white/[0.06]"
                : "border-t border-dashed border-gray-300"
            }`}
          >
            <p
              className={`font-semibold mb-2.5 flex items-center gap-1.5 ${
                isModern
                  ? "text-[10px] text-muted uppercase tracking-wider"
                  : "text-xs text-gray-500 uppercase tracking-wide font-bold"
              }`}
            >
              <Wrench
                className={
                  isModern
                    ? "w-3 h-3 text-primary"
                    : "w-3.5 h-3.5 text-gray-600"
                }
              />
              Layanan Service
            </p>
            <div className="space-y-2">
              {selectedServices.map((svc) => (
                <div
                  key={svc.id}
                  className="flex items-center justify-between"
                >
                  <span
                    className={
                      isModern
                        ? "text-sm text-foreground"
                        : "text-sm text-gray-700"
                    }
                  >
                    {svc.name}
                  </span>
                  <span
                    className={`font-mono font-semibold ${
                      isModern
                        ? "text-sm text-foreground"
                        : "text-sm text-gray-800"
                    }`}
                  >
                    {formatRupiah(svc.price)}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Sparepart + Toggle Install/Takeaway */}
        {sparepartFromURL && (
          <div
            className={`pt-3 ${
              isModern
                ? "border-t border-white/[0.06]"
                : "border-t border-dashed border-gray-300"
            }`}
          >
            <p
              className={`font-semibold mb-2.5 flex items-center gap-1.5 ${
                isModern
                  ? "text-[10px] text-muted uppercase tracking-wider"
                  : "text-xs text-gray-500 uppercase tracking-wide font-bold"
              }`}
            >
              <Package
                className={
                  isModern
                    ? "w-3 h-3 text-primary"
                    : "w-3.5 h-3.5 text-gray-600"
                }
              />
              Sparepart
            </p>

            {/* Sparepart item */}
            <div className="flex items-center justify-between mb-3">
              <div>
                <span
                  className={
                    isModern
                      ? "text-sm text-foreground"
                      : "text-sm text-gray-700"
                  }
                >
                  {sparepartFromURL.name}
                </span>
                <span
                  className={`block ${
                    isModern
                      ? "text-[10px] text-muted"
                      : "text-xs text-gray-400"
                  }`}
                >
                  {sparepartFromURL.category}
                </span>
              </div>
              <span
                className={`font-mono font-semibold ${
                  isModern
                    ? "text-sm text-foreground"
                    : "text-sm text-gray-800"
                }`}
              >
                {formatRupiah(sparepartFromURL.price)}
              </span>
            </div>

            {/* Toggle: Pasang di Bengkel vs Beli Saja */}
            <div
              className={`
                rounded-xl p-3 space-y-2
                ${
                  isModern
                    ? "bg-white/[0.03] border border-white/[0.06]"
                    : "bg-gray-50 border border-gray-200"
                }
              `}
            >
              <p
                className={`font-semibold ${
                  isModern
                    ? "text-[10px] text-muted uppercase tracking-wider"
                    : "text-xs text-gray-500 font-bold"
                }`}
              >
                Opsi Pemasangan:
              </p>

              {/* Option: Pasang di Bengkel */}
              <label
                className={`
                  flex items-center gap-3 p-2.5 rounded-lg cursor-pointer transition-all duration-200
                  ${
                    form.sparepartInstallOption === "install"
                      ? isModern
                        ? "bg-primary/10 border border-primary/25"
                        : "bg-blue-50 border-2 border-blue-400"
                      : isModern
                        ? "bg-transparent border border-transparent hover:bg-white/[0.02]"
                        : "bg-transparent border border-transparent hover:bg-gray-100"
                  }
                `}
                id="option-install"
              >
                <input
                  type="radio"
                  name="sparepartInstall"
                  value="install"
                  checked={form.sparepartInstallOption === "install"}
                  onChange={() => onInstallOptionChange("install")}
                  className="sr-only"
                />
                <div
                  className={`
                    w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 transition-all
                    ${
                      form.sparepartInstallOption === "install"
                        ? isModern
                          ? "border-primary bg-primary"
                          : "border-blue-500 bg-blue-500"
                        : isModern
                          ? "border-muted/30"
                          : "border-gray-300"
                    }
                  `}
                >
                  {form.sparepartInstallOption === "install" && (
                    <div className="w-2 h-2 rounded-full bg-white" />
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <span
                    className={`block font-semibold ${
                      isModern
                        ? "text-sm text-foreground"
                        : "text-sm text-gray-800"
                    }`}
                  >
                    🔧 Pasang di Bengkel
                  </span>
                  <span
                    className={
                      isModern
                        ? "text-[10px] text-muted"
                        : "text-xs text-gray-500"
                    }
                  >
                    +{formatRupiah(INSTALL_FEE)} jasa pasang
                  </span>
                </div>
              </label>

              {/* Option: Beli Saja */}
              <label
                className={`
                  flex items-center gap-3 p-2.5 rounded-lg cursor-pointer transition-all duration-200
                  ${
                    form.sparepartInstallOption === "takeaway"
                      ? isModern
                        ? "bg-primary/10 border border-primary/25"
                        : "bg-blue-50 border-2 border-blue-400"
                      : isModern
                        ? "bg-transparent border border-transparent hover:bg-white/[0.02]"
                        : "bg-transparent border border-transparent hover:bg-gray-100"
                  }
                `}
                id="option-takeaway"
              >
                <input
                  type="radio"
                  name="sparepartInstall"
                  value="takeaway"
                  checked={form.sparepartInstallOption === "takeaway"}
                  onChange={() => onInstallOptionChange("takeaway")}
                  className="sr-only"
                />
                <div
                  className={`
                    w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 transition-all
                    ${
                      form.sparepartInstallOption === "takeaway"
                        ? isModern
                          ? "border-primary bg-primary"
                          : "border-blue-500 bg-blue-500"
                        : isModern
                          ? "border-muted/30"
                          : "border-gray-300"
                    }
                  `}
                >
                  {form.sparepartInstallOption === "takeaway" && (
                    <div className="w-2 h-2 rounded-full bg-white" />
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <span
                    className={`block font-semibold ${
                      isModern
                        ? "text-sm text-foreground"
                        : "text-sm text-gray-800"
                    }`}
                  >
                    📦 Beli Saja / Bawa Pulang
                  </span>
                  <span
                    className={
                      isModern
                        ? "text-[10px] text-muted"
                        : "text-xs text-gray-500"
                    }
                  >
                    Hanya harga barang
                  </span>
                </div>
              </label>
            </div>

            {/* Show install fee line if selected */}
            {form.sparepartInstallOption === "install" && (
              <div className="flex items-center justify-between mt-2 pl-1">
                <span
                  className={
                    isModern
                      ? "text-xs text-muted"
                      : "text-xs text-gray-500"
                  }
                >
                  └ Jasa Pasang
                </span>
                <span
                  className={`font-mono font-semibold ${
                    isModern
                      ? "text-xs text-foreground"
                      : "text-xs text-gray-700"
                  }`}
                >
                  {formatRupiah(INSTALL_FEE)}
                </span>
              </div>
            )}
          </div>
        )}
      </div>

      {/* ── Footer: Total ── */}
      <div
        className={`
          px-6 py-4
          ${
            isModern
              ? "border-t border-white/[0.06] bg-white/[0.02]"
              : "border-t-2 border-gray-800 border-dashed bg-gray-50"
          }
        `}
      >
        <div className="flex items-center justify-between mb-1">
          <span
            className={`font-display font-bold ${
              isModern
                ? "text-base text-foreground"
                : "text-lg text-gray-800"
            }`}
          >
            Total Estimasi Biaya
          </span>
          {isModern ? (
            <motion.span
              key={totalCost}
              initial={{ scale: 1.12, opacity: 0.7 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ type: "spring", stiffness: 300, damping: 15 }}
              className="font-display font-extrabold text-xl gradient-text price-pulse"
            >
              {formatRupiah(totalCost)}
            </motion.span>
          ) : (
            <span className="font-display font-extrabold text-2xl text-blue-700">
              {formatRupiah(totalCost)}
            </span>
          )}
        </div>

        {/* Catatan kecil */}
        <div className="flex items-start gap-1.5 mt-2">
          <Info
            className={`w-3 h-3 shrink-0 mt-0.5 ${
              isModern ? "text-muted/40" : "text-gray-400"
            }`}
          />
          <p
            className={`leading-tight ${
              isModern
                ? "text-[10px] text-muted/40"
                : "text-[11px] text-gray-400 italic"
            }`}
          >
            Total ini adalah estimasi, harga bisa berubah sesuai kondisi aktual
            motor.
          </p>
        </div>
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════
   TICKET VIEW — Service Tracking
   ═══════════════════════════════════════════ */
function TicketView({
  ticket,
  isModern,
  onStatusChange,
  onReset,
  cardClass,
}: {
  ticket: TicketData;
  isModern: boolean;
  onStatusChange: (status: TicketStatus) => void;
  onReset: () => void;
  cardClass: string;
}) {
  const currentIndex = statusOrder.indexOf(ticket.status);
  const selectedServices = serviceTypes.filter((s) =>
    ticket.formData.selectedServices.includes(s.id)
  );
  const sparepartCost = ticket.sparepartInfo?.price || 0;
  const installCost = ticket.sparepartInfo && ticket.sparepartInstallOption === "install" ? INSTALL_FEE : 0;
  const totalPrice = selectedServices.reduce((sum, s) => sum + s.price, 0) + sparepartCost + installCost;

  const urgencyLabels: Record<string, string> = {
    santai: "🟢 Santai / Ditinggal",
    standar: "🟡 Standar / Ditungguin",
    darurat: "🔴 Darurat",
  };

  const methodLabels: Record<string, string> = {
    self: "Bawa Sendiri ke Bengkel",
    pickup: "Dijemput / Panggil Mekanik",
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, ease: [0.25, 0.46, 0.45, 0.94] }}
      className="space-y-6"
    >
      {/* ── Success Header ── */}
      <div className="text-center mb-2">
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ delay: 0.2, type: "spring", stiffness: 200 }}
          className={`
            inline-flex w-20 h-20 rounded-full items-center justify-center mb-4
            ${
              isModern
                ? "bg-accent/10 border border-accent/20 shadow-[0_0_30px_rgba(6,182,212,0.25)]"
                : "bg-green-50 border-4 border-green-200"
            }
          `}
        >
          <CheckCircle className={`w-10 h-10 ${isModern ? "text-accent" : "text-green-600"}`} />
        </motion.div>
        <h2 className={`font-display font-extrabold ${isModern ? "text-2xl text-foreground" : "text-3xl text-foreground"}`}>
          {isModern ? "Booking Berhasil!" : "Booking Service Berhasil! ✅"}
        </h2>
        <p className={`mt-2 ${isModern ? "text-sm text-muted" : "text-base text-muted"}`}>
          Tiket service kamu sudah tercatat. Pantau status di bawah.
        </p>
      </div>

      {/* ── Ticket ID Card ── */}
      <div className={cardClass}>
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Hash className={isModern ? "w-4 h-4 text-primary" : "w-5 h-5 text-primary"} />
            <span className={`font-semibold ${isModern ? "text-xs text-muted uppercase tracking-wider" : "text-sm text-muted"}`}>
              Nomor Tiket
            </span>
          </div>
          <span className={`font-display font-bold ${isModern ? "text-lg gradient-text" : "text-xl text-primary"}`}>
            {ticket.ticketId}
          </span>
        </div>
        <p className={`${isModern ? "text-xs text-muted" : "text-sm text-muted"}`}>
          Dibuat: {ticket.submittedAt}
        </p>
      </div>

      {/* ── Status Tracker ── */}
      <div className={cardClass}>
        <h3 className={`font-display font-bold mb-6 ${isModern ? "text-base text-foreground" : "text-lg text-foreground"}`}>
          {isModern ? "Status Tracking" : "Status Service"}
        </h3>

        <div className="space-y-0">
          {statusOrder.map((status, index) => {
            const config = statusConfig[status];
            const Icon = config.icon;
            const isActive = index === currentIndex;
            const isCompleted = index < currentIndex;
            const isFuture = index > currentIndex;

            return (
              <div key={status} className="flex gap-4" id={`status-${status}`}>
                {/* Vertical line + icon */}
                <div className="flex flex-col items-center">
                  <motion.div
                    initial={false}
                    animate={{
                      scale: isActive ? 1.15 : 1,
                      opacity: isFuture ? 0.3 : 1,
                    }}
                    transition={{ duration: 0.4, type: "spring" }}
                    className={`
                      w-10 h-10 rounded-full flex items-center justify-center shrink-0 z-10 transition-all duration-500
                      ${isActive && isModern ? "status-glow-active" : ""}
                      ${
                        isActive
                          ? isModern
                            ? "bg-primary/20 border-2 border-primary shadow-[0_0_20px_rgba(59,130,246,0.4)]"
                            : "bg-primary/15 border-3 border-primary shadow-md"
                          : isCompleted
                            ? isModern
                              ? "bg-accent/15 border border-accent/30"
                              : "bg-green-100 border-2 border-green-400"
                            : isModern
                              ? "bg-surface-hover border border-border"
                              : "bg-surface-hover border-2 border-border"
                      }
                    `}
                  >
                    <Icon
                      className={`w-5 h-5 ${
                        isActive
                          ? isModern ? config.colorModern : config.colorKlasik
                          : isCompleted
                            ? isModern ? "text-accent" : "text-green-600"
                            : "text-muted/30"
                      }`}
                    />
                  </motion.div>
                  {/* Connecting line */}
                  {index < statusOrder.length - 1 && (
                    <div className={`w-0.5 h-10 transition-all duration-500 ${
                      isCompleted
                        ? isModern ? "bg-accent/30" : "bg-green-300"
                        : isModern ? "bg-border" : "bg-border"
                    }`} />
                  )}
                </div>

                {/* Text */}
                <div className={`pb-6 flex-1 ${isFuture ? "opacity-40" : ""}`}>
                  <div className="flex items-center gap-2">
                    <p className={`font-display font-bold ${
                      isModern ? "text-sm text-foreground" : "text-base text-foreground"
                    }`}>
                      {config.label}
                    </p>
                    {isActive && (
                      <motion.span
                        initial={{ opacity: 0, scale: 0.6 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ type: "spring", stiffness: 400, damping: 18 }}
                        className={`
                          px-2.5 py-0.5 rounded-full font-semibold
                          ${isModern
                            ? "text-[10px] bg-primary/15 text-primary border border-primary/20 shadow-[0_0_12px_rgba(59,130,246,0.2)]"
                            : "text-[11px] bg-primary-light text-primary border border-primary/20 font-bold"
                          }
                        `}
                      >
                        Saat Ini
                      </motion.span>
                    )}
                  </div>
                  <p className={`mt-0.5 ${isModern ? "text-xs text-muted" : "text-sm text-muted"}`}>
                    {config.desc}
                  </p>
                </div>
              </div>
            );
          })}
        </div>

        {/* Estimasi Waktu */}
        <div className={`
          mt-4 rounded-xl p-4 flex items-center gap-3
          ${isModern ? "bg-white/[0.03] border border-white/[0.06] backdrop-blur-sm" : "bg-surface-hover border-2 border-border"}
        `}>
          <Clock className={isModern ? "w-5 h-5 text-primary shrink-0" : "w-6 h-6 text-primary shrink-0"} />
          <div>
            <p className={`font-semibold ${isModern ? "text-sm text-foreground" : "text-base text-foreground"}`}>
              Estimasi Waktu dari Admin
            </p>
            <p className={isModern ? "text-xs text-muted" : "text-sm text-muted"}>
              {ticket.status === "pending" && "Menunggu konfirmasi admin..."}
              {ticket.status === "diterima" && "Estimasi mulai pengerjaan: 1–2 jam setelah tiba di bengkel"}
              {ticket.status === "dikerjakan" && "Estimasi selesai: sekitar 45–90 menit lagi"}
              {ticket.status === "selesai" && "Motor sudah selesai dikerjakan! Silakan ambil di bengkel."}
            </p>
          </div>
        </div>
      </div>

      {/* ── Ringkasan Pesanan ── */}
      <div className={cardClass}>
        <h3 className={`font-display font-bold mb-4 ${isModern ? "text-base text-foreground" : "text-lg text-foreground"}`}>
          {isModern ? "Ringkasan Pesanan" : "Ringkasan Pesanan"}
        </h3>

        <div className="space-y-3">
          <InfoRow isModern={isModern} label="Pelanggan" value={ticket.formData.name} />
          <InfoRow isModern={isModern} label="WhatsApp" value={ticket.formData.whatsapp} />
          <InfoRow isModern={isModern} label="Alamat" value={ticket.formData.address} />
          <InfoRow isModern={isModern} label="Motor" value={ticket.motorcycleName} />
          <InfoRow isModern={isModern} label="Metode" value={methodLabels[ticket.formData.handlingMethod] || "-"} />
          <InfoRow isModern={isModern} label="Tanggal" value={ticket.formData.date} />
          <InfoRow isModern={isModern} label="Urgensi" value={urgencyLabels[ticket.formData.urgency] || "-"} />

          {ticket.formData.notes && (
            <InfoRow isModern={isModern} label="Keluhan" value={ticket.formData.notes} />
          )}

          {/* Services */}
          <div className={`pt-3 ${isModern ? "border-t border-border" : "border-t-2 border-border"}`}>
            <p className={`font-semibold mb-2 ${isModern ? "text-xs text-muted uppercase tracking-wider" : "text-sm text-foreground font-bold"}`}>
              Layanan:
            </p>
            <div className="space-y-1.5">
              {selectedServices.map((svc) => (
                <div key={svc.id} className="flex items-center justify-between">
                  <span className={isModern ? "text-sm text-foreground" : "text-base text-foreground"}>
                    {svc.name}
                  </span>
                  <span className={`font-display font-bold ${isModern ? "text-sm text-primary" : "text-base text-primary"}`}>
                    {formatRupiah(svc.price)}
                  </span>
                </div>
              ))}
              {ticket.sparepartInfo && (
                <>
                  <div className="flex items-center justify-between">
                    <span className={isModern ? "text-sm text-foreground" : "text-base text-foreground"}>
                      Sparepart: {ticket.sparepartInfo.name}
                    </span>
                    <span className={`font-display font-bold ${isModern ? "text-sm text-primary" : "text-base text-primary"}`}>
                      {formatRupiah(ticket.sparepartInfo.price)}
                    </span>
                  </div>
                  {ticket.sparepartInstallOption === "install" && (
                    <div className="flex items-center justify-between">
                      <span className={isModern ? "text-sm text-muted" : "text-base text-muted"}>
                        └ Jasa Pasang
                      </span>
                      <span className={`font-display font-bold ${isModern ? "text-sm text-primary" : "text-base text-primary"}`}>
                        {formatRupiah(INSTALL_FEE)}
                      </span>
                    </div>
                  )}
                </>
              )}
            </div>
          </div>

          {/* Total */}
          <div className={`pt-3 ${isModern ? "border-t border-border" : "border-t-2 border-border"}`}>
            <div className="flex items-center justify-between">
              <span className={`font-display font-bold ${isModern ? "text-base text-foreground" : "text-lg text-foreground"}`}>
                Estimasi Total
              </span>
              <span className={`font-display font-extrabold ${isModern ? "text-xl gradient-text" : "text-2xl text-primary"}`}>
                {formatRupiah(totalPrice)}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* ── WhatsApp Instant Confirmation Action ── */}
      <div className={`p-5 rounded-2xl border-2 transition-all ${
        isModern
          ? "bg-emerald-950/40 border-emerald-500/40 text-emerald-100 shadow-[0_0_25px_rgba(16,185,129,0.15)]"
          : "bg-emerald-50 border-emerald-400 text-emerald-950 shadow-md"
      }`}>
        <div className="flex items-center gap-3 mb-2">
          <div className="w-10 h-10 rounded-xl bg-emerald-600 text-white flex items-center justify-center shrink-0 shadow-md">
            <Send className="w-5 h-5" />
          </div>
          <div>
            <h4 className="font-display font-extrabold text-base">
              Konfirmasi Booking ke WhatsApp Bengkel
            </h4>
            <p className="text-xs opacity-80">
              Kirimkan bukti tiket ini langsung ke WhatsApp Bengkel Bintang Uli Motor untuk respon dan persiapan mekanik lebih cepat!
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => {
            const bengkelPhone = process.env.NEXT_PUBLIC_WHATSAPP_BENGKEL || "6281234567890";
            const serviceNames = selectedServices.map((s) => s.name).join(", ");
            const waText = `Halo Bengkel Bintang Uli Motor, saya sudah booking service online di website:
• *No. Tiket:* ${ticket.ticketId}
• *Nama:* ${ticket.formData.name}
• *No. HP:* ${ticket.formData.whatsapp}
• *Motor:* ${ticket.motorcycleName}
• *Layanan:* ${serviceNames || "Belum dipilih"}
• *Tanggal:* ${ticket.formData.date}
• *Metode:* ${methodLabels[ticket.formData.handlingMethod] || ticket.formData.handlingMethod}
• *Estimasi Total:* ${formatRupiah(totalPrice)}

Mohon konfirmasi ketersediaan slotnya ya. Terima kasih!`;
            window.open(`https://wa.me/${bengkelPhone}?text=${encodeURIComponent(waText)}`, "_blank");
          }}
          className="w-full mt-3 py-3.5 px-5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold text-sm md:text-base flex items-center justify-center gap-2 shadow-lg shadow-emerald-600/30 transition-all cursor-pointer active:scale-98"
        >
          <Send className="w-4 h-4" />
          Kirim Bukti Booking ke WhatsApp Bengkel Sekarang
        </button>
      </div>

      {/* ── Simulation Controls ── */}
      <div className={cardClass}>
        <h3 className={`font-display font-bold mb-4 flex items-center gap-2 ${isModern ? "text-base text-foreground" : "text-lg text-foreground"}`}>
          <Play className={isModern ? "w-4 h-4 text-secondary" : "w-5 h-5 text-accent"} />
          {isModern ? "Simulasi Status (Dev)" : "Simulasi Perubahan Status"}
        </h3>
        <p className={`mb-4 ${isModern ? "text-xs text-muted" : "text-sm text-muted"}`}>
          Klik tombol di bawah untuk melihat perubahan UI pada setiap status:
        </p>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {statusOrder.map((status) => {
            const config = statusConfig[status];
            const isActive = ticket.status === status;
            return (
              <button
                key={status}
                type="button"
                onClick={() => onStatusChange(status)}
                className={`
                  group flex flex-col items-center gap-2 p-3 rounded-xl cursor-pointer transition-all duration-300
                  ${
                    isActive
                      ? isModern
                        ? "bg-primary/15 border border-primary/30 shadow-[0_0_12px_rgba(59,130,246,0.2)]"
                        : "bg-primary-light border-2 border-primary/40 shadow-sm"
                      : isModern
                        ? "bg-surface border border-border hover:border-primary/15 hover:bg-surface-hover"
                        : "bg-surface-hover border-2 border-border hover:border-primary/20"
                  }
                `}
                id={`sim-${status}`}
              >
                <CircleDot className={`w-5 h-5 ${isActive ? config.colorModern : "text-muted/40"}`} />
                <span className={`font-semibold text-center ${
                  isModern ? "text-xs text-foreground" : "text-sm text-foreground"
                }`}>
                  {config.label}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* ── Reset Button ── */}
      <button
        type="button"
        onClick={onReset}
        className={`
          w-full inline-flex items-center justify-center gap-2 font-semibold rounded-xl
          transition-all duration-300 cursor-pointer
          ${
            isModern
              ? "px-6 py-3 bg-surface-hover text-muted hover:text-foreground border border-border hover:border-primary/20 text-sm"
              : "px-6 py-4 bg-surface-hover text-muted hover:text-foreground border-2 border-border hover:border-primary/20 text-base"
          }
        `}
        id="booking-reset"
      >
        <RotateCcw className={isModern ? "w-4 h-4" : "w-5 h-5"} />
        {isModern ? "Buat Booking Baru" : "Booking Lagi"}
      </button>
    </motion.div>
  );
}

/* ── Info Row Helper ── */
function InfoRow({
  isModern,
  label,
  value,
}: {
  isModern: boolean;
  label: string;
  value: string;
}) {
  return (
    <div className="flex items-start gap-3">
      <span className={`shrink-0 font-semibold ${
        isModern ? "text-xs text-muted uppercase tracking-wider w-20" : "text-sm text-muted w-24"
      }`}>
        {label}
      </span>
      <span className={isModern ? "text-sm text-foreground" : "text-base text-foreground"}>
        {value}
      </span>
    </div>
  );
}
