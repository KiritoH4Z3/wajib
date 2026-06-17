/**
 * Seed data — 6 fictional but realistic UAE companies.
 * Dates are built relative to "today" so the demo is always current and every
 * status colour (green / amber / red) appears across the app.
 */
import { format } from "date-fns";
import { daysFromToday } from "@/lib/date";
import type { Company } from "./types";

/** ISO date `n` days from today. */
const d = (n: number): string => format(daysFromToday(n), "yyyy-MM-dd");

export const SEED_COMPANIES: Company[] = [
  // 1 ─ Mainland trading LLC: licence due soon (amber), healthy otherwise.
  {
    id: "al-noor",
    legalName: "Al Noor Trading LLC",
    legalNameAr: "النور للتجارة ذ.م.م",
    entityType: "LLC",
    jurisdiction: "MAINLAND_DUBAI",
    tradeLicenceNumber: "CN-1024778",
    licenceIssueDate: "2019-03-15",
    licenceExpiryDate: d(18), // amber
    incorporationDate: "2019-03-15",
    financialYearEnd: "12-31", // CT filing 30 Sep 2026 (green)
    trn: "100347821500003",
    vatStagger: "QUARTER_MAR_JUN_SEP_DEC",
    employeeCount: 8,
    annualRevenueAED: 5_200_000,
    ctRegistered: true,
    accent: "text-chart-1",
    identityDocs: [
      { id: "khalid-eid", type: "EMIRATES_ID", holderName: "Khalid Al Noor", number: "784-1987-1122334-1", expiryDate: d(95) },
      { id: "khalid-visa", type: "VISA", holderName: "Khalid Al Noor", number: "201/2023/1122334", expiryDate: d(140) },
      { id: "alnoor-estab", type: "ESTABLISHMENT_CARD", holderName: "Al Noor Trading LLC", number: "EST-558822", expiryDate: d(18) },
    ],
  },

  // 2 ─ DMCC free-zone consultancy: CT filing amber, QFZP.
  {
    id: "meridian",
    legalName: "Meridian Consultancy FZ-LLC",
    legalNameAr: "ميريديان للاستشارات",
    entityType: "FREEZONE_CO",
    jurisdiction: "DMCC",
    tradeLicenceNumber: "DMCC-194203",
    licenceIssueDate: "2020-10-16",
    licenceExpiryDate: d(210), // green
    incorporationDate: "2020-10-16",
    financialYearEnd: "10-16", // CT filing ≈ 28 days out (amber)
    trn: "100552310700003",
    vatStagger: "QUARTER_JAN_APR_JUL_OCT",
    employeeCount: 4,
    annualRevenueAED: 1_800_000,
    qualifyingFreeZonePerson: true,
    ctRegistered: true,
    accent: "text-chart-2",
    identityDocs: [
      { id: "sara-visa", type: "VISA", holderName: "Sara Haddad", number: "201/2022/9087654", expiryDate: d(25) }, // amber
      { id: "sara-eid", type: "EMIRATES_ID", holderName: "Sara Haddad", number: "784-1990-7654321-2", expiryDate: d(200) },
    ],
  },

  // 3 ─ Freelancer / natural person: CT registration overdue (red), SBR eligible.
  {
    id: "layla",
    legalName: "Layla Hassan — Freelance Design",
    legalNameAr: "ليلى حسن — تصميم حر",
    entityType: "NATURAL_PERSON",
    jurisdiction: "IFZA",
    tradeLicenceNumber: "IFZA-FL-77120",
    licenceIssueDate: "2024-09-01",
    licenceExpiryDate: d(60), // green
    incorporationDate: "2024-09-01",
    financialYearEnd: "12-31",
    vatStagger: "NONE",
    employeeCount: 0,
    annualRevenueAED: 1_200_000, // crossed AED 1m → CT registration required
    ctRegistered: false,
    smallBusinessReliefEligible: true,
    accent: "text-chart-3",
    identityDocs: [
      { id: "layla-visa", type: "VISA", holderName: "Layla Hassan", number: "201/2024/4451200", expiryDate: d(80) },
      { id: "layla-eid", type: "EMIRATES_ID", holderName: "Layla Hassan", number: "784-1995-4451200-3", expiryDate: d(80) },
    ],
  },

  // 4 ─ 12-employee contractor: payroll-heavy, an urgent visa/EID in 5 days (red).
  {
    id: "gulf-buildtech",
    legalName: "Gulf BuildTech Contracting LLC",
    legalNameAr: "غلف بيلدتك للمقاولات ذ.م.م",
    entityType: "LLC",
    jurisdiction: "MAINLAND_ABU_DHABI",
    tradeLicenceNumber: "CN-2207781",
    licenceIssueDate: "2018-08-22",
    licenceExpiryDate: d(120), // green
    incorporationDate: "2018-08-22",
    financialYearEnd: "12-31",
    trn: "100889102300003",
    vatStagger: "QUARTER_MAR_JUN_SEP_DEC",
    employeeCount: 12,
    annualRevenueAED: 8_500_000,
    ctRegistered: true,
    accent: "text-chart-4",
    identityDocs: [
      { id: "gb-eng-visa", type: "VISA", holderName: "Rajesh Kumar (Site Engineer)", number: "201/2024/3398100", expiryDate: d(5) }, // red
      { id: "gb-eng-eid", type: "EMIRATES_ID", holderName: "Rajesh Kumar", number: "784-1988-3398100-4", expiryDate: d(5) }, // red
      { id: "gb-foreman-visa", type: "VISA", holderName: "Imran Sheikh (Foreman)", number: "201/2023/3398220", expiryDate: d(45) },
      { id: "gb-estab", type: "ESTABLISHMENT_CARD", holderName: "Gulf BuildTech LLC", number: "EST-771022", expiryDate: d(150) },
    ],
  },

  // 5 ─ Fully compliant holding company (0 employees → no WPS): all green.
  {
    id: "horizon",
    legalName: "Horizon Holdings Ltd",
    legalNameAr: "هورايزن القابضة",
    entityType: "FREEZONE_CO",
    jurisdiction: "ADGM",
    tradeLicenceNumber: "ADGM-000914",
    licenceIssueDate: "2021-01-10",
    licenceExpiryDate: d(300), // green
    incorporationDate: "2021-01-10",
    financialYearEnd: "12-31", // CT filing 30 Sep 2026 (green)
    vatStagger: "NONE",
    employeeCount: 0,
    annualRevenueAED: 600_000,
    qualifyingFreeZonePerson: true,
    ctRegistered: true,
    accent: "text-chart-5",
    identityDocs: [
      { id: "horizon-eid", type: "EMIRATES_ID", holderName: "Director — Omar Faris", number: "784-1980-1190014-5", expiryDate: d(250) },
      { id: "horizon-estab", type: "ESTABLISHMENT_CARD", holderName: "Horizon Holdings Ltd", number: "EST-009140", expiryDate: d(280) },
    ],
  },

  // 6 ─ Overdue items: expired licence, expired EID/estab card, overdue CT filing (red).
  {
    id: "bright-future",
    legalName: "Bright Future Foodstuff Trading LLC",
    legalNameAr: "المستقبل المشرق لتجارة المواد الغذائية",
    entityType: "LLC",
    jurisdiction: "MAINLAND_DUBAI",
    tradeLicenceNumber: "CN-1559032",
    licenceIssueDate: "2017-06-30",
    licenceExpiryDate: d(-12), // red — expired
    incorporationDate: "2017-06-30",
    financialYearEnd: "06-30", // last completed FYE 30 Jun 2025 → CT filing 31 Mar 2026 (overdue, red)
    trn: "100221984600003",
    vatStagger: "QUARTER_MAR_JUN_SEP_DEC",
    employeeCount: 6,
    annualRevenueAED: 3_800_000,
    ctRegistered: true,
    accent: "text-chart-4",
    identityDocs: [
      { id: "bf-owner-eid", type: "EMIRATES_ID", holderName: "Yusuf Rahman (Owner)", number: "784-1975-2298400-6", expiryDate: d(-20) }, // red — expired
      { id: "bf-owner-visa", type: "VISA", holderName: "Yusuf Rahman", number: "201/2021/2298400", expiryDate: d(30) }, // amber
      { id: "bf-estab", type: "ESTABLISHMENT_CARD", holderName: "Bright Future Foodstuff LLC", number: "EST-155903", expiryDate: d(-40) }, // red — expired
    ],
  },
];
