export type ServiceSeverity = 'ringan' | 'sedang' | 'sulit';

export interface PerformanceItemLine {
  productId?: string | null;
  productName: string;
  sku?: string | null;
  unitPrice: number;
  quantity: number;
  severity: ServiceSeverity;
  serviceName: string;
}

export const SEVERITY_RATES: Record<
  ServiceSeverity,
  {
    label: string;
    shortLabel: string;
    baseServiceFee: number;
    installPercent: number;
    minInstallPerUnit: number;
  }
> = {
  ringan: {
    label: 'Ringan (Ganti Oli / Busi / Stel Rem)',
    shortLabel: 'Ringan',
    baseServiceFee: 15000,
    installPercent: 10,
    minInstallPerUnit: 5000,
  },
  sedang: {
    label: 'Sedang (Servis CVT / Kampas / V-Belt / Injeksi)',
    shortLabel: 'Sedang',
    baseServiceFee: 45000,
    installPercent: 20,
    minInstallPerUnit: 15000,
  },
  sulit: {
    label: 'Berat / Sulit (Bongkar Mesin / Turun Mesin / Overhaul)',
    shortLabel: 'Berat / Sulit',
    baseServiceFee: 150000,
    installPercent: 35,
    minInstallPerUnit: 35000,
  },
};

/**
 * Format any Date/string into YYYY-MM-DD in Asia/Jakarta (WIB) timezone so day cutoffs never drift.
 */
export function toWibDateKey(input: Date | string): string {
  const d = new Date(input);
  // Shift to UTC+7 manually to guarantee deterministic YYYY-MM-DD across environments
  const wibMs = d.getTime() + 7 * 60 * 60 * 1000;
  const wib = new Date(wibMs);
  const y = wib.getUTCFullYear();
  const m = String(wib.getUTCMonth() + 1).padStart(2, '0');
  const day = String(wib.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

/**
 * Parse YYYY-MM-DD into a noon WIB Date object safely.
 */
export function parseWibDateKey(dateKey: string): Date {
  const [y, m, d] = dateKey.split('-').map((n) => parseInt(n, 10));
  // Noon WIB = 05:00 UTC -> completely immune to midnight timezone shifts
  return new Date(Date.UTC(y, (m || 1) - 1, d || 1, 5, 0, 0, 0));
}

/**
 * Compute Monday-to-Sunday week boundaries in WIB for any date.
 */
export function getWeekBounds(inputDate: Date | string) {
  const dateKey =
    typeof inputDate === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(inputDate)
      ? inputDate
      : toWibDateKey(inputDate);

  const [y, m, d] = dateKey.split('-').map((n) => parseInt(n, 10));
  const noonUtc = new Date(Date.UTC(y, m - 1, d, 5, 0, 0, 0));
  const dayOfWeek = noonUtc.getUTCDay(); // 0=Sun, 1=Mon, ...
  const diffToMonday = dayOfWeek === 0 ? -6 : 1 - dayOfWeek;

  const monUtc = new Date(noonUtc);
  monUtc.setUTCDate(noonUtc.getUTCDate() + diffToMonday);

  const sunUtc = new Date(monUtc);
  sunUtc.setUTCDate(monUtc.getUTCDate() + 6);

  const weekKey = `${monUtc.getUTCFullYear()}-${String(monUtc.getUTCMonth() + 1).padStart(2, '0')}-${String(
    monUtc.getUTCDate()
  ).padStart(2, '0')}`;

  // Store weekStart as 00:00 WIB (prev day 17:00 UTC) and weekEnd as 23:59:59 WIB
  const weekStart = new Date(Date.UTC(monUtc.getUTCFullYear(), monUtc.getUTCMonth(), monUtc.getUTCDate(), 0, 0, 0, 0) - 7 * 3600 * 1000);
  const weekEnd = new Date(Date.UTC(sunUtc.getUTCFullYear(), sunUtc.getUTCMonth(), sunUtc.getUTCDate(), 23, 59, 59, 999) - 7 * 3600 * 1000);

  return { weekKey, weekStart, weekEnd };
}

/**
 * Return all 7 calendar days (Senin..Minggu) for a given weekKey (Monday YYYY-MM-DD).
 */
export function getSevenDaysOfWeek(weekKey: string) {
  const [y, m, d] = weekKey.split('-').map((n) => parseInt(n, 10));
  const dayNames = ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu', 'Minggu'];
  const result = [];

  for (let i = 0; i < 7; i++) {
    const dt = new Date(Date.UTC(y, m - 1, d + i, 5, 0, 0, 0));
    const dateKey = `${dt.getUTCFullYear()}-${String(dt.getUTCMonth() + 1).padStart(2, '0')}-${String(
      dt.getUTCDate()
    ).padStart(2, '0')}`;
    const label = dt.toLocaleDateString('id-ID', {
      timeZone: 'Asia/Jakarta',
      weekday: 'long',
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
    result.push({
      dayIndex: i,
      dayName: dayNames[i],
      dateKey,
      label,
    });
  }
  return result;
}

export type DaySlotState = 'today_open' | 'past_closed' | 'future_not_yet' | 'week_acc_locked';

export function getDaySlotState(
  dayKey: string,
  todayKey: string,
  ledgerStatus: string
): DaySlotState {
  if (ledgerStatus === 'paid') return 'week_acc_locked';
  if (dayKey < todayKey) return 'past_closed';
  if (dayKey > todayKey) return 'future_not_yet';
  return 'today_open';
}

export function formatWeekRangeLabel(weekStart: Date | string, weekEnd: Date | string) {
  const s = new Date(weekStart);
  const e = new Date(weekEnd);
  return `${s.toLocaleDateString('id-ID', { timeZone: 'Asia/Jakarta', day: 'numeric', month: 'short' })} – ${e.toLocaleDateString('id-ID', { timeZone: 'Asia/Jakarta', day: 'numeric', month: 'short', year: 'numeric' })}`;
}

export function calculatePerformanceLines(lines: PerformanceItemLine[]) {
  let itemsCount = 0;
  let partsTotal = 0;
  let installFeeTotal = 0;
  let serviceFeeTotal = 0;
  let highestSeverity: ServiceSeverity = 'ringan';

  const computedLines = lines.map((line) => {
    const qty = Math.max(1, parseInt(String(line.quantity)) || 1);
    const unitPrice = Math.max(0, parseFloat(String(line.unitPrice)) || 0);
    const sev: ServiceSeverity = ['ringan', 'sedang', 'sulit'].includes(line.severity)
      ? line.severity
      : 'ringan';

    if (sev === 'sulit') highestSeverity = 'sulit';
    else if (sev === 'sedang' && highestSeverity === 'ringan') highestSeverity = 'sedang';

    const rate = SEVERITY_RATES[sev];
    const itemSubtotal = unitPrice * qty;
    const pctInstall = Math.round((itemSubtotal * rate.installPercent) / 100);
    const minInstall = rate.minInstallPerUnit * qty;
    const installFee = Math.max(pctInstall, minInstall);
    const serviceFee = rate.baseServiceFee;

    itemsCount += qty;
    partsTotal += itemSubtotal;
    installFeeTotal += installFee;
    serviceFeeTotal += serviceFee;

    return {
      productId: line.productId || null,
      productName: line.productName,
      sku: line.sku || null,
      unitPrice,
      quantity: qty,
      itemSubtotal,
      severity: sev,
      serviceName: line.serviceName || rate.shortLabel,
      installPercent: rate.installPercent,
      installFee,
      serviceFee,
      lineTotal: itemSubtotal + installFee + serviceFee,
    };
  });

  const dailyPayTotal = installFeeTotal + serviceFeeTotal;

  return {
    computedLines,
    itemsCount,
    partsTotal,
    installFeeTotal,
    serviceFeeTotal,
    dailyPayTotal,
    highestSeverity,
  };
}

export interface InstalledPartMeta {
  productId?: string | null;
  partName: string;
  unitPrice: number;
  qty: number;
  partTotal: number;
  sku?: string | null;
}

export function parseJobPartMeta(entry: {
  entriesJson?: string | null;
  itemsCount?: number;
  partsTotal?: number;
}): InstalledPartMeta | null {
  if (entry?.entriesJson) {
    try {
      const parsed = JSON.parse(entry.entriesJson);
      if (parsed && typeof parsed === 'object' && !Array.isArray(parsed) && parsed.partName) {
        const qty = Math.max(1, Number(parsed.qty) || entry.itemsCount || 1);
        const unitPrice = Math.max(0, Number(parsed.unitPrice) || 0);
        const partTotal = Math.max(0, Number(parsed.partTotal) || Number(entry.partsTotal) || unitPrice * qty);
        return {
          productId: parsed.productId || null,
          partName: String(parsed.partName),
          unitPrice,
          qty,
          partTotal,
          sku: parsed.sku || null,
        };
      }
    } catch {
      // Ignore legacy malformed JSON
    }
  }
  if ((entry?.partsTotal || 0) > 0) {
    const qty = Math.max(1, entry.itemsCount || 1);
    const partTotal = entry.partsTotal || 0;
    return {
      partName: 'Barang Terpasang',
      unitPrice: Math.round(partTotal / qty),
      qty,
      partTotal,
    };
  }
  return null;
}

export const ATTENDANCE_OPTIONS = [
  { value: 'hadir', label: 'Hadir', emoji: '✅', badgeClass: 'bg-emerald-50 border-emerald-300 text-emerald-800' },
  { value: 'terlambat', label: 'Terlambat', emoji: '⏰', badgeClass: 'bg-amber-50 border-amber-300 text-amber-800' },
  { value: 'izin', label: 'Izin / Tidak Masuk', emoji: '📝', badgeClass: 'bg-red-50 border-red-300 text-red-700' },
] as const;

export function getAttendanceOption(status?: string | null) {
  const normalized = status === 'alpha' ? 'izin' : status || 'hadir';
  return ATTENDANCE_OPTIONS.find((o) => o.value === normalized) || ATTENDANCE_OPTIONS[0];
}
