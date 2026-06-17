"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowUpDown, Building2, Users, TrendingDown, ShieldCheck } from "lucide-react";
import { Card } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { cn } from "@/lib/utils";
import { usePortfolio } from "@/lib/use-portfolio";
import { useStore } from "@/lib/data/store";
import { useI18n } from "@/lib/i18n/context";
import { MetricCard } from "@/components/common/metric-card";
import { StatusPill } from "@/components/common/status-pill";
import { DisclaimerBanner } from "@/components/common/disclaimer";
import { JURISDICTIONS } from "@/lib/rules/uae-compliance-rules";
import { formatAED, formatDate } from "@/lib/format";
import type { CompanyComputed, ObligationStatus } from "@/lib/data/types";

type SortKey = "name" | "risk" | "due" | "status";
const SEVERITY: Record<ObligationStatus, number> = { OVERDUE: 3, DUE_SOON: 2, COMPLIANT: 1, DONE: 0 };

export default function FirmPage() {
  const { t } = useI18n();
  const router = useRouter();
  const { portfolio } = usePortfolio();
  const setActive = useStore((s) => s.setActiveCompany);

  const [sort, setSort] = useState<{ key: SortKey; dir: 1 | -1 }>({ key: "status", dir: -1 });

  const rows = useMemo(() => {
    const list = [...portfolio.companies];
    const cmp = (a: CompanyComputed, b: CompanyComputed): number => {
      switch (sort.key) {
        case "name":
          return a.company.legalName.localeCompare(b.company.legalName);
        case "risk":
          return a.fineAtRisk - b.fineAtRisk;
        case "due": {
          const ad = a.nearest ? new Date(a.nearest.dueDate).getTime() : Infinity;
          const bd = b.nearest ? new Date(b.nearest.dueDate).getTime() : Infinity;
          return ad - bd;
        }
        case "status":
          return SEVERITY[a.worstStatus] - SEVERITY[b.worstStatus];
      }
    };
    return list.sort((a, b) => cmp(a, b) * sort.dir);
  }, [portfolio.companies, sort]);

  const overdueClients = portfolio.companies.filter((c) => c.worstStatus === "OVERDUE").length;

  const toggleSort = (key: SortKey) =>
    setSort((s) => (s.key === key ? { key, dir: (s.dir * -1) as 1 | -1 } : { key, dir: -1 }));

  const SortHead = ({ label, sortKey, className }: { label: string; sortKey: SortKey; className?: string }) => (
    <TableHead className={className}>
      <button onClick={() => toggleSort(sortKey)} className="inline-flex items-center gap-1 hover:text-foreground">
        {label}
        <ArrowUpDown className={cn("h-3 w-3", sort.key === sortKey ? "text-foreground" : "text-muted-foreground/40")} />
      </button>
    </TableHead>
  );

  return (
    <div className="mx-auto max-w-6xl space-y-5">
      <div>
        <h1 className="text-xl font-semibold tracking-tight">{t.firm.title}</h1>
        <p className="text-sm text-muted-foreground">{t.firm.subtitle}</p>
      </div>

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <MetricCard label={t.firm.clients} value={portfolio.companies.length} icon={<Building2 className="h-4 w-4 text-muted-foreground" />} />
        <MetricCard
          label="Exposure avoided"
          value={formatAED(portfolio.totals.fineExposureAvoided, { compact: true })}
          valueClassName="text-gold"
          icon={<ShieldCheck className="h-4 w-4 text-gold" />}
        />
        <MetricCard
          label={t.firm.totalAtRisk}
          value={formatAED(portfolio.totals.fineAtRisk, { compact: true })}
          valueClassName="text-danger"
          icon={<TrendingDown className="h-4 w-4 text-danger" />}
        />
        <MetricCard label="Clients overdue" value={overdueClients} valueClassName={overdueClients ? "text-danger" : "text-success"} icon={<Users className="h-4 w-4 text-muted-foreground" />} />
      </div>

      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <SortHead label="Client" sortKey="name" />
                <TableHead className="hidden md:table-cell">Jurisdiction</TableHead>
                <SortHead label="Status" sortKey="status" />
                <SortHead label="Nearest deadline" sortKey="due" className="hidden sm:table-cell" />
                <TableHead className="hidden lg:table-cell">Mix</TableHead>
                <SortHead label="At risk" sortKey="risk" className="text-right" />
              </TableRow>
            </TableHeader>
            <TableBody>
              {rows.map((c) => (
                <TableRow
                  key={c.company.id}
                  className="cursor-pointer"
                  onClick={() => {
                    setActive(c.company.id);
                    router.push("/dashboard");
                  }}
                >
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <span className={cn("h-2 w-2 rounded-full bg-current", c.company.accent)} />
                      <div className="min-w-0">
                        <div className="truncate text-sm font-medium">{c.company.legalName}</div>
                        <div className="text-xs text-muted-foreground">{c.company.tradeLicenceNumber}</div>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell className="hidden text-sm text-muted-foreground md:table-cell">
                    {JURISDICTIONS[c.company.jurisdiction].label}
                  </TableCell>
                  <TableCell>
                    <StatusPill status={c.worstStatus} />
                  </TableCell>
                  <TableCell className="hidden sm:table-cell">
                    {c.nearest ? (
                      <div>
                        <div className="truncate text-sm">{c.nearest.title}</div>
                        <div className="nums text-xs text-muted-foreground">{formatDate(c.nearest.dueDate)}</div>
                      </div>
                    ) : (
                      <span className="text-sm text-muted-foreground">—</span>
                    )}
                  </TableCell>
                  <TableCell className="hidden lg:table-cell">
                    <div className="flex items-center gap-2 text-xs nums">
                      <span className="text-danger">{c.counts.OVERDUE}</span>
                      <span className="text-warning">{c.counts.DUE_SOON}</span>
                      <span className="text-success">{c.counts.COMPLIANT + c.counts.DONE}</span>
                    </div>
                  </TableCell>
                  <TableCell className="text-right">
                    <span className={cn("nums text-sm font-semibold", c.fineAtRisk > 0 ? "text-danger" : "text-muted-foreground")}>
                      {c.fineAtRisk > 0 ? formatAED(c.fineAtRisk) : "—"}
                    </span>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </Card>

      <DisclaimerBanner />
    </div>
  );
}
