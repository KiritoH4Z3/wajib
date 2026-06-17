import { describe, it, expect } from "vitest";
import { format } from "date-fns";
import {
  computeObligations,
  computeCompany,
  computePortfolio,
  deriveStatus,
  estimateFine,
} from "./engine";
import {
  lastCompletedFYE,
  nextVatPeriodEnd,
  ctRegistrationDeadlineByMonth,
  type Penalty,
} from "./uae-compliance-rules";
import type { Company } from "@/lib/data/types";

// Fixed reference date so every assertion is time-stable: Thu 18 Jun 2026.
const TODAY = new Date(2026, 5, 18);
const iso = (d: Date) => format(new Date(d), "yyyy-MM-dd");

function makeCompany(overrides: Partial<Company> = {}): Company {
  return {
    id: "co-test",
    legalName: "Test Trading LLC",
    entityType: "LLC",
    jurisdiction: "MAINLAND_DUBAI",
    tradeLicenceNumber: "CN-1234567",
    licenceIssueDate: "2021-04-10",
    licenceExpiryDate: "2027-04-10",
    incorporationDate: "2021-04-10",
    financialYearEnd: "12-31",
    trn: "100123456700003",
    vatStagger: "QUARTER_MAR_JUN_SEP_DEC",
    employeeCount: 6,
    annualRevenueAED: 5_000_000,
    ctRegistered: true,
    identityDocs: [],
    accent: "text-chart-1",
    ...overrides,
  };
}

const find = (obs: ReturnType<typeof computeObligations>, ruleId: string) =>
  obs.find((o) => o.ruleId === ruleId);

describe("date rules", () => {
  it("Corporate Tax filing = financial-year-end + 9 months", () => {
    const company = makeCompany({ financialYearEnd: "12-31" });
    const filing = find(computeObligations(company, TODAY), "ct-filing")!;
    // last completed FYE = 31 Dec 2025 → due 30 Sep 2026
    expect(iso(new Date(filing.dueDate))).toBe("2026-09-30");
    expect(filing.daysRemaining).toBe(104);
  });

  it("lastCompletedFYE picks this year's FYE once it has passed", () => {
    expect(iso(lastCompletedFYE(makeCompany({ financialYearEnd: "03-31" }), TODAY))).toBe(
      "2026-03-31",
    );
    expect(iso(lastCompletedFYE(makeCompany({ financialYearEnd: "10-31" }), TODAY))).toBe(
      "2025-10-31",
    );
  });

  it("VAT return = next period end + 28 days for the company's stagger", () => {
    const company = makeCompany({ vatStagger: "QUARTER_MAR_JUN_SEP_DEC" });
    // next period end on/after 18 Jun 2026 = 30 Jun 2026 → due 28 Jul 2026
    expect(iso(nextVatPeriodEnd(company, TODAY))).toBe("2026-06-30");
    const vat = find(computeObligations(company, TODAY), "vat-return")!;
    expect(iso(new Date(vat.dueDate))).toBe("2026-07-28");
  });

  it("no VAT obligation when not registered", () => {
    const company = makeCompany({ trn: undefined, vatStagger: "NONE" });
    expect(find(computeObligations(company, TODAY), "vat-return")).toBeUndefined();
  });

  it("natural-person CT registration = 31 March of the following year", () => {
    const company = makeCompany({
      entityType: "NATURAL_PERSON",
      annualRevenueAED: 1_500_000,
      ctRegistered: false,
    });
    const reg = find(computeObligations(company, TODAY), "ct-registration")!;
    expect(iso(new Date(reg.dueDate))).toBe("2026-03-31"); // crossed in 2025
    expect(reg.status).toBe("OVERDUE");
    expect(reg.estimatedFineAED).toBe(10_000);
  });

  it("natural person under AED 1m has no CT registration obligation", () => {
    const company = makeCompany({
      entityType: "NATURAL_PERSON",
      annualRevenueAED: 800_000,
      ctRegistered: false,
    });
    expect(find(computeObligations(company, TODAY), "ct-registration")).toBeUndefined();
  });

  it("juridical person incorporated after 1 Mar 2024 registers within 3 months", () => {
    const company = makeCompany({
      incorporationDate: "2026-01-15",
      ctRegistered: false,
    });
    const reg = find(computeObligations(company, TODAY), "ct-registration")!;
    expect(iso(new Date(reg.dueDate))).toBe("2026-04-15");
  });

  it("CT registration month table matches FTA Decision No. 3 of 2024", () => {
    expect(iso(ctRegistrationDeadlineByMonth("2020-01-09"))).toBe("2024-05-31"); // Jan
    expect(iso(ctRegistrationDeadlineByMonth("2019-06-20"))).toBe("2024-08-31"); // Jun
    expect(iso(ctRegistrationDeadlineByMonth("2018-12-31"))).toBe("2024-12-31"); // Dec
  });

  it("registered companies get no registration obligation", () => {
    const company = makeCompany({ ctRegistered: true });
    expect(find(computeObligations(company, TODAY), "ct-registration")).toBeUndefined();
  });

  it("WPS salary payment is due on the 1st of next month (no grace)", () => {
    const wps = find(computeObligations(makeCompany({ employeeCount: 12 }), TODAY), "wps-payroll")!;
    expect(iso(new Date(wps.dueDate))).toBe("2026-07-01");
  });

  it("no WPS obligation when there are no employees", () => {
    expect(find(computeObligations(makeCompany({ employeeCount: 0 }), TODAY), "wps-payroll")).toBeUndefined();
  });

  it("trade licence renewal due date equals licence expiry", () => {
    const company = makeCompany({ licenceExpiryDate: "2026-07-06" });
    const lic = find(computeObligations(company, TODAY), "trade-licence")!;
    expect(iso(new Date(lic.dueDate))).toBe("2026-07-06");
    expect(lic.status).toBe("DUE_SOON"); // 18 days away
  });

  it("one immigration obligation per identity document", () => {
    const company = makeCompany({
      identityDocs: [
        { id: "v1", type: "VISA", holderName: "A", number: "1", expiryDate: "2026-12-01" },
        { id: "e1", type: "EMIRATES_ID", holderName: "A", number: "2", expiryDate: "2026-05-29" },
      ],
    });
    const imm = computeObligations(company, TODAY).filter((o) => o.ruleId === "immigration");
    expect(imm).toHaveLength(2);
    const eid = imm.find((o) => o.id.endsWith(":e1"))!;
    expect(eid.status).toBe("OVERDUE"); // expired 29 May
  });
});

describe("Small Business Relief", () => {
  it("eligible small company gets a relief reminder that is excluded from exposure", () => {
    const company = makeCompany({
      annualRevenueAED: 2_000_000,
      smallBusinessReliefEligible: true,
    });
    const obs = computeObligations(company, TODAY);
    const sbr = find(obs, "sbr-election")!;
    expect(sbr.countsTowardExposure).toBe(false);
    expect(sbr.estimatedFineAED).toBe(0);

    const computed = computeCompany(company, TODAY);
    // relief reminder must not inflate either exposure figure
    const sumCounted = obs
      .filter((o) => o.countsTowardExposure && (o.status === "COMPLIANT" || o.status === "DONE"))
      .reduce((s, o) => s + o.estimatedFineAED, 0);
    expect(computed.fineExposureAvoided).toBe(sumCounted);
  });

  it("company over AED 3m is not offered Small Business Relief", () => {
    const company = makeCompany({ annualRevenueAED: 9_000_000, smallBusinessReliefEligible: true });
    expect(find(computeObligations(company, TODAY), "sbr-election")).toBeUndefined();
  });
});

describe("status thresholds", () => {
  it("maps day counts to the right status (red ≤7/past, amber ≤30, green otherwise)", () => {
    expect(deriveStatus(31, false)).toBe("COMPLIANT");
    expect(deriveStatus(30, false)).toBe("DUE_SOON");
    expect(deriveStatus(8, false)).toBe("DUE_SOON");
    expect(deriveStatus(7, false)).toBe("OVERDUE");
    expect(deriveStatus(0, false)).toBe("OVERDUE");
    expect(deriveStatus(-5, false)).toBe("OVERDUE");
    expect(deriveStatus(-5, true)).toBe("DONE");
  });
});

describe("fine estimation", () => {
  it("FIXED returns the flat amount", () => {
    const p: Penalty = { kind: "FIXED", amount: 10_000, basis: "x" };
    expect(estimateFine(p, 100)).toBe(10_000);
    expect(estimateFine(p, -100)).toBe(10_000);
  });

  it("NONE is always zero", () => {
    expect(estimateFine({ kind: "NONE", basis: "x" }, -50)).toBe(0);
  });

  it("PER_DAY uses the assumed delay when on-track and is capped", () => {
    const eid: Penalty = { kind: "PER_DAY", perDay: 20, assumedDays: 50, cap: 1_000, basis: "x" };
    expect(estimateFine(eid, 120)).toBe(1_000); // 20*50 = 1000, at cap
    const visa: Penalty = { kind: "PER_DAY", perDay: 50, assumedDays: 30, basis: "x" };
    expect(estimateFine(visa, 120)).toBe(1_500); // assumed 30 days
    expect(estimateFine(visa, -10)).toBe(500); // 10 days overdue * 50
  });

  it("PER_MONTH respects assumed months and cap", () => {
    const card: Penalty = { kind: "PER_MONTH", perMonth: 100, assumedMonths: 3, cap: 1_000, basis: "x" };
    expect(estimateFine(card, 60)).toBe(300); // assumed 3 months
    expect(estimateFine(card, -400)).toBe(1_000); // far overdue → cap
  });

  it("CT_FILING escalates 500/mo for 12 months then 1000/mo", () => {
    const ct: Penalty = { kind: "CT_FILING", assumedMonths: 3, basis: "x" };
    expect(estimateFine(ct, 100)).toBe(1_500); // assumed 3 months on-track
    expect(estimateFine(ct, -400)).toBe(8_000); // ceil(400/30)=14 mo → 12*500 + 2*1000
  });
});

describe("portfolio aggregation", () => {
  it("avoided + at-risk equals the total counted exposure, and counts sum", () => {
    const companies = [
      makeCompany({ id: "a", licenceExpiryDate: "2028-01-01" }),
      makeCompany({ id: "b", licenceExpiryDate: "2026-06-25", employeeCount: 12 }),
    ];
    const portfolio = computePortfolio(companies, TODAY);

    const counted = portfolio.obligations
      .filter((o) => o.countsTowardExposure)
      .reduce((s, o) => s + o.estimatedFineAED, 0);
    expect(portfolio.totals.fineExposureAvoided + portfolio.totals.fineAtRisk).toBe(counted);

    const statusSum =
      portfolio.totals.counts.COMPLIANT +
      portfolio.totals.counts.DUE_SOON +
      portfolio.totals.counts.OVERDUE +
      portfolio.totals.counts.DONE;
    expect(statusSum).toBe(portfolio.totals.obligationCount);
  });

  it("marking an obligation done moves its fine from at-risk to avoided", () => {
    const company = makeCompany({ id: "c", licenceExpiryDate: "2026-07-10" }); // licence due soon (22 days)
    const before = computeCompany(company, TODAY);
    const licence = before.obligations.find((o) => o.ruleId === "trade-licence")!;
    expect(licence.status).toBe("DUE_SOON");

    const after = computeCompany(company, TODAY, { doneIds: new Set([licence.id]) });
    expect(after.fineAtRisk).toBe(before.fineAtRisk - licence.estimatedFineAED);
    expect(after.fineExposureAvoided).toBe(before.fineExposureAvoided + licence.estimatedFineAED);
  });
});
