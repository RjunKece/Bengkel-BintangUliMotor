import { GUEST_LAST_ACTIVE_KEY, GUEST_IDLE_TIMEOUT_MS } from "@/context/CartContext";

export interface BookingPartItem {
  id: string;
  name: string;
  brand: string;
  category: string;
  installPrice: number;
  takeawayPrice: number;
  quantity: number;
}

export function getBookingPartsStorageKey(userId?: string | null): string {
  return userId ? `bintang-uli-booking-parts:user:${userId}` : "bintang-uli-booking-parts:guest";
}

export function touchGuestBookingWindow(userId?: string | null) {
  if (userId || typeof window === "undefined") return;
  try {
    localStorage.setItem(GUEST_LAST_ACTIVE_KEY, String(Date.now()));
  } catch {
    // ignore
  }
}

export function readBookingPartsStorage(userId?: string | null): BookingPartItem[] {
  if (typeof window === "undefined") return [];
  try {
    if (!userId) {
      const lastActiveRaw = localStorage.getItem(GUEST_LAST_ACTIVE_KEY);
      const lastActive = lastActiveRaw ? Number(lastActiveRaw) : 0;
      if (lastActive > 0 && Date.now() - lastActive >= GUEST_IDLE_TIMEOUT_MS) {
        localStorage.removeItem("bintang-uli-booking-parts:guest");
        return [];
      }
    }
    const raw = localStorage.getItem(getBookingPartsStorageKey(userId));
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function writeBookingPartsStorage(
  userId: string | null | undefined,
  items: BookingPartItem[]
) {
  if (typeof window === "undefined") return;
  try {
    const key = getBookingPartsStorageKey(userId);
    if (items.length === 0) {
      localStorage.removeItem(key);
    } else {
      localStorage.setItem(key, JSON.stringify(items));
    }
  } catch {
    // ignore
  }
}

export function upsertBookingPartStorage(
  userId: string | null | undefined,
  item: BookingPartItem
): BookingPartItem[] {
  const current = readBookingPartsStorage(userId);
  const idx = current.findIndex((p) => p.id === item.id);
  const next =
    idx >= 0
      ? current.map((p, i) =>
          i === idx
            ? {
                ...p,
                installPrice: item.installPrice || p.installPrice,
                takeawayPrice: item.takeawayPrice || p.takeawayPrice,
                quantity: p.quantity + (item.quantity || 1),
              }
            : p
        )
      : [...current, { ...item, quantity: Math.max(1, item.quantity || 1) }];

  writeBookingPartsStorage(userId, next);
  touchGuestBookingWindow(userId);
  return next;
}
