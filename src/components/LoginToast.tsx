"use client";

import React, { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { CheckCircle, X } from "lucide-react";
import { useAuth } from "@/context/AuthContext";

/**
 * Global component that shows a success toast after login/register.
 * It reads a `login_success` flag from sessionStorage (set by
 * the login/register pages) and displays a welcome notification.
 * Self-dismisses after 4 seconds.
 */
export default function LoginToast() {
  const { user } = useAuth();
  const [show, setShow] = useState(false);
  const [userName, setUserName] = useState("");

  useEffect(() => {
    const flag = sessionStorage.getItem("login_success");
    if (flag && user) {
      sessionStorage.removeItem("login_success");
      setUserName(user.name);
      setShow(true);
    }
  }, [user]);

  // Auto-dismiss
  useEffect(() => {
    if (!show) return;
    const timer = setTimeout(() => setShow(false), 4000);
    return () => clearTimeout(timer);
  }, [show]);

  const dismiss = useCallback(() => setShow(false), []);

  return (
    <div className="fixed bottom-6 right-6 z-[100] max-w-sm w-full pointer-events-none">
      <AnimatePresence>
        {show && (
          <motion.div
            key="login-toast"
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.95 }}
            transition={{ duration: 0.35, ease: [0.25, 0.46, 0.45, 0.94] }}
            className="pointer-events-auto rounded-xl p-4 flex items-start gap-3 bg-surface border-2 border-amber-200 shadow-xl"
          >
            {/* Icon */}
            <div className="shrink-0 mt-0.5">
              <div className="w-8 h-8 rounded-full bg-amber-50 flex items-center justify-center">
                <CheckCircle className="w-5 h-5 text-amber-600" />
              </div>
            </div>

            {/* Content */}
            <div className="flex-1 min-w-0">
              <p className="font-semibold text-base text-foreground">
                Berhasil Masuk! 👋
              </p>
              <p className="mt-0.5 text-sm text-muted">
                Selamat datang kembali{userName ? `, ${userName}` : ""}
              </p>
            </div>

            {/* Dismiss */}
            <button
              onClick={dismiss}
              className="shrink-0 p-1 rounded-lg hover:bg-surface-hover transition-colors cursor-pointer"
              aria-label="Tutup notifikasi"
            >
              <X className="w-4 h-4 text-muted" />
            </button>

            {/* Progress bar — auto-dismiss visual cue */}
            <motion.div
              className="absolute bottom-0 left-0 h-[3px] rounded-b-xl bg-amber-400/60"
              initial={{ width: "100%" }}
              animate={{ width: "0%" }}
              transition={{ duration: 4, ease: "linear" }}
            />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
