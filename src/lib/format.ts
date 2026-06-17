/** Formatting helpers — AED currency and dates with tabular alignment in mind. */
import { format } from "date-fns";

const aedFormatter = new Intl.NumberFormat("en-AE", {
  style: "currency",
  currency: "AED",
  maximumFractionDigits: 0,
});

/** "AED 12,500". Pass compact for large hero figures → "AED 1.2M". */
export function formatAED(amount: number, opts?: { compact?: boolean }): string {
  if (opts?.compact && Math.abs(amount) >= 1000) {
    const compact = new Intl.NumberFormat("en-AE", {
      notation: "compact",
      maximumFractionDigits: 1,
    }).format(amount);
    return `AED ${compact}`;
  }
  return aedFormatter.format(amount);
}

/** Plain grouped number, e.g. 12,500 (no currency symbol). */
export function formatNumber(n: number): string {
  return new Intl.NumberFormat("en-AE").format(Math.round(n));
}

export function formatDate(d: Date | string): string {
  return format(new Date(d), "d MMM yyyy");
}

export function formatDateShort(d: Date | string): string {
  return format(new Date(d), "d MMM");
}

export function formatMonthYear(d: Date | string): string {
  return format(new Date(d), "MMM yyyy");
}

/** Human "days remaining" phrasing relative to a day count. */
export function daysRemainingLabel(days: number): string {
  if (days < 0) return `${Math.abs(days)}d overdue`;
  if (days === 0) return "Due today";
  if (days === 1) return "1 day left";
  return `${days} days left`;
}
