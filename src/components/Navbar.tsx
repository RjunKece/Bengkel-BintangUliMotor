"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  Wrench,
  Cog,
  Menu,
  X,
  Sun,
  Moon,
  Sparkles,
  Eye,
} from "lucide-react";
import { useTheme } from "@/context/ThemeContext";

/* ─────────────────────────────────────────────
   NAV LINK DATA
   ───────────────────────────────────────────── */
const navLinks = [
  { href: "/", label: "Beranda" },
  { href: "/sparepart", label: "Sparepart" },
  { href: "/booking", label: "Booking Service" },
];

/** Check if a pathname matches a nav link */
function isLinkActive(pathname: string, href: string): boolean {
  if (href === "/") return pathname === "/";
  return pathname.startsWith(href);
}

/* ─────────────────────────────────────────────
   LOGO COMPONENT
   ───────────────────────────────────────────── */
function BengkelLogo() {
  const { theme } = useTheme();

  return (
    <Link href="/" className="flex items-center gap-2.5 group" id="nav-logo">
      {/* Icon Mark */}
      <motion.div
        className="relative flex items-center justify-center"
        whileHover={{ rotate: theme === "modern" ? 180 : 8, scale: 1.08 }}
        transition={{ type: "spring", stiffness: 200, damping: 15 }}
      >
        <div
          className={`
            flex items-center justify-center rounded-xl
            ${
              theme === "modern"
                ? "w-11 h-11 bg-primary/15 border border-primary/30"
                : "w-12 h-12 bg-primary-light border-2 border-primary/30"
            }
          `}
        >
          <Wrench
            className={`
              ${theme === "modern" ? "w-5 h-5 text-primary" : "w-6 h-6 text-primary"}
            `}
            strokeWidth={theme === "modern" ? 1.5 : 2.2}
          />
        </div>

        {/* Decorative cog – visible only in modern theme */}
        {theme === "modern" && (
          <motion.div
            className="absolute -top-1 -right-1"
            animate={{ rotate: 360 }}
            transition={{ duration: 8, repeat: Infinity, ease: "linear" }}
          >
            <Cog className="w-3.5 h-3.5 text-secondary opacity-70" />
          </motion.div>
        )}
      </motion.div>

      {/* Wordmark */}
      <div className="flex flex-col leading-tight">
        <span
          className={`
            font-display font-bold tracking-tight
            ${theme === "modern" ? "text-base text-foreground" : "text-lg text-foreground"}
          `}
        >
          Bintang Uli
        </span>
        <span
          className={`
            font-display font-medium tracking-widest uppercase
            ${
              theme === "modern"
                ? "text-[10px] text-secondary"
                : "text-[11px] text-primary"
            }
          `}
        >
          Motor
        </span>
      </div>
    </Link>
  );
}

/* ─────────────────────────────────────────────
   THEME SWITCH COMPONENT
   ───────────────────────────────────────────── */
function ThemeSwitch() {
  const { theme, toggleTheme } = useTheme();
  const isModern = theme === "modern";

  return (
    <button
      onClick={toggleTheme}
      id="theme-switch"
      aria-label={`Ganti ke mode ${isModern ? "Klasik" : "Modern"}`}
      className={`
        group relative flex items-center gap-2.5 px-3 py-2 rounded-full
        cursor-pointer select-none
        transition-all duration-300 ease-out
        border
        ${
          isModern
            ? "bg-switch-bg border-primary/20 hover:border-primary/40 hover:shadow-[0_0_15px_rgba(59,130,246,0.2)]"
            : "bg-switch-bg border-border hover:border-primary/50 hover:shadow-md"
        }
      `}
    >
      {/* Left icon */}
      <div className="relative w-5 h-5">
        <AnimatePresence mode="wait">
          {isModern ? (
            <motion.div
              key="moon"
              initial={{ rotate: -90, opacity: 0, scale: 0.5 }}
              animate={{ rotate: 0, opacity: 1, scale: 1 }}
              exit={{ rotate: 90, opacity: 0, scale: 0.5 }}
              transition={{ duration: 0.25 }}
            >
              <Moon className="w-5 h-5 text-secondary" />
            </motion.div>
          ) : (
            <motion.div
              key="sun"
              initial={{ rotate: 90, opacity: 0, scale: 0.5 }}
              animate={{ rotate: 0, opacity: 1, scale: 1 }}
              exit={{ rotate: -90, opacity: 0, scale: 0.5 }}
              transition={{ duration: 0.25 }}
            >
              <Sun className="w-5 h-5 text-primary" />
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Toggle track */}
      <div
        className={`
          relative w-11 h-6 rounded-full transition-colors duration-300
          ${isModern ? "bg-primary/25" : "bg-primary/20"}
        `}
      >
        {/* Knob */}
        <motion.div
          className={`
            absolute top-0.5 w-5 h-5 rounded-full shadow-md
            ${isModern ? "bg-primary" : "bg-primary"}
          `}
          animate={{ x: isModern ? 22 : 2 }}
          transition={{ type: "spring", stiffness: 500, damping: 30 }}
        />
      </div>

      {/* Right icon */}
      <div className="relative w-5 h-5">
        <AnimatePresence mode="wait">
          {isModern ? (
            <motion.div
              key="sparkles"
              initial={{ y: 10, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: -10, opacity: 0 }}
              transition={{ duration: 0.25 }}
            >
              <Sparkles className="w-5 h-5 text-primary" />
            </motion.div>
          ) : (
            <motion.div
              key="eye"
              initial={{ y: -10, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 10, opacity: 0 }}
              transition={{ duration: 0.25 }}
            >
              <Eye className="w-5 h-5 text-muted" />
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Label */}
      <span
        className={`
          hidden sm:block text-xs font-semibold uppercase tracking-wider min-w-[52px]
          ${isModern ? "text-secondary" : "text-primary"}
        `}
      >
        {isModern ? "Modern" : "Klasik"}
      </span>
    </button>
  );
}

/* ─────────────────────────────────────────────
   MOBILE MENU
   ───────────────────────────────────────────── */
function MobileMenu({
  isOpen,
  onClose,
  pathname,
}: {
  isOpen: boolean;
  onClose: () => void;
  pathname: string;
}) {
  const { theme } = useTheme();
  const isModern = theme === "modern";

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            className="fixed inset-0 z-40 bg-black/40 backdrop-blur-sm lg:hidden"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
          />

          {/* Panel */}
          <motion.nav
            className={`
              fixed top-0 right-0 z-50 h-full w-72 lg:hidden
              flex flex-col
              ${
                isModern
                  ? "bg-surface border-l border-primary/15"
                  : "bg-surface border-l border-border"
              }
            `}
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", stiffness: 300, damping: 30 }}
          >
            {/* Close Button */}
            <div className="flex justify-end p-5">
              <button
                onClick={onClose}
                className={`
                  p-2 rounded-lg transition-colors cursor-pointer
                  ${
                    isModern
                      ? "hover:bg-primary/10 text-muted hover:text-foreground"
                      : "hover:bg-surface-hover text-muted hover:text-foreground"
                  }
                `}
                aria-label="Tutup menu"
                id="mobile-menu-close"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            {/* Links */}
            <div className="flex flex-col gap-1 px-4">
              {navLinks.map((link, i) => {
                const active = isLinkActive(pathname, link.href);
                return (
                  <motion.div
                    key={link.href}
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.07 }}
                  >
                    <Link
                      href={link.href}
                      onClick={onClose}
                      className={`
                        block px-4 py-3.5 rounded-xl font-medium transition-all
                        ${
                          isModern
                            ? active
                              ? "text-primary bg-primary/10 border-l-2 border-primary text-base"
                              : "text-foreground/80 hover:bg-primary/10 hover:text-primary text-base"
                            : active
                              ? "text-primary bg-primary-light border-l-4 border-primary text-lg font-bold"
                              : "text-foreground hover:bg-primary-light hover:text-primary text-lg"
                        }
                      `}
                      id={`mobile-nav-${link.label.toLowerCase().replace(/\s/g, "-")}`}
                    >
                      {link.label}
                    </Link>
                  </motion.div>
                );
              })}
            </div>

            {/* Theme switch in mobile */}
            <div className="mt-auto p-5 border-t border-border">
              <p
                className={`
                  text-xs uppercase tracking-widest mb-3 font-semibold
                  ${isModern ? "text-muted" : "text-muted"}
                `}
              >
                Tampilan
              </p>
              <ThemeSwitch />
            </div>
          </motion.nav>
        </>
      )}
    </AnimatePresence>
  );
}

/* ─────────────────────────────────────────────
   MAIN NAVBAR COMPONENT
   ───────────────────────────────────────────── */
export default function Navbar() {
  const { theme, isLoaded } = useTheme();
  const [mobileOpen, setMobileOpen] = useState(false);
  const pathname = usePathname();
  const isModern = theme === "modern";

  // Prevent flash of unstyled content
  if (!isLoaded) {
    return (
      <header
        className="h-[var(--nav-height)] w-full"
        style={{ height: "var(--nav-height)" }}
      />
    );
  }

  return (
    <div
      className={`
        sticky top-0 z-50 w-full
        ${
          isModern
            ? "bg-[#030712]"
            : "bg-nav-bg"
        }
      `}
    >
      <motion.header
        id="main-navbar"
        initial={{ y: -20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
        className={`
          w-full
          flex items-center justify-between
          px-5 md:px-8 lg:px-12
          transition-all duration-500
          ${
            isModern
              ? "bg-[#030712] border-b border-border nav-gradient-line shadow-lg shadow-black/30"
              : "bg-nav-bg border-b-2 border-nav-border shadow-sm"
          }
        `}
        style={{ height: "var(--nav-height)" }}
      >
        {/* Left — Logo */}
        <BengkelLogo />

        {/* Center — Desktop nav links */}
        <nav className="hidden lg:flex items-center gap-1" id="desktop-nav">
          {navLinks.map((link) => {
            const active = isLinkActive(pathname, link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`
                  relative px-4 py-2 rounded-lg font-medium transition-all duration-200
                  ${
                    isModern
                      ? active
                        ? "text-primary bg-primary/10 text-[15px]"
                        : "text-foreground/70 hover:text-foreground hover:bg-primary/8 text-[15px]"
                      : active
                        ? "text-primary bg-primary-light font-bold text-base"
                        : "text-foreground/80 hover:text-foreground hover:bg-primary-light text-base"
                  }
                `}
                id={`desktop-nav-${link.label.toLowerCase().replace(/\s/g, "-")}`}
              >
                {link.label}

                {/* Active indicator underline */}
                {active && (
                  <motion.div
                    layoutId="nav-active-indicator"
                    className={`
                      absolute bottom-0 left-2 right-2 h-[2px] rounded-full
                      ${
                        isModern
                          ? "bg-primary shadow-[0_0_8px_rgba(59,130,246,0.5)]"
                          : "bg-primary"
                      }
                    `}
                    transition={{ type: "spring", stiffness: 350, damping: 30 }}
                  />
                )}
              </Link>
            );
          })}
        </nav>

        {/* Right — Theme switch + mobile toggle */}
        <div className="flex items-center gap-3">
          <div className="hidden lg:block">
            <ThemeSwitch />
          </div>

          {/* Mobile hamburger */}
          <button
            onClick={() => setMobileOpen(true)}
            className={`
              lg:hidden p-2.5 rounded-xl transition-all cursor-pointer
              ${
                isModern
                  ? "hover:bg-primary/10 text-foreground/70 hover:text-foreground"
                  : "hover:bg-surface-hover text-foreground/80 hover:text-foreground"
              }
            `}
            aria-label="Buka menu"
            id="mobile-menu-open"
          >
            <Menu
              className={isModern ? "w-5 h-5" : "w-6 h-6"}
            />
          </button>
        </div>
      </motion.header>

      {/* Mobile slide-out menu */}
      <MobileMenu
        isOpen={mobileOpen}
        onClose={() => setMobileOpen(false)}
        pathname={pathname}
      />
    </div>
  );
}
