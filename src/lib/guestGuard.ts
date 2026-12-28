const globalForRate = globalThis as unknown as {
  __bumRateLimiter?: Map<string, number[]>;
};

const buckets: Map<string, number[]> =
  globalForRate.__bumRateLimiter || new Map();
globalForRate.__bumRateLimiter = buckets;

export function normalizeIndoPhone(raw: string): string | null {
  const digits = String(raw || "").replace(/\D/g, "");
  if (!digits) return null;
  let normalized = digits;
  if (normalized.startsWith("62")) {
    normalized = "0" + normalized.slice(2);
  }
  if (!normalized.startsWith("08") || normalized.length < 10 || normalized.length > 14) {
    return null;
  }
  return normalized;
}

export function getClientIp(req: Request): string {
  const forwarded = req.headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0].trim();
  const realIp = req.headers.get("x-real-ip");
  if (realIp) return realIp.trim();
  return "local-client";
}

export function checkSlidingRateLimit(
  key: string,
  maxRequests = 4,
  windowMs = 15 * 60 * 1000
): { allowed: boolean; retryAfterSec: number } {
  const now = Date.now();
  const cutoff = now - windowMs;
  const prev = (buckets.get(key) || []).filter((ts) => ts > cutoff);

  if (prev.length >= maxRequests) {
    const oldest = prev[0] || now;
    const retryAfterSec = Math.max(1, Math.ceil((oldest + windowMs - now) / 1000));
    buckets.set(key, prev);
    return { allowed: false, retryAfterSec };
  }

  prev.push(now);
  buckets.set(key, prev);
  return { allowed: true, retryAfterSec: 0 };
}

export function buildWorkshopWhatsAppUrl(message: string): string {
  const waRaw = process.env.NEXT_PUBLIC_WHATSAPP_BENGKEL || "6281234567890";
  const digits = waRaw.replace(/\D/g, "");
  const intl = digits.startsWith("0") ? "62" + digits.slice(1) : digits;
  return `https://wa.me/${intl}?text=${encodeURIComponent(message)}`;
}
