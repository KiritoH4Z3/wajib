"use client";

import { useMemo } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  Tooltip,
  CartesianGrid,
  Cell,
} from "recharts";
import {
  ShieldCheck,
  CheckCircle2,
  CalendarClock,
  AlertTriangle,
  ArrowRight,
  TrendingDown,
  Inbox,
} from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { CountUpNumber } from "@/components/common/count-up";
import { MetricCard } from "@/components/common/metric-card";
import { ObligationRow } from "@/components/common/obligation-row";
import { DisclaimerBanner } from "@/components/common/disclaimer";
import { EmptyState } from "@/components/common/empty-state";
import { StatusPill } from "@/components/common/status-pill";
import { usePortfolio } from "@/lib/use-portfolio";
import { useStore } from "@/lib/data/store";
import { buildExposureByMonth } from "@/lib/rules/engine";
import { today } from "@/lib/date";
import { formatAED } from "@/lib/format";
import { useI18n } from "@/lib/i18n/context";
import { STATUS_META } from "@/components/common/meta";

function ExposureTooltip({ active, payload }: { active?: boolean; payload?: { payload: { month: string; exposure: number; count: number } }[] }) {
  if (!active || !payload?.length) return null;
  const p = payload[0].payload;
  return (
    <div className="rounded-lg border bg-card px-3 py-2 text-xs shadow-md">
      <div className="font-medium">{p.month}</div>
      <div className="nums text-muted-foreground">{formatAED(p.exposure)} · {p.count} item{p.count === 1 ? "" : "s"}</div>
    </div>
  );
}

export default function DashboardPage() {
  const { t } = useI18n();
  const router = useRouter();
  const { scopeTotals, scopeObligations, activeId, companies, portfolio } = usePortfolio();
  const setActive = useStore((s) => s.setActiveCompany);

  const next5 = useMemo(
    () => scopeObligations.filter((o) => o.status !== "DONE").slice(0, 5),
    [scopeObligations],
  );
  const chartData = useMemo(
    () => buildExposureByMonth(scopeObligations, today()),
    [scopeObligations],
  );
  const maxExposure = Math.max(1, ...chartData.map((d) => d.exposure));

  const activeCompany = companies.find((c) => c.id === activeId);
  const scopeLabel = activeCompany ? activeCompany.legalName : t.common.allCompanies;

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-2">
        <div>
          <h1 className="text-xl font-semibold tracking-tight">{t.nav.dashboard}</h1>
          <p className="text-sm text-muted-foreground">{scopeLabel}</p>
        </div>
        <Button asChild variant="outline" size="sm" className="gap-1.5">
          <Link href="/calendar">
            {t.nav.calendar}
            <ArrowRight className="h-4 w-4" />
          </Link>
        </Button>
      </div>

      {/* Hero */}
      <Card className="relative overflow-hidden border-gold/20 bg-gradient-to-br from-card to-gold/5 p-6 shadow-card sm:p-8">
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0">
            <div className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
              {t.dashboard.heroLabel}
            </div>
            <div className="mt-2 text-4xl font-bold tracking-tight text-gold nums sm:text-5xl">
              <CountUpNumber value={scopeTotals.fineExposureAvoided} format={(n) => formatAED(n)} />
            </div>
            <p className="mt-2 max-w-md text-sm text-muted-foreground">{t.dashboard.heroSub}</p>
          </div>
          <span className="hidden h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-gold/10 text-gold sm:flex">
            <ShieldCheck className="h-6 w-6" />
          </span>
        </div>
        {scopeTotals.fineAtRisk > 0 && (
          <div className="mt-5 flex items-center gap-2 rounded-lg border border-danger/20 bg-danger/5 px-3 py-2 text-sm">
            <TrendingDown className="h-4 w-4 text-danger" />
            <span className="text-muted-foreground">
              <span className="nums font-semibold text-danger">{formatAED(scopeTotals.fineAtRisk)}</span>{" "}
              currently at risk across due-soon &amp; overdue items.
            </span>
          </div>
        )}
      </Card>

      {/* Traffic lights */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <MetricCard
          label={t.status.COMPLIANT}
          value={scopeTotals.counts.COMPLIANT + scopeTotals.counts.DONE}
          valueClassName="text-success"
          icon={<CheckCircle2 className="h-4 w-4 text-success" />}
        />
        <MetricCard
          label={t.status.DUE_SOON}
          value={scopeTotals.counts.DUE_SOON}
          valueClassName="text-warning"
          icon={<CalendarClock className="h-4 w-4 text-warning" />}
        />
        <MetricCard
          label={t.status.OVERDUE}
          value={scopeTotals.counts.OVERDUE}
          valueClassName="text-danger"
          icon={<AlertTriangle className="h-4 w-4 text-danger" />}
        />
        <MetricCard
          label={t.common.fineAtRisk}
          value={formatAED(scopeTotals.fineAtRisk, { compact: true })}
          icon={<TrendingDown className="h-4 w-4 text-muted-foreground" />}
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-5">
        {/* Next 5 */}
        <Card className="lg:col-span-3">
          <div className="flex items-center justify-between border-b px-4 py-3">
            <h2 className="text-sm font-semibold">{t.dashboard.next5}</h2>
            <Link href="/calendar" className="text-xs font-medium text-primary hover:underline">
              {t.nav.calendar}
            </Link>
          </div>
          <div className="space-y-2 p-3">
            {next5.length === 0 ? (
              <EmptyState
                icon={<Inbox className="h-5 w-5" />}
                title={t.dashboard.noDeadlines}
                className="border-0"
              />
            ) : (
              next5.map((o) => (
                <ObligationRow
                  key={o.id}
                  obligation={o}
                  companyName={!activeId ? portfolio.companies.find((c) => c.company.id === o.companyId)?.company.legalName : undefined}
                  showCompany={!activeId}
                  onClick={() => router.push("/calendar")}
                />
              ))
            )}
          </div>
        </Card>

        {/* Health chart */}
        <Card className="lg:col-span-2">
          <div className="border-b px-4 py-3">
            <h2 className="text-sm font-semibold">{t.dashboard.health}</h2>
          </div>
          <div className="p-3">
            <div className="h-56 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData} margin={{ top: 8, right: 4, left: 4, bottom: 0 }}>
                  <CartesianGrid vertical={false} stroke="hsl(var(--border))" strokeDasharray="3 3" />
                  <XAxis
                    dataKey="month"
                    tickLine={false}
                    axisLine={false}
                    interval={1}
                    tick={{ fontSize: 10, fill: "hsl(var(--muted-foreground))" }}
                  />
                  <Tooltip content={<ExposureTooltip />} cursor={{ fill: "hsl(var(--muted))" }} />
                  <Bar dataKey="exposure" radius={[4, 4, 0, 0]} maxBarSize={26}>
                    {chartData.map((d, i) => (
                      <Cell
                        key={i}
                        fill={
                          d.exposure >= maxExposure * 0.66
                            ? STATUS_META.OVERDUE.solid
                            : d.exposure >= maxExposure * 0.33
                              ? STATUS_META.DUE_SOON.solid
                              : STATUS_META.COMPLIANT.solid
                        }
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </Card>
      </div>

      {/* Portfolio summary */}
      {!activeId && companies.length > 1 && (
        <Card>
          <div className="flex items-center justify-between border-b px-4 py-3">
            <h2 className="text-sm font-semibold">{t.dashboard.portfolio}</h2>
            <Link href="/firm" className="text-xs font-medium text-primary hover:underline">
              {t.nav.firm}
            </Link>
          </div>
          <div className="grid gap-3 p-3 sm:grid-cols-2 lg:grid-cols-3">
            {portfolio.companies.map((c) => (
              <button
                key={c.company.id}
                onClick={() => setActive(c.company.id)}
                className="flex flex-col gap-2 rounded-lg border bg-card p-3 text-left transition-colors hover:bg-accent/40"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="truncate text-sm font-medium">{c.company.legalName}</span>
                  <StatusPill status={c.worstStatus} />
                </div>
                <div className="flex items-center justify-between text-xs text-muted-foreground">
                  <span>{c.nearest ? c.nearest.title : t.dashboard.noDeadlines}</span>
                  {c.fineAtRisk > 0 && (
                    <span className="nums font-medium text-danger">{formatAED(c.fineAtRisk, { compact: true })}</span>
                  )}
                </div>
              </button>
            ))}
          </div>
        </Card>
      )}

      <DisclaimerBanner />
    </div>
  );
}
