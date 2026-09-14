# Wajib: Design Contract

This file documents the design system that already shipped. It is a backfill, written after the
build, not a plan written before it. Nothing in this file changes code; it records what exists so
the next visual change starts from facts instead of guesswork.

## 1. Design read and thesis

Reading this as: a compliance command center dashboard for a UAE SME owner or their accountant,
with a calm, premium, trustworthy language, leaning toward the shadcn/ui system (Radix primitives
plus class-variance-authority and Tailwind tokens) on top of a teal-and-gold fintech palette.

The product's own copy states the intent directly. `src/app/globals.css` opens with the comment
"a calm, premium, trustworthy compliance/fintech palette," and `src/app/design/page.tsx` (the
app's own in-app style guide route) describes itself the same way. The signature idea is the gold
"AED fine exposure avoided" hero number (`src/app/dashboard/page.tsx`, `CountUpNumber` in
`src/components/common/count-up.tsx`) paired with a traffic-light status system (`STATUS_META` in
`src/components/common/meta.tsx`) that repeats everywhere an obligation is shown, plus a
WhatsApp/email alert-preview screen (`src/components/alerts/previews.tsx`) that demos the
product's actual verb: reminding someone before a deadline.

Three directions: not recorded at build time; write before the next visual change.

## 2. References

Not recorded at build time. No reference URLs, screenshots, or named sites appear in the repo or
in the project memory file.

## 3. Colour palette and roles

All tokens live once, as HSL channel triplets, in `src/app/globals.css` (`:root` for light, `.dark`
for an unused dark theme kept valid, per the file's own comment, "so nothing breaks"). Tailwind
reads them through `hsl(var(--token))` wrappers in `tailwind.config.ts`. A `.dark` class theme
exists in the CSS but nothing in the app sets it, so it should be read as reserved, not shipped.

| Token | Light value (hex) | Dark value (hex) | Room or Material | Purpose |
|---|---|---|---|---|
| `--background` | #FAFAF9 | #141516 | ROOM | page ground |
| `--foreground` | #1A1A1A | #FAFAFA | ROOM | body ink |
| `--card` | #FFFFFF | #1C1E1F | ROOM | raised surface (cards, popovers, sidebar) |
| `--card-foreground` | #1A1A1A | #FAFAFA | ROOM | ink on card |
| `--primary` | #0F766E (teal) | lighter teal (60% L) | MATERIAL | brand, primary buttons, links, focus ring, active nav |
| `--primary-foreground` | #FFFFFF | near-background | ROOM | text on primary fill |
| `--secondary` / `--muted` | #F5F5F4 | dark grey | ROOM | secondary buttons, muted surfaces |
| `--muted-foreground` | #736F6D (approx.) | light grey | ROOM | secondary/helper text, the DONE status colour |
| `--accent` | teal tint #EBF5F4 | dark teal tint | ROOM | hover/active tint (nav, list rows) |
| `--accent-foreground` | dark teal #0B514B | near-white | ROOM | text on accent tint |
| `--destructive` / `--danger` | #DC2626 | lighter red | MATERIAL | destructive button, overdue status |
| `--destructive-foreground` / `--danger-foreground` | #FFFFFF | dark | ROOM | text on that fill |
| `--border` / `--input` | #E7E5E4 | translucent white | ROOM | hairlines, input borders |
| `--ring` | same as primary | lighter teal | MATERIAL | focus ring colour, one value site-wide (no per-surface scope) |
| `--success` | #16A34A | lighter green | MATERIAL | compliant/done status |
| `--warning` | #D97706 | lighter amber | MATERIAL | due-soon status (30 days or fewer) |
| `--gold` | #B8860B | lighter gold | MATERIAL | reserved, per the CSS comment, for the fine exposure avoided hero only |
| `--chart-1..5` | teal/green/amber/red/gold variants | lighter variants | MATERIAL | recharts series, and doubles as the 6-category badge palette in `meta.tsx` |
| `--sidebar*` | mirrors card/primary/accent/border | mirrors dark equivalents | ROOM | sidebar surface, kept as its own token set even though it currently equals `--card` |

Source of truth for every value above: `src/app/globals.css` (the `:root` block, roughly lines
12 to 73, and the `.dark` block below it). The in-app swatch page `src/app/design/page.tsx`
restates a subset of these as hex literals for the style guide grid, a second source for the same
six colours that is worth collapsing into one later.

### Contrast table

Computed with the WCAG 2.x relative-luminance formula (sRGB channels, the standard
`(L1+0.05)/(L2+0.05)` ratio) via a throwaway Python script run for this backfill and not committed.
AA thresholds: 4.5:1 normal text, 3:1 large text (24px or larger, or 19px or larger bold) and
UI/non-text elements. All ratios below are rounded to two decimals.

| Pair | Ratio | Normal text AA (4.5) | Large text / UI AA (3.0) |
|---|---|---|---|
| ink `#1A1A1A` on background `#FAFAF9` | 16.80 | PASS | PASS |
| ink on card `#FFFFFF` | 17.49 | PASS | PASS |
| muted-foreground on background | 4.56 | PASS | PASS |
| muted-foreground on card | 4.75 | PASS | PASS |
| **muted-foreground on muted** (the DONE status pill: `text-muted-foreground` on `bg-muted`) | **4.36** | **FAIL** | PASS |
| secondary-foreground on secondary | 16.08 | PASS | PASS |
| accent-foreground on accent | 8.19 | PASS | PASS |
| primary as text on background (links, `text-primary`) | 5.31 | PASS | PASS |
| primary-foreground on primary (default button fill) | 5.52 | PASS | PASS |
| destructive-foreground on destructive (destructive button) | 4.80 | PASS | PASS |
| ring colour on background (focus ring visibility) | 5.31 | PASS | PASS |
| border on background (hairline, decorative/non-text) | 1.20 | FAIL | FAIL |
| success-foreground on success (solid fill; token defined, unused in JSX) | 3.48 | FAIL | PASS |
| warning-foreground on warning (solid fill; token defined, unused in JSX) | 3.15 | FAIL | PASS |
| gold-foreground on gold (solid fill; token defined, unused in JSX) | 3.26 | FAIL | PASS |
| gold as text on card at hero size (`text-4xl`/`text-5xl`, dashboard hero number) | 3.26 | n/a (large text) | PASS |
| gold as text at small badge size (`text-[9px]`/`text-[10px]`, onboarding confidence tags, RELIEF badge) | 3.26 | **FAIL** | n/a (not large text) |
| **StatusPill COMPLIANT** (`text-success` on `bg-success/10` over card) | **3.11** | **FAIL** | PASS |
| **StatusPill DUE_SOON** (`text-warning` on `bg-warning/10` over card) | **2.84** | **FAIL** | **FAIL** |
| **StatusPill OVERDUE** (`text-danger` on `bg-danger/10` over card) | **4.11** | **FAIL** | PASS |
| **CategoryBadge CORPORATE_TAX** (`text-chart-1` on `bg-chart-1/10`) | **3.85** | **FAIL** | PASS |
| **CategoryBadge VAT** (`text-chart-2` on `bg-chart-2/10`) | **2.59** | **FAIL** | **FAIL** |
| **CategoryBadge TRADE_LICENCE** (`text-chart-3` on `bg-chart-3/10`) | **2.25** | **FAIL** | **FAIL** |
| **CategoryBadge WPS_PAYROLL** (`text-chart-4` on `bg-chart-4/10`) | **3.81** | **FAIL** | PASS |
| **CategoryBadge RELIEF** (`text-gold` on `bg-gold/10`) | **2.94** | **FAIL** | **FAIL** |
| WhatsApp bubble text (hardcoded `#262626` on `#DCF8C6`, not a token) | 13.18 | PASS | PASS |
| WhatsApp header text (hardcoded white on `#075E54`, not a token) | 7.67 | PASS | PASS |

**Flag: every status pill (`src/components/common/status-pill.tsx`) and every category badge
(`src/components/common/category-badge.tsx`) fails AA at the normal-text threshold they render at**
(`text-xs`, 12px, well under the large-text size that would let them use the 3:1 bar). These are the
two most-repeated components in the app: every row in the dashboard, calendar, firm table, and
onboarding preview carries at least one of each, so this is a systemic finding, not an edge case.
DUE_SOON, VAT, and TRADE_LICENCE badges also fail the looser 3:1 UI threshold. The
`success-foreground`, `warning-foreground`, and `gold-foreground` tokens are defined in the CSS for
shadcn convention but never actually used as text-on-solid-fill anywhere in the JSX; the app always
uses the lighter-tint (`/10` opacity) pattern instead, which is exactly the pattern that fails.

## 4. Typography

One family, two roles: Geist Sans (variable, weights 100 to 900) as `--font-sans`, Geist Mono
(variable) as `--font-mono`. Both are self-hosted static `.woff` files at
`src/app/fonts/GeistVF.woff` and `src/app/fonts/GeistMonoVF.woff`, loaded via `next/font/local` in
`src/app/layout.tsx`, so there is no network font fetch. No serif or display face; this is a
utility/dashboard product, not an editorial one.

Sizes in use (Tailwind defaults, no custom scale declared in `tailwind.config.ts`): `text-4xl` and
`text-5xl` for the one hero number, `text-2xl` for page titles, `text-xl`/`text-lg` for section
headings, `text-sm` for body and most UI copy, `text-xs` for labels, badges, and pills, plus one-off
`text-[9px]`, `text-[10px]`, `text-[11px]`, `text-[12px]`, and `text-[13px]` arbitrary sizes
scattered through the onboarding flow and the WhatsApp/email preview mockups
(`src/components/alerts/previews.tsx`, `src/app/onboarding/page.tsx`) rather than drawn from the
scale.

Weights: `font-medium` and `font-semibold` do almost all the work; `font-bold` is reserved for the
hero number only (`src/app/dashboard/page.tsx`, `src/app/design/page.tsx`).

Tabular numerals: a single utility class, `.nums` (`src/app/globals.css`, under `@layer base`),
sets `font-variant-numeric: tabular-nums lining-nums`. It is applied by convention wherever a date
or an AED figure renders (`ObligationRow`, `MetricCard`, the dashboard hero, the exposure chart
tooltip), but it is not enforced by a lint rule or a test; a new figure column could ship without it
and nothing would catch it.

## 5. Layout

No `container` block or custom `screens` map in `tailwind.config.ts`. The app uses Tailwind's
default breakpoints (`sm` 640px, `md` 768px, `lg` 1024px; `xl`/`2xl` do not appear in the codebase
at all) and page-level `mx-auto max-w-*` wrappers instead of the `container` utility. Observed
values: `max-w-3xl` (narrow forms), `max-w-5xl` (the design-system page), `max-w-6xl` (dashboard,
calendar, firm: the main working width).

Spacing is the plain Tailwind spacing scale (4px steps), no custom tokens. Most-used values by
frequency in `src/`: `gap-2` (32 uses), `px-3` (24), `gap-1.5` (22), `gap-3` (21), `py-2` (16),
`p-3`/`px-4`/`gap-4` (10 to 12 each), `space-y-4`/`space-y-5` (7 to 9). There is no written rule
pinning these to a named scale (no `--space-*` CSS variables); they are simply the values the
components happened to use.

Radius scale is a real token: `--radius: 0.75rem` in `src/app/globals.css`, with
`tailwind.config.ts` deriving `sm`/`md`/`lg`/`xl` as `radius - 4px` / `radius - 2px` / `radius` /
`radius + 4px`. In practice `rounded-lg` (26 uses) and `rounded-full` (17, pills, avatars, dots)
dominate; `rounded-xl` (12, cards) and `rounded-md` (14) follow. One outlier: the WhatsApp phone
mockup uses raw arbitrary values (`rounded-[2rem]`, `rounded-[1.5rem]`, `rounded-tr-none`) outside
the token scale, because it imitates a real WhatsApp bubble rather than a Wajib surface.

## 6. Depth, elevation, shapes

Two shadow levels, both ad hoc utility classes rather than a Tailwind `boxShadow` token:
`.shadow-card` (`src/app/globals.css`, `@layer utilities`), a soft two-layer shadow
(`0 1px 2px rgb(0 0 0/0.03), 0 1px 3px rgb(0 0 0/0.04)`) used on `MetricCard` and most flat cards,
and Tailwind's default `shadow`/`shadow-sm`/`shadow-md`/`shadow-xl` used directly on `Card`
(`src/components/ui/card.tsx`, plain `shadow`), buttons (`shadow-sm`/`shadow`), dropdown/dialog
surfaces (Radix defaults), and the WhatsApp phone mockup (`shadow-xl`). A `.lift` utility
(`src/app/globals.css`) adds `-translate-y-0.5` plus `shadow-md` on hover for interactive cards; it
is declared but not confirmed wired to any specific component in the files read for this backfill.

Radius scale: see section 5. No separate elevation-per-surface convention (for example, no rule
that raised surfaces get a bigger radius or a specific shadow tier) is written down anywhere.

## 7. Components with states

Base primitives are shadcn/ui generated components (Radix UI plus `class-variance-authority` and
`cn()` from `src/lib/utils.ts`) in `src/components/ui/`: `button`, `input`, `card`, `table`,
`select`, `dialog`, `sheet`, `dropdown-menu`, `tabs`, `tooltip`, `progress`, `separator`, `label`,
`scroll-area`, `badge`, `sonner` (toast).

- **Button** (`src/components/ui/button.tsx`): six variants (`default`, `destructive`, `outline`,
  `secondary`, `ghost`, `link`) and four sizes (`default` 36px, `sm` 32px, `lg` 40px, `icon` 36px
  square). Has explicit `hover:` and `disabled:opacity-50` states and a `focus-visible:ring-1`
  state. No explicit loading/pending state variant; the one async action in the app (the onboarding
  "Analyzing document..." step, `src/app/onboarding/page.tsx`) renders a `Loader2` spin icon inline
  in the button label rather than a dedicated `loading` prop.
- **Input** (`src/components/ui/input.tsx`): one style, `h-9`, with `disabled:opacity-50`. No
  visible error/invalid style variant defined on the component itself (no `aria-invalid` styling
  hook wired in); form validation states were not found in the files read for this backfill.
- **Card** (`src/components/ui/card.tsx`): `Card`/`CardHeader`/`CardTitle`/`CardDescription`/
  `CardContent`/`CardFooter`, a plain composable set with `shadow`, `rounded-xl`, and `border`.
- **StatusPill** (`src/components/common/status-pill.tsx`) and **CategoryBadge**/
  **CategoryIconBubble** (`src/components/common/category-badge.tsx`): the two repeating
  micro-components, driven entirely by the lookup tables in `src/components/common/meta.tsx`. See
  section 3 for their contrast failures.
- **ObligationRow** (`src/components/common/obligation-row.tsx`): the list-row pattern used across
  dashboard, calendar, and firm (icon bubble, title, date, AED figure, status pill, chevron), with
  a `hover:bg-accent/40` state and `group-hover:translate-x-0.5` on the chevron.
- **MetricCard** (`src/components/common/metric-card.tsx`): label/value/sub/icon card, no
  interactive states (not a button).
- **Nav** (`src/components/layout/sidebar.tsx`, `topbar.tsx`, `app-shell.tsx`): a fixed 240px
  (`w-60`) sidebar on `md:` and above, hidden below it. No mobile drawer or hamburger was found
  wired to it in the files read for this backfill, worth confirming directly on a phone-width build
  before the next mobile pass. Active-route state via `pathname.startsWith` comparison, styled with
  the `accent`/`accent-foreground` token pair.
- **Empty states**: `EmptyState` (`src/components/common/empty-state.tsx`) is a real, designed
  component (dashed border, icon bubble, title, optional description and action) and is actually
  used on the dashboard, calendar, and alerts pages (confirmed all three import it), not just
  demoed on `/design`.
- **Loading states**: `AppSkeleton` in `src/components/layout/app-shell.tsx` is a real pre-mount
  skeleton (pulsing grey blocks matching the sidebar/topbar/card layout) shown before
  `useMounted()` resolves. Beyond that, the only other loading state is the inline spinner in the
  onboarding "Analyzing document..." step. There is no route-level `loading.tsx` anywhere under
  `src/app/`.
- **Error states**: none found. No `error.tsx` or `not-found.tsx` exists under `src/app/` at any
  route level, and no inline form-error or fetch-error pattern was found in the components read.
  This is a real gap, not a documentation gap: the app has no designed way to show that something
  went wrong.
- **Disclaimer banner** (`src/components/common/disclaimer.tsx`): a fixed, muted, icon-plus-text
  banner reused wherever compliance figures are shown, stating the figures are informational only.

## 8. Motion

Two real motion mechanisms, both small:

- `animate-fade-in` (`tailwind.config.ts` keyframes, opacity 0 and `translateY(4px)` to opacity 1
  and `translateY(0)`, 0.4s ease-out) is applied to the `<main>` element in
  `src/components/layout/app-shell.tsx` on every route change.
- `CountUpNumber` (`src/components/common/count-up.tsx`) is a hand-written
  `requestAnimationFrame` count-up with an `easeOutCubic` curve, no animation library, used for the
  gold hero figure and the design-page demo.
- Radix's own `accordion-down`/`accordion-up` keyframes are declared in `tailwind.config.ts`, but
  no `Accordion` component exists in `src/components/ui/`: dead keyframes kept from the shadcn
  scaffold.
- A `.lift` hover utility (translate plus shadow, see section 6).

**No `prefers-reduced-motion` handling exists anywhere in the codebase** (a grep for
`prefers-reduced-motion`, `reduced-motion`, and `reduceMotion` across `src/` returned nothing). The
fade-in and count-up both run unconditionally. This is a real gap: DESIGN-CRAFT section 3 treats
reduced motion as a first-class render state, and this app has never rendered one.

## 9. Imagery and icons

No photography or illustration anywhere in the app; this is a data/dashboard product. Icons are
`lucide-react` throughout (nav, category badges, metric cards, buttons, the alerts previews).
`public/sample-docs/` holds three inline SVGs (`emirates-id.svg`, `trade-licence.svg`,
`vat-certificate.svg`) used as the mock documents in the onboarding upload-and-extract flow: these
are placeholder/demo assets, not real client documents, consistent with the project being a
mock-data prototype per the project memory file.

## 10. Voice

Product name and tagline are set once through the i18n dictionary referenced in
`src/app/layout.tsx` (`src/lib/i18n/`); UI copy is plain, direct, and sentence case. No Arabic
strings were read in this backfill beyond confirming the i18n dictionary structure exists.

No em dashes and no AI-tell vocabulary are supposed to ship, per DESIGN-CRAFT section 11, and this
repo currently violates that. A grep for the em dash character across `src/` and `README.md` during
this backfill found it in real UI-facing strings, not just prose. Locations only, the character
itself is not reproduced here since this document carries the same no-em-dash rule:

- `src/app/layout.tsx`: the page `<title>` (product name, dash, tagline) and the meta
  `description`, both reader-facing.
- `src/lib/i18n/en.ts`: three UI strings, including the disclaimer banner text every compliance
  screen shows (the "informational only" clause is dash-joined to the sentence before it).
- `src/lib/ics.ts`: the exported `.ics` calendar event description and `calName`, which a user's
  real calendar app would display (the "Generated by Wajib" line, dash-joined to "informational
  only").
- `src/app/design/page.tsx`: the style-guide page's own heading (product name, dash, "components
  and tokens") and two captions.
- `src/components/calendar/obligation-drawer.tsx`: a fallback dash for an empty value, and a toast
  message built with a template literal (dash before "marked done").
- `src/lib/extraction/mock-extractor.ts`: two mock document labels, each a title dash-joined to an
  issuing authority ("Trade Licence", "VAT Registration Certificate").

No test enforces the em-dash ban or the AI-tell vocabulary list. The only test file in the repo is
`src/lib/rules/engine.test.ts`, which covers the compliance rules engine, not copy. This is a
concrete, fixable gap: a unit test walking the i18n dictionary plus `src/**/*.{ts,tsx}` for the em
dash, the spaced en dash, and the DESIGN-CRAFT section 11 banned-word list would catch all of the
above and prevent recurrence.

## 11. Do's and don'ts

Constraints actually enforced or actually followed in the code today:

- Colour tokens are declared once as CSS variables (`src/app/globals.css`) and read through
  `tailwind.config.ts`; components use token classes (`bg-primary`, `text-muted-foreground`, and so
  on), not raw hex, with the single documented exception of the WhatsApp mockup's literal brand
  colours (`src/components/alerts/previews.tsx`) and the design-page's swatch-label hex strings
  (`src/app/design/page.tsx`, display copy only, not a class).
- `--gold` is commented in `globals.css` as reserved for the fine exposure avoided hero only, and
  in practice is also used for the RELIEF category badge and small onboarding confidence tags: the
  constraint is written down but not followed, and nothing enforces it.
- Fonts are self-hosted local `.woff` files (`src/app/fonts/`), not `next/font/google`, matching
  the DESIGN-CRAFT section 5 self-host rule already, without anyone having written that rule into
  this repo.
- `.nums` (tabular numerals) is applied by convention to every AED/date figure seen in this
  backfill, but nothing greps for a figure column missing it.

Not yet enforced (real gaps, worth a test or a lint rule):

- No em-dash / AI-tell-vocabulary grep test (section 10).
- No contrast test. The failures in section 3 (every status pill, every category badge) shipped and
  would still pass any existing CI, because there is no CI check for this.
- No rule preventing a new colour from being added as raw hex instead of a token.
- No rule keeping `--gold` scoped to the hero only, as its own comment claims.
- Button heights (`h-8`/`h-9`/`h-10`, 32/36/40px, `src/components/ui/button.tsx`) are all under the
  44px touch-target guideline; nothing flags this for the icon-only `size="icon"` variant used in
  dense rows.
- No `prefers-reduced-motion` handling (section 8) and no automated check for it.

## 12. Responsive behaviour

Breakpoints in use: `sm` (640px, 35 occurrences across `src/`), `md` (768px, 7 occurrences, mainly
the sidebar show/hide), `lg` (1024px, 13 occurrences, mainly grid column counts). `xl`/`2xl` do not
appear anywhere in the codebase.

Collapsing strategy: the sidebar (`src/components/layout/sidebar.tsx`) is `hidden` below `md` and a
fixed 240px flex column at `md:` and above. No mobile nav (drawer, sheet, or hamburger) was found
wired to it in the files read for this backfill, worth confirming directly on a phone-width build
before the next visual change, since `Sheet` exists as a primitive (`src/components/ui/sheet.tsx`)
but no usage of it as a mobile nav was found.

Grids collapse from `grid-cols-2` (or single column) on mobile up to `sm:grid-cols-3` and
`lg:grid-cols-4` for metric-card rows (`src/app/dashboard/page.tsx`). Touch targets: see section 11
(button heights under 44px is a real, unaddressed gap for a product whose onboarding and alerts
flows are plausibly used on a phone).

## 13. Decision log

- 2026-09-14: contract backfilled from the shipped tokens; sections 1 and 2 not recorded at build
  time.
- The repo's own `README.md` records the product decisions that exist: mock-data-first
  architecture behind swap-ready interfaces (`DataStore`, `DocumentExtractor`, `AlertSender`), the
  rules engine as the stated centerpiece with versioned, source-cited compliance rules, and a
  stated intent to be bilingual-ready (English default, Arabic stubs, RTL-ready layout via
  `[dir="rtl"]` in `src/app/globals.css`). No other design deviations or decisions were recorded in
  the repo before this backfill.
