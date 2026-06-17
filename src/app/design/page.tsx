"use client";

import type { ReactNode } from "react";
import { ArrowUpRight, Inbox } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { StatusPill } from "@/components/common/status-pill";
import { CategoryBadge, CategoryIconBubble } from "@/components/common/category-badge";
import { MetricCard } from "@/components/common/metric-card";
import { CountUpNumber } from "@/components/common/count-up";
import { DisclaimerBanner } from "@/components/common/disclaimer";
import { EmptyState } from "@/components/common/empty-state";
import { formatAED } from "@/lib/format";
import type { ObligationCategory, ObligationStatus } from "@/lib/data/types";

const COLORS: { name: string; varName: string; hex: string; className: string; ink?: boolean }[] = [
  { name: "Background", varName: "--background", hex: "#FAFAF9", className: "bg-background", ink: true },
  { name: "Surface", varName: "--card", hex: "#FFFFFF", className: "bg-card", ink: true },
  { name: "Ink", varName: "--foreground", hex: "#1A1A1A", className: "bg-foreground" },
  { name: "Brand teal", varName: "--primary", hex: "#0F766E", className: "bg-primary" },
  { name: "Success", varName: "--success", hex: "#16A34A", className: "bg-success" },
  { name: "Warning", varName: "--warning", hex: "#D97706", className: "bg-warning" },
  { name: "Danger", varName: "--danger", hex: "#DC2626", className: "bg-danger" },
  { name: "Gold (hero)", varName: "--gold", hex: "#B8860B", className: "bg-gold" },
  { name: "Hairline", varName: "--border", hex: "#E7E5E4", className: "bg-border", ink: true },
];

const STATUSES: ObligationStatus[] = ["COMPLIANT", "DUE_SOON", "OVERDUE", "DONE"];
const CATEGORIES: ObligationCategory[] = [
  "CORPORATE_TAX",
  "VAT",
  "TRADE_LICENCE",
  "WPS_PAYROLL",
  "IMMIGRATION",
  "RELIEF",
];

function Section({ title, description, children }: { title: string; description?: string; children: ReactNode }) {
  return (
    <section className="space-y-4">
      <div>
        <h2 className="text-lg font-semibold tracking-tight">{title}</h2>
        {description && <p className="text-sm text-muted-foreground">{description}</p>}
      </div>
      {children}
    </section>
  );
}

export default function DesignPage() {
  return (
    <div className="mx-auto max-w-5xl space-y-10">
      <header className="space-y-1">
        <p className="text-xs font-medium uppercase tracking-wide text-primary">Design system</p>
        <h1 className="text-2xl font-semibold tracking-tight">Wajib — components &amp; tokens</h1>
        <p className="text-sm text-muted-foreground">
          A calm, premium, trustworthy palette for a compliance product. Status colours are used
          consistently across every screen.
        </p>
      </header>

      <Section title="Colour tokens">
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-5">
          {COLORS.map((c) => (
            <div key={c.varName} className="overflow-hidden rounded-xl border bg-card shadow-card">
              <div className={`h-16 ${c.className} ${c.ink ? "border-b" : ""}`} />
              <div className="p-3">
                <div className="text-xs font-semibold">{c.name}</div>
                <div className="nums text-[11px] text-muted-foreground">{c.hex}</div>
              </div>
            </div>
          ))}
        </div>
      </Section>

      <Section title="Typography" description="Geist UI font with tabular, lining numerals for figures.">
        <Card className="space-y-3 p-6">
          <div className="text-3xl font-semibold tracking-tight">Compliance, on autopilot</div>
          <div className="text-xl font-semibold">Section heading</div>
          <div className="text-base">
            Body text — clear and precise. The quick brown fox jumps over the lazy dog.
          </div>
          <div className="text-sm text-muted-foreground">Muted secondary text and helper copy.</div>
          <div className="grid grid-cols-2 gap-2 border-t pt-3 text-sm sm:grid-cols-3">
            <div className="nums tabular-nums">{formatAED(10000)}</div>
            <div className="nums tabular-nums">{formatAED(1500)}</div>
            <div className="nums tabular-nums">{formatAED(842350)}</div>
            <div className="nums tabular-nums">28 Jul 2026</div>
            <div className="nums tabular-nums">31 Mar 2027</div>
            <div className="nums tabular-nums">01 Jul 2026</div>
          </div>
        </Card>
      </Section>

      <Section title="Status pills">
        <div className="flex flex-wrap gap-3">
          {STATUSES.map((s) => (
            <StatusPill key={s} status={s} />
          ))}
        </div>
      </Section>

      <Section title="Category badges">
        <div className="flex flex-wrap gap-3">
          {CATEGORIES.map((c) => (
            <CategoryBadge key={c} category={c} />
          ))}
        </div>
        <div className="flex flex-wrap gap-3">
          {CATEGORIES.map((c) => (
            <CategoryIconBubble key={c} category={c} />
          ))}
        </div>
      </Section>

      <Section title="Hero number" description="Gold count-up — reserved for the fine-exposure metric only.">
        <Card className="p-6">
          <div className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
            AED fine exposure avoided
          </div>
          <div className="mt-1 text-4xl font-bold tracking-tight text-gold nums">
            <CountUpNumber value={48750} format={(n) => formatAED(n)} />
          </div>
        </Card>
      </Section>

      <Section title="Metric cards">
        <div className="grid gap-4 sm:grid-cols-3">
          <MetricCard label="On track" value="14" valueClassName="text-success" />
          <MetricCard label="Due soon" value="5" valueClassName="text-warning" />
          <MetricCard label="Overdue" value="3" valueClassName="text-danger" />
        </div>
      </Section>

      <Section title="Buttons">
        <div className="flex flex-wrap items-center gap-3">
          <Button>Primary action</Button>
          <Button variant="secondary">Secondary</Button>
          <Button variant="outline">Outline</Button>
          <Button variant="ghost">Ghost</Button>
          <Button variant="destructive">Destructive</Button>
          <Button className="gap-1.5">
            Link out <ArrowUpRight className="h-4 w-4" />
          </Button>
        </div>
      </Section>

      <Section title="Empty state &amp; disclaimer">
        <EmptyState
          icon={<Inbox className="h-5 w-5" />}
          title="No obligations yet"
          description="Add a company to compute its compliance calendar."
          action={<Button size="sm">Add company</Button>}
        />
        <DisclaimerBanner />
      </Section>
    </div>
  );
}
