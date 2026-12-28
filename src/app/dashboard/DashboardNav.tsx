"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  Home, Package, ClipboardList, Briefcase, Calendar, Bell,
  Users, Car, Wrench, Receipt, FileText, Menu, X, ShoppingCart, MessageSquare
} from "lucide-react";

const iconMap: Record<string, React.ComponentType<any>> = {
  Home, Package, ClipboardList, Briefcase, Calendar, Bell,
  Users, Car, Wrench, Receipt, FileText, Menu, ShoppingCart, MessageSquare,
};

interface MenuItem {
  href: string;
  label: string;
  icon: string;
}

export default function DashboardNav({ menuItems, role }: { menuItems: MenuItem[]; role: string }) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  function isActive(href: string) {
    if (href === `/dashboard/${role}`) return pathname === href;
    return pathname.startsWith(href);
  }

  return (
    <>
      {/* Desktop: Horizontal scrollable nav */}
      <nav className="hidden md:block border-t border-border/50">
        <div className="px-4 md:px-6 lg:px-8">
          <div className="flex items-center gap-1 overflow-x-auto scrollbar-none py-2">
            {menuItems.map((item) => {
              const Icon = iconMap[item.icon] || Home;
              const active = isActive(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`dash-nav-item ${active ? "active" : ""}`}
                >
                  <Icon className={`w-4 h-4 ${active ? "text-amber-600" : ""}`} />
                  {item.label}
                </Link>
              );
            })}
          </div>
        </div>
      </nav>

      {/* Mobile: Hamburger + slide-out */}
      <div className="md:hidden border-t border-border/50 px-4 py-2 flex items-center justify-between">
        <span className="text-sm font-medium text-muted">Menu</span>
        <button
          onClick={() => setMobileOpen(true)}
          className="p-2 rounded-lg hover:bg-surface-hover text-foreground cursor-pointer"
          aria-label="Buka menu navigasi"
        >
          <Menu className="w-5 h-5" />
        </button>
      </div>

      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div
              className="fixed inset-0 z-40 bg-black/40 backdrop-blur-sm md:hidden"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileOpen(false)}
            />
            <motion.div
              className="fixed top-0 right-0 z-50 h-full w-72 max-w-[85vw] bg-surface border-l border-border flex flex-col md:hidden"
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "spring", stiffness: 300, damping: 30 }}
            >
              <div className="flex justify-between items-center p-4 border-b border-border">
                <span className="font-semibold text-foreground">Menu Navigasi</span>
                <button
                  onClick={() => setMobileOpen(false)}
                  className="p-2 rounded-lg hover:bg-surface-hover cursor-pointer"
                >
                  <X className="w-5 h-5 text-muted" />
                </button>
              </div>
              <div className="flex-1 overflow-y-auto py-2 px-3">
                {menuItems.map((item) => {
                  const Icon = iconMap[item.icon] || Home;
                  const active = isActive(item.href);
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setMobileOpen(false)}
                      className={`flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-colors mb-0.5 ${
                        active
                          ? "bg-amber-50 text-amber-800 font-semibold border-l-3 border-amber-500"
                          : "text-foreground/70 hover:bg-amber-50/50 hover:text-amber-800"
                      }`}
                    >
                      <Icon className={`w-4 h-4 ${active ? 'text-amber-600' : ''}`} />
                      {item.label}
                    </Link>
                  );
                })}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
