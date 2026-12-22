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
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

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

  /* Re-check on window focus (e.g., user logs in in another tab) */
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

  return (
    <AuthContext.Provider value={{ user, isLoading, refreshSession }}>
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

