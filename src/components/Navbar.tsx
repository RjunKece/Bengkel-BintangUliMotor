"use client";

import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  Wrench,
  Menu,
  X,
  ChevronDown,
  User,
  Receipt,
  Calendar,
  Bell,
  LogOut,
  Home,
  Package,
  Briefcase,
  ClipboardList,
  Users,
  Car,
  Settings,
  FileText,
  ShoppingBag,
  LayoutDashboard,
  MessageSquare,
} from "lucide-react";
import { useCart } from "@/context/CartContext";
import { useAuth } from "@/context/AuthContext";

/* ─────────────────────────────────────────────
   NAV LINK DATA
   ───────────────────────────────────────────── */
const publicLinks = [
  { href: "/", label: "Beranda" },
  { href: "/sparepart", label: "Onderdil" },
  { href: "/booking", label: "Booking Servis" },
];

function isLinkActive(pathname: string, href: string): boolean {
  if (href === "/") return pathname === "/";
  return pathname.startsWith(href);
}

/* ─────────────────────────────────────────────
   LOGO
   ───────────────────────────────────────────── */
function BengkelLogo() {
  return (
    <Link href="/" className="flex items-center gap-2.5 group shrink-0" id="nav-logo">
      <motion.div
        className="relative flex items-center justify-center"
        whileHover={{ rotate: 8, scale: 1.08 }}
        transition={{ type: "spring", stiffness: 200, damping: 15 }}
      >
        <div className="flex items-center justify-center w-10 h-10 rounded-xl bg-primary-light border-2 border-primary/30">
          <Wrench className="w-[18px] h-[18px] text-primary" strokeWidth={2.2} />
        </div>
      </motion.div>
      <div className="flex flex-col leading-none">
        <span className="font-display font-bold tracking-tight text-base text-foreground">
          Bintang Uli
        </span>
        <span className="font-display font-medium tracking-widest uppercase text-[10px] text-primary">
          Motor
        </span>
      </div>
    </Link>
  );
}

/* ─────────────────────────────────────────────
   CART BUTTON
   ───────────────────────────────────────────── */
function CartButton() {
  const { getItemCount, toggleCart } = useCart();
  const count = getItemCount();

  return (
    <button
      onClick={toggleCart}
      className="relative p-2 rounded-lg hover:bg-surface-hover text-foreground/60 hover:text-foreground transition-colors cursor-pointer"
      aria-label={`Keranjang belanja, ${count} barang`}
      id="cart-nav-button"
    >
      <ShoppingBag className="w-5 h-5" />
      {count > 0 && (
        <motion.span
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          className="absolute -top-0.5 -right-0.5 w-[18px] h-[18px] rounded-full bg-primary text-white text-[9px] font-bold flex items-center justify-center shadow-sm"
        >
          {count > 9 ? "9+" : count}
        </motion.span>
      )}
    </button>
  );
}

/* ─────────────────────────────────────────────
   NOTIFICATION BELL (icon-only in navbar)
   ───────────────────────────────────────────── */
function NotificationBell() {
  return (
    <Link
      href="/account/notifications"
      className="relative p-2 rounded-lg hover:bg-surface-hover text-foreground/60 hover:text-foreground transition-colors"
      aria-label="Notifikasi"
      id="nav-notification-bell"
    >
      <Bell className="w-5 h-5" />
    </Link>
  );
}

/* ─────────────────────────────────────────────
   PROFILE DROPDOWN
   Contains all account links + logout
   ───────────────────────────────────────────── */
function ProfileDropdown({ user }: { user: { name: string; role: string } }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const pathname = usePathname();

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const initials = user.name
    .split(" ")
    .map((n) => n.charAt(0))
    .join("")
    .toUpperCase()
    .slice(0, 2);

  const roleLabel =
    user.role === "buyer"
      ? "Pembeli"
      : user.role === "cashier"
      ? "Kasir"
      : "Admin";

  /* Dropdown menu items based on role */
  const profileHref =
    user.role === "admin"
      ? "/dashboard/admin/profile"
      : user.role === "cashier"
      ? "/dashboard/cashier/profile"
      : "/account/profile";

  const accountLinks = [
    { href: profileHref, label: "Profil Saya", icon: User },
    { href: "/account/orders", label: "Pesanan Saya", icon: Receipt },
    { href: "/account/bookings", label: "Jadwal Servis", icon: Calendar },
    { href: "/account/feedback", label: "Beri Masukan", icon: MessageSquare },
    { href: "/account/notifications", label: "Notifikasi", icon: Bell },
  ];

  /* Dashboard link — always shown but routes differ by role */
  const showDashboard = user.role === "cashier" || user.role === "admin";
  const dashboardHref =
    user.role === "admin"
      ? "/dashboard/admin"
      : user.role === "cashier"
      ? "/dashboard/cashier"
      : "/account";

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={() => setOpen(!open)}
        className="flex items-center gap-2 px-2.5 py-1.5 rounded-xl hover:bg-surface-hover transition-colors cursor-pointer"
        id="profile-dropdown-trigger"
      >
        <div className="w-8 h-8 rounded-full bg-primary text-white flex items-center justify-center text-xs font-bold shadow-sm">
          {initials}
        </div>
        <span className="hidden md:block text-sm font-medium text-foreground max-w-[120px] truncate">
          {user.name}
        </span>
        <ChevronDown
          className={`w-4 h-4 text-muted transition-transform duration-200 ${open ? "rotate-180" : ""}`}
        />
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 8, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.96 }}
            transition={{ duration: 0.15 }}
            className="dropdown-menu absolute right-0 top-full mt-2 w-60 z-50"
          >
            {/* User info header */}
            <div className="px-4 py-3 border-b border-border">
              <p className="text-sm font-semibold text-foreground truncate">{user.name}</p>
              <p className="text-xs text-muted">{roleLabel}</p>
            </div>

            {/* Account links */}
            <div className="py-1.5">
              {accountLinks.map((item) => {
                const active = pathname.startsWith(item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setOpen(false)}
                    className={`flex items-center gap-3 px-4 py-2.5 text-sm transition-colors ${
                      active
                        ? "text-amber-700 bg-amber-50/80 font-semibold"
                        : "text-foreground/80 hover:text-foreground hover:bg-surface-hover"
                    }`}
                  >
                    <item.icon className={`w-4 h-4 ${active ? "text-amber-600" : "text-muted"}`} />
                    <span>{item.label}</span>
                  </Link>
                );
              })}
            </div>

            {/* Dashboard link for worker/admin */}
            {showDashboard && (
              <>
                <div className="dropdown-divider" />
                <div className="py-1.5">
                  <Link
                    href={dashboardHref}
                    onClick={() => setOpen(false)}
                    className="flex items-center gap-3 px-4 py-2.5 text-sm text-foreground/80 hover:text-foreground hover:bg-surface-hover transition-colors"
                  >
                    <LayoutDashboard className="w-4 h-4 text-muted" />
                    <span>Dashboard {roleLabel}</span>
                  </Link>
                </div>
              </>
            )}

            {/* Logout */}
            <div className="dropdown-divider" />
            <div className="py-1.5">
              <form action="/api/auth/logout" method="POST">
                <button
                  type="submit"
                  className="flex items-center gap-3 w-full px-4 py-2.5 text-sm text-red-600 hover:bg-red-50 hover:text-red-700 transition-colors cursor-pointer"
                >
                  <LogOut className="w-4 h-4" />
                  <span>Keluar</span>
                </button>
              </form>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/* ─────────────────────────────────────────────
   MOBILE MENU
   ───────────────────────────────────────────── */
function MobileMenu({
  isOpen,
  onClose,
  pathname,
  user,
}: {
  isOpen: boolean;
  onClose: () => void;
  pathname: string;
  user: any;
}) {
  const roleLabel =
    user?.role === "buyer"
      ? "Pembeli"
      : user?.role === "cashier"
      ? "Kasir"
      : "Admin";

  const mobileProfileHref =
    user?.role === "admin"
      ? "/dashboard/admin/profile"
      : user?.role === "cashier"
      ? "/dashboard/cashier/profile"
      : "/account/profile";

  const accountLinks = [
    { href: mobileProfileHref, label: "Profil Saya", icon: User },
    { href: "/account/orders", label: "Pesanan Saya", icon: Receipt },
    { href: "/account/bookings", label: "Jadwal Servis", icon: Calendar },
    { href: "/account/feedback", label: "Beri Masukan", icon: MessageSquare },
    { href: "/account/notifications", label: "Notifikasi", icon: Bell },
  ];

  const showDashboard = user && (user.role === "cashier" || user.role === "admin");
  const dashboardHref =
    user?.role === "admin"
      ? "/dashboard/admin"
      : user?.role === "cashier"
      ? "/dashboard/cashier"
      : "/account";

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
            className="fixed top-0 right-0 z-50 h-full w-72 lg:hidden flex flex-col bg-surface border-l border-border"
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", stiffness: 300, damping: 30 }}
          >
            {/* Close */}
            <div className="flex justify-end p-5">
              <button
                onClick={onClose}
                className="p-2 rounded-lg hover:bg-surface-hover text-muted hover:text-foreground transition-colors cursor-pointer"
                aria-label="Tutup menu"
                id="mobile-menu-close"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            {/* Main Nav Links */}
            <div className="flex flex-col gap-1 px-4">
              {publicLinks.map((link, i) => {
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
                      className={`block px-4 py-3.5 rounded-xl font-medium transition-all text-lg ${
                        active
                          ? "text-amber-700 bg-amber-50 border-l-4 border-amber-500 font-bold"
                          : "text-foreground hover:bg-amber-50/60 hover:text-amber-700"
                      }`}
                      id={`mobile-nav-${link.label.toLowerCase().replace(/\s/g, "-")}`}
                    >
                      {link.label}
                    </Link>
                  </motion.div>
                );
              })}
            </div>

            {/* Account links for logged in users */}
            {user && (
              <div className="px-4 mt-6">
                <p className="text-xs uppercase tracking-widest font-semibold text-muted mb-2 px-4">
                  Akun Saya
                </p>
                <div className="flex flex-col gap-0.5">
                  {accountLinks.map((item) => {
                    const active = pathname.startsWith(item.href);
                    return (
                      <Link
                        key={item.href}
                        href={item.href}
                        onClick={onClose}
                        className={`flex items-center gap-3 px-4 py-2.5 rounded-lg transition-colors ${
                          active
                            ? "bg-amber-50 text-amber-700 font-semibold"
                            : "text-foreground/80 hover:bg-amber-50/60 hover:text-amber-700"
                        }`}
                      >
                        <item.icon className={`w-4 h-4 ${active ? "text-amber-600" : "text-muted"}`} />
                        <span className="text-sm font-medium">{item.label}</span>
                      </Link>
                    );
                  })}

                  {showDashboard && (
                    <Link
                      href={dashboardHref}
                      onClick={onClose}
                      className="flex items-center gap-3 px-4 py-2.5 rounded-lg text-foreground/80 hover:bg-amber-50/60 hover:text-amber-700 transition-colors"
                    >
                      <LayoutDashboard className="w-4 h-4 text-muted" />
                      <span className="text-sm font-medium">Dashboard {roleLabel}</span>
                    </Link>
                  )}
                </div>
              </div>
            )}

            {/* Bottom: Auth */}
            <div className="px-4 mt-auto pb-6">
              {user ? (
                <div className="border-t border-border pt-4">
                  <div className="flex items-center gap-3 mb-4 px-4">
                    <div className="w-9 h-9 rounded-full bg-primary text-white flex items-center justify-center text-xs font-bold">
                      {user.name.charAt(0).toUpperCase()}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold text-foreground truncate">{user.name}</p>
                      <p className="text-xs text-muted">{roleLabel}</p>
                    </div>
                  </div>
                  <form action="/api/auth/logout" method="POST" className="w-full">
                    <button
                      type="submit"
                      className="w-full text-center px-4 py-2.5 rounded-xl font-medium bg-red-50 text-red-600 border border-red-200 hover:bg-red-100 transition-colors cursor-pointer"
                    >
                      Keluar
                    </button>
                  </form>
                </div>
              ) : (
                <div className="flex flex-col gap-2 border-t border-border pt-4">
                  <Link
                    href="/login"
                    onClick={onClose}
                    className="block w-full text-center px-4 py-2.5 rounded-xl font-medium bg-surface-hover text-foreground border border-border hover:border-primary transition-colors"
                  >
                    Masuk
                  </Link>
                  <Link
                    href="/register"
                    onClick={onClose}
                    className="block w-full text-center px-4 py-2.5 rounded-xl font-semibold bg-primary text-white shadow-sm hover:bg-primary-hover transition-colors"
                  >
                    Daftar
                  </Link>
                </div>
              )}
            </div>
          </motion.nav>
        </>
      )}
    </AnimatePresence>
  );
}

/* ─────────────────────────────────────────────
   MAIN NAVBAR
   ───────────────────────────────────────────── */
export default function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const pathname = usePathname();
  const { user, isLoading } = useAuth();

  // Don't show Navbar on dashboard pages (Worker/Admin have their own nav)
  const isDashboardPage = pathname.startsWith("/dashboard");
  if (isDashboardPage) return null;

  return (
    <div className="sticky top-0 z-50 w-full bg-nav-bg">
      <motion.header
        id="main-navbar"
        initial={{ y: -20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
        className="w-full flex items-center justify-between px-5 md:px-8 lg:px-12 bg-nav-bg border-b-2 border-nav-border shadow-sm"
        style={{ height: "var(--nav-height)" }}
      >
        {/* ── Left: Logo ── */}
        <BengkelLogo />

        {/* ── Center: Main nav links (only 3 items — always fits) ── */}
        <nav className="hidden lg:flex items-center gap-1 mx-8" id="desktop-nav">
          {publicLinks.map((link) => {
            const active = isLinkActive(pathname, link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`relative whitespace-nowrap px-4 py-2 rounded-lg font-medium transition-all duration-200 text-[15px] ${
                  active
                    ? "text-amber-700 bg-amber-50 font-bold"
                    : "text-foreground/70 hover:text-foreground hover:bg-amber-50/50"
                }`}
                id={`desktop-nav-${link.label.toLowerCase().replace(/\s/g, "-")}`}
              >
                {link.label}
                {active && (
                  <motion.div
                    layoutId="nav-active-indicator"
                    className="absolute bottom-0 left-2 right-2 h-[2.5px] rounded-full bg-amber-500"
                    transition={{ type: "spring", stiffness: 350, damping: 30 }}
                  />
                )}
              </Link>
            );
          })}
        </nav>

        {/* ── Right: Icons + Profile ── */}
        <div className="flex items-center gap-1">
          {/* Cart */}
          <CartButton />

          {/* Desktop-only actions */}
          <div className="hidden lg:flex items-center gap-1">
            {/* Notification bell (only when logged in) */}
            {!isLoading && user && <NotificationBell />}

            {/* Separator */}
            <div className="w-px h-5 bg-border mx-2" aria-hidden="true" />

            {/* Auth area */}
            {isLoading ? (
              <div className="w-20 h-8" />
            ) : user ? (
              <ProfileDropdown user={user} />
            ) : (
              <div className="flex items-center gap-2">
                <Link
                  href="/login"
                  className="px-3.5 py-1.5 text-sm font-medium text-foreground/70 hover:text-foreground transition-colors"
                >
                  Masuk
                </Link>
                <Link
                  href="/register"
                  className="px-4 py-1.5 text-sm font-semibold bg-primary text-white hover:bg-primary-hover rounded-lg transition-colors shadow-sm"
                >
                  Daftar
                </Link>
              </div>
            )}
          </div>

          {/* Mobile hamburger */}
          <button
            onClick={() => setMobileOpen(true)}
            className="lg:hidden p-2 rounded-xl hover:bg-surface-hover text-foreground/80 hover:text-foreground transition-all cursor-pointer ml-1"
            aria-label="Buka menu"
            id="mobile-menu-open"
          >
            <Menu className="w-6 h-6" />
          </button>
        </div>
      </motion.header>

      {/* Mobile slide-out menu */}
      <MobileMenu
        isOpen={mobileOpen}
        onClose={() => setMobileOpen(false)}
        pathname={pathname}
        user={user}
      />
    </div>
  );
}
