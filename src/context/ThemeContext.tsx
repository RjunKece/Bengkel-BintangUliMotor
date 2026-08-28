"use client";

import React, { createContext, useContext, useState, useEffect, useCallback } from "react";

type ThemeMode = "klasik" | "modern";

interface ThemeContextType {
  theme: ThemeMode;
  toggleTheme: () => void;
  setTheme: (mode: ThemeMode) => void;
  isLoaded: boolean;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

const STORAGE_KEY = "bintang-uli-theme";

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [theme, setThemeState] = useState<ThemeMode>("klasik");
  const [isLoaded, setIsLoaded] = useState(false);

  // Load saved theme from localStorage on mount
  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY) as ThemeMode | null;
      if (saved === "klasik" || saved === "modern") {
        setThemeState(saved);
      }
    } catch {
      // localStorage not available (SSR, privacy mode, etc.)
    }
    setIsLoaded(true);
  }, []);

  // Sync theme to <html> data attribute and localStorage
  useEffect(() => {
    if (!isLoaded) return;

    document.documentElement.setAttribute("data-theme", theme);
    try {
      localStorage.setItem(STORAGE_KEY, theme);
    } catch {
      // Silently fail if localStorage is unavailable
    }
  }, [theme, isLoaded]);

  const toggleTheme = useCallback(() => {
    setThemeState((prev) => (prev === "klasik" ? "modern" : "klasik"));
  }, []);

  const setTheme = useCallback((mode: ThemeMode) => {
    setThemeState(mode);
  }, []);

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme, setTheme, isLoaded }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const context = useContext(ThemeContext);
  if (context === undefined) {
    throw new Error("useTheme must be used within a ThemeProvider");
  }
  return context;
}
