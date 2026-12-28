"use client";

import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
} from "react";
import { usePathname } from "next/navigation";

/* ─── Types ─── */
export interface AuthUser {
  userId: string;
  role: string;
  name: string;
  isAuth: boolean;
}

interface AuthContextType {
  user: AuthUser | null;
  isLoading: boolean;
  refreshSession: () => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

/**
 * Remove all persisted client-side workshop storage (carts, drafts, toast flags)
 * so switching accounts or logging out leaves a clean slate.
 */
export function clearClientWorkshopStorage(clearAllCarts = true) {
  if (typeof window === "undefined") return;
  try {
    sessionStorage.clear();
    localStorage.removeItem("bintang-uli-cart");
    if (clearAllCarts) {
      const keysToRemove: string[] = [];
      for (let i = 0; i < localStorage.length; i++) {
        const k = localStorage.key(i);
        if (k && k.startsWith("bintang-uli-")) {
          keysToRemove.push(k);
        }
      }
      for (const k of keysToRemove) {
        localStorage.removeItem(k);
      }
    }
  } catch {
    // ignore storage errors
  }
}

/* ─── Provider ─── */
export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const pathname = usePathname();

  const fetchSession = useCallback(async () => {
    try {
      const res = await fetch("/api/auth/session", { cache: "no-store" });
      const data = await res.json();
      if (data.user && data.user.userId) {
        setUser(data.user);
      } else {
        setUser(null);
      }
    } catch {
      setUser(null);
    } finally {
      setIsLoading(false);
    }
  }, []);

  /* Clean any leftover guest/legacy storage immediately after logout redirect */
  useEffect(() => {
    if (typeof window !== "undefined") {
      const url = new URL(window.location.href);
      if (url.searchParams.get("loggedOut") === "1") {
        clearClientWorkshopStorage(true);
        url.searchParams.delete("loggedOut");
        window.history.replaceState({}, "", url.pathname + url.search + url.hash);
      }
    }
  }, []);

  /* Initial fetch */
  useEffect(() => {
    fetchSession();
  }, [fetchSession]);

  /* Re-fetch on route change (e.g., after login redirect) */
  useEffect(() => {
    fetchSession();
  }, [pathname, fetchSession]);

  /* Auto-refresh session every 5 minutes to keep info in sync */
  useEffect(() => {
    const interval = setInterval(fetchSession, 5 * 60 * 1000);
    return () => clearInterval(interval);
  }, [fetchSession]);

  /* Re-check on window focus (e.g., user logged out or switched user in another tab) */
  useEffect(() => {
    function handleFocus() {
      fetchSession();
    }
    window.addEventListener("focus", handleFocus);
    return () => window.removeEventListener("focus", handleFocus);
  }, [fetchSession]);

  const refreshSession = useCallback(async () => {
    setIsLoading(true);
    await fetchSession();
  }, [fetchSession]);

  const logout = useCallback(async () => {
    clearClientWorkshopStorage(true);
    setUser(null);
    try {
      await fetch("/api/auth/logout", { method: "POST", cache: "no-store" });
    } catch {
      // fallback redirect handles server cookie expiry via GET/POST if needed
    }
    if (typeof window !== "undefined") {
      window.location.replace("/?loggedOut=1");
    }
  }, []);

  return (
    <AuthContext.Provider value={{ user, isLoading, refreshSession, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
