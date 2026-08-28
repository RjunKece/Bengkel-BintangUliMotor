"use client";

import React, { useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { CheckCircle, XCircle, X } from "lucide-react";
import { useTheme } from "@/context/ThemeContext";

export type ToastType = "success" | "error";

export interface ToastData {
  id: string;
  type: ToastType;
  title: string;
  message: string;
}

interface ToastProps {
  toast: ToastData | null;
  onDismiss: () => void;
  duration?: number;
}

export default function Toast({ toast, onDismiss, duration = 5000 }: ToastProps) {
  const { theme } = useTheme();
  const isModern = theme === "modern";

  // Auto-dismiss
  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(onDismiss, duration);
    return () => clearTimeout(timer);
  }, [toast, onDismiss, duration]);

  return (
    <div className="fixed bottom-6 right-6 z-50 max-w-sm w-full pointer-events-none">
      <AnimatePresence>
        {toast && (
          <motion.div
            key={toast.id}
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.95 }}
            transition={{ duration: 0.3, ease: [0.25, 0.46, 0.45, 0.94] }}
            className={`
              pointer-events-auto rounded-xl p-4 flex items-start gap-3 shadow-xl
              ${
                isModern
                  ? "glass-card border border-border"
                  : "bg-surface border-2 border-border shadow-lg"
              }
            `}
          >
            {/* Icon */}
            <div className="shrink-0 mt-0.5">
              {toast.type === "success" ? (
                <CheckCircle
                  className={`w-5 h-5 ${
                    isModern ? "text-accent" : "text-secondary"
                  }`}
                />
              ) : (
                <XCircle
                  className={`w-5 h-5 ${
                    isModern ? "text-secondary" : "text-accent"
                  }`}
                />
              )}
            </div>

            {/* Content */}
            <div className="flex-1 min-w-0">
              <p
                className={`font-semibold ${
                  isModern ? "text-sm text-foreground" : "text-base text-foreground"
                }`}
              >
                {toast.title}
              </p>
              <p
                className={`mt-0.5 ${
                  isModern ? "text-xs text-muted" : "text-sm text-muted"
                }`}
              >
                {toast.message}
              </p>
            </div>

            {/* Dismiss */}
            <button
              onClick={onDismiss}
              className="shrink-0 p-1 rounded-lg hover:bg-surface-hover transition-colors cursor-pointer"
              aria-label="Tutup notifikasi"
            >
              <X className="w-4 h-4 text-muted" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
