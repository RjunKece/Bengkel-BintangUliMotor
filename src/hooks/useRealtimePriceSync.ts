"use client";

import { useEffect, useRef } from "react";

/**
 * Subscribe to server-sent price change broadcasts (/api/products/stream)
 * AND refresh whenever the user focuses/returns to the browser tab on mobile/desktop.
 */
export function useRealtimePriceSync(onUpdate: () => void, enabled = true) {
  const onUpdateRef = useRef(onUpdate);
  const lastVersionRef = useRef<number | null>(null);
  const lastSyncAtRef = useRef<number>(0);

  useEffect(() => {
    onUpdateRef.current = onUpdate;
  }, [onUpdate]);

  useEffect(() => {
    if (!enabled || typeof window === "undefined") return;

    const triggerSync = () => {
      const now = Date.now();
      if (now - lastSyncAtRef.current < 1500) return;
      lastSyncAtRef.current = now;
      onUpdateRef.current();
    };

    let es: EventSource | null = null;
    try {
      es = new EventSource("/api/products/stream");
      es.addEventListener("connected", (e) => {
        try {
          const data = JSON.parse((e as MessageEvent).data);
          if (typeof data.version === "number") {
            if (lastVersionRef.current !== null && data.version > lastVersionRef.current) {
              triggerSync();
            }
            lastVersionRef.current = data.version;
          }
        } catch {
          // ignore
        }
      });
      es.addEventListener("price_update", (e) => {
        try {
          const data = JSON.parse((e as MessageEvent).data);
          if (typeof data.version === "number") {
            lastVersionRef.current = data.version;
          }
        } catch {
          // ignore
        }
        triggerSync();
      });
    } catch {
      // EventSource unsupported fallback handled by focus listener below
    }

    const handleVisibilityOrFocus = () => {
      if (document.visibilityState === "visible") {
        triggerSync();
      }
    };

    window.addEventListener("focus", handleVisibilityOrFocus);
    document.addEventListener("visibilitychange", handleVisibilityOrFocus);

    return () => {
      es?.close();
      window.removeEventListener("focus", handleVisibilityOrFocus);
      document.removeEventListener("visibilitychange", handleVisibilityOrFocus);
    };
  }, [enabled]);
}
