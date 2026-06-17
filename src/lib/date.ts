/**
 * Date helpers — all date math goes through date-fns (never hand-rolled).
 * Seed data is built relative to "today" so the demo is always current.
 */
import {
  startOfDay,
  addDays,
  addMonths,
  addYears,
  subDays,
  differenceInCalendarDays,
  endOfMonth,
} from "date-fns";

/** Local midnight today — the engine's reference "now". */
export function today(): Date {
  return startOfDay(new Date());
}

export function daysFromToday(n: number): Date {
  return startOfDay(addDays(new Date(), n));
}

export function monthsFromToday(n: number): Date {
  return startOfDay(addMonths(new Date(), n));
}

export function yearsFromToday(n: number): Date {
  return startOfDay(addYears(new Date(), n));
}

/** Calendar-day difference (to - from). Positive = `to` is in the future. */
export function daysBetween(from: Date, to: Date): number {
  return differenceInCalendarDays(startOfDay(to), startOfDay(from));
}

export { startOfDay, addDays, addMonths, addYears, subDays, endOfMonth };
