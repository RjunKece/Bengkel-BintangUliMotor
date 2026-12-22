"use client";

import React from "react";

/* ─────────────────────────────────────────────
   LIQUID BACKGROUND — ULTRA LIGHTWEIGHT (120 FPS)
   
   Bebas filter: blur() berat!
   Menggunakan CSS radial-gradient murni yang
   di-render 1x oleh GPU tanpa beban scrolling.
   ───────────────────────────────────────────── */

export default function LiquidBackground() {
  return (
    <div
      className="fixed inset-0 pointer-events-none overflow-hidden z-0"
      aria-hidden="true"
    >
      {/* Glow lembut pojok kiri atas */}
      <div
        className="absolute -top-24 -left-24 w-96 h-96 rounded-full opacity-60 pointer-events-none"
        style={{
          background:
            "radial-gradient(circle, rgba(184,134,11,0.08) 0%, rgba(255,243,214,0.03) 50%, transparent 70%)",
        }}
      />

      {/* Glow hangat kanan tengah */}
      <div
        className="absolute top-1/3 -right-24 w-[32rem] h-[32rem] rounded-full opacity-50 pointer-events-none"
        style={{
          background:
            "radial-gradient(circle, rgba(214,205,184,0.09) 0%, rgba(184,134,11,0.03) 50%, transparent 70%)",
        }}
      />

      {/* Glow bawah */}
      <div
        className="absolute -bottom-20 left-1/4 w-[28rem] h-[28rem] rounded-full opacity-40 pointer-events-none"
        style={{
          background:
            "radial-gradient(circle, rgba(255,243,214,0.08) 0%, transparent 70%)",
        }}
      />
    </div>
  );
}
