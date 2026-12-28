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
}

const LEGACY_CART_KEY = "bintang-uli-cart";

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
  const prevUserIdRef = useRef<string | null | undefined>(undefined);

  const activeStorageKey = getScopedCartKey(user?.userId || null);

  /* ── Hydrate & isolate cart strictly per actor/session ── */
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
  }, [authLoading, activeStorageKey, user?.userId]);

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
  }, []);

  const removeItem = useCallback((productId: string) => {
    setItems((prev) => prev.filter((i) => i.product.id !== productId));
  }, []);

  const updateQuantity = useCallback((productId: string, quantity: number) => {
    if (quantity <= 0) {
      setItems((prev) => prev.filter((i) => i.product.id !== productId));
      return;
    }
    setItems((prev) =>
      prev.map((i) =>
        i.product.id === productId ? { ...i, quantity } : i
      )
    );
  }, []);

  const clearCart = useCallback(() => {
    setItems([]);
    setPriceChanges([]);
    if (typeof window !== "undefined") {
      localStorage.removeItem(activeStorageKey);
    }
  }, [activeStorageKey]);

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
    setIsCartOpen(true);
    syncPrices();
  }, [syncPrices]);
  const closeCart = useCallback(() => setIsCartOpen(false), []);
  const toggleCart = useCallback(() => {
    setIsCartOpen((v) => {
      if (!v) syncPrices();
      return !v;
    });
  }, [syncPrices]);

  const dismissPriceChanges = useCallback(() => setPriceChanges([]), []);

  return (
    <CartContext.Provider
      value={{
        items,
        addItem,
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
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);
  if (context === undefined) {
    throw new Error("useCart must be used within a CartProvider");
  }
  return context;
}
