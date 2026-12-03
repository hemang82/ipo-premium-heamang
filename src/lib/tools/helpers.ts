/**
 * Pure Formatting, Paise-Safe Math, IST Date & Validation Helpers
 */

/**
 * Convert Rupees to integer Paise to avoid floating-point drift during intermediate math.
 */
export function toPaise(rupees: number): number {
  if (!Number.isFinite(rupees)) return 0;
  return Math.round(rupees * 100);
}

/**
 * Convert integer Paise back to Rupees.
 */
export function fromPaise(paise: number): number {
  if (!Number.isFinite(paise)) return 0;
  return paise / 100;
}

/**
 * Safe division returning fallback if denominator is 0 or non-finite.
 */
export function safeDiv(num: number, den: number, fallback = 0): number {
  if (!Number.isFinite(num) || !Number.isFinite(den) || den === 0) return fallback;
  return num / den;
}

/**
 * Format INR with Indian grouping (12,34,567). Round only at display time.
 */
export function formatINR(
  amount: number,
  options: { decimals?: number; showSign?: boolean } = {}
): string {
  if (!Number.isFinite(amount)) return "₹0";
  const { decimals = 0, showSign = false } = options;
  const abs = Math.abs(amount);
  const formatted = new Intl.NumberFormat("en-IN", {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(abs);

  const prefix = amount < 0 ? "-₹" : showSign && amount > 0 ? "+₹" : "₹";
  return `${prefix}${formatted}`;
}

/**
 * Format large INR amounts into Lakhs / Crores cleanly.
 */
export function formatLakhCrore(amountInr: number): string {
  if (!Number.isFinite(amountInr)) return "₹0";
  const abs = Math.abs(amountInr);
  const sign = amountInr < 0 ? "-" : "";
  if (abs >= 1e7) {
    return `${sign}₹${(abs / 1e7).toFixed(2)} Cr`;
  }
  if (abs >= 1e5) {
    return `${sign}₹${(abs / 1e5).toFixed(2)} Lakh`;
  }
  return formatINR(amountInr, { decimals: 0 });
}

/**
 * Format percentage cleanly.
 */
export function formatPercent(value: number, options: { decimals?: number; showSign?: boolean } = {}): string {
  if (!Number.isFinite(value)) return "0.00%";
  const { decimals = 2, showSign = false } = options;
  const sign = showSign && value > 0 ? "+" : "";
  return `${sign}${value.toFixed(decimals)}%`;
}

/**
 * Format plain numbers with Indian grouping.
 */
export function formatIndianNumber(value: number, decimals = 0): string {
  if (!Number.isFinite(value)) return "0";
  return new Intl.NumberFormat("en-IN", {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(value);
}

/**
 * Add days to YYYY-MM-DD date string in IST-safe UTC calendar math.
 */
export function addCalendarDaysIST(isoDate: string, days: number): {
  iso: string;
  formatted: string;
  weekday: string;
} {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(isoDate.trim());
  if (!match) {
    return { iso: "", formatted: "Invalid date", weekday: "-" };
  }
  const year = Number(match[1]);
  const month = Number(match[2]) - 1;
  const day = Number(match[3]);
  const d = new Date(Date.UTC(year, month, day + days));

  const outYear = d.getUTCFullYear();
  const outMonth = String(d.getUTCMonth() + 1).padStart(2, "0");
  const outDay = String(d.getUTCDate()).padStart(2, "0");

  const formatted = d.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });
  const weekday = d.toLocaleDateString("en-IN", {
    weekday: "long",
    timeZone: "UTC",
  });

  return {
    iso: `${outYear}-${outMonth}-${outDay}`,
    formatted,
    weekday,
  };
}

/**
 * Parse a finite number safely from string or number input.
 */
export function parseNum(val: unknown): number {
  if (typeof val === "number") return Number.isFinite(val) ? val : NaN;
  if (typeof val === "string") {
    const cleaned = val.replace(/,/g, "").trim();
    if (!cleaned) return NaN;
    const n = Number(cleaned);
    return Number.isFinite(n) ? n : NaN;
  }
  return NaN;
}

/**
 * Validate positive number (> 0).
 */
export function isPositive(n: number): boolean {
  return Number.isFinite(n) && n > 0;
}

/**
 * Validate non-negative number (>= 0).
 */
export function isNonNegative(n: number): boolean {
  return Number.isFinite(n) && n >= 0;
}
