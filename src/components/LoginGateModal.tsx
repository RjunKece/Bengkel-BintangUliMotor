"use client";

import React from "react";
import { motion, AnimatePresence } from "framer-motion";
import Link from "next/link";
import { LogIn, UserPlus, X, ShieldCheck } from "lucide-react";

interface LoginGateModalProps {
  isOpen: boolean;
  onClose: () => void;
  returnUrl?: string;
  message?: string;
}

export default function LoginGateModal({
  isOpen,
  onClose,
  returnUrl = "/",
  message = "Silakan masuk atau daftar sebagai pembeli untuk melanjutkan pemesanan.",
}: LoginGateModalProps) {
  const loginHref = `/login${returnUrl ? `?returnUrl=${encodeURIComponent(returnUrl)}` : ""}`;
  const registerHref = `/register${returnUrl ? `?returnUrl=${encodeURIComponent(returnUrl)}` : ""}`;

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            className="modal-overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
          >
            {/* Modal Card */}
            <motion.div
              className="modal-card text-center"
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              transition={{ type: "spring", stiffness: 300, damping: 25 }}
              onClick={(e) => e.stopPropagation()}
            >
              {/* Close button */}
              <button
                onClick={onClose}
                className="absolute top-4 right-4 p-1.5 rounded-lg hover:bg-surface-hover text-muted hover:text-foreground transition-colors cursor-pointer"
                aria-label="Tutup"
              >
                <X className="w-5 h-5" />
              </button>

              {/* Icon */}
              <div className="mx-auto w-16 h-16 rounded-2xl bg-primary-light border-2 border-primary/20 flex items-center justify-center mb-5">
                <ShieldCheck className="w-8 h-8 text-primary" />
              </div>

              {/* Title */}
              <h2 className="text-xl font-bold text-foreground mb-2">
                Masuk untuk melanjutkan
              </h2>

              {/* Message */}
              <p className="text-sm text-muted leading-relaxed mb-8">
                {message}
              </p>

              {/* Buttons */}
              <div className="flex flex-col gap-3">
                <Link
                  href={loginHref}
                  className="btn-primary inline-flex items-center justify-center gap-2 py-3 text-base"
                >
                  <LogIn className="w-5 h-5" />
                  Masuk
                </Link>
                <Link
                  href={registerHref}
                  className="btn-outline-gold inline-flex items-center justify-center gap-2 py-3 text-base"
                >
                  <UserPlus className="w-5 h-5" />
                  Daftar sebagai Pembeli
                </Link>
              </div>
            </motion.div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
