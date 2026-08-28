"use client";

import React, { useState, useMemo, useCallback } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  Search,
  Package,
  CheckCircle,
  XCircle,
  ShoppingBag,
  ChevronRight,
  ArrowLeft,
  Bike,
  Settings,
  Zap,
  Wrench,
  X,
  ArrowRight,
} from "lucide-react";
import { useTheme } from "@/context/ThemeContext";
import {
  brands,
  motorcycles,
  getSparepartsForMotorcycle,
  formatRupiah,
  type Brand,
  type Transmission,
  type Motorcycle,
  type WizardSparepart,
} from "@/data/motorcycles";

/* ─── Animation Variants ──────────────────── */
const fadeUp = {
  hidden: { opacity: 0, y: 24 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: {
      delay: i * 0.06,
      duration: 0.45,
      ease: [0.25, 0.46, 0.45, 0.94] as const,
    },
  }),
} as const;

const stagger = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.06 } },
};

const pageTransition = {
  initial: { opacity: 0, x: 40 },
  animate: { opacity: 1, x: 0, transition: { duration: 0.4, ease: [0.25, 0.46, 0.45, 0.94] as const } },
  exit: { opacity: 0, x: -40, transition: { duration: 0.25 } },
} as const;

/* ─── Wizard Steps ────────────────────────── */
type WizardStep = 1 | 2 | 3 | 4;
const stepLabels: Record<WizardStep, string> = {
  1: "Pilih Merek",
  2: "Pilih Transmisi",
  3: "Pilih Tipe Motor",
  4: "Katalog Sparepart",
};

/* ═══════════════════════════════════════════
   BOOKING CONFIRMATION MODAL
   ═══════════════════════════════════════════ */
function BookingModal({
  isOpen,
  onClose,
  onConfirm,
  part,
  motorcycle,
  isModern,
}: {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  part: WizardSparepart | null;
  motorcycle: Motorcycle | null;
  isModern: boolean;
}) {
  if (!part || !motorcycle) return null;

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25 }}
          className="fixed inset-0 z-[100] flex items-center justify-center p-4"
          onClick={onClose}
          id="booking-modal-overlay"
        >
          {/* Backdrop */}
          <div
            className={`absolute inset-0 ${
              isModern
                ? "bg-black/70 backdrop-blur-sm"
                : "bg-black/50"
            }`}
          />

          {/* Modal Content */}
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 10 }}
            transition={{ duration: 0.3, ease: [0.25, 0.46, 0.45, 0.94] }}
            onClick={(e) => e.stopPropagation()}
            className={`
              relative z-10 w-full max-w-md rounded-2xl p-6 md:p-8
              ${
                isModern
                  ? "glass-card border border-border shadow-[0_20px_60px_rgba(0,0,0,0.5)]"
                  : "bg-surface border-2 border-border shadow-2xl"
              }
            `}
            id="booking-modal"
          >
            {/* Close button */}
            <button
              onClick={onClose}
              className={`
                absolute top-4 right-4 p-1.5 rounded-lg transition-all cursor-pointer
                ${
                  isModern
                    ? "hover:bg-surface-hover text-muted hover:text-foreground"
                    : "hover:bg-surface-hover text-muted hover:text-foreground border border-transparent hover:border-border"
                }
              `}
              id="modal-close"
              aria-label="Tutup"
            >
              <X className="w-5 h-5" />
            </button>

            {/* Icon */}
            <div className="flex justify-center mb-5">
              <div
                className={`
                  w-16 h-16 rounded-2xl flex items-center justify-center
                  ${
                    isModern
                      ? "bg-primary/10 border border-primary/20"
                      : "bg-primary-light border-2 border-primary/30"
                  }
                `}
              >
                <Wrench
                  className={`${
                    isModern ? "w-7 h-7 text-primary" : "w-8 h-8 text-primary"
                  }`}
                />
              </div>
            </div>

            {/* Title */}
            <h3
              className={`text-center font-display font-extrabold mb-2 ${
                isModern ? "text-lg text-foreground" : "text-xl text-foreground"
              }`}
            >
              {isModern ? "Konfirmasi Booking" : "Konfirmasi Pemesanan Service"}
            </h3>

            <p
              className={`text-center mb-6 ${
                isModern ? "text-sm text-muted" : "text-base text-muted"
              }`}
            >
              {isModern
                ? "Kamu akan booking service dengan sparepart berikut:"
                : "Anda akan melakukan booking service dengan sparepart berikut:"}
            </p>

            {/* Detail Card */}
            <div
              className={`
                rounded-xl p-4 mb-6
                ${
                  isModern
                    ? "bg-surface border border-border"
                    : "bg-surface-hover border-2 border-border"
                }
              `}
            >
              {/* Motor info */}
              <div className="flex items-center gap-2 mb-3">
                <Bike
                  className={`shrink-0 ${
                    isModern ? "w-4 h-4 text-primary" : "w-5 h-5 text-primary"
                  }`}
                />
                <span
                  className={`font-semibold ${
                    isModern ? "text-sm text-foreground" : "text-base text-foreground"
                  }`}
                >
                  {motorcycle.brand} {motorcycle.name}
                </span>
                <span
                  className={`ml-auto px-2 py-0.5 rounded-md font-medium ${
                    isModern
                      ? "text-[11px] bg-surface-hover text-muted border border-border"
                      : "text-xs bg-primary-light text-primary border border-primary/20"
                  }`}
                >
                  {motorcycle.cc}cc
                </span>
              </div>

              {/* Divider */}
              <div
                className={`mb-3 ${
                  isModern ? "border-t border-border" : "border-t-2 border-border"
                }`}
              />

              {/* Part info */}
              <div>
                <p
                  className={`font-display font-bold mb-1 ${
                    isModern ? "text-sm text-foreground" : "text-base text-foreground"
                  }`}
                >
                  {part.name}
                </p>
                <p
                  className={`mb-2 ${
                    isModern ? "text-xs text-primary/70" : "text-sm text-primary font-medium"
                  }`}
                >
                  {part.brand}
                </p>
                <p
                  className={`font-display font-bold ${
                    isModern ? "text-lg gradient-text" : "text-xl text-primary"
                  }`}
                >
                  {formatRupiah(part.price)}
                </p>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-col gap-3">
              <button
                onClick={onConfirm}
                className={`
                  w-full group inline-flex items-center justify-center gap-2.5 font-semibold rounded-xl
                  transition-all duration-300 cursor-pointer
                  ${
                    isModern
                      ? "shimmer-btn px-6 py-3.5 bg-primary text-white hover:bg-primary-hover hover:shadow-[0_0_30px_rgba(59,130,246,0.3)] text-sm"
                      : "px-6 py-4 bg-primary text-white hover:bg-primary-hover shadow-lg hover:shadow-xl text-base font-bold"
                  }
                `}
                id="modal-confirm"
              >
                <CheckCircle className={isModern ? "w-4 h-4" : "w-5 h-5"} />
                Ya, Lanjut Booking
                <ArrowRight
                  className={`transition-transform group-hover:translate-x-1 ${
                    isModern ? "w-4 h-4" : "w-5 h-5"
                  }`}
                />
              </button>

              <button
                onClick={onClose}
                className={`
                  w-full inline-flex items-center justify-center gap-2 font-medium rounded-xl
                  transition-all duration-300 cursor-pointer
                  ${
                    isModern
                      ? "px-6 py-3 bg-surface-hover text-muted hover:text-foreground border border-border hover:border-primary/20 text-sm"
                      : "px-6 py-3.5 bg-surface-hover text-muted hover:text-foreground border-2 border-border hover:border-primary/20 text-base"
                  }
                `}
                id="modal-cancel"
              >
                Batal
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/* ═══════════════════════════════════════════
   MAIN SPAREPART PAGE — WIZARD
   ═══════════════════════════════════════════ */
export default function SparepartPage() {
  const { theme } = useTheme();
  const isModern = theme === "modern";
  const router = useRouter();

  /* ── Wizard State ── */
  const [step, setStep] = useState<WizardStep>(1);
  const [selectedBrand, setSelectedBrand] = useState<Brand | null>(null);
  const [selectedTransmission, setSelectedTransmission] = useState<Transmission | null>(null);
  const [selectedMotorcycle, setSelectedMotorcycle] = useState<Motorcycle | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("Semua");

  /* ── Modal State ── */
  const [modalOpen, setModalOpen] = useState(false);
  const [modalPart, setModalPart] = useState<WizardSparepart | null>(null);

  /* ── Derived Data ── */
  const availableMotorcycles = useMemo(() => {
    if (!selectedBrand || !selectedTransmission) return [];
    return motorcycles.filter(
      (m) => m.brand === selectedBrand && m.transmission === selectedTransmission
    );
  }, [selectedBrand, selectedTransmission]);

  const sparepartsList = useMemo(() => {
    if (!selectedMotorcycle) return [];
    let parts = getSparepartsForMotorcycle(selectedMotorcycle.id);
    if (categoryFilter !== "Semua") {
      parts = parts.filter((p) => p.category === categoryFilter);
    }
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      parts = parts.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.brand.toLowerCase().includes(q) ||
          p.description.toLowerCase().includes(q)
      );
    }
    return parts;
  }, [selectedMotorcycle, categoryFilter, searchQuery]);

  const sparepartCategories = useMemo(() => {
    if (!selectedMotorcycle) return [];
    const parts = getSparepartsForMotorcycle(selectedMotorcycle.id);
    return Array.from(new Set(parts.map((p) => p.category)));
  }, [selectedMotorcycle]);

  /* ── Navigation Helpers ── */
  function selectBrand(brand: Brand) {
    setSelectedBrand(brand);
    setStep(2);
  }

  function selectTransmission(transmission: Transmission) {
    setSelectedTransmission(transmission);
    setStep(3);
  }

  function selectMotorcycle(motorcycle: Motorcycle) {
    setSelectedMotorcycle(motorcycle);
    setSearchQuery("");
    setCategoryFilter("Semua");
    setStep(4);
  }

  function selectOtherMotorcycle(name: string) {
    setSelectedBrand("Lainnya" as Brand);
    setSelectedTransmission("Lainnya" as Transmission);
    setSelectedMotorcycle({
      id: "universal-motorcycle",
      name: name,
      brand: "Merek Lainnya" as Brand,
      transmission: "Matic" as Transmission,
      cc: 0,
      year: "Custom",
      tagline: "Motor Custom",
    });
    setSearchQuery("");
    setCategoryFilter("Semua");
    setStep(4);
  }

  function goBack() {
    if (step === 2) {
      setSelectedBrand(null);
      setStep(1);
    } else if (step === 3) {
      setSelectedTransmission(null);
      setStep(2);
    } else if (step === 4) {
      setSelectedMotorcycle(null);
      setSearchQuery("");
      setCategoryFilter("Semua");
      setStep(3);
    }
  }

  function resetWizard() {
    setStep(1);
    setSelectedBrand(null);
    setSelectedTransmission(null);
    setSelectedMotorcycle(null);
    setSearchQuery("");
    setCategoryFilter("Semua");
  }

  /* ── Modal Handlers ── */
  const handleBookingClick = useCallback((part: WizardSparepart) => {
    setModalPart(part);
    setModalOpen(true);
  }, []);

  const handleModalConfirm = useCallback(() => {
    if (!modalPart || !selectedMotorcycle || !selectedBrand || !selectedTransmission) return;

    const params = new URLSearchParams({
      sparepartId: modalPart.id,
      sparepartName: modalPart.name,
      sparepartBrand: modalPart.brand,
      sparepartPrice: modalPart.price.toString(),
      sparepartCategory: modalPart.category,
      motorcycleId: selectedMotorcycle.id,
      motorcycleName: selectedMotorcycle.name,
      brand: selectedBrand,
      transmission: selectedTransmission,
    });

    setModalOpen(false);
    router.push(`/booking?${params.toString()}`);
  }, [modalPart, selectedMotorcycle, selectedBrand, selectedTransmission, router]);

  const handleModalClose = useCallback(() => {
    setModalOpen(false);
    setModalPart(null);
  }, []);

  return (
    <div className={isModern ? "aurora-bg dot-grid min-h-screen" : "min-h-screen"}>
      {/* ── Page Header ── */}
      <section
        className={
          isModern
            ? "relative z-10 pt-2 pb-4 md:pb-6"
            : "relative pt-10 pb-6 md:pt-14 md:pb-8"
        }
      >
        {!isModern && (
          <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-primary/0 via-primary to-primary/0" />
        )}

        <div className="max-w-7xl mx-auto px-6 md:px-10 lg:px-16">
          <motion.div
            initial="hidden"
            animate="visible"
            variants={stagger}
            className={isModern ? "max-w-3xl" : "max-w-3xl mx-auto text-center"}
          >
            <motion.div
              variants={fadeUp}
              custom={0}
              className={`
                inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full font-medium mb-4
                ${
                  isModern
                    ? "bg-secondary/8 text-secondary border border-secondary/15 text-xs tracking-wider uppercase"
                    : "bg-primary-light text-primary border-2 border-primary/20 text-sm"
                }
              `}
            >
              <Package className={isModern ? "w-3.5 h-3.5" : "w-4 h-4"} />
              {isModern ? "Interactive Parts Finder" : "Katalog Sparepart Motor"}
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
                  <span className="text-foreground">Temukan Sparepart </span>
                  <span className="gradient-text">untuk Motor Kamu</span>
                </>
              ) : (
                <>
                  <span className="text-foreground">Cari Sparepart </span>
                  <span className="text-primary">Motor Anda</span>
                </>
              )}
            </motion.h1>

            <motion.p
              variants={fadeUp}
              custom={2}
              className={`leading-relaxed ${isModern ? "text-muted text-sm" : "text-muted text-base md:text-lg"}`}
            >
              {isModern
                ? "Pilih merek → transmisi → tipe motor, lalu lihat sparepart yang tersedia."
                : "Ikuti langkah-langkah sederhana untuk menemukan sparepart yang tepat untuk motor Anda."}
            </motion.p>
          </motion.div>
        </div>
      </section>

      {/* ── Stepper Bar ── */}
      <section
        className={`
          relative sticky top-[80px] z-40
          ${
            isModern
              ? "bg-[#030712] border-b border-border shadow-lg shadow-black/20"
              : "bg-surface border-b-2 border-border shadow-sm"
          }
        `}
      >
        <div className="max-w-7xl mx-auto px-6 md:px-10 lg:px-16 py-3">
          <div className="flex items-center gap-2 md:gap-3">
            {/* Back button */}
            {step > 1 && (
              <motion.button
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                onClick={goBack}
                className={`
                  shrink-0 p-2 rounded-lg transition-all cursor-pointer
                  ${
                    isModern
                      ? "hover:bg-primary/10 text-muted hover:text-foreground"
                      : "hover:bg-primary-light text-muted hover:text-primary border-2 border-border hover:border-primary/30"
                  }
                `}
                id="wizard-back"
                aria-label="Kembali"
              >
                <ArrowLeft className={isModern ? "w-4 h-4" : "w-5 h-5"} />
              </motion.button>
            )}

            {/* Steps */}
            <div className="flex items-center gap-1.5 md:gap-2 overflow-x-auto flex-1">
              {([1, 2, 3, 4] as WizardStep[]).map((s, i) => {
                const isActive = s === step;
                const isCompleted = s < step;
                return (
                  <React.Fragment key={s}>
                    {i > 0 && (
                      <ChevronRight
                        className={`shrink-0 ${
                          isModern ? "w-3 h-3 text-muted/40" : "w-4 h-4 text-muted/40"
                        }`}
                      />
                    )}
                    <button
                      onClick={() => {
                        if (isCompleted) {
                          if (s === 1) resetWizard();
                          else if (s === 2) { setSelectedTransmission(null); setSelectedMotorcycle(null); setStep(2); }
                          else if (s === 3) { setSelectedMotorcycle(null); setStep(3); }
                        }
                      }}
                      disabled={!isCompleted && !isActive}
                      className={`
                        shrink-0 flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-medium transition-all
                        ${isCompleted ? "cursor-pointer" : isActive ? "cursor-default" : "cursor-not-allowed"}
                        ${
                          isModern
                            ? isActive
                              ? "bg-primary/15 text-primary border border-primary/30 text-xs"
                              : isCompleted
                                ? "bg-surface-hover text-accent hover:bg-primary/10 text-xs"
                                : "text-muted/40 text-xs"
                            : isActive
                              ? "bg-primary text-white text-sm font-bold"
                              : isCompleted
                                ? "bg-primary-light text-primary hover:bg-primary/20 text-sm font-semibold border-2 border-primary/20"
                                : "text-muted/40 text-sm"
                        }
                      `}
                      id={`step-${s}`}
                    >
                      <span
                        className={`
                          shrink-0 w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold
                          ${
                            isModern
                              ? isActive
                                ? "bg-primary text-white"
                                : isCompleted
                                  ? "bg-accent text-white"
                                  : "bg-surface-hover text-muted/40"
                              : isActive
                                ? "bg-white text-primary"
                                : isCompleted
                                  ? "bg-primary text-white"
                                  : "bg-surface-hover text-muted/40"
                          }
                        `}
                      >
                        {isCompleted ? "✓" : s}
                      </span>
                      <span className="hidden sm:inline">{stepLabels[s]}</span>
                    </button>
                  </React.Fragment>
                );
              })}
            </div>

            {/* Reset */}
            {step > 1 && (
              <button
                onClick={resetWizard}
                className={`
                  shrink-0 px-3 py-1.5 rounded-lg font-medium transition-all cursor-pointer
                  ${
                    isModern
                      ? "text-xs text-muted hover:text-secondary hover:bg-secondary/10 border border-transparent hover:border-secondary/20"
                      : "text-sm text-muted hover:text-accent hover:bg-accent-glow border-2 border-transparent hover:border-accent/30"
                  }
                `}
                id="wizard-reset"
              >
                Reset
              </button>
            )}
          </div>

          {/* Breadcrumb summary */}
          {step > 1 && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              className={`mt-2 flex items-center gap-1.5 flex-wrap ${isModern ? "text-xs text-muted" : "text-sm text-muted"}`}
            >
              {selectedBrand && (
                <span className={`px-2 py-0.5 rounded ${isModern ? "bg-surface-hover" : "bg-primary-light text-primary font-semibold"}`}>
                  {selectedBrand}
                </span>
              )}
              {selectedTransmission && (
                <>
                  <ChevronRight className="w-3 h-3 text-muted/40" />
                  <span className={`px-2 py-0.5 rounded ${isModern ? "bg-surface-hover" : "bg-primary-light text-primary font-semibold"}`}>
                    {selectedTransmission}
                  </span>
                </>
              )}
              {selectedMotorcycle && (
                <>
                  <ChevronRight className="w-3 h-3 text-muted/40" />
                  <span className={`px-2 py-0.5 rounded ${isModern ? "bg-primary/10 text-primary" : "bg-primary-light text-primary font-bold"}`}>
                    {selectedMotorcycle.name}
                  </span>
                </>
              )}
            </motion.div>
          )}
        </div>
      </section>

      {/* ── Wizard Content ── */}
      <section className={isModern ? "relative z-10 py-8 md:py-10" : "py-8 md:py-12"}>
        <div className="max-w-7xl mx-auto px-6 md:px-10 lg:px-16">
          <AnimatePresence mode="wait">
            {step === 1 && (
              <motion.div key="step-1" {...pageTransition}>
                <StepBrand isModern={isModern} onSelect={selectBrand} onSelectOther={selectOtherMotorcycle} />
              </motion.div>
            )}
            {step === 2 && (
              <motion.div key="step-2" {...pageTransition}>
                <StepTransmission isModern={isModern} brand={selectedBrand!} onSelect={selectTransmission} />
              </motion.div>
            )}
            {step === 3 && (
              <motion.div key="step-3" {...pageTransition}>
                <StepMotorcycle
                  isModern={isModern}
                  motorcycles={availableMotorcycles}
                  brand={selectedBrand!}
                  transmission={selectedTransmission!}
                  onSelect={selectMotorcycle}
                />
              </motion.div>
            )}
            {step === 4 && selectedMotorcycle && (
              <motion.div key="step-4" {...pageTransition}>
                <StepSpareparts
                  isModern={isModern}
                  motorcycle={selectedMotorcycle}
                  spareparts={sparepartsList}
                  categories={sparepartCategories}
                  activeCategory={categoryFilter}
                  onCategoryChange={setCategoryFilter}
                  searchQuery={searchQuery}
                  onSearchChange={setSearchQuery}
                  onBookingClick={handleBookingClick}
                />
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </section>

      {/* ── Booking Confirmation Modal ── */}
      <BookingModal
        isOpen={modalOpen}
        onClose={handleModalClose}
        onConfirm={handleModalConfirm}
        part={modalPart}
        motorcycle={selectedMotorcycle}
        isModern={isModern}
      />
    </div>
  );
}

/* ═══════════════════════════════════════════
   STEP 1 — PILIH MEREK MOTOR
   ═══════════════════════════════════════════ */
function StepBrand({
  isModern,
  onSelect,
  onSelectOther,
}: {
  isModern: boolean;
  onSelect: (brand: Brand) => void;
  onSelectOther: (name: string) => void;
}) {
  const [isOther, setIsOther] = useState(false);
  const [otherName, setOtherName] = useState("");

  const handleSubmitOther = (e: React.FormEvent) => {
    e.preventDefault();
    if (otherName.trim()) {
      onSelectOther(otherName.trim());
    }
  };

  return (
    <div>
      <SectionTitle
        isModern={isModern}
        title={isModern ? "Pilih Merek Motor" : "Pilih Merek Motor Anda"}
        subtitle={isModern ? "Tap merek favoritmu untuk lanjut" : "Klik merek motor Anda untuk melanjutkan ke langkah berikutnya"}
      />

      <motion.div
        className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4 md:gap-5"
        variants={stagger}
        initial="hidden"
        animate="visible"
      >
        {brands.map((brand, i) => (
          <motion.button
            key={brand.name}
            variants={fadeUp}
            custom={i}
            onClick={() => onSelect(brand.name)}
            className={`
              group flex flex-col items-center gap-3 p-6 md:p-8 rounded-2xl cursor-pointer
              transition-all duration-300
              ${
                isModern
                  ? "glass-card gradient-border hover:shadow-[0_8px_32px_rgba(59,130,246,0.12)]"
                  : "bg-surface border-2 border-border hover:border-primary/50 shadow-sm hover:shadow-lg"
              }
            `}
            id={`brand-${brand.name.toLowerCase()}`}
          >
            {/* Brand Logo */}
            <div
              className={`
                w-16 h-16 md:w-20 md:h-20 rounded-2xl flex items-center justify-center p-2
                transition-all duration-300 group-hover:scale-110
                ${
                  isModern
                    ? "bg-surface-hover border border-border group-hover:border-primary/30 group-hover:shadow-[0_0_20px_rgba(59,130,246,0.15)]"
                    : "bg-primary-light border-2 border-primary/20 group-hover:border-primary/40"
                }
              `}
            >
              <img 
                src={(brand as any).logoUrl} 
                alt={`${brand.name} logo`} 
                className="w-full h-full object-contain"
                loading="lazy"
              />
            </div>

            {/* Brand name */}
            <div className="text-center">
              <p
                className={`font-display font-bold group-hover:text-primary transition-colors ${
                  isModern ? "text-sm md:text-base text-foreground" : "text-base md:text-lg text-foreground"
                }`}
              >
                {brand.name}
              </p>
              <p
                className={`mt-0.5 ${
                  isModern ? "text-[11px] text-muted" : "text-xs text-muted font-medium"
                }`}
              >
                {brand.tagline}
              </p>
            </div>
          </motion.button>
        ))}

        {/* Merek Lainnya */}
        <motion.div
          variants={fadeUp}
          custom={brands.length}
          className={`
            group flex flex-col items-center justify-center p-4 md:p-6 rounded-2xl
            transition-all duration-300
            ${
              isModern
                ? "glass-card gradient-border hover:shadow-[0_8px_32px_rgba(59,130,246,0.12)]"
                : "bg-surface border-2 border-border hover:border-primary/50 shadow-sm hover:shadow-lg"
            }
          `}
        >
          {!isOther ? (
            <button
              onClick={() => setIsOther(true)}
              className="w-full h-full flex flex-col items-center justify-center gap-3 cursor-pointer"
            >
              <div
                className={`
                  w-12 h-12 rounded-full flex items-center justify-center
                  ${
                    isModern
                      ? "bg-surface-hover border border-border group-hover:border-primary/30"
                      : "bg-primary-light border-2 border-primary/20"
                  }
                `}
              >
                <Search className={`w-5 h-5 ${isModern ? "text-muted group-hover:text-primary" : "text-primary"}`} />
              </div>
              <p
                className={`font-display font-bold ${
                  isModern ? "text-sm text-foreground" : "text-base text-foreground"
                }`}
              >
                Merek Lainnya
              </p>
            </button>
          ) : (
            <form onSubmit={handleSubmitOther} className="w-full h-full flex flex-col items-center justify-center gap-3">
              <input
                type="text"
                autoFocus
                placeholder="Merek & Tipe Motor..."
                value={otherName}
                onChange={(e) => setOtherName(e.target.value)}
                className={`
                  w-full text-center text-sm rounded-lg p-2 outline-none
                  ${
                    isModern
                      ? "bg-surface-hover border border-border text-foreground focus:border-primary/50"
                      : "bg-white border-2 border-border focus:border-primary"
                  }
                `}
              />
              <button
                type="submit"
                disabled={!otherName.trim()}
                className={`
                  w-full py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer
                  ${
                    isModern
                      ? "bg-primary text-white hover:bg-primary-hover disabled:opacity-50"
                      : "bg-primary text-white hover:bg-primary-hover disabled:opacity-50"
                  }
                `}
              >
                Lanjut
              </button>
            </form>
          )}
        </motion.div>
      </motion.div>
    </div>
  );
}

/* ═══════════════════════════════════════════
   STEP 2 — PILIH TRANSMISI
   ═══════════════════════════════════════════ */
function StepTransmission({
  isModern,
  brand,
  onSelect,
}: {
  isModern: boolean;
  brand: Brand;
  onSelect: (t: Transmission) => void;
}) {
  const transmissions: { type: Transmission; icon: typeof Zap; label: string; desc: string }[] = [
    {
      type: "Matic",
      icon: Zap,
      label: "Matic (CVT)",
      desc: isModern
        ? "Twist & go — otomatis tanpa kopling"
        : "Motor matic otomatis, tinggal gas tanpa perlu pindah gigi",
    },
    {
      type: "Manual",
      icon: Settings,
      label: "Manual",
      desc: isModern
        ? "Kopling manual — kontrol penuh"
        : "Motor kopling manual, cocok untuk sport dan bebek",
    },
  ];

  return (
    <div>
      <SectionTitle
        isModern={isModern}
        title={`Transmisi untuk ${brand}`}
        subtitle={isModern ? "Pilih jenis transmisi motormu" : "Pilih jenis transmisi motor Anda"}
      />

      <motion.div
        className="grid grid-cols-1 sm:grid-cols-2 gap-5 md:gap-6 max-w-2xl mx-auto"
        variants={stagger}
        initial="hidden"
        animate="visible"
      >
        {transmissions.map((t, i) => {
          const Icon = t.icon;
          return (
            <motion.button
              key={t.type}
              variants={fadeUp}
              custom={i}
              onClick={() => onSelect(t.type)}
              className={`
                group flex flex-col items-center gap-4 p-8 md:p-10 rounded-2xl cursor-pointer
                transition-all duration-300
                ${
                  isModern
                    ? "glass-card gradient-border hover:shadow-[0_12px_40px_rgba(59,130,246,0.15)]"
                    : "bg-surface border-2 border-border hover:border-primary/50 shadow-sm hover:shadow-xl"
                }
              `}
              id={`transmission-${t.type.toLowerCase()}`}
            >
              <div
                className={`
                  w-20 h-20 md:w-24 md:h-24 rounded-2xl flex items-center justify-center
                  transition-all duration-300 group-hover:scale-110
                  ${
                    isModern
                      ? "bg-primary/10 border border-primary/20 group-hover:bg-primary/15 group-hover:shadow-[0_0_30px_rgba(59,130,246,0.2)]"
                      : "bg-primary-light border-2 border-primary/30 group-hover:border-primary/50"
                  }
                `}
              >
                <Icon
                  className={`transition-colors group-hover:text-primary ${
                    isModern ? "w-8 h-8 md:w-10 md:h-10 text-primary/70" : "w-10 h-10 md:w-12 md:h-12 text-primary"
                  }`}
                  strokeWidth={isModern ? 1.5 : 2}
                />
              </div>

              <div className="text-center">
                <p
                  className={`font-display font-bold group-hover:text-primary transition-colors ${
                    isModern ? "text-lg text-foreground" : "text-xl md:text-2xl text-foreground"
                  }`}
                >
                  {t.label}
                </p>
                <p
                  className={`mt-1.5 leading-relaxed ${
                    isModern ? "text-sm text-muted" : "text-base text-muted"
                  }`}
                >
                  {t.desc}
                </p>
              </div>
            </motion.button>
          );
        })}
      </motion.div>
    </div>
  );
}

/* ═══════════════════════════════════════════
   STEP 3 — PILIH TIPE MOTOR
   ═══════════════════════════════════════════ */
function StepMotorcycle({
  isModern,
  motorcycles: motoList,
  brand,
  transmission,
  onSelect,
}: {
  isModern: boolean;
  motorcycles: Motorcycle[];
  brand: Brand;
  transmission: Transmission;
  onSelect: (m: Motorcycle) => void;
}) {
  return (
    <div>
      <SectionTitle
        isModern={isModern}
        title={`${brand} ${transmission}`}
        subtitle={
          isModern
            ? `${motoList.length} tipe motor tersedia`
            : `Ditemukan ${motoList.length} tipe motor ${brand} ${transmission.toLowerCase()}`
        }
      />

      {motoList.length === 0 ? (
        <EmptyState isModern={isModern} message="Belum ada motor untuk kombinasi ini." />
      ) : (
        <motion.div
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 md:gap-5"
          variants={stagger}
          initial="hidden"
          animate="visible"
        >
          {motoList.map((moto, i) => (
            <motion.button
              key={moto.id}
              variants={fadeUp}
              custom={i}
              onClick={() => onSelect(moto)}
              className={`
                group flex flex-col p-5 md:p-6 rounded-2xl cursor-pointer text-left
                transition-all duration-300
                ${
                  isModern
                    ? "glass-card gradient-border hover:shadow-[0_8px_32px_rgba(59,130,246,0.12)]"
                    : "bg-surface border-2 border-border hover:border-primary/50 shadow-sm hover:shadow-lg"
                }
              `}
              id={`motorcycle-${moto.id}`}
            >
              {/* Motorcycle Image Placeholder */}
              <div
                className={`
                  w-full aspect-[4/3] rounded-xl flex flex-col items-center justify-center mb-4 overflow-hidden relative
                  transition-all duration-300 group-hover:scale-[1.02]
                  ${
                    isModern
                      ? "bg-surface-hover border border-border group-hover:border-primary/25"
                      : "bg-primary-light/50 border-2 border-border group-hover:border-primary/30"
                  }
                `}
              >
                {/* Dummy Image from Unsplash/Pexels */}
                <img 
                  src={`https://images.unsplash.com/photo-1558981403-c5f9899a28bc?w=400&q=80&auto=format&fit=crop`} 
                  alt={moto.name}
                  className="absolute inset-0 w-full h-full object-cover opacity-80 group-hover:opacity-100 transition-opacity"
                  loading="lazy"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
                <span
                  className={`absolute bottom-2 right-2 px-2 py-0.5 rounded text-[10px] font-bold z-10 ${
                    isModern ? "bg-black/50 text-white backdrop-blur-sm border border-white/10" : "bg-primary text-white"
                  }`}
                >
                  {moto.cc}cc
                </span>
              </div>

              {/* Motor Info */}
              <div className="flex-1">
                <p
                  className={`font-display font-bold group-hover:text-primary transition-colors ${
                    isModern ? "text-base text-foreground" : "text-lg text-foreground"
                  }`}
                >
                  {moto.name}
                </p>
                <p
                  className={`mt-1 ${
                    isModern ? "text-xs text-muted" : "text-sm text-muted"
                  }`}
                >
                  {moto.tagline}
                </p>
              </div>

              {/* CC badge */}
              <div className="mt-3 flex items-center justify-between">
                <span
                  className={`px-2.5 py-1 rounded-md font-semibold ${
                    isModern
                      ? "text-[11px] bg-surface-hover text-muted border border-border"
                      : "text-xs bg-primary-light text-primary border border-primary/20"
                  }`}
                >
                  {moto.year}
                </span>
                <ChevronRight
                  className={`transition-transform group-hover:translate-x-1 ${
                    isModern ? "w-4 h-4 text-primary/50" : "w-5 h-5 text-primary"
                  }`}
                />
              </div>
            </motion.button>
          ))}
        </motion.div>
      )}
    </div>
  );
}

/* ═══════════════════════════════════════════
   STEP 4 — DAFTAR SPAREPART
   ═══════════════════════════════════════════ */
function StepSpareparts({
  isModern,
  motorcycle,
  spareparts,
  categories,
  activeCategory,
  onCategoryChange,
  searchQuery,
  onSearchChange,
  onBookingClick,
}: {
  isModern: boolean;
  motorcycle: Motorcycle;
  spareparts: WizardSparepart[];
  categories: string[];
  activeCategory: string;
  onCategoryChange: (cat: string) => void;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  onBookingClick: (part: WizardSparepart) => void;
}) {
  return (
    <div>
      {/* Header */}
      <div className={`mb-6 ${isModern ? "" : "text-center"}`}>
        <h2
          className={`font-display font-extrabold ${
            isModern ? "text-xl md:text-2xl text-foreground" : "text-2xl md:text-3xl text-foreground"
          }`}
        >
          {isModern ? (
            <>
              Sparepart <span className="gradient-text">{motorcycle.name}</span>
            </>
          ) : (
            <>
              Sparepart untuk <span className="text-primary">{motorcycle.brand} {motorcycle.name}</span>
            </>
          )}
        </h2>
        <p className={`mt-1 ${isModern ? "text-sm text-muted" : "text-base text-muted"}`}>
          {motorcycle.brand} {motorcycle.name} {motorcycle.cc}cc — {motorcycle.tagline}
        </p>
      </div>

      {/* Search + Filter */}
      <div className={`flex flex-col md:flex-row items-stretch md:items-center gap-4 mb-6 ${
        isModern
          ? "p-4 rounded-xl bg-surface/50 border border-border"
          : "p-4 rounded-xl bg-surface border-2 border-border"
      }`}>
        {/* Search */}
        <div className="relative flex-1 max-w-md">
          <Search
            className={`absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none ${
              isModern ? "w-4 h-4 text-muted" : "w-5 h-5 text-muted"
            }`}
          />
          <input
            type="text"
            placeholder={isModern ? "Search parts..." : "Cari nama sparepart..."}
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            id="sparepart-search"
            className={`
              w-full rounded-xl transition-all duration-200 outline-none
              ${
                isModern
                  ? "bg-surface border border-border pl-10 pr-4 py-2.5 text-sm text-foreground placeholder:text-muted/60 focus:border-primary/40 focus:shadow-[0_0_12px_rgba(59,130,246,0.1)]"
                  : "bg-white border-2 border-border pl-11 pr-4 py-3 text-base text-foreground placeholder:text-muted/60 focus:border-primary/40"
              }
            `}
          />
        </div>

        {/* Category tabs */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 md:pb-0">
          {["Semua", ...categories].map((cat) => {
            const isActive = activeCategory === cat;
            return (
              <button
                key={cat}
                onClick={() => onCategoryChange(cat)}
                id={`filter-${cat.toLowerCase().replace(/\s/g, "-")}`}
                className={`
                  shrink-0 px-3.5 py-2 rounded-lg font-medium transition-all duration-200 cursor-pointer
                  ${
                    isModern
                      ? isActive
                        ? "bg-primary text-white text-xs"
                        : "bg-surface-hover text-muted hover:text-foreground text-xs border border-transparent hover:border-border"
                      : isActive
                        ? "bg-primary text-white text-sm font-bold"
                        : "bg-surface-hover text-muted hover:text-foreground text-sm border-2 border-transparent hover:border-border"
                  }
                `}
              >
                {cat}
              </button>
            );
          })}
        </div>
      </div>

      {/* Results count */}
      <p className={`mb-5 ${isModern ? "text-xs text-muted" : "text-sm text-muted font-medium"}`}>
        Menampilkan {spareparts.length} sparepart
        {activeCategory !== "Semua" && ` dalam ${activeCategory}`}
      </p>

      {/* Sparepart Grid */}
      <AnimatePresence mode="wait">
        <motion.div
          key={`${activeCategory}-${searchQuery}`}
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 md:gap-5"
          initial="hidden"
          animate="visible"
          exit="hidden"
          variants={stagger}
        >
          {spareparts.length === 0 ? (
            <motion.div
              variants={fadeUp}
              custom={0}
              className="col-span-full"
            >
              <EmptyState isModern={isModern} message="Tidak ada sparepart ditemukan untuk filter ini." />
            </motion.div>
          ) : (
            spareparts.map((part, index) => (
              <SparepartCard
                key={part.id}
                part={part}
                index={index}
                isModern={isModern}
                onBookingClick={onBookingClick}
              />
            ))
          )}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

/* ═══════════════════════════════════════════
   SPAREPART CARD
   ═══════════════════════════════════════════ */
function SparepartCard({
  part,
  index,
  isModern,
  onBookingClick,
}: {
  part: WizardSparepart;
  index: number;
  isModern: boolean;
  onBookingClick: (part: WizardSparepart) => void;
}) {
  return (
    <motion.div
      variants={fadeUp}
      custom={index}
      className={`
        group rounded-2xl p-5 md:p-6 flex flex-col gap-3 transition-all duration-300
        ${
          isModern
            ? "glass-card gradient-border hover:shadow-[0_8px_32px_rgba(59,130,246,0.1)]"
            : "bg-surface border-2 border-border hover:border-primary/40 shadow-sm hover:shadow-lg"
        }
      `}
    >
      {/* Top row: category + stock */}
      <div className="flex items-center justify-between">
        <span
          className={`font-semibold px-2.5 py-1 rounded-lg ${
            isModern
              ? "text-[11px] tracking-wider uppercase text-muted bg-surface-hover border border-border"
              : "text-xs text-muted bg-surface-hover border border-border"
          }`}
        >
          {part.category}
        </span>
        {part.inStock ? (
          <span
            className={`flex items-center gap-1 font-semibold ${
              isModern ? "text-[11px] text-accent" : "text-xs text-secondary"
            }`}
          >
            <CheckCircle className={isModern ? "w-3.5 h-3.5" : "w-4 h-4"} />
            {isModern ? "Ready" : "Tersedia"}
          </span>
        ) : (
          <span
            className={`flex items-center gap-1 font-semibold ${
              isModern ? "text-[11px] text-secondary" : "text-xs text-accent"
            }`}
          >
            <XCircle className={isModern ? "w-3.5 h-3.5" : "w-4 h-4"} />
            {isModern ? "Indent" : "Pre-Order"}
          </span>
        )}
      </div>

      {/* Product info */}
      <div className="flex-1">
        <h3
          className={`font-display font-bold mb-1 group-hover:text-primary transition-colors duration-200 ${
            isModern ? "text-sm text-foreground" : "text-base md:text-lg text-foreground"
          }`}
        >
          {part.name}
        </h3>
        <p className={`font-medium mb-2 ${isModern ? "text-xs text-primary/70" : "text-sm text-primary"}`}>
          {part.brand}
        </p>
        <p className={`leading-relaxed ${isModern ? "text-xs text-muted" : "text-sm text-muted"}`}>
          {part.description}
        </p>
      </div>

      {/* Price + Booking Button */}
      <div className={`pt-3 space-y-3 ${isModern ? "border-t border-border" : "border-t-2 border-border"}`}>
        <span
          className={`font-display font-bold block ${
            isModern ? "text-lg gradient-text" : "text-xl md:text-2xl text-primary"
          }`}
        >
          {formatRupiah(part.price)}
        </span>

        {/* Booking Button */}
        <button
          onClick={() => onBookingClick(part)}
          className={`
            w-full group/btn inline-flex items-center justify-center gap-2 font-semibold rounded-xl
            transition-all duration-300 cursor-pointer
            ${
              isModern
                ? "shimmer-btn px-4 py-2.5 bg-primary/15 text-primary hover:bg-primary hover:text-white border border-primary/25 hover:border-primary hover:shadow-[0_0_20px_rgba(59,130,246,0.25)] text-xs"
                : "px-4 py-3 bg-primary-light text-primary hover:bg-primary hover:text-white border-2 border-primary/30 hover:border-primary shadow-sm hover:shadow-md text-sm font-bold"
            }
          `}
          id={`booking-btn-${part.id}`}
        >
          <Wrench className={isModern ? "w-3.5 h-3.5" : "w-4 h-4"} />
          {isModern ? "Booking Service" : "Booking Service dengan Sparepart Ini"}
          <ArrowRight
            className={`transition-transform group-hover/btn:translate-x-1 ${
              isModern ? "w-3.5 h-3.5" : "w-4 h-4"
            }`}
          />
        </button>
      </div>
    </motion.div>
  );
}

/* ═══════════════════════════════════════════
   SHARED UI COMPONENTS
   ═══════════════════════════════════════════ */
function SectionTitle({
  isModern,
  title,
  subtitle,
}: {
  isModern: boolean;
  title: string;
  subtitle: string;
}) {
  return (
    <div className={`mb-8 ${isModern ? "" : "text-center"}`}>
      <h2
        className={`font-display font-extrabold mb-2 ${
          isModern ? "text-xl md:text-2xl text-foreground" : "text-2xl md:text-3xl text-foreground"
        }`}
      >
        {title}
      </h2>
      <p className={isModern ? "text-sm text-muted" : "text-base md:text-lg text-muted"}>
        {subtitle}
      </p>
    </div>
  );
}

function EmptyState({
  isModern,
  message,
}: {
  isModern: boolean;
  message: string;
}) {
  return (
    <div className="flex flex-col items-center justify-center py-20 text-center">
      <ShoppingBag className={`mb-4 ${isModern ? "w-12 h-12 text-muted/30" : "w-16 h-16 text-muted/30"}`} />
      <p className={`font-display font-bold mb-2 ${isModern ? "text-lg" : "text-xl"}`}>
        {isModern ? "Nothing here" : "Tidak Ditemukan"}
      </p>
      <p className={`text-muted ${isModern ? "text-sm" : "text-base"}`}>
        {message}
      </p>
    </div>
  );
}
