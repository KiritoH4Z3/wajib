"use client";

import { useMemo } from "react";
import { useStore } from "@/lib/data/store";
import { computePortfolio } from "@/lib/rules/engine";
import { today } from "@/lib/date";
import type { Company, CompanyComputed, Obligation, StatusCounts } from "@/lib/data/types";

export interface ScopedView {
  /** Full portfolio across every company (for firm-wide totals). */
  portfolio: ReturnType<typeof computePortfolio>;
  companies: Company[];
  activeId: string | null;
  /** The company-computed records in the current scope (one if a company is selected). */
  scope: CompanyComputed[];
  scopeObligations: Obligation[];
  scopeTotals: {
    fineExposureAvoided: number;
    fineAtRisk: number;
    counts: StatusCounts;
    obligationCount: number;
  };
  companiesById: Record<string, Company>;
}

function emptyCounts(): StatusCounts {
  return { COMPLIANT: 0, DUE_SOON: 0, OVERDUE: 0, DONE: 0 };
}

export function usePortfolio(): ScopedView {
  const companies = useStore((s) => s.companies);
  const doneIds = useStore((s) => s.doneIds);
  const snoozedIds = useStore((s) => s.snoozedIds);
  const activeId = useStore((s) => s.activeCompanyId);

  return useMemo(() => {
    const portfolio = computePortfolio(companies, today(), {
      doneIds: new Set(doneIds),
      snoozedIds: new Set(snoozedIds),
    });

    const scope = activeId
      ? portfolio.companies.filter((c) => c.company.id === activeId)
      : portfolio.companies;

    const scopeObligations = scope
      .flatMap((c) => c.obligations)
      .sort((a, b) => new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime());

    const scopeTotals = scope.reduce(
      (acc, c) => {
        acc.fineExposureAvoided += c.fineExposureAvoided;
        acc.fineAtRisk += c.fineAtRisk;
        acc.obligationCount += c.obligations.length;
        (Object.keys(c.counts) as (keyof StatusCounts)[]).forEach((k) => {
          acc.counts[k] += c.counts[k];
        });
        return acc;
      },
      { fineExposureAvoided: 0, fineAtRisk: 0, counts: emptyCounts(), obligationCount: 0 },
    );

    const companiesById = Object.fromEntries(companies.map((c) => [c.id, c]));

    return { portfolio, companies, activeId, scope, scopeObligations, scopeTotals, companiesById };
  }, [companies, doneIds, snoozedIds, activeId]);
}
