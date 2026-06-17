# Wajib — UAE Compliance Command Center

> **Wajib** (واجب) means *obligation*. This app makes sure none of yours becomes a fine.

A compliance command center for UAE businesses. Feed it a company's core facts — or upload its trade
licence and let the (mock) extractor read it — and Wajib computes **every** government compliance deadline:
Corporate Tax registration & filing, VAT returns, trade-licence renewal, WPS payroll, visa / Emirates ID /
establishment-card expiries, and the Small Business Relief window. It puts them on one calendar, tracks a
running **"AED fine exposure avoided"** figure, and previews the WhatsApp/email reminders that would go out
before anything is late.

![Next.js](https://img.shields.io/badge/Next.js-14-000000?logo=nextdotjs&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind-3-06B6D4?logo=tailwindcss&logoColor=white)
![shadcn/ui](https://img.shields.io/badge/shadcn％2Fui-components-000000)
![Vitest](https://img.shields.io/badge/Vitest-23%20passing-6E9F18?logo=vitest&logoColor=white)
![Vercel](https://img.shields.io/badge/Deploy-Vercel-000000?logo=vercel&logoColor=white)

This is a **design-first, mock-data-first prototype** — no database, no auth, no API keys. Everything runs
on local seed data behind clean interfaces, so a real backend, the Claude vision API, and a WhatsApp
provider drop in later without a rewrite.

---

## The problem

A UAE SME owner juggles half a dozen authorities (FTA, MoHRE, ICP/GDRFA, the licensing free zone), each with
its own deadline maths and its own fine for being a day late. The deadlines aren't on a single calendar
anywhere — they're implied by your licence-issue month, your financial year-end, your VAT stagger, and the
expiry date on every employee's visa. Miss the AED 10,000 Corporate-Tax-registration window and nobody
sends you a warning. Wajib turns those facts into a dated, color-coded, exportable plan.

---

## Results

| | |
|---|---|
| Compliance rules encoded | **7 versioned rules** → Corporate Tax (registration + filing), VAT, trade licence, WPS, Small Business Relief, immigration (visa/EID/establishment card) |
| Rules-engine unit tests | **23 passing** (Vitest, pure functions, fixed reference date) |
| Seed companies | **6** — engineered so every status colour and screen is populated |
| App routes | **8** — dashboard, calendar, alerts, firm view, onboarding, settings, design system, redirect |
| Alert matrix | **5 lead times × 2 channels** (90/60/30/7/1 days · WhatsApp + Email) |
| Production build | **green** · ~88 kB shared first-load JS · fully static |
| External services required to run | **0** |

---

## Features

- **Deadline engine** — a deterministic, unit-tested TypeScript rules engine (the centerpiece — see below).
- **Dashboard** — a gold **count-up "AED fine exposure avoided this year"** hero, traffic-light status
  counts, the next 5 deadlines, and a 12-month exposure chart.
- **Unified calendar** — every obligation across every company on one month grid, color-coded by status,
  filterable by category, with a detail drawer (rule explanation, fine basis, source link, mark-done /
  snooze) and a working **.ics export**.
- **Onboarding** — a 3-step flow with two paths: manual entry, or **upload a document** → a simulated
  "analyzing…" pass → auto-filled, confidence-tagged fields you confirm. Ships with sample documents.
- **Alerts center** — the full reminder schedule with realistic **WhatsApp** previews (in a phone mockup)
  and **email** previews, plus a "send test alert" button.
- **Firm mode** — a portfolio console for an accounting/PRO firm: a sortable table of every client with its
  nearest deadline, status mix, and total fine-at-risk.
- **Design system** — a `/design` route showcasing the tokens, type scale, status pills, and components.
- **Bilingual-ready** — every label routes through a typed i18n dictionary (English default, Arabic stubs),
  with an RTL-ready layout and an EN/AR toggle.

---

## How the rules engine works

The engine lives in [`src/lib/rules/`](src/lib/rules) and is the part to read first.

- **`uae-compliance-rules.ts`** — a versioned config. Each rule carries its `effectiveFrom` date, a source
  reference + URL (FTA, MoHRE, ICP/GDRFA), and a structured `penalty` descriptor. Rules are pure functions
  of *(company, today)* → obligation drafts. Examples encoded:
  - Corporate Tax **registration** — natural persons (turnover > AED 1m → 31 March of the next year);
    juridical persons incorporated on/after 1 Mar 2024 (incorporation + 3 months); pre-existing entities
    (FTA Decision No. 3 of 2024 month-of-licence table). Penalty: AED 10,000.
  - Corporate Tax **filing** = financial-year-end **+ 9 months**.
  - **VAT** return = period end **+ 28 days**, derived from the company's quarterly stagger.
  - **Trade licence** renewal from the expiry date (configurable grace).
  - **WPS** salary payment by the **1st of the month** — the June 2026 "no grace" rule.
  - **Small Business Relief** election reminder (≤ AED 3m revenue; regime expires 31 Dec 2026).
  - **Visa / Emirates ID / establishment card** expiries (AED 50/day, AED 20/day capped, AED 100/mo capped).

- **`engine.ts`** — `computeObligations(company, today, state)` runs every rule, then:
  - `deriveStatus(daysRemaining, isDone)` → `OVERDUE` (past or ≤7 days), `DUE_SOON` (≤30 days), `COMPLIANT`,
    or `DONE`.
  - `estimateFine(penalty, daysRemaining)` → an indicative AED figure (fixed, per-day with cap, per-month
    with cap, or the escalating Corporate-Tax-filing schedule).
  - `computePortfolio(...)` aggregates the **"fine exposure avoided"** = the sum of fines across obligations
    you're *on track* for.

`today` is always passed in, never read from the clock — which is exactly why the engine is testable. See
[`engine.test.ts`](src/lib/rules/engine.test.ts) for the 23 assertions that pin the date maths down.

> **Disclaimer:** informational only — not tax or legal advice. Deadlines and fine figures are indicative
> and should be confirmed with the relevant UAE authority or a qualified adviser.

---

## Architecture

```
src/
  app/                    # routes (dashboard, calendar, alerts, firm, onboarding, settings, design)
  components/
    ui/                   # shadcn/ui primitives
    common/               # StatusPill, CountUpNumber, MetricCard, ObligationRow, …
    layout/               # sidebar, topbar, company switcher, locale toggle
    calendar/ alerts/     # screen-specific pieces (drawer, phone mockup, previews)
  lib/
    rules/                # the engine + versioned UAE config + tests
    data/                 # types, seed companies, store (DataStore + zustand/persist)
    extraction/           # DocumentExtractor interface + mock
    alerts/               # AlertSender interface + mock, schedule, message templates
    i18n/                 # typed dictionary (en + ar), provider
    date.ts ics.ts format.ts
```

**Swap-ready interfaces** — the seams where the prototype becomes a product:

| Interface | Prototype | Production |
|---|---|---|
| `DataStore` | zustand + `localStorage` | Supabase / Postgres |
| `DocumentExtractor.extract(file)` | returns sample fields after a delay | Claude vision API |
| `AlertSender.send(alert)` | fakes a provider response | WhatsApp BSP + email provider |

---

## Tech stack

Next.js 14 (App Router) · TypeScript (strict) · Tailwind CSS v3 · shadcn/ui · lucide-react · recharts ·
date-fns · zustand · `ics` · Vitest.

---

## Getting started

```bash
npm install
npm run dev        # http://localhost:3000  → redirects to /dashboard
npm test           # 23 rules-engine unit tests
npm run build      # production build (Vercel-ready, zero config)
```

No environment variables, database, or API keys are needed to run the demo.

---

## Prototype → production

The "out of scope for now" list, stubbed behind the interfaces above: real auth, a real database, real
document OCR/AI (Claude vision), real WhatsApp/email delivery, real government API integrations, full
Arabic localisation, and a dark theme. Each is a named seam, not a rewrite.

---

<sub>Built as a Solutions-Engineering demo. The rules are real and sourced; the companies are invented; the
fines are the kind you'd genuinely rather avoid. Not affiliated with the FTA, MoHRE, or ICP.</sub>
