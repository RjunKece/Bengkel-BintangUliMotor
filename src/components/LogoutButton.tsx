"use client";

import React, { useState } from "react";
import { LogOut, Loader2 } from "lucide-react";
import { useAuth } from "@/context/AuthContext";

export default function LogoutButton({
  className = "flex items-center gap-1.5 text-sm text-muted hover:text-red-600 px-2 py-1.5 rounded-lg hover:bg-red-50 transition-colors cursor-pointer",
  label = "Keluar",
  hideLabelOnMobile = true,
}: {
  className?: string;
  label?: string;
  hideLabelOnMobile?: boolean;
}) {
  const { logout } = useAuth();
  const [loggingOut, setLoggingOut] = useState(false);

  const handleClick = async () => {
    if (loggingOut) return;
    setLoggingOut(true);
    await logout();
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      disabled={loggingOut}
      className={className}
      aria-label="Keluar dari akun"
    >
      {loggingOut ? (
        <Loader2 size={16} className="animate-spin shrink-0" />
      ) : (
        <LogOut size={16} className="shrink-0" />
      )}
      <span className={hideLabelOnMobile ? "hidden sm:inline" : ""}>
        {loggingOut ? "Keluar..." : label}
      </span>
    </button>
  );
}
