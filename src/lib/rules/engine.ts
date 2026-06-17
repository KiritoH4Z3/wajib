/**
 * Deterministic compliance engine.
 * Pure functions only (no React/DOM) so the rules can be unit-tested in Node and
 * reused on the server. The reference "now" (`today`) is always passed in, never
 * read from the clock here — that keeps the engine testable and time-stable.
 */
import { addDays, daysBetween } from "@/lib/date";
import { addMonths, startOfMonth, endOfMonth, format } from "date-fns";
import {
  RULES,
  URGENT_DAYS,
  DUE_SOON_DAYS,
  type Penalty,
} from "./uae-compliance-rules";
import type {
  Company,
  CompanyComputed,
  Obligation,
  ObligationStatus,
  Portfolio,
  StatusCounts,
} from "@/lib/data/types";

/** User overlay (from the store): marked-done and snoozed obligation ids. */
export interface EngineState {
  doneIds?: Set<string>;
  snoozedIds?: Set<string>; // snooze defers the due date by 30 days
}

const SNOOZE_DAYS = 30;

// ── Indicative fine estimation ──────────────────────────────────────────────
export function estimateFine(penalty: Penalty, daysRemaining: number): number {
  const overdue = daysRemaining < 0;
  const daysLate = overdue ? Math.abs(daysRemaining) : 0;
  switch (penalty.kind) {
    case "FIXED":
      return penalty.amount;
    case "NONE":
      return 0;
    case "PER_DAY": {
      const days = overdue ? daysLate : penalty.assumedDays;
      const raw = penalty.perDay * days;
      return penalty.cap ? Math.min(raw, penalty.cap) : raw;
    }
    case "PER_MONTH": {
      const months = overdue ? Math.max(1, Math.ceil(daysLate / 30)) : penalty.assumedMonths;
      const raw = penalty.perMonth * months;
      return penalty.cap ? Math.min(raw, penalty.cap) : raw;
    }
    case "CT_FILING": {
      const months = overdue ? Math.max(1, Math.ceil(daysLate / 30)) : penalty.assumedMonths;
      const firstTwelve = Math.min(months, 12) * 500;
      const beyond = Math.max(0, months - 12) * 1000;
      return firstTwelve + beyond;
    }
  }
}

// ── Status ──────────────────────────────────────────────────────────────────
export function deriveStatus(daysRemaining: number, isDone: boolean): ObligationStatus {
  if (isDone) return "DONE";
  if (daysRemaining <= URGENT_DAYS) return "OVERDUE"; // past or ≤7 days → red
  if (daysRemaining <= DUE_SOON_DAYS) return "DUE_SOON"; // ≤30 days → amber
  return "COMPLIANT"; // green
}

const STATUS_SEVERITY: Record<ObligationStatus, number> = {
  OVERDUE: 3,
  DUE_SOON: 2,
  COMPLIANT: 1,
  DONE: 0,
};

function emptyCounts(): StatusCounts {
  return { COMPLIANT: 0, DUE_SOON: 0, OVERDUE: 0, DONE: 0 };
}

// ── Core computation ────────────────────────────────────────────────────────
export function computeObligations(
  company: Company,
  today: Date,
  state?: EngineState,
): Obligation[] {
  const obligations: Obligation[] = [];

  for (const rule of RULES) {
    for (const draft of rule.build(company, today)) {
      const id = `${company.id}:${draft.ruleId}${draft.idSuffix ? `:${draft.idSuffix}` : ""}`;
      const isDone = state?.doneIds?.has(id) ?? false;
      const isSnoozed = state?.snoozedIds?.has(id) ?? false;
      const dueDate = isSnoozed ? addDays(draft.dueDate, SNOOZE_DAYS) : draft.dueDate;
      const daysRemaining = daysBetween(today, dueDate);
      const status = deriveStatus(daysRemaining, isDone);

      obligations.push({
        id,
        companyId: company.id,
        ruleId: draft.ruleId,
        category: draft.category,
        title: draft.title,
        titleAr: draft.titleAr,
        dueDate: dueDate.toISOString(),
        status,
        daysRemaining,
        estimatedFineAED: estimateFine(draft.penalty, daysRemaining),
        fineBasis: draft.penalty.basis,
        plainEnglish: draft.plainEnglish,
        sourceRef: draft.sourceRef,
        sourceUrl: draft.sourceUrl,
        effectiveFrom: draft.effectiveFrom,
        countsTowardExposure: draft.countsTowardExposure ?? true,
      });
    }
  }

  return obligations.sort(
    (a, b) => new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime(),
  );
}

export function computeCompany(
  company: Company,
  today: Date,
  state?: EngineState,
): CompanyComputed {
  const obligations = computeObligations(company, today, state);
  const counts = emptyCounts();
  let fineAtRisk = 0;
  let fineExposureAvoided = 0;

  for (const o of obligations) {
    counts[o.status] += 1;
    if (!o.countsTowardExposure) continue;
    if (o.status === "OVERDUE" || o.status === "DUE_SOON") {
      fineAtRisk += o.estimatedFineAED;
    } else {
      fineExposureAvoided += o.estimatedFineAED; // COMPLIANT or DONE → on track
    }
  }

  const nearest = obligations.find((o) => o.status !== "DONE");
  const worstStatus = obligations.reduce<ObligationStatus>((worst, o) => {
    return STATUS_SEVERITY[o.status] > STATUS_SEVERITY[worst] ? o.status : worst;
  }, "DONE");

  return { company, obligations, counts, nearest, fineAtRisk, fineExposureAvoided, worstStatus };
}

export function computePortfolio(
  companies: Company[],
  today: Date,
  state?: EngineState,
): Portfolio {
  const computed = companies.map((c) => computeCompany(c, today, state));
  const totals = {
    fineExposureAvoided: 0,
    fineAtRisk: 0,
    counts: emptyCounts(),
    obligationCount: 0,
  };

  for (const c of computed) {
    totals.fineExposureAvoided += c.fineExposureAvoided;
    totals.fineAtRisk += c.fineAtRisk;
    totals.obligationCount += c.obligations.length;
    (Object.keys(c.counts) as ObligationStatus[]).forEach((k) => {
      totals.counts[k] += c.counts[k];
    });
  }

  return { companies: computed, obligations: computed.flatMap((c) => c.obligations), totals };
}

// ── Dashboard helpers ───────────────────────────────────────────────────────

export interface MonthExposure {
  month: string; // "Jul 26"
  monthKey: string; // "2026-07"
  exposure: number; // total estimated fine of obligations due that month
  count: number;
}

/** Fine exposure of upcoming obligations, bucketed by month for the next N months. */
export function buildExposureByMonth(
  obligations: Obligation[],
  today: Date,
  months = 12,
): MonthExposure[] {
  const buckets: MonthExposure[] = [];
  for (let i = 0; i < months; i += 1) {
    const m = addMonths(startOfMonth(today), i);
    buckets.push({ month: format(m, "MMM yy"), monthKey: format(m, "yyyy-MM"), exposure: 0, count: 0 });
  }
  const byKey = new Map(buckets.map((b) => [b.monthKey, b]));
  for (const o of obligations) {
    if (o.status === "DONE") continue;
    const key = format(new Date(o.dueDate), "yyyy-MM");
    const bucket = byKey.get(key);
    if (bucket) {
      bucket.exposure += o.estimatedFineAED;
      bucket.count += 1;
    }
  }
  return buckets;
}

/** Obligations due within a window, soonest first, excluding done — for "Next 5". */
export function upcomingObligations(
  portfolio: Portfolio,
  limit = 5,
): Obligation[] {
  return portfolio.obligations
    .filter((o) => o.status !== "DONE")
    .sort((a, b) => new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime())
    .slice(0, limit);
}

export { endOfMonth };
