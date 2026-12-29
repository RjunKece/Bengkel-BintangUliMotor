"use client";

import React, { createContext, useContext, useState, useEffect, useCallback, useRef } from "react";
import type { WizardSparepart } from "@/data/motorcycles";
import { useRealtimePriceSync } from "@/hooks/useRealtimePriceSync";
import { useAuth } from "@/context/AuthContext";

/* ─── Types ─── */
export interface CartItem {
  /** The WizardSparepart data snapshot */
  product: WizardSparepart;
  /** Quantity in cart */
  quantity: number;
  /** Motorcycle context when added (optional display info) */
  motorcycleName?: string;
}

export interface CartPriceChangeNotice {
  productId: string;
  name: string;
  oldPrice: number;
  newPrice: number;
}

interface CartContextType {
  items: CartItem[];
  addItem: (product: WizardSparepart, motorcycleName?: string) => void;
  addItemsBatch: (
    entries: Array<{ product: WizardSparepart; quantity: number; motorcycleName?: string }>
  ) => void;
  removeItem: (productId: string) => void;
  updateQuantity: (productId: string, quantity: number) => void;
  clearCart: () => void;
  getItemCount: () => number;
  getSubtotal: () => number;
  isInCart: (productId: string) => boolean;
  isCartOpen: boolean;
  openCart: () => void;
  closeCart: () => void;
  toggleCart: () => void;
  syncPrices: () => Promise<CartPriceChangeNotice[]>;
  priceChanges: CartPriceChangeNotice[];
  dismissPriceChanges: () => void;
  guestSessionResetNotice: boolean;
  dismissGuestSessionResetNotice: () => void;
}

export const LEGACY_CART_KEY = "bintang-uli-cart";
export const GUEST_LAST_ACTIVE_KEY = "bintang-uli-guest-last-active";
/** Auto-reset unauthenticated guest activity after 15 minutes of inactivity */
export const GUEST_IDLE_TIMEOUT_MS = 15 * 60 * 1000;

function getScopedCartKey(userId?: string | null): string {
  return userId ? `bintang-uli-cart:user:${userId}` : "bintang-uli-cart:guest";
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const { user, isLoading: authLoading } = useAuth();
  const [items, setItems] = useState<CartItem[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [hydratedKey, setHydratedKey] = useState<string | null>(null);
  const [priceChanges, setPriceChanges] = useState<CartPriceChangeNotice[]>([]);
  const [guestSessionResetNotice, setGuestSessionResetNotice] = useState(false);
  const prevUserIdRef = useRef<string | null | undefined>(undefined);
  const lastTouchWriteRef = useRef<number>(0);

  const isGuest = !authLoading && !user?.userId;
  const activeStorageKey = getScopedCartKey(user?.userId || null);

  const touchGuestActivity = useCallback((force = false) => {
    if (typeof window === "undefined") return;
    const now = Date.now();
    if (!force && now - lastTouchWriteRef.current < 10_000) return;
    lastTouchWriteRef.current = now;
    try {
      localStorage.setItem(GUEST_LAST_ACTIVE_KEY, String(now));
    } catch {
      // ignore storage errors
    }
  }, []);

  const resetExpiredGuestSession = useCallback((notifyUser: boolean) => {
    if (typeof window === "undefined") return;
    try {
      localStorage.removeItem("bintang-uli-cart:guest");
      localStorage.setItem(GUEST_LAST_ACTIVE_KEY, String(Date.now()));
    } catch {
      // ignore
    }
    setItems([]);
    setIsCartOpen(false);
    setPriceChanges([]);
    if (notifyUser) {
      setGuestSessionResetNotice(true);
    }
  }, []);

  /* ── Hydrate & isolate cart strictly per actor/session (plus 15-min guest expiry) ── */
  useEffect(() => {
    if (authLoading || typeof window === "undefined") return;

    const prevUserId = prevUserIdRef.current;
    const currentUserId = user?.userId || null;
    const identityChanged = prevUserId !== undefined && prevUserId !== currentUserId;
    prevUserIdRef.current = currentUserId;

    queueMicrotask(() => {
      try {
        localStorage.removeItem(LEGACY_CART_KEY);
        if (identityChanged) {
          setIsCartOpen(false);
          setPriceChanges([]);
          setGuestSessionResetNotice(false);
        }

        // Check guest idle expiration before hydrating guest cart
        if (!currentUserId) {
          const lastActiveRaw = localStorage.getItem(GUEST_LAST_ACTIVE_KEY);
          const lastActive = lastActiveRaw ? Number(lastActiveRaw) : 0;
          const storedGuest = localStorage.getItem("bintang-uli-cart:guest");
          if (lastActive > 0 && Date.now() - lastActive >= GUEST_IDLE_TIMEOUT_MS) {
            const hadItems = Boolean(storedGuest && storedGuest !== "[]");
            resetExpiredGuestSession(hadItems);
            setHydratedKey(activeStorageKey);
            return;
          }
          touchGuestActivity(true);
        }

        const stored = localStorage.getItem(activeStorageKey);
        if (stored) {
          const parsed = JSON.parse(stored) as CartItem[];
          setItems(Array.isArray(parsed) ? parsed : []);
        } else {
          setItems([]);
        }
      } catch {
        setItems([]);
      }
      setHydratedKey(activeStorageKey);
    });
  }, [authLoading, activeStorageKey, user?.userId, resetExpiredGuestSession, touchGuestActivity]);

  /* ── Guest inactivity watcher (activity events + 30s interval + tab focus) ── */
  useEffect(() => {
    if (!isGuest || typeof window === "undefined") return;

    const checkIdleExpiry = () => {
      try {
        const lastActiveRaw = localStorage.getItem(GUEST_LAST_ACTIVE_KEY);
        const lastActive = lastActiveRaw ? Number(lastActiveRaw) : Date.now();
        if (Date.now() - lastActive >= GUEST_IDLE_TIMEOUT_MS) {
          const hasGuestCart = Boolean(localStorage.getItem("bintang-uli-cart:guest"));
          resetExpiredGuestSession(hasGuestCart);
          return true;
        }
      } catch {
        // ignore
      }
      return false;
    };

    const handleUserActivity = () => {
      if (!checkIdleExpiry()) {
        touchGuestActivity(false);
      }
    };

    const handleVisibility = () => {
      if (document.visibilityState === "visible") {
        if (!checkIdleExpiry()) {
          touchGuestActivity(false);
        }
      }
    };

    const events: Array<keyof WindowEventMap> = ["pointerdown", "keydown", "touchstart", "scroll"];
    events.forEach((ev) => window.addEventListener(ev, handleUserActivity, { passive: true }));
    document.addEventListener("visibilitychange", handleVisibility);

    const interval = setInterval(() => {
      checkIdleExpiry();
    }, 30_000);

    return () => {
      events.forEach((ev) => window.removeEventListener(ev, handleUserActivity));
      document.removeEventListener("visibilitychange", handleVisibility);
      clearInterval(interval);
    };
  }, [isGuest, resetExpiredGuestSession, touchGuestActivity]);

  /* ── Persist strictly to the active actor's storage key ── */
  useEffect(() => {
    if (authLoading || hydratedKey !== activeStorageKey || typeof window === "undefined") return;
    try {
      if (items.length === 0) {
        localStorage.removeItem(activeStorageKey);
      } else {
        localStorage.setItem(activeStorageKey, JSON.stringify(items));
      }
    } catch {
      // Ignore quota errors
    }
  }, [items, authLoading, hydratedKey, activeStorageKey]);

  /* ── Reconcile stale localStorage prices against live server catalog ── */
  const syncPrices = useCallback(async (): Promise<CartPriceChangeNotice[]> => {
    try {
      const res = await fetch("/api/products", { cache: "no-store" });
      if (!res.ok) return [];
      interface LiveCatalogProduct {
        id: string;
        name?: string;
        takeawayPrice?: number | null;
        inStock?: boolean;
      }
      const data = (await res.json()) as { products?: LiveCatalogProduct[] };
      const liveMap = new Map<string, LiveCatalogProduct>(
        (data.products || []).map((p) => [String(p.id), p])
      );

      const detectedChanges: CartPriceChangeNotice[] = [];
      setItems((prev) => {
        if (prev.length === 0) return prev;
        let mutated = false;
        const next = prev.map((entry) => {
          const live = liveMap.get(String(entry.product.id));
          if (!live || typeof live.takeawayPrice !== "number") return entry;
          if (Math.abs(live.takeawayPrice - entry.product.price) >= 1) {
            mutated = true;
            detectedChanges.push({
              productId: entry.product.id,
              name: entry.product.name,
              oldPrice: entry.product.price,
              newPrice: live.takeawayPrice,
            });
            return {
              ...entry,
              product: {
                ...entry.product,
                name: live.name || entry.product.name,
                price: live.takeawayPrice,
                inStock: typeof live.inStock === "boolean" ? live.inStock : entry.product.inStock,
              },
            };
          }
          return entry;
        });
        return mutated ? next : prev;
      });

      if (detectedChanges.length > 0) {
        setPriceChanges(detectedChanges);
      }
      return detectedChanges;
    } catch {
      return [];
    }
  }, []);

  useEffect(() => {
    if (hydratedKey === activeStorageKey && items.length > 0) {
      queueMicrotask(() => {
        void syncPrices();
      });
    }
  }, [hydratedKey, activeStorageKey, items.length, syncPrices]);

  useRealtimePriceSync(() => {
    if (items.length > 0) {
      syncPrices();
    }
  }, hydratedKey === activeStorageKey && items.length > 0);

  /* ── Actions ── */
  const addItem = useCallback((product: WizardSparepart, motorcycleName?: string) => {
    if (isGuest) touchGuestActivity(true);
    setGuestSessionResetNotice(false);
    setItems((prev) => {
      const existing = prev.find((i) => i.product.id === product.id);
      if (existing) {
        return prev.map((i) =>
          i.product.id === product.id
            ? { ...i, product: { ...i.product, price: product.price }, quantity: i.quantity + 1 }
            : i
        );
      }
      return [...prev, { product, quantity: 1, motorcycleName }];
    });
    setIsCartOpen(true);
  }, [isGuest, touchGuestActivity]);

  const addItemsBatch = useCallback(
    (entries: Array<{ product: WizardSparepart; quantity: number; motorcycleName?: string }>) => {
      if (entries.length === 0) return;
      if (isGuest) touchGuestActivity(true);
      setGuestSessionResetNotice(false);
      setItems((prev) => {
        const next = [...prev];
        for (const entry of entries) {
          const qty = Math.max(1, entry.quantity || 1);
          const idx = next.findIndex((i) => i.product.id === entry.product.id);
          if (idx >= 0) {
            next[idx] = {
              ...next[idx],
              product: { ...next[idx].product, price: entry.product.price },
              quantity: next[idx].quantity + qty,
              motorcycleName: entry.motorcycleName || next[idx].motorcycleName,
            };
          } else {
            next.push({
              product: entry.product,
              quantity: qty,
              motorcycleName: entry.motorcycleName,
            });
          }
        }
        return next;
      });
    },
    [isGuest, touchGuestActivity]
  );

  const removeItem = useCallback((productId: string) => {
    if (isGuest) touchGuestActivity(true);
    setItems((prev) => prev.filter((i) => i.product.id !== productId));
  }, [isGuest, touchGuestActivity]);

  const updateQuantity = useCallback((productId: string, quantity: number) => {
    if (isGuest) touchGuestActivity(true);
    if (quantity <= 0) {
      setItems((prev) => prev.filter((i) => i.product.id !== productId));
      return;
    }
    setItems((prev) =>
      prev.map((i) =>
        i.product.id === productId ? { ...i, quantity } : i
      )
    );
  }, [isGuest, touchGuestActivity]);

  const clearCart = useCallback(() => {
    if (isGuest) touchGuestActivity(true);
    setItems([]);
    setPriceChanges([]);
    if (typeof window !== "undefined") {
      localStorage.removeItem(activeStorageKey);
    }
  }, [activeStorageKey, isGuest, touchGuestActivity]);

  const getItemCount = useCallback(() => {
    return items.reduce((sum, i) => sum + i.quantity, 0);
  }, [items]);

  const getSubtotal = useCallback(() => {
    return items.reduce((sum, i) => sum + i.product.price * i.quantity, 0);
  }, [items]);

  const isInCart = useCallback(
    (productId: string) => items.some((i) => i.product.id === productId),
    [items]
  );

  const openCart = useCallback(() => {
    if (isGuest) touchGuestActivity(true);
    setIsCartOpen(true);
    syncPrices();
  }, [syncPrices, isGuest, touchGuestActivity]);

  const closeCart = useCallback(() => setIsCartOpen(false), []);
  const toggleCart = useCallback(() => {
    if (isGuest) touchGuestActivity(true);
    setIsCartOpen((v) => {
      if (!v) syncPrices();
      return !v;
    });
  }, [syncPrices, isGuest, touchGuestActivity]);

  const dismissPriceChanges = useCallback(() => setPriceChanges([]), []);
  const dismissGuestSessionResetNotice = useCallback(() => setGuestSessionResetNotice(false), []);

  return (
    <CartContext.Provider
      value={{
        items,
        addItem,
        addItemsBatch,
        removeItem,
        updateQuantity,
        clearCart,
        getItemCount,
        getSubtotal,
        isInCart,
        isCartOpen,
        openCart,
        closeCart,
        toggleCart,
        syncPrices,
        priceChanges,
        dismissPriceChanges,
        guestSessionResetNotice,
        dismissGuestSessionResetNotice,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);
  if (context === undefined) {
    throw new Error("useCart must be used within an CartProvider");
  }
  return context;
}
