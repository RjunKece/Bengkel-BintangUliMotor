"use client";

import React, { useState, useCallback, useMemo, useEffect, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { motion } from "framer-motion";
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
  Building2,
  Truck,
  Zap,
  Timer,
  Shield,
  Package,
  Hash,
  RotateCcw,
  Loader2,
  AlertTriangle,
  Receipt,
  ShoppingCart,
  Info,
  Send,
  Plus,
  Minus,
  Trash2,
  Search,
  X,
} from "lucide-react";
import ServiceCalculator from "@/components/ServiceCalculator";
import { useCart } from "@/context/CartContext";
import { useAuth } from "@/context/AuthContext";
import { useRealtimePriceSync } from "@/hooks/useRealtimePriceSync";
import {
  type BookingPartItem,
  getBookingPartsStorageKey,
  readBookingPartsStorage,
  writeBookingPartsStorage,
  touchGuestBookingWindow,
} from "@/lib/bookingPartsStorage";
import { serviceTypes } from "@/data/services";
import { formatRupiah } from "@/data/spareparts";
import {
  brands,
  motorcycles,
  type Brand,
  type Transmission,
  type Motorcycle,
  type WizardSparepart,
} from "@/data/motorcycles";

/* ─── Animation ───────────────────────────── */
const fadeUp = {
  hidden: { opacity: 0, y: 24 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: {
      delay: i * 0.06,
      type: "spring" as const,
      stiffness: 280,
      damping: 24,
    },
  }),
} as const;

const stagger = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.06, delayChildren: 0.04 } },
};

/* ─── Types ───────────────────────────────── */
type HandlingMethod = "self" | "pickup" | "";
type UrgencyLevel = "santai" | "standar" | "darurat" | "";
type TicketStatus = "pending" | "diterima" | "dikerjakan" | "selesai";

interface LiveCatalogItem {
  id: string;
  sku?: string;
  name: string;
  categoryName?: string;
  subCategory?: string;
  installPrice?: number | null;
  takeawayPrice?: number | null;
  askPriceViaWa?: boolean;
  inStock?: boolean;
}

interface BookingFormData {
  name: string;
  whatsapp: string;
  address: string;
  brand: Brand | "";
  transmission: Transmission | "";
  motorcycleId: string;
  selectedServices: string[];
  handlingMethod: HandlingMethod;
  date: string;
  urgency: UrgencyLevel;
  notes: string;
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

interface TicketData {
  ticketId: string;
  formData: BookingFormData;
  motorcycleName: string;
  bookingParts: BookingPartItem[];
  whatsappUrl?: string;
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
};

function getTodayString(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

function validateForm(data: BookingFormData, partsCount: number): FormErrors {
  const errors: FormErrors = {};

  if (!data.name.trim() || data.name.trim().length < 2) {
    errors.name = "Nama minimal 2 karakter";
  }

  const phoneClean = data.whatsapp.replace(/\s|-/g, "");
  if (!phoneClean) {
    errors.whatsapp = "Nomor WhatsApp wajib diisi";
  } else if (!/^(08|\+?628)\d{8,12}$/.test(phoneClean)) {
    errors.whatsapp = "Format nomor WA tidak valid (contoh: 08123456789)";
  }

  if (!data.address.trim() || data.address.trim().length < 5) {
    errors.address = "Alamat minimal 5 karakter";
  }

  if (!data.brand) errors.brand = "Pilih merek motor";
  if (!data.transmission) errors.transmission = "Pilih transmisi";
  if (!data.motorcycleId) errors.motorcycleId = "Pilih model motor";

  if (data.selectedServices.length === 0 && partsCount === 0) {
    errors.selectedServices = "Pilih minimal 1 layanan servis atau tambahkan 1 produk yang mau dipasang";
  }

  if (!data.handlingMethod) {
    errors.handlingMethod = "Pilih metode penanganan";
  }

  if (!data.date) {
    errors.date = "Pilih tanggal servis";
  } else {
    const selected = new Date(data.date);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    if (selected < today) errors.date = "Tanggal tidak boleh di masa lalu";
  }

  if (!data.urgency) errors.urgency = "Pilih tingkat urgensi";

  return errors;
}

const statusConfig: Record<
  TicketStatus,
  { label: string; icon: typeof Clock; colorCls: string; desc: string }
> = {
  pending: {
    label: "Menunggu Konfirmasi",
    icon: Clock,
    colorCls: "text-amber-700",
    desc: "Menunggu konfirmasi jadwal dari kasir bengkel",
  },
  diterima: {
    label: "Diterima",
    icon: CheckCircle,
    colorCls: "text-primary",
    desc: "Jadwal servis sudah dikonfirmasi bengkel",
  },
  dikerjakan: {
    label: "Sedang Dikerjakan",
    icon: Wrench,
    colorCls: "text-accent",
    desc: "Motor sedang ditangani mekanik",
  },
  selesai: {
    label: "Selesai",
    icon: Shield,
    colorCls: "text-secondary",
    desc: "Layanan selesai — motor siap diambil",
  },
};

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

function BookingContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { user, isLoading: authLoading } = useAuth();
  const { addItemsBatch, guestSessionResetNotice } = useCart();

  const urlBrand = searchParams.get("brand") as Brand | null;
  const urlTransmission = searchParams.get("transmission") as Transmission | null;
  const urlMotorcycleId = searchParams.get("motorcycleId");

  const sparepartFromURL: BookingPartItem | null = useMemo(() => {
    const id = searchParams.get("sparepartId");
    const name = searchParams.get("sparepartName");
    const brand = searchParams.get("sparepartBrand");
    const price = searchParams.get("sparepartPrice");
    const takeaway = searchParams.get("takeawayPrice");
    const category = searchParams.get("sparepartCategory");
    if (id && name && brand && price && category) {
      const inst = Number(price) || 0;
      const take = Number(takeaway) > 0 ? Number(takeaway) : Math.round(inst * 0.9);
      return {
        id,
        name,
        brand,
        category,
        installPrice: inst,
        takeawayPrice: take,
        quantity: 1,
      };
    }
    return null;
  }, [searchParams]);

  /* ── Live Products for inline "+ Tambah Produk" & Price Sync ── */
  const [liveProducts, setLiveProducts] = useState<LiveCatalogItem[]>([]);
  const [showAddPicker, setShowAddPicker] = useState(false);
  const [pickerSearch, setPickerSearch] = useState("");

  const fetchLiveProducts = useCallback(() => {
    fetch("/api/products", { cache: "no-store" })
      .then((r) => r.json())
      .then((data) => {
        if (Array.isArray(data.products)) {
          setLiveProducts(data.products);
        }
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    fetchLiveProducts();
  }, [fetchLiveProducts]);

  useRealtimePriceSync(fetchLiveProducts, true);

  /* ── Multi-Item Booking Parts List (scoped + 15-min guest TTL) ── */
  const partsStorageKey = getBookingPartsStorageKey(user?.userId || null);
  const [bookingParts, setBookingParts] = useState<BookingPartItem[]>([]);
  const [partsHydratedKey, setPartsHydratedKey] = useState<string | null>(null);
  const [justAddedBanner, setJustAddedBanner] = useState<string>("");
  const urlMergedRef = React.useRef<string | null>(null);
  const partsSectionRef = React.useRef<HTMLDivElement>(null);

  const fromProductParam = searchParams.get("fromProduct");

  useEffect(() => {
    if (authLoading || typeof window === "undefined") return;

    queueMicrotask(() => {
      try {
        let merged = readBookingPartsStorage(user?.userId || null);
        let shouldCleanUrl = false;

        if (sparepartFromURL && urlMergedRef.current !== sparepartFromURL.id) {
          urlMergedRef.current = sparepartFromURL.id;
          const idx = merged.findIndex((p) => p.id === sparepartFromURL.id);
          if (idx >= 0) {
            merged = merged.map((p, i) =>
              i === idx ? { ...p, quantity: p.quantity + 1 } : p
            );
          } else {
            merged = [...merged, sparepartFromURL];
          }
          writeBookingPartsStorage(user?.userId || null, merged);
          setJustAddedBanner(sparepartFromURL.name);
          shouldCleanUrl = true;
        } else if (fromProductParam) {
          setJustAddedBanner(fromProductParam);
          shouldCleanUrl = true;
        }

        setBookingParts(merged);

        if (shouldCleanUrl) {
          const nextParams = new URLSearchParams();
          if (urlBrand && urlBrand !== ("Lainnya" as Brand)) nextParams.set("brand", urlBrand);
          if (urlTransmission && urlTransmission !== ("Lainnya" as Transmission)) {
            nextParams.set("transmission", urlTransmission);
          }
          if (urlMotorcycleId && urlMotorcycleId !== "universal-motorcycle") {
            nextParams.set("motorcycleId", urlMotorcycleId);
          }
          const qs = nextParams.toString();
          router.replace(qs ? `/booking?${qs}` : "/booking", { scroll: false });
          partsSectionRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
        }
      } catch {
        setBookingParts(sparepartFromURL ? [sparepartFromURL] : []);
      }
      setPartsHydratedKey(partsStorageKey);
    });
  }, [authLoading, partsStorageKey, user?.userId, sparepartFromURL, fromProductParam, urlBrand, urlTransmission, urlMotorcycleId, router]);

  // Clear guest booking parts immediately when guest 15-min idle expiry fires
  useEffect(() => {
    if (guestSessionResetNotice && !user?.userId) {
      queueMicrotask(() => {
        setBookingParts([]);
        if (typeof window !== "undefined") {
          localStorage.removeItem("bintang-uli-booking-parts:guest");
        }
      });
    }
  }, [guestSessionResetNotice, user?.userId]);

  useEffect(() => {
    if (authLoading || partsHydratedKey !== partsStorageKey || typeof window === "undefined") return;
    try {
      if (bookingParts.length === 0) {
        localStorage.removeItem(partsStorageKey);
      } else {
        localStorage.setItem(partsStorageKey, JSON.stringify(bookingParts));
      }
    } catch {
      // ignore storage errors
    }
  }, [bookingParts, authLoading, partsHydratedKey, partsStorageKey]);

  // Auto-sync live prices for items in bookingParts whenever liveProducts updates
  useEffect(() => {
    if (liveProducts.length === 0) return;
    const map = new Map<string, LiveCatalogItem>(liveProducts.map((p) => [p.id, p]));
    queueMicrotask(() => {
      setBookingParts((prev) => {
        if (prev.length === 0) return prev;
        let changed = false;
        const next = prev.map((it) => {
          const live = map.get(it.id);
          if (!live || typeof live.installPrice !== "number") return it;
          const liveTakeaway = typeof live.takeawayPrice === "number" ? live.takeawayPrice : it.takeawayPrice;
          if (live.installPrice !== it.installPrice || liveTakeaway !== it.takeawayPrice) {
            changed = true;
            return { ...it, installPrice: live.installPrice, takeawayPrice: liveTakeaway };
          }
          return it;
        });
        return changed ? next : prev;
      });
    });
  }, [liveProducts]);

  const touchGuestWindow = useCallback(() => {
    touchGuestBookingWindow(user?.userId || null);
  }, [user?.userId]);

  const handleAddBookingPart = useCallback(
    (prod: LiveCatalogItem) => {
      touchGuestWindow();
      const inst = typeof prod.installPrice === "number" ? prod.installPrice : 0;
      const take = typeof prod.takeawayPrice === "number" ? prod.takeawayPrice : inst;
      setBookingParts((prev) => {
        const idx = prev.findIndex((x) => x.id === prod.id);
        if (idx >= 0) {
          return prev.map((x, i) => (i === idx ? { ...x, quantity: x.quantity + 1 } : x));
        }
        return [
          ...prev,
          {
            id: prod.id,
            name: prod.name,
            brand: prod.sku || prod.subCategory || "Resmi Bengkel",
            category: prod.categoryName || prod.subCategory || "Produk Bengkel",
            installPrice: inst,
            takeawayPrice: take,
            quantity: 1,
          },
        ];
      });
      setShowAddPicker(false);
      setPickerSearch("");
    },
    [touchGuestWindow]
  );

  const handleUpdatePartQty = useCallback(
    (partId: string, delta: number) => {
      touchGuestWindow();
      setBookingParts((prev) =>
        prev
          .map((it) => (it.id === partId ? { ...it, quantity: it.quantity + delta } : it))
          .filter((it) => it.quantity > 0)
      );
    },
    [touchGuestWindow]
  );

  const handleRemoveBookingPart = useCallback(
    (partId: string) => {
      touchGuestWindow();
      setBookingParts((prev) => prev.filter((it) => it.id !== partId));
    },
    [touchGuestWindow]
  );

  /* ── Form State ── */
  const [form, setForm] = useState<BookingFormData>(() => {
    const base = { ...initialForm };
    if (urlBrand) base.brand = urlBrand;
    if (urlTransmission) base.transmission = urlTransmission;
    if (urlMotorcycleId) base.motorcycleId = urlMotorcycleId;
    return base;
  });
  const [errors, setErrors] = useState<FormErrors>({});
  const [submitError, setSubmitError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [ticket, setTicket] = useState<TicketData | null>(null);

  // Auto-fill logged-in user's name & phone cleanly
  useEffect(() => {
    if (!user?.userId) return;
    fetch("/api/auth/profile", { cache: "no-store" })
      .then((r) => r.json())
      .then((d) => {
        if (d.user) {
          setForm((prev) => ({
            ...prev,
            name: prev.name || d.user.name || "",
            whatsapp: prev.whatsapp || d.user.phone || "",
            address: prev.address || d.user.profile?.address || "",
          }));
        }
      })
      .catch(() => {});
  }, [user?.userId]);

  useEffect(() => {
    if (urlBrand || urlTransmission || urlMotorcycleId) {
      queueMicrotask(() => {
        setForm((prev) => ({
          ...prev,
          brand:
            urlBrand && urlBrand !== ("Lainnya" as Brand)
              ? urlBrand
              : prev.brand,
          transmission:
            urlTransmission && urlTransmission !== ("Lainnya" as Transmission)
              ? urlTransmission
              : prev.transmission,
          motorcycleId:
            urlMotorcycleId && urlMotorcycleId !== "universal-motorcycle"
              ? urlMotorcycleId
              : prev.motorcycleId,
        }));
      });
    }
  }, [urlBrand, urlTransmission, urlMotorcycleId]);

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

  /**
   * Redirect user straight to Shopping Cart (/cart) as a "Beli Barang Saja (Tanpa Pasang)" flow,
   * automatically moving all selected bookingParts using official takeawayPrice so they can +/- in Cart.
   */
  const handleMoveToProductCart = useCallback(() => {
    if (bookingParts.length === 0) return;
    const motoLabel = selectedMotorcycle
      ? `${selectedMotorcycle.brand} ${selectedMotorcycle.name}`
      : "Bawa Pulang";

    addItemsBatch(
      bookingParts.map((bp) => ({
        product: {
          id: bp.id,
          name: bp.name,
          brand: bp.brand,
          category: bp.category,
          price: bp.takeawayPrice,
          description: `${bp.name} — Beli Bawa Pulang`,
          inStock: true,
          motorcycleIds: [],
          rating: 4.8,
        } as WizardSparepart,
        quantity: bp.quantity,
        motorcycleName: motoLabel,
      }))
    );

    setBookingParts([]);
    if (typeof window !== "undefined") {
      localStorage.removeItem(partsStorageKey);
    }
    router.push("/cart");
  }, [bookingParts, selectedMotorcycle, addItemsBatch, partsStorageKey, router]);

  const filteredPickerProducts = useMemo(() => {
    const q = pickerSearch.trim().toLowerCase();
    const list = liveProducts.filter((p) => !p.askPriceViaWa && typeof p.installPrice === "number");
    if (!q) return list.slice(0, 12);
    return list
      .filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          (p.subCategory || "").toLowerCase().includes(q) ||
          (p.sku || "").toLowerCase().includes(q)
      )
      .slice(0, 16);
  }, [liveProducts, pickerSearch]);

  const bookingPartsTotal = useMemo(
    () => bookingParts.reduce((sum, p) => sum + p.installPrice * p.quantity, 0),
    [bookingParts]
  );

  const bookingPartsCount = useMemo(
    () => bookingParts.reduce((sum, p) => sum + p.quantity, 0),
    [bookingParts]
  );

  const updateField = useCallback(
    <K extends keyof BookingFormData>(field: K, value: BookingFormData[K]) => {
      setForm((prev) => {
        const next = { ...prev, [field]: value };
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
      setSubmitError("");

      const validationErrors = validateForm(form, bookingParts.length);
      if (Object.keys(validationErrors).length > 0) {
        setErrors(validationErrors);
        return;
      }

      setIsSubmitting(true);
      try {
        const motoName = selectedMotorcycle
          ? `${selectedMotorcycle.brand} ${selectedMotorcycle.name}`
          : form.motorcycleId;

        const chosenServices = serviceTypes
          .filter((s) => form.selectedServices.includes(s.id))
          .map((s) => s.name);

        const partsSummary = bookingParts
          .map((p) => `${p.name} (${p.quantity}x Pasang)`)
          .join(", ");

        const serviceLabel =
          chosenServices.length > 0
            ? chosenServices.join(" + ")
            : `Pasang Produk (${bookingPartsCount} item)`;

        const combinedComplaint = [
          form.notes.trim(),
          partsSummary ? `Produk dipasang: ${partsSummary}` : "",
          `Metode: ${form.handlingMethod === "pickup" ? "Jemput / Panggil Mekanik" : "Datang ke Bengkel"}`,
          `Alamat: ${form.address.trim()}`,
        ]
          .filter(Boolean)
          .join(" • ");

        const res = await fetch("/api/bookings", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            customerName: form.name.trim(),
            customerPhone: form.whatsapp.trim(),
            vehicle: motoName,
            date: form.date,
            time: form.urgency === "darurat" ? "Segera (Darurat)" : "09:00 WIB",
            serviceType: serviceLabel,
            complaint: combinedComplaint,
            notes: partsSummary || form.notes.trim(),
          }),
        });

        const data = await res.json();
        if (!res.ok) {
          throw new Error(data.error || "Gagal menyimpan jadwal layanan");
        }

        const ticketCode = data.booking?.id
          ? `SRV-${String(data.booking.id).slice(-6).toUpperCase()}`
          : `SRV-${Date.now().toString().slice(-6)}`;

        setTicket({
          ticketId: ticketCode,
          formData: { ...form },
          motorcycleName: motoName,
          bookingParts: [...bookingParts],
          whatsappUrl: data.whatsappUrl,
          status: "pending",
          submittedAt: new Date().toLocaleString("id-ID", {
            dateStyle: "full",
            timeStyle: "short",
          }),
        });

        setBookingParts([]);
        if (typeof window !== "undefined") {
          localStorage.removeItem(partsStorageKey);
        }
      } catch (err: unknown) {
        setSubmitError(
          err instanceof Error ? err.message : "Terjadi kesalahan saat menyimpan jadwal layanan."
        );
      } finally {
        setIsSubmitting(false);
      }
    },
    [form, bookingParts, bookingPartsCount, selectedMotorcycle, partsStorageKey]
  );

  const resetAll = useCallback(() => {
    setTicket(null);
    setForm(initialForm);
    setErrors({});
    setSubmitError("");
  }, []);

  /* ── Shared Warm Automotive Styles ── */
  const inputClass = (fieldName: keyof FormErrors) =>
    `w-full rounded-xl transition-all duration-200 outline-none bg-surface border-2 ${
      errors[fieldName] ? "border-accent" : "border-border focus:border-primary/50"
    } pl-11 pr-4 py-3 text-base text-foreground placeholder:text-muted/50`;

  const selectClass = (fieldName: keyof FormErrors) =>
    `w-full rounded-xl transition-all duration-200 outline-none bg-surface border-2 ${
      errors[fieldName] ? "border-accent" : "border-border focus:border-primary/50"
    } pl-11 pr-4 py-3 text-base text-foreground appearance-none cursor-pointer`;

  const textareaClass = (fieldName?: keyof FormErrors) =>
    `w-full rounded-xl transition-all duration-200 outline-none resize-none bg-surface border-2 ${
      fieldName && errors[fieldName] ? "border-accent" : "border-border focus:border-primary/50"
    } pl-11 pr-4 py-3 text-base text-foreground placeholder:text-muted/50`;

  const labelClass = "block text-sm font-semibold text-foreground mb-2";
  const errorClass = "text-accent text-xs mt-1.5 flex items-center gap-1 font-medium";
  const sectionTitleClass =
    "font-display font-extrabold text-lg text-foreground flex items-center gap-2.5 mb-5";
  const cardClass = "bg-surface border-2 border-border shadow-sm rounded-2xl p-5 md:p-7";

  if (ticket) {
    return (
      <div className="min-h-screen py-10 md:py-14">
        <div className="max-w-3xl mx-auto px-4 md:px-10">
          <TicketView ticket={ticket} onReset={resetAll} cardClass={cardClass} />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      <section className="relative pt-8 pb-12 md:pt-12 md:pb-16">
        <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-primary/0 via-primary to-primary/0" />

        <div className="max-w-4xl mx-auto px-4 md:px-10 lg:px-16">
          {/* Header */}
          <motion.div
            initial="hidden"
            animate="visible"
            variants={stagger}
            className="mb-8 max-w-3xl mx-auto text-center"
          >
            <motion.div
              variants={fadeUp}
              custom={0}
              className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full font-medium mb-4 bg-primary-light text-primary border-2 border-primary/20 text-sm"
            >
              <CalendarDays className="w-4 h-4" />
              Layanan Servis Bengkel
            </motion.div>

            <motion.h1
              variants={fadeUp}
              custom={1}
              className="font-display font-extrabold leading-[1.1] tracking-tight mb-3 text-3xl md:text-4xl lg:text-5xl"
            >
              <span className="text-foreground">Pesan </span>
              <span className="text-primary">Layanan Bengkel</span>
            </motion.h1>

            <motion.p variants={fadeUp} custom={2} className="leading-relaxed text-muted text-base md:text-lg">
              Tambahkan produk yang mau dipasang atau pilih layanan servis motor di bawah ini.
            </motion.p>
          </motion.div>

          {/* ═══ STEP-BY-STEP SOP BAR (Layanan Bengkel) ═══ */}
          <div className="mb-5 p-3.5 rounded-2xl bg-surface border border-border grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs">
            <div className="flex items-center gap-2.5 p-2 rounded-xl bg-primary-light/60 border border-primary/25">
              <span className="w-6 h-6 rounded-full bg-primary text-white font-black flex items-center justify-center shrink-0">
                1
              </span>
              <div>
                <p className="font-bold text-foreground leading-tight">Cek Produk Pasang</p>
                <p className="text-[11px] text-muted">Tambah / ubah item dipasang</p>
              </div>
            </div>
            <div className="flex items-center gap-2.5 p-2 rounded-xl bg-surface-hover border border-border">
              <span className="w-6 h-6 rounded-full bg-[#2C2416] text-[#FDE68A] font-black flex items-center justify-center shrink-0">
                2
              </span>
              <div>
                <p className="font-bold text-foreground leading-tight">Data Diri &amp; Motor</p>
                <p className="text-[11px] text-muted">Nama, WA, motor &amp; metode</p>
              </div>
            </div>
            <div className="flex items-center gap-2.5 p-2 rounded-xl bg-surface-hover border border-border">
              <span className="w-6 h-6 rounded-full bg-[#2C2416] text-[#FDE68A] font-black flex items-center justify-center shrink-0">
                3
              </span>
              <div>
                <p className="font-bold text-foreground leading-tight">Jadwal &amp; Konfirmasi WA</p>
                <p className="text-[11px] text-muted">Masuk antrean kasir bengkel</p>
              </div>
            </div>
          </div>

          {justAddedBanner && (
            <div className="mb-4 p-3.5 rounded-xl bg-emerald-50 border-2 border-emerald-300 text-emerald-900 text-xs font-bold flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <CheckCircle className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>
                  <strong>&ldquo;{justAddedBanner}&rdquo;</strong> otomatis masuk ke daftar produk yang akan dipasang. Silakan lengkapi Data Diri, Motor, dan Jadwal di bawah!
                </span>
              </div>
              <button
                type="button"
                onClick={() => setJustAddedBanner("")}
                className="p-1 hover:bg-emerald-200/60 rounded cursor-pointer shrink-0"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          )}

          {/* ═══ MULTI-ITEM PRODUK UNTUK DIPASANG (BISA TAMBAH, +/- QTY, HAPUS, ATAU PINDAH KE KERANJANG BELANJA) ═══ */}
          <div
            id="daftar-produk-pasang"
            ref={partsSectionRef}
            className="mb-6 classic-card border-2 border-primary/35 bg-primary-light/30 p-4 md:p-5 rounded-2xl space-y-4"
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-start gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-primary-light border border-primary/30 flex items-center justify-center shrink-0">
                  <Package className="w-5 h-5 text-primary" />
                </div>
                <div>
                  <h2 className="font-display font-extrabold text-base text-foreground">
                    Produk yang Akan Dipasang ({bookingPartsCount} item)
                  </h2>
                  <p className="text-xs text-muted">
                    Harga sudah termasuk ongkos pasang mekanik (estimasi normal). Tambah atau hapus item di sini.
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setShowAddPicker((v) => !v)}
                className="btn-primary text-xs py-2.5 px-3.5 font-bold inline-flex items-center justify-center gap-1.5 shrink-0 cursor-pointer"
                id="btn-toggle-add-booking-part"
              >
                {showAddPicker ? <X className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
                <span>{showAddPicker ? "Tutup Pilihan" : "+ Tambah Item Produk"}</span>
              </button>
            </div>

            {/* Inline Live Product Picker */}
            {showAddPicker && (
              <div className="p-3.5 rounded-xl bg-surface border-2 border-border space-y-3 shadow-xs">
                <div className="relative">
                  <Search className="w-4 h-4 text-muted absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    value={pickerSearch}
                    onChange={(e) => setPickerSearch(e.target.value)}
                    placeholder="Cari nama oli, ban, kampas rem, v-belt, aki..."
                    className="w-full bg-surface-hover border border-border rounded-xl pl-9 pr-3 py-2 text-sm text-foreground focus:outline-none focus:border-primary"
                  />
                </div>
                <div className="max-h-60 overflow-y-auto divide-y divide-border rounded-xl border border-border">
                  {filteredPickerProducts.length === 0 ? (
                    <p className="p-4 text-xs text-muted text-center">
                      Produk tidak ditemukan.
                    </p>
                  ) : (
                    filteredPickerProducts.map((p) => (
                      <div
                        key={p.id}
                        className="p-2.5 sm:px-3 flex items-center justify-between gap-2 bg-surface hover:bg-surface-hover transition-colors"
                      >
                        <div className="min-w-0">
                          <p className="text-xs sm:text-sm font-bold text-foreground truncate">
                            {p.name}
                          </p>
                          <p className="text-[11px] text-muted tabular-nums">
                            {p.subCategory || p.categoryName} • Pasang:{" "}
                            <strong className="text-primary">
                              {formatRupiah(Number(p.installPrice || 0))}
                            </strong>
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleAddBookingPart(p)}
                          className="px-3 py-1.5 rounded-lg bg-primary-light hover:bg-primary hover:text-white text-primary border border-primary/30 text-xs font-bold shrink-0 cursor-pointer transition-colors"
                        >
                          + Pilih
                        </button>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}

            {/* Selected Items List */}
            {bookingParts.length === 0 ? (
              <div className="p-3.5 rounded-xl bg-surface/80 border border-dashed border-border text-xs text-muted text-center">
                Belum ada produk tambahan yang dipilih untuk dipasang (opsional jika hanya ingin booking servis rutin).
              </div>
            ) : (
              <div className="space-y-2">
                {bookingParts.map((item) => (
                  <div
                    key={item.id}
                    className="p-3 sm:p-3.5 rounded-xl bg-surface border border-border flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="font-bold text-sm text-foreground truncate">{item.name}</p>
                      <p className="text-xs text-muted tabular-nums">
                        {item.brand} • Pasang di bengkel: {formatRupiah(item.installPrice)} / pcs
                      </p>
                    </div>

                    <div className="flex items-center justify-between sm:justify-end gap-3 shrink-0">
                      {/* Qty Controls */}
                      <div className="flex items-center border border-border rounded-lg overflow-hidden bg-surface-hover">
                        <button
                          type="button"
                          onClick={() => handleUpdatePartQty(item.id, -1)}
                          className="w-8 h-8 flex items-center justify-center hover:bg-surface text-foreground cursor-pointer"
                          aria-label={`Kurangi jumlah ${item.name}`}
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="w-9 text-center text-xs font-bold tabular-nums">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleUpdatePartQty(item.id, 1)}
                          className="w-8 h-8 flex items-center justify-center hover:bg-surface text-foreground cursor-pointer"
                          aria-label={`Tambah jumlah ${item.name}`}
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <span className="font-display font-black text-sm text-primary tabular-nums min-w-[84px] text-right">
                        {formatRupiah(item.installPrice * item.quantity)}
                      </span>

                      <button
                        type="button"
                        onClick={() => handleRemoveBookingPart(item.id)}
                        className="p-2 rounded-lg text-muted hover:text-red-600 hover:bg-red-50 border border-transparent hover:border-red-200 transition-colors cursor-pointer"
                        aria-label={`Hapus ${item.name}`}
                        title="Hapus item"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}

                {/* Redirect Action to Belanja Barang (Cart) — NO service/buy radio toggle inside form */}
                <div className="pt-2 border-t border-primary/20 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                  <p className="text-[11px] text-muted">
                    Halaman ini khusus <strong>layanan servis &amp; pasang</strong>. Ingin membeli barangnya saja (bawa pulang)?
                  </p>
                  <button
                    type="button"
                    onClick={handleMoveToProductCart}
                    id="btn-move-to-cart"
                    className="btn-secondary text-xs py-2 px-3.5 font-bold inline-flex items-center justify-center gap-1.5 border-primary/40 hover:border-primary text-primary shrink-0 cursor-pointer"
                  >
                    <ShoppingCart className="w-3.5 h-3.5" />
                    <span>Beli Barang Saja → Pindah ke Keranjang</span>
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* ── Form ── */}
          <form onSubmit={handleSubmit} noValidate className="space-y-6">
            {/* SECTION 1: Data Diri */}
            <div className={cardClass}>
              <div className={sectionTitleClass}>
                <div className="w-8 h-8 rounded-lg flex items-center justify-center bg-primary-light border-2 border-primary/20">
                  <User className="w-5 h-5 text-primary" />
                </div>
                Data Diri Pelanggan
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div>
                  <label htmlFor="booking-name" className={labelClass}>
                    Nama Lengkap
                  </label>
                  <div className="relative">
                    <User className="absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none w-5 h-5 text-muted/50" />
                    <input
                      type="text"
                      id="booking-name"
                      placeholder="Masukkan nama lengkap"
                      value={form.name}
                      onChange={(e) => updateField("name", e.target.value)}
                      className={inputClass("name")}
                    />
                  </div>
                  {errors.name && (
                    <p className={errorClass}>
                      <AlertCircle className="w-3 h-3 shrink-0" />
                      {errors.name}
                    </p>
                  )}
                </div>

                <div>
                  <label htmlFor="booking-wa" className={labelClass}>
                    Nomor WhatsApp
                  </label>
                  <div className="relative">
                    <Phone className="absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none w-5 h-5 text-muted/50" />
                    <input
                      type="tel"
                      id="booking-wa"
                      placeholder="08xxxxxxxxxx"
                      value={form.whatsapp}
                      onChange={(e) => updateField("whatsapp", e.target.value)}
                      className={inputClass("whatsapp")}
                    />
                  </div>
                  {errors.whatsapp && (
                    <p className={errorClass}>
                      <AlertCircle className="w-3 h-3 shrink-0" />
                      {errors.whatsapp}
                    </p>
                  )}
                </div>

                <div className="md:col-span-2">
                  <label htmlFor="booking-address" className={labelClass}>
                    Alamat atau Patokan Jalan
                  </label>
                  <div className="relative">
                    <MapPin className="absolute left-3.5 top-3 pointer-events-none w-5 h-5 text-muted/50" />
                    <textarea
                      id="booking-address"
                      rows={2}
                      placeholder="Tuliskan alamat lengkap atau patokan jalan..."
                      value={form.address}
                      onChange={(e) => updateField("address", e.target.value)}
                      className={textareaClass("address")}
                    />
                  </div>
                  {errors.address && (
                    <p className={errorClass}>
                      <AlertCircle className="w-3 h-3 shrink-0" />
                      {errors.address}
                    </p>
                  )}
                </div>
              </div>
            </div>

            {/* SECTION 2: Kendaraan & Layanan */}
            <div className={cardClass}>
              <div className={sectionTitleClass}>
                <div className="w-8 h-8 rounded-lg flex items-center justify-center bg-primary-light border-2 border-primary/20">
                  <Bike className="w-5 h-5 text-primary" />
                </div>
                Detail Kendaraan dan Layanan
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-6">
                <div>
                  <label htmlFor="booking-brand" className={labelClass}>
                    Merek Motor
                  </label>
                  <div className="relative">
                    <Bike className="absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none w-5 h-5 text-muted/50" />
                    <select
                      id="booking-brand"
                      value={form.brand}
                      onChange={(e) => updateField("brand", e.target.value as Brand | "")}
                      className={selectClass("brand")}
                    >
                      <option value="">-- Pilih Merek --</option>
                      {brands.map((b) => (
                        <option key={b.name} value={b.name}>
                          {b.name}
                        </option>
                      ))}
                    </select>
                  </div>
                  {errors.brand && (
                    <p className={errorClass}>
                      <AlertCircle className="w-3 h-3 shrink-0" />
                      {errors.brand}
                    </p>
                  )}
                </div>

                <div>
                  <label htmlFor="booking-transmission" className={labelClass}>
                    Transmisi
                  </label>
                  <div className="relative">
                    <Zap className="absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none w-5 h-5 text-muted/50" />
                    <select
                      id="booking-transmission"
                      value={form.transmission}
                      onChange={(e) => updateField("transmission", e.target.value as Transmission | "")}
                      disabled={!form.brand}
                      className={selectClass("transmission")}
                    >
                      <option value="">-- Pilih Transmisi --</option>
                      {filteredTransmissions.map((t) => (
                        <option key={t} value={t}>
                          {t}
                        </option>
                      ))}
                    </select>
                  </div>
                  {errors.transmission && (
                    <p className={errorClass}>
                      <AlertCircle className="w-3 h-3 shrink-0" />
                      {errors.transmission}
                    </p>
                  )}
                </div>

                <div>
                  <label htmlFor="booking-model" className={labelClass}>
                    Model Motor
                  </label>
                  <div className="relative">
                    <Bike className="absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none w-5 h-5 text-muted/50" />
                    <select
                      id="booking-model"
                      value={form.motorcycleId}
                      onChange={(e) => updateField("motorcycleId", e.target.value)}
                      disabled={!form.transmission}
                      className={selectClass("motorcycleId")}
                    >
                      <option value="">-- Pilih Model --</option>
                      {filteredMotorcycles.map((m) => (
                        <option key={m.id} value={m.id}>
                          {m.name} ({m.cc}cc)
                        </option>
                      ))}
                    </select>
                  </div>
                  {errors.motorcycleId && (
                    <p className={errorClass}>
                      <AlertCircle className="w-3 h-3 shrink-0" />
                      {errors.motorcycleId}
                    </p>
                  )}
                </div>
              </div>

              <div>
                <label className={labelClass}>
                  Jenis Layanan — Pilih Satu atau Lebih {bookingParts.length > 0 ? "(Opsional jika sudah pilih produk)" : ""}
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {serviceTypes.map((svc) => {
                    const isSelected = form.selectedServices.includes(svc.id);
                    return (
                      <button
                        key={svc.id}
                        type="button"
                        onClick={() => toggleService(svc.id)}
                        className={`group w-full text-left rounded-xl p-4 flex items-start gap-3 transition-all duration-200 cursor-pointer border-2 ${
                          isSelected
                            ? "bg-primary-light border-primary/50 shadow-sm"
                            : "bg-surface-hover border-border hover:border-primary/25"
                        }`}
                        id={`service-${svc.id}`}
                      >
                        <div
                          className={`shrink-0 w-5 h-5 rounded-md mt-0.5 flex items-center justify-center transition-all ${
                            isSelected
                              ? "bg-primary text-white"
                              : "bg-surface border-2 border-border"
                          }`}
                        >
                          {isSelected && <CheckCircle className="w-3.5 h-3.5" />}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-semibold text-base text-foreground">
                              {svc.name}
                            </span>
                            <span className="font-display font-bold shrink-0 text-base text-primary tabular-nums">
                              {formatRupiah(svc.price)}
                            </span>
                          </div>
                          <span className="block mt-0.5 text-xs text-muted">
                            {svc.duration} • {svc.description.slice(0, 60)}...
                          </span>
                        </div>
                      </button>
                    );
                  })}
                </div>
                {errors.selectedServices && (
                  <p className={errorClass}>
                    <AlertCircle className="w-3 h-3 shrink-0" />
                    {errors.selectedServices}
                  </p>
                )}
              </div>

              <div className="mt-6">
                <ServiceCalculator
                  selectedServiceIds={form.selectedServices}
                  sparepartPrice={bookingPartsTotal}
                  sparepartCount={bookingPartsCount}
                />
              </div>
            </div>

            {/* SECTION 3: Metode Penanganan */}
            <div className={cardClass}>
              <div className={sectionTitleClass}>
                <div className="w-8 h-8 rounded-lg flex items-center justify-center bg-primary-light border-2 border-primary/20">
                  <Truck className="w-5 h-5 text-primary" />
                </div>
                Metode Penanganan
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <button
                  type="button"
                  onClick={() => updateField("handlingMethod", "self")}
                  className={`group flex flex-col items-center gap-3 p-6 rounded-2xl cursor-pointer transition-all duration-300 border-2 ${
                    form.handlingMethod === "self"
                      ? "bg-primary-light border-primary/50 shadow-md"
                      : "bg-surface-hover border-border hover:border-primary/25"
                  }`}
                  id="method-self"
                >
                  <div
                    className={`w-14 h-14 rounded-xl flex items-center justify-center border-2 ${
                      form.handlingMethod === "self"
                        ? "bg-primary/15 border-primary/30"
                        : "bg-surface border-border"
                    }`}
                  >
                    <Building2
                      className={`w-7 h-7 ${
                        form.handlingMethod === "self" ? "text-primary" : "text-muted/60"
                      }`}
                    />
                  </div>
                  <div className="text-center">
                    <p className="font-display font-bold text-base text-foreground">
                      Bawa Motor Sendiri ke Bengkel
                    </p>
                    <p className="mt-1 text-sm text-muted">
                      Antar motor langsung ke lokasi bengkel
                    </p>
                  </div>
                  {form.handlingMethod === "self" && <CheckCircle className="w-6 h-6 text-primary" />}
                </button>

                <button
                  type="button"
                  onClick={() => updateField("handlingMethod", "pickup")}
                  className={`group flex flex-col items-center gap-3 p-6 rounded-2xl cursor-pointer transition-all duration-300 border-2 ${
                    form.handlingMethod === "pickup"
                      ? "bg-primary-light border-primary/50 shadow-md"
                      : "bg-surface-hover border-border hover:border-primary/25"
                  }`}
                  id="method-pickup"
                >
                  <div
                    className={`w-14 h-14 rounded-xl flex items-center justify-center border-2 ${
                      form.handlingMethod === "pickup"
                        ? "bg-primary/15 border-primary/30"
                        : "bg-surface border-border"
                    }`}
                  >
                    <Truck
                      className={`w-7 h-7 ${
                        form.handlingMethod === "pickup" ? "text-primary" : "text-muted/60"
                      }`}
                    />
                  </div>
                  <div className="text-center">
                    <p className="font-display font-bold text-base text-foreground">
                      Minta Dijemput / Panggil Mekanik
                    </p>
                    <p className="mt-1 text-sm text-muted">
                      Mekanik datang ke lokasi Anda
                    </p>
                  </div>
                  {form.handlingMethod === "pickup" && <CheckCircle className="w-6 h-6 text-primary" />}
                </button>
              </div>
              {errors.handlingMethod && (
                <p className={`mt-3 ${errorClass}`}>
                  <AlertCircle className="w-3 h-3 shrink-0" />
                  {errors.handlingMethod}
                </p>
              )}
            </div>

            {/* SECTION 4: Waktu & Urgensi */}
            <div className={cardClass}>
              <div className={sectionTitleClass}>
                <div className="w-8 h-8 rounded-lg flex items-center justify-center bg-primary-light border-2 border-primary/20">
                  <Timer className="w-5 h-5 text-primary" />
                </div>
                Waktu dan Urgensi
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-5">
                <div>
                  <label htmlFor="booking-date" className={labelClass}>
                    Tanggal Servis
                  </label>
                  <div className="relative">
                    <CalendarDays className="absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none w-5 h-5 text-muted/50" />
                    <input
                      type="date"
                      id="booking-date"
                      min={getTodayString()}
                      value={form.date}
                      onChange={(e) => updateField("date", e.target.value)}
                      className={`${inputClass("date")} cursor-pointer`}
                    />
                  </div>
                  {errors.date && (
                    <p className={errorClass}>
                      <AlertCircle className="w-3 h-3 shrink-0" />
                      {errors.date}
                    </p>
                  )}
                </div>

                <div>
                  <label htmlFor="booking-urgency" className={labelClass}>
                    Tingkat Urgensi
                  </label>
                  <div className="relative">
                    <AlertTriangle className="absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none w-5 h-5 text-muted/50" />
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
                  {errors.urgency && (
                    <p className={errorClass}>
                      <AlertCircle className="w-3 h-3 shrink-0" />
                      {errors.urgency}
                    </p>
                  )}
                </div>
              </div>

              <div>
                <label htmlFor="booking-notes" className={labelClass}>
                  Catatan Keluhan (Opsional)
                </label>
                <div className="relative">
                  <FileText className="absolute left-3.5 top-3 pointer-events-none w-5 h-5 text-muted/50" />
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
            </div>

            {/* SECTION 5: Estimasi Biaya & Ringkasan */}
            <OrderSummaryReceipt
              selectedMotorcycle={selectedMotorcycle}
              selectedServiceIds={form.selectedServices}
              bookingParts={bookingParts}
              onMoveToCart={handleMoveToProductCart}
            />

            {submitError && (
              <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm font-semibold flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{submitError}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={isSubmitting}
              id="booking-submit"
              className="w-full group inline-flex items-center justify-center gap-2.5 rounded-xl transition-all duration-300 cursor-pointer disabled:opacity-60 px-9 py-4 bg-primary text-white hover:bg-primary-hover shadow-lg text-lg font-bold"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  Memproses Jadwal Layanan...
                </>
              ) : (
                <>
                  <Wrench className="w-5 h-5" />
                  Pesan Layanan Sekarang
                  <ArrowRight className="w-5 h-5 transition-transform group-hover:translate-x-1" />
                </>
              )}
            </button>
          </form>
        </div>
      </section>
    </div>
  );
}

/* ═══════════════════════════════════════════
   ORDER SUMMARY RECEIPT (Warm Automotive Theme)
   ═══════════════════════════════════════════ */
function OrderSummaryReceipt({
  selectedMotorcycle,
  selectedServiceIds,
  bookingParts,
  onMoveToCart,
}: {
  selectedMotorcycle: Motorcycle | null;
  selectedServiceIds: string[];
  bookingParts: BookingPartItem[];
  onMoveToCart: () => void;
}) {
  const selectedServices = serviceTypes.filter((s) => selectedServiceIds.includes(s.id));
  const serviceCost = selectedServices.reduce((sum, s) => sum + s.price, 0);
  const partsInstallCost = bookingParts.reduce(
    (sum, p) => sum + p.installPrice * p.quantity,
    0
  );
  const totalCost = serviceCost + partsInstallCost;

  const hasContent = selectedMotorcycle || selectedServices.length > 0 || bookingParts.length > 0;

  if (!hasContent) {
    return (
      <div className="rounded-2xl p-6 text-center bg-surface border-2 border-dashed border-border">
        <Receipt className="w-10 h-10 mx-auto mb-3 text-muted/40" />
        <p className="font-display font-bold text-base text-muted">
          Estimasi Biaya &amp; Ringkasan Layanan
        </p>
        <p className="mt-1 text-sm text-muted/75">
          Pilih motor, layanan, atau produk di atas untuk melihat rincian estimasi biaya.
        </p>
      </div>
    );
  }

  return (
    <div className="rounded-2xl overflow-hidden bg-surface border-2 border-primary/40 shadow-md">
      <div className="px-6 py-4 text-center border-b-2 border-border border-dashed bg-primary-light/40">
        <div className="flex items-center justify-center gap-2 mb-1">
          <Receipt className="w-5 h-5 text-primary" />
          <h3 className="font-display font-extrabold uppercase tracking-wider text-base text-foreground">
            Estimasi Biaya &amp; Ringkasan Layanan
          </h3>
        </div>
        <p className="text-xs text-muted">
          Bengkel Bintang Uli Motor — Khusus Layanan &amp; Pemasangan
        </p>
      </div>

      <div className="px-6 py-5 space-y-4">
        {selectedMotorcycle && (
          <div>
            <p className="text-xs text-muted uppercase tracking-wide font-bold mb-1 flex items-center gap-1.5">
              <Bike className="w-3.5 h-3.5 text-primary" />
              Kendaraan
            </p>
            <p className="font-display font-bold text-base text-foreground">
              {selectedMotorcycle.brand} {selectedMotorcycle.name} ({selectedMotorcycle.transmission})
            </p>
          </div>
        )}

        {selectedServices.length > 0 && (
          <div className="pt-3 border-t border-dashed border-border">
            <p className="text-xs text-muted uppercase tracking-wide font-bold mb-2 flex items-center gap-1.5">
              <Wrench className="w-3.5 h-3.5 text-primary" />
              Layanan Servis
            </p>
            <div className="space-y-1.5">
              {selectedServices.map((svc) => (
                <div key={svc.id} className="flex items-center justify-between text-sm">
                  <span className="text-foreground">{svc.name}</span>
                  <span className="font-mono font-bold text-foreground tabular-nums">
                    {formatRupiah(svc.price)}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {bookingParts.length > 0 && (
          <div className="pt-3 border-t border-dashed border-border space-y-2.5">
            <p className="text-xs text-muted uppercase tracking-wide font-bold flex items-center gap-1.5">
              <Package className="w-3.5 h-3.5 text-primary" />
              Produk Sekalian Pasang di Bengkel
            </p>
            <div className="space-y-1.5">
              {bookingParts.map((part) => (
                <div key={part.id} className="flex items-center justify-between gap-2 text-sm">
                  <span className="text-foreground truncate">
                    {part.name}{" "}
                    <span className="text-muted text-xs">× {part.quantity}</span>
                  </span>
                  <span className="font-mono font-bold text-foreground tabular-nums shrink-0">
                    {formatRupiah(part.installPrice * part.quantity)}
                  </span>
                </div>
              ))}
            </div>

            <div className="p-3 rounded-xl bg-surface-hover border border-border flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <span className="text-xs text-muted">
                Tidak jadi pasang di bengkel dan mau beli barangnya saja?
              </span>
              <button
                type="button"
                onClick={onMoveToCart}
                className="text-xs font-bold text-primary hover:underline inline-flex items-center gap-1 shrink-0 cursor-pointer"
              >
                <ShoppingCart className="w-3.5 h-3.5" />
                Alihkan ke Keranjang Belanja →
              </button>
            </div>
          </div>
        )}
      </div>

      <div className="px-6 py-4 border-t-2 border-border border-dashed bg-primary-light/30">
        <div className="flex items-center justify-between mb-1">
          <span className="font-display font-bold text-lg text-foreground">
            Total Estimasi Biaya
          </span>
          <span className="font-display font-black text-2xl text-primary tabular-nums">
            {formatRupiah(totalCost)}
          </span>
        </div>
        <div className="flex items-start gap-1.5 mt-2">
          <Info className="w-3.5 h-3.5 shrink-0 mt-0.5 text-muted" />
          <p className="text-[11px] text-muted italic leading-tight">
            Total bersifat estimasi pengerjaan normal. Jika ada baut macet/tambahan pengerjaan akan dikonfirmasi sebelum dibongkar.
          </p>
        </div>
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════
   TICKET VIEW
   ═══════════════════════════════════════════ */
function TicketView({
  ticket,
  onReset,
  cardClass,
}: {
  ticket: TicketData;
  onReset: () => void;
  cardClass: string;
}) {
  const selectedServices = serviceTypes.filter((s) =>
    ticket.formData.selectedServices.includes(s.id)
  );
  const partsTotal = ticket.bookingParts.reduce(
    (sum, p) => sum + p.installPrice * p.quantity,
    0
  );
  const totalPrice =
    selectedServices.reduce((sum, s) => sum + s.price, 0) + partsTotal;

  const urgencyLabels: Record<string, string> = {
    santai: "🟢 Santai / Ditinggal",
    standar: "🟡 Standar / Ditungguin",
    darurat: "🔴 Darurat",
  };

  const methodLabels: Record<string, string> = {
    self: "Bawa Sendiri ke Bengkel",
    pickup: "Dijemput / Panggil Mekanik",
  };

  const config = statusConfig[ticket.status];
  const Icon = config.icon;

  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-6"
    >
      <div className="text-center mb-2">
        <div className="inline-flex w-16 h-16 rounded-full items-center justify-center mb-4 bg-emerald-50 border-2 border-emerald-300">
          <CheckCircle className="w-8 h-8 text-emerald-600" />
        </div>
        <h2 className="font-display font-extrabold text-3xl text-foreground">
          Jadwal Layanan Terdaftar!
        </h2>
        <p className="mt-1 text-base text-muted">
          Data booking Anda sudah masuk ke antrean kasir Bengkel Bintang Uli Motor.
        </p>
      </div>

      <div className={cardClass}>
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <Hash className="w-5 h-5 text-primary" />
            <span className="text-sm text-muted font-semibold">Kode Layanan</span>
          </div>
          <span className="font-display font-bold text-xl text-primary font-mono">
            {ticket.ticketId}
          </span>
        </div>
        <div className="flex items-center gap-2 text-xs text-muted">
          <Icon className={`w-4 h-4 ${config.colorCls}`} />
          <span>{config.label} • {ticket.submittedAt}</span>
        </div>
      </div>

      <div className={cardClass}>
        <h3 className="font-display font-bold mb-4 text-lg text-foreground">
          Ringkasan Pesanan Layanan
        </h3>
        <div className="space-y-2.5 text-sm">
          <InfoRow label="Pelanggan" value={ticket.formData.name} />
          <InfoRow label="WhatsApp" value={ticket.formData.whatsapp} />
          <InfoRow label="Alamat" value={ticket.formData.address} />
          <InfoRow label="Motor" value={ticket.motorcycleName} />
          <InfoRow label="Metode" value={methodLabels[ticket.formData.handlingMethod] || "-"} />
          <InfoRow label="Tanggal" value={ticket.formData.date} />
          <InfoRow label="Urgensi" value={urgencyLabels[ticket.formData.urgency] || "-"} />
          {ticket.formData.notes && <InfoRow label="Keluhan" value={ticket.formData.notes} />}

          <div className="pt-3 border-t border-border space-y-1.5">
            {selectedServices.map((svc) => (
              <div key={svc.id} className="flex items-center justify-between">
                <span className="text-foreground">{svc.name}</span>
                <span className="font-display font-bold text-primary tabular-nums">
                  {formatRupiah(svc.price)}
                </span>
              </div>
            ))}
            {ticket.bookingParts.map((part) => (
              <div key={part.id} className="flex items-center justify-between">
                <span className="text-foreground">
                  Pasang: {part.name} × {part.quantity}
                </span>
                <span className="font-display font-bold text-primary tabular-nums">
                  {formatRupiah(part.installPrice * part.quantity)}
                </span>
              </div>
            ))}
          </div>

          <div className="pt-3 border-t border-border flex items-center justify-between">
            <span className="font-display font-bold text-lg text-foreground">
              Estimasi Total
            </span>
            <span className="font-display font-extrabold text-2xl text-primary tabular-nums">
              {formatRupiah(totalPrice)}
            </span>
          </div>
        </div>
      </div>

      <div className="p-5 rounded-2xl border-2 bg-emerald-50 border-emerald-300 text-emerald-950 shadow-sm space-y-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-emerald-600 text-white flex items-center justify-center shrink-0">
            <Send className="w-5 h-5" />
          </div>
          <div>
            <h4 className="font-display font-extrabold text-base">
              Konfirmasi Cepat ke WhatsApp Bengkel
            </h4>
            <p className="text-xs text-emerald-900">
              Kirim rincian jadwal layanan ini ke WhatsApp kasir agar slot mekanik langsung disiapkan.
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => {
            if (ticket.whatsappUrl) {
              window.open(ticket.whatsappUrl, "_blank");
              return;
            }
            const bengkelPhone = process.env.NEXT_PUBLIC_WHATSAPP_BENGKEL || "6281234567890";
            const serviceNames = selectedServices.map((s) => s.name).join(", ");
            const partNames = ticket.bookingParts.map((p) => `${p.name} (${p.quantity}x)`).join(", ");
            const waText = `Halo Bengkel Bintang Uli Motor, saya sudah pesan layanan:\n• Kode: ${ticket.ticketId}\n• Nama: ${ticket.formData.name}\n• Motor: ${ticket.motorcycleName}\n• Layanan: ${serviceNames || "-"}\n• Produk dipasang: ${partNames || "-"}\n• Tanggal: ${ticket.formData.date}\n• Estimasi Total: ${formatRupiah(totalPrice)}`;
            window.open(`https://wa.me/${bengkelPhone}?text=${encodeURIComponent(waText)}`, "_blank");
          }}
          className="w-full py-3.5 px-5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold text-sm md:text-base flex items-center justify-center gap-2 shadow-md cursor-pointer"
        >
          <Send className="w-4 h-4" />
          Kirim Konfirmasi ke WhatsApp Bengkel
        </button>
      </div>

      <button
        type="button"
        onClick={onReset}
        className="w-full inline-flex items-center justify-center gap-2 font-semibold rounded-xl px-6 py-3.5 bg-surface-hover text-muted hover:text-foreground border-2 border-border hover:border-primary/30 text-sm cursor-pointer"
        id="booking-reset"
      >
        <RotateCcw className="w-4 h-4" />
        Buat Jadwal Layanan Baru
      </button>
    </motion.div>
  );
}

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-start gap-3">
      <span className="shrink-0 text-muted font-medium w-24">{label}</span>
      <span className="text-foreground font-semibold">{value}</span>
    </div>
  );
}
