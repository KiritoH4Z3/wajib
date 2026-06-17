/**
 * UAE compliance rules — versioned config.
 * ────────────────────────────────────────────────────────────────────────────
 * Each rule converts company facts into a dated obligation and a structured
 * `penalty` descriptor (the engine turns that into an indicative AED figure).
 * Figures and formulas were sourced from the UAE Federal Tax Authority (FTA),
 * MoHRE, and ICP/GDRFA in 2026; each rule cites its source and `effectiveFrom`
 * so the config is easy to update as the law changes.
 *
 * IMPORTANT: informational only — not tax or legal advice. See DISCLAIMER.
 */
import { parseISO } from "date-fns";
import { addMonths, addDays, endOfMonth, startOfDay } from "@/lib/date";
import type {
  Company,
  IdentityDoc,
  Jurisdiction,
  JurisdictionMeta,
  ObligationCategory,
} from "@/lib/data/types";

export const RULES_VERSION = "2026.06";

export const DISCLAIMER =
  "Informational only — not tax or legal advice. Deadlines and fine figures are " +
  "indicative and should be confirmed with the relevant UAE authority (FTA, MoHRE, " +
  "ICP/GDRFA, or the licensing free zone) or a qualified adviser.";

// ── Status thresholds (days) ────────────────────────────────────────────────
export const URGENT_DAYS = 7; // ≤7 days or past  → red
export const DUE_SOON_DAYS = 30; // ≤30 days        → amber

// ── Penalty model ───────────────────────────────────────────────────────────
export type Penalty =
  | { kind: "FIXED"; amount: number; basis: string }
  | { kind: "PER_DAY"; perDay: number; assumedDays: number; cap?: number; basis: string }
  | { kind: "PER_MONTH"; perMonth: number; assumedMonths: number; cap?: number; basis: string }
  | { kind: "CT_FILING"; assumedMonths: number; basis: string } // 500/mo (1–12), 1000/mo (13+)
  | { kind: "NONE"; basis: string };

// Assumed delays used to turn accrual penalties into a single indicative figure.
export const ASSUMED_LATE_MONTHS = 3;
export const ASSUMED_OVERSTAY_DAYS = 30;
export const ASSUMED_EID_LATE_DAYS = 50; // → hits the AED 1,000 cap

// Headline penalty amounts (AED).
export const PENALTY = {
  CT_REGISTRATION: 10_000, // FTA Decision No. 3 of 2024
  VAT_LATE_FILING_FIRST: 1_000, // Cabinet Decision 129/2025
  LICENCE_OPERATING_EXPIRED: 5_000, // Dubai DED representative
  LICENCE_PER_MONTH: 250,
  VISA_OVERSTAY_PER_DAY: 50, // unified, eff. 11 Feb 2026
  EID_PER_DAY: 20,
  EID_CAP: 1_000,
  ESTAB_CARD_PER_MONTH: 100, // ICP/GDRFA (industry sources cite 500 — flagged below)
  ESTAB_CARD_CAP: 1_000,
  WPS_INDICATIVE: 5_000, // indicative disruption proxy (escalation, not a flat fine)
} as const;

// ── Jurisdiction metadata ───────────────────────────────────────────────────
export const JURISDICTIONS: Record<Jurisdiction, JurisdictionMeta> = {
  MAINLAND_DUBAI: { id: "MAINLAND_DUBAI", label: "Mainland — Dubai", isFreeZone: false, authority: "Dubai DET" },
  MAINLAND_ABU_DHABI: { id: "MAINLAND_ABU_DHABI", label: "Mainland — Abu Dhabi", isFreeZone: false, authority: "ADDED" },
  MAINLAND_SHARJAH: { id: "MAINLAND_SHARJAH", label: "Mainland — Sharjah", isFreeZone: false, authority: "SEDD" },
  DMCC: { id: "DMCC", label: "DMCC Free Zone", isFreeZone: true, authority: "DMCC" },
  IFZA: { id: "IFZA", label: "IFZA Free Zone", isFreeZone: true, authority: "IFZA" },
  JAFZA: { id: "JAFZA", label: "JAFZA Free Zone", isFreeZone: true, authority: "JAFZA" },
  ADGM: { id: "ADGM", label: "ADGM Free Zone", isFreeZone: true, authority: "ADGM" },
  RAKEZ: { id: "RAKEZ", label: "RAKEZ Free Zone", isFreeZone: true, authority: "RAKEZ" },
};

export const isFreeZone = (j: Jurisdiction): boolean => JURISDICTIONS[j].isFreeZone;

// ── Sources ─────────────────────────────────────────────────────────────────
const SRC = {
  CT_REG: {
    ref: "FTA Decision No. 3 of 2024",
    url: "https://tax.gov.ae/en/legislation.aspx",
    eff: "2024-03-01",
  },
  CT_FILE: {
    ref: "UAE Corporate Tax Law — Art. 53 (filing within 9 months)",
    url: "https://tax.gov.ae/en/taxes/corporate.tax.aspx",
    eff: "2023-06-01",
  },
  VAT: {
    ref: "FTA VAT — return due 28 days after period end; Cabinet Decision 129/2025",
    url: "https://tax.gov.ae/en/taxes/vat.aspx",
    eff: "2018-01-01",
  },
  LICENCE: {
    ref: "Licensing authority renewal rules (Dubai DET representative)",
    url: "https://ded.ae/",
    eff: "2020-01-01",
  },
  WPS: {
    ref: "MoHRE WPS Resolution — wages by the 1st, no grace",
    url: "https://www.mohre.gov.ae/en/services/wages-protection-system.aspx",
    eff: "2026-06-01",
  },
  SBR: {
    ref: "FTA Small Business Relief — Ministerial Decision 73 of 2023",
    url: "https://tax.gov.ae/en/taxes/corporate.tax.aspx",
    eff: "2023-06-01",
  },
  VISA: {
    ref: "ICP — unified visa overstay fine AED 50/day",
    url: "https://icp.gov.ae/en/",
    eff: "2026-02-11",
  },
  EID: {
    ref: "ICP — Emirates ID renewal (AED 20/day, cap AED 1,000)",
    url: "https://icp.gov.ae/en/",
    eff: "2020-01-01",
  },
  ESTAB: {
    // FLAGGED: official ICP/GDRFA cite AED 100/month; some industry sources cite AED 500/month.
    ref: "ICP/GDRFA — establishment card renewal (AED 100/month, cap AED 1,000) — verify rate",
    url: "https://icp.gov.ae/en/",
    eff: "2020-01-01",
  },
} as const;

// ── Obligation draft produced by a rule ─────────────────────────────────────
export interface ObligationDraft {
  ruleId: string;
  idSuffix?: string; // for per-document instances
  category: ObligationCategory;
  title: string;
  titleAr?: string;
  dueDate: Date;
  penalty: Penalty;
  plainEnglish: string;
  sourceRef: string;
  sourceUrl: string;
  effectiveFrom: string;
  countsTowardExposure?: boolean; // default true; RELIEF reminders set false
}

export interface ComplianceRule {
  id: string;
  category: ObligationCategory;
  title: string;
  effectiveFrom: string;
  sourceRef: string;
  sourceUrl: string;
  build: (company: Company, today: Date) => ObligationDraft[];
}

// ── Shared date helpers ─────────────────────────────────────────────────────

/** The company's financial-year-end date in a given calendar year. */
function fyeInYear(company: Company, year: number): Date {
  const [m, d] = company.financialYearEnd.split("-").map(Number);
  return startOfDay(new Date(year, m - 1, d));
}

/** Latest financial-year-end on or before `today` (the period now open for filing). */
export function lastCompletedFYE(company: Company, today: Date): Date {
  const thisYear = fyeInYear(company, today.getFullYear());
  return thisYear.getTime() <= today.getTime()
    ? thisYear
    : fyeInYear(company, today.getFullYear() - 1);
}

/** FTA Decision No. 3 of 2024 — CT registration deadline by month of licence issuance. */
export function ctRegistrationDeadlineByMonth(licenceIssueDate: string): Date {
  const month = parseISO(licenceIssueDate).getMonth(); // 0–11
  const table: Record<number, [number, number, number]> = {
    0: [2024, 5, 31], // Jan → 31 May 2024
    1: [2024, 5, 31], // Feb
    2: [2024, 6, 30], // Mar → 30 Jun 2024
    3: [2024, 6, 30], // Apr
    4: [2024, 7, 31], // May → 31 Jul 2024
    5: [2024, 8, 31], // Jun → 31 Aug 2024
    6: [2024, 9, 30], // Jul → 30 Sep 2024
    7: [2024, 10, 31], // Aug → 31 Oct 2024
    8: [2024, 10, 31], // Sep
    9: [2024, 11, 30], // Oct → 30 Nov 2024
    10: [2024, 11, 30], // Nov
    11: [2024, 12, 31], // Dec → 31 Dec 2024
  };
  const [y, m, d] = table[month];
  return startOfDay(new Date(y, m - 1, d));
}

const STAGGER_END_MONTHS: Partial<Record<Company["vatStagger"], number[]>> = {
  QUARTER_MAR_JUN_SEP_DEC: [2, 5, 8, 11],
  QUARTER_JAN_APR_JUL_OCT: [0, 3, 6, 9],
  QUARTER_FEB_MAY_AUG_NOV: [1, 4, 7, 10],
};

/** End of the next VAT period that finishes on or after `today`. */
export function nextVatPeriodEnd(company: Company, today: Date): Date {
  if (company.vatStagger === "MONTHLY") return endOfMonth(today);
  const months = STAGGER_END_MONTHS[company.vatStagger];
  if (!months) return endOfMonth(today);
  const candidates: Date[] = [];
  for (const yr of [today.getFullYear(), today.getFullYear() + 1]) {
    for (const m of months) candidates.push(endOfMonth(new Date(yr, m, 1)));
  }
  candidates.sort((a, b) => a.getTime() - b.getTime());
  return candidates.find((c) => c.getTime() >= today.getTime()) ?? candidates[0];
}

const immigrationPenalty = (doc: IdentityDoc): Penalty => {
  switch (doc.type) {
    case "VISA":
      return {
        kind: "PER_DAY",
        perDay: PENALTY.VISA_OVERSTAY_PER_DAY,
        assumedDays: ASSUMED_OVERSTAY_DAYS,
        basis: `AED ${PENALTY.VISA_OVERSTAY_PER_DAY}/day overstay (unified, from 11 Feb 2026)`,
      };
    case "EMIRATES_ID":
      return {
        kind: "PER_DAY",
        perDay: PENALTY.EID_PER_DAY,
        assumedDays: ASSUMED_EID_LATE_DAYS,
        cap: PENALTY.EID_CAP,
        basis: `AED ${PENALTY.EID_PER_DAY}/day after 30-day grace, capped at AED ${PENALTY.EID_CAP}`,
      };
    case "ESTABLISHMENT_CARD":
      return {
        kind: "PER_MONTH",
        perMonth: PENALTY.ESTAB_CARD_PER_MONTH,
        assumedMonths: ASSUMED_LATE_MONTHS,
        cap: PENALTY.ESTAB_CARD_CAP,
        basis: `AED ${PENALTY.ESTAB_CARD_PER_MONTH}/month after 30-day grace, capped at AED ${PENALTY.ESTAB_CARD_CAP}`,
      };
  }
};

const immigrationLabel: Record<IdentityDoc["type"], string> = {
  VISA: "Residence visa renewal",
  EMIRATES_ID: "Emirates ID renewal",
  ESTABLISHMENT_CARD: "Establishment card renewal",
};

// ── The rules ───────────────────────────────────────────────────────────────
export const RULES: ComplianceRule[] = [
  // 1. Corporate Tax registration
  {
    id: "ct-registration",
    category: "CORPORATE_TAX",
    title: "Corporate Tax registration",
    effectiveFrom: SRC.CT_REG.eff,
    sourceRef: SRC.CT_REG.ref,
    sourceUrl: SRC.CT_REG.url,
    build(company, today) {
      if (company.ctRegistered) return [];
      const base = {
        ruleId: "ct-registration",
        category: "CORPORATE_TAX" as const,
        title: "Corporate Tax registration",
        penalty: {
          kind: "FIXED",
          amount: PENALTY.CT_REGISTRATION,
          basis: `AED ${PENALTY.CT_REGISTRATION} fixed late-registration penalty`,
        } as Penalty,
        sourceRef: SRC.CT_REG.ref,
        sourceUrl: SRC.CT_REG.url,
        effectiveFrom: SRC.CT_REG.eff,
      };

      if (company.entityType === "NATURAL_PERSON") {
        if (company.annualRevenueAED <= 1_000_000) return [];
        // Natural persons: register if turnover > AED 1m in a Gregorian year;
        // deadline is 31 March of the following year (crossed last completed year).
        const crossedYear = today.getFullYear() - 1;
        return [
          {
            ...base,
            dueDate: startOfDay(new Date(crossedYear + 1, 2, 31)),
            plainEnglish:
              "Your turnover passed AED 1m, so you must register for Corporate Tax with the FTA by 31 March of the following year. Register on EmaraTax to avoid the AED 10,000 penalty.",
          },
        ];
      }

      // Juridical persons
      const inc = parseISO(company.incorporationDate);
      const cutoff = new Date(2024, 2, 1); // 1 Mar 2024
      const dueDate =
        inc.getTime() >= cutoff.getTime()
          ? addMonths(inc, 3) // incorporated on/after 1 Mar 2024 → 3 months
          : ctRegistrationDeadlineByMonth(company.licenceIssueDate); // pre-existing → month table
      return [
        {
          ...base,
          dueDate,
          plainEnglish:
            "Register the company for Corporate Tax on the FTA's EmaraTax portal. Late registration carries a fixed AED 10,000 penalty.",
        },
      ];
    },
  },

  // 2. Corporate Tax filing & payment (FYE + 9 months)
  {
    id: "ct-filing",
    category: "CORPORATE_TAX",
    title: "Corporate Tax return & payment",
    effectiveFrom: SRC.CT_FILE.eff,
    sourceRef: SRC.CT_FILE.ref,
    sourceUrl: SRC.CT_FILE.url,
    build(company, today) {
      if (company.entityType === "BRANCH") return []; // filed at the parent level
      const periodEnd = lastCompletedFYE(company, today);
      const dueDate = addMonths(periodEnd, 9);
      return [
        {
          ruleId: "ct-filing",
          category: "CORPORATE_TAX",
          title: "Corporate Tax return & payment",
          dueDate,
          penalty: {
            kind: "CT_FILING",
            assumedMonths: ASSUMED_LATE_MONTHS,
            basis: "AED 500/month (months 1–12), AED 1,000/month thereafter; payment 14% p.a.",
          },
          plainEnglish:
            "File the Corporate Tax return and settle any tax due within 9 months of your financial year-end via EmaraTax.",
          sourceRef: SRC.CT_FILE.ref,
          sourceUrl: SRC.CT_FILE.url,
          effectiveFrom: SRC.CT_FILE.eff,
        },
      ];
    },
  },

  // 3. Small Business Relief election reminder (opportunity, not a fine)
  {
    id: "sbr-election",
    category: "RELIEF",
    title: "Small Business Relief election",
    effectiveFrom: SRC.SBR.eff,
    sourceRef: SRC.SBR.ref,
    sourceUrl: SRC.SBR.url,
    build(company, today) {
      if (!company.smallBusinessReliefEligible) return [];
      if (company.annualRevenueAED > 3_000_000) return [];
      if (isFreeZone(company.jurisdiction) && company.qualifyingFreeZonePerson) return [];
      const dueDate = addMonths(lastCompletedFYE(company, today), 9); // elect with the CT return
      return [
        {
          ruleId: "sbr-election",
          category: "RELIEF",
          title: "Elect Small Business Relief",
          dueDate,
          penalty: { kind: "NONE", basis: "No fine — relief opportunity; regime expires 31 Dec 2026" },
          plainEnglish:
            "Revenue is under AED 3m, so you can elect Small Business Relief (0% Corporate Tax) when filing — but you must actively elect, and the regime only covers tax periods ending on or before 31 December 2026.",
          sourceRef: SRC.SBR.ref,
          sourceUrl: SRC.SBR.url,
          effectiveFrom: SRC.SBR.eff,
          countsTowardExposure: false,
        },
      ];
    },
  },

  // 4. VAT return (28 days after period end)
  {
    id: "vat-return",
    category: "VAT",
    title: "VAT return & payment",
    effectiveFrom: SRC.VAT.eff,
    sourceRef: SRC.VAT.ref,
    sourceUrl: SRC.VAT.url,
    build(company, today) {
      if (!company.trn || company.vatStagger === "NONE") return [];
      const dueDate = addDays(nextVatPeriodEnd(company, today), 28);
      return [
        {
          ruleId: "vat-return",
          category: "VAT",
          title: "VAT return & payment",
          dueDate,
          penalty: {
            kind: "FIXED",
            amount: PENALTY.VAT_LATE_FILING_FIRST,
            basis: `AED ${PENALTY.VAT_LATE_FILING_FIRST} first late filing (AED 2,000 if repeated); payment 14% p.a.`,
          },
          plainEnglish:
            "Submit the VAT return and pay any net VAT within 28 days of the end of the tax period on EmaraTax.",
          sourceRef: SRC.VAT.ref,
          sourceUrl: SRC.VAT.url,
          effectiveFrom: SRC.VAT.eff,
        },
      ];
    },
  },

  // 5. Trade licence renewal
  {
    id: "trade-licence",
    category: "TRADE_LICENCE",
    title: "Trade licence renewal",
    effectiveFrom: SRC.LICENCE.eff,
    sourceRef: SRC.LICENCE.ref,
    sourceUrl: SRC.LICENCE.url,
    build(company) {
      return [
        {
          ruleId: "trade-licence",
          category: "TRADE_LICENCE",
          title: "Trade licence renewal",
          dueDate: startOfDay(parseISO(company.licenceExpiryDate)),
          penalty: {
            kind: "FIXED",
            amount: PENALTY.LICENCE_OPERATING_EXPIRED,
            basis: `~AED ${PENALTY.LICENCE_PER_MONTH}/month plus up to AED ${PENALTY.LICENCE_OPERATING_EXPIRED} for operating on an expired licence (varies by emirate)`,
          },
          plainEnglish: `Renew the trade licence with ${JURISDICTIONS[company.jurisdiction].authority} before it expires. A ~30-day grace applies, after which monthly fines accrue.`,
          sourceRef: SRC.LICENCE.ref,
          sourceUrl: SRC.LICENCE.url,
          effectiveFrom: SRC.LICENCE.eff,
        },
      ];
    },
  },

  // 6. WPS payroll (wages clear by the 1st — new June 2026 rule, no grace)
  {
    id: "wps-payroll",
    category: "WPS_PAYROLL",
    title: "WPS salary payment",
    effectiveFrom: SRC.WPS.eff,
    sourceRef: SRC.WPS.ref,
    sourceUrl: SRC.WPS.url,
    build(company, today) {
      if (company.employeeCount <= 0) return [];
      const dueDate = startOfDay(new Date(today.getFullYear(), today.getMonth() + 1, 1)); // 1st of next month
      return [
        {
          ruleId: "wps-payroll",
          category: "WPS_PAYROLL",
          title: "WPS salary payment",
          dueDate,
          penalty: {
            kind: "FIXED",
            amount: PENALTY.WPS_INDICATIVE,
            basis:
              "No flat fine — MoHRE escalation: day-2 alerts, day-5 new-permit hold, day-11 fines (repeat), day-16 permit suspension. Figure is an indicative disruption proxy.",
          },
          plainEnglish: `Ensure all ${company.employeeCount} employees' wages clear through WPS by the 1st of the month (at least 85% of payroll). The June 2026 rule removed the previous grace period.`,
          sourceRef: SRC.WPS.ref,
          sourceUrl: SRC.WPS.url,
          effectiveFrom: SRC.WPS.eff,
        },
      ];
    },
  },

  // 7. Immigration — visa / Emirates ID / establishment card expiries
  {
    id: "immigration",
    category: "IMMIGRATION",
    title: "Visa / ID expiry",
    effectiveFrom: SRC.VISA.eff,
    sourceRef: SRC.VISA.ref,
    sourceUrl: SRC.VISA.url,
    build(company) {
      return company.identityDocs.map((doc) => {
        const src =
          doc.type === "VISA" ? SRC.VISA : doc.type === "EMIRATES_ID" ? SRC.EID : SRC.ESTAB;
        return {
          ruleId: "immigration",
          idSuffix: doc.id,
          category: "IMMIGRATION" as const,
          title: `${immigrationLabel[doc.type]} — ${doc.holderName}`,
          dueDate: startOfDay(parseISO(doc.expiryDate)),
          penalty: immigrationPenalty(doc),
          plainEnglish: `Renew the ${immigrationLabel[doc.type].toLowerCase()} for ${doc.holderName} (no. ${doc.number}) before it expires to avoid fines and blocked immigration transactions.`,
          sourceRef: src.ref,
          sourceUrl: src.url,
          effectiveFrom: src.eff,
        };
      });
    },
  },
];
