/**
 * Domain model for Wajib. Every entity is strongly typed so the rules engine,
 * seed data, and UI share one contract. Dates are ISO strings at the boundary
 * (serialisable for localStorage) and parsed to `Date` inside the engine.
 */

export type Locale = "en" | "ar";

// ─────────────────────────────────────────────────────────────────────────────
// Company facts
// ─────────────────────────────────────────────────────────────────────────────

export type Jurisdiction =
  | "MAINLAND_DUBAI"
  | "MAINLAND_ABU_DHABI"
  | "MAINLAND_SHARJAH"
  | "DMCC"
  | "IFZA"
  | "JAFZA"
  | "ADGM"
  | "RAKEZ";

export interface JurisdictionMeta {
  id: Jurisdiction;
  label: string;
  isFreeZone: boolean;
  authority: string; // licensing authority short name
}

export type EntityType =
  | "LLC"
  | "FREEZONE_CO"
  | "SOLE_ESTABLISHMENT"
  | "NATURAL_PERSON"
  | "BRANCH";

export type VatStagger =
  | "NONE" // not VAT-registered
  | "MONTHLY"
  | "QUARTER_MAR_JUN_SEP_DEC"
  | "QUARTER_JAN_APR_JUL_OCT"
  | "QUARTER_FEB_MAY_AUG_NOV";

export type IdentityDocType = "VISA" | "EMIRATES_ID" | "ESTABLISHMENT_CARD";

export interface IdentityDoc {
  id: string;
  type: IdentityDocType;
  holderName: string;
  holderNameAr?: string;
  number: string;
  expiryDate: string; // ISO date
}

export interface Company {
  id: string;
  legalName: string;
  legalNameAr?: string;
  entityType: EntityType;
  jurisdiction: Jurisdiction;
  tradeLicenceNumber: string;
  licenceIssueDate: string; // ISO
  licenceExpiryDate: string; // ISO
  incorporationDate: string; // ISO
  financialYearEnd: string; // "MM-DD"
  trn?: string; // VAT registration number; undefined ⇒ not VAT-registered
  vatStagger: VatStagger;
  employeeCount: number;
  annualRevenueAED: number;
  qualifyingFreeZonePerson?: boolean; // QFZP on 0% qualifying income
  smallBusinessReliefEligible?: boolean;
  ctRegistered?: boolean; // already registered for Corporate Tax
  identityDocs: IdentityDoc[];
  accent: string; // tailwind text color class for the switcher avatar, e.g. "text-chart-1"
}

// ─────────────────────────────────────────────────────────────────────────────
// Obligations
// ─────────────────────────────────────────────────────────────────────────────

export type ObligationCategory =
  | "CORPORATE_TAX"
  | "VAT"
  | "TRADE_LICENCE"
  | "WPS_PAYROLL"
  | "IMMIGRATION"
  | "RELIEF";

/** Red = OVERDUE (past or ≤7d). Amber = DUE_SOON (≤30d). Green = COMPLIANT. */
export type ObligationStatus = "COMPLIANT" | "DUE_SOON" | "OVERDUE" | "DONE";

export interface Obligation {
  id: string; // `${companyId}:${ruleId}` (+ suffix for per-document instances)
  companyId: string;
  ruleId: string;
  category: ObligationCategory;
  title: string;
  titleAr?: string;
  dueDate: string; // ISO
  status: ObligationStatus;
  daysRemaining: number; // negative ⇒ past due
  estimatedFineAED: number;
  fineBasis: string; // plain description of how the fine is computed
  plainEnglish: string; // "what to do"
  sourceRef: string; // e.g. "FTA Decision No. 3 of 2024"
  sourceUrl: string;
  effectiveFrom: string; // when the underlying rule took effect
  countsTowardExposure: boolean; // RELIEF reminders are excluded from the AED hero
}

// ─────────────────────────────────────────────────────────────────────────────
// Alerts
// ─────────────────────────────────────────────────────────────────────────────

export type AlertChannel = "WHATSAPP" | "EMAIL";
export type AlertStatus = "SCHEDULED" | "SENT" | "SKIPPED";

export interface AlertEvent {
  id: string;
  obligationId: string;
  companyId: string;
  channel: AlertChannel;
  offsetDays: number; // 90 | 60 | 30 | 7 | 1
  scheduledFor: string; // ISO
  status: AlertStatus;
}

export interface AlertResult {
  ok: boolean;
  channel: AlertChannel;
  to: string;
  providerMessageId: string;
  sentAt: string;
}

// ─────────────────────────────────────────────────────────────────────────────
// Document extraction (mock now, Claude vision later)
// ─────────────────────────────────────────────────────────────────────────────

export type DocumentKind = "TRADE_LICENCE" | "VAT_CERTIFICATE" | "EMIRATES_ID";

export interface ExtractedField<T = string> {
  value: T;
  confidence: number; // 0..1
}

export interface ExtractedFields {
  legalName?: ExtractedField;
  legalNameAr?: ExtractedField;
  tradeLicenceNumber?: ExtractedField;
  licenceIssueDate?: ExtractedField; // ISO
  licenceExpiryDate?: ExtractedField; // ISO
  jurisdiction?: ExtractedField<Jurisdiction>;
  entityType?: ExtractedField<EntityType>;
  trn?: ExtractedField;
  financialYearEnd?: ExtractedField;
  employeeCount?: ExtractedField<number>;
}

export interface SampleDocument {
  id: string;
  kind: DocumentKind;
  fileName: string;
  label: string;
  previewSrc: string; // path under /public for the faux document preview
  /** Fields this document "contains" — returned by the mock extractor. */
  fields: ExtractedFields;
}

// ─────────────────────────────────────────────────────────────────────────────
// Computed aggregates
// ─────────────────────────────────────────────────────────────────────────────

export type StatusCounts = Record<ObligationStatus, number>;

export interface CompanyComputed {
  company: Company;
  obligations: Obligation[];
  counts: StatusCounts;
  nearest?: Obligation; // soonest non-done obligation
  fineAtRisk: number; // sum over DUE_SOON + OVERDUE
  fineExposureAvoided: number; // sum over COMPLIANT + DONE
  worstStatus: ObligationStatus;
}

export interface Portfolio {
  companies: CompanyComputed[];
  obligations: Obligation[]; // flattened, all companies
  totals: {
    fineExposureAvoided: number;
    fineAtRisk: number;
    counts: StatusCounts;
    obligationCount: number;
  };
}
