"use client";

import { useMemo, useState } from "react";
import {
  startOfMonth,
  endOfMonth,
  startOfWeek,
  endOfWeek,
  eachDayOfInterval,
  isSameMonth,
  isToday,
  addMonths,
  subMonths,
  format,
  parseISO,
} from "date-fns";
import { ChevronLeft, ChevronRight, Download, CalendarDays } from "lucide-react";
import { toast } from "sonner";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { usePortfolio } from "@/lib/use-portfolio";
import { useI18n } from "@/lib/i18n/context";
import { ObligationDrawer } from "@/components/calendar/obligation-drawer";
import { ObligationRow } from "@/components/common/obligation-row";
import { CategoryBadge } from "@/components/common/category-badge";
import { DisclaimerBanner } from "@/components/common/disclaimer";
import { EmptyState } from "@/components/common/empty-state";
import { STATUS_META } from "@/components/common/meta";
import { obligationsToIcs, downloadIcs } from "@/lib/ics";
import { today } from "@/lib/date";
import type { Obligation, ObligationCategory } from "@/lib/data/types";

const ALL_CATEGORIES: ObligationCategory[] = [
  "CORPORATE_TAX",
  "VAT",
  "TRADE_LICENCE",
  "WPS_PAYROLL",
  "IMMIGRATION",
  "RELIEF",
];
const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

export default function CalendarPage() {
  const { t } = useI18n();
  const { scopeObligations, companiesById, activeId, companies } = usePortfolio();

  const [cursor, setCursor] = useState(() => startOfMonth(today()));
  const [cats, setCats] = useState<ObligationCategory[]>(ALL_CATEGORIES);
  const [selected, setSelected] = useState<Obligation | null>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);

  const filtered = useMemo(
    () => scopeObligations.filter((o) => cats.includes(o.category)),
    [scopeObligations, cats],
  );

  const byDay = useMemo(() => {
    const map = new Map<string, Obligation[]>();
    for (const o of filtered) {
      const key = format(parseISO(o.dueDate), "yyyy-MM-dd");
      const arr = map.get(key) ?? [];
      arr.push(o);
      map.set(key, arr);
    }
    return map;
  }, [filtered]);

  const days = useMemo(
    () =>
      eachDayOfInterval({
        start: startOfWeek(startOfMonth(cursor), { weekStartsOn: 0 }),
        end: endOfWeek(endOfMonth(cursor), { weekStartsOn: 0 }),
      }),
    [cursor],
  );

  const monthObligations = useMemo(
    () => filtered.filter((o) => isSameMonth(parseISO(o.dueDate), cursor)),
    [filtered, cursor],
  );

  const openObligation = (o: Obligation) => {
    setSelected(o);
    setDrawerOpen(true);
  };

  const toggleCat = (c: ObligationCategory) =>
    setCats((prev) => (prev.includes(c) ? prev.filter((x) => x !== c) : [...prev, c]));

  const handleExport = () => {
    const ics = obligationsToIcs(filtered, companiesById);
    downloadIcs(`wajib-${activeId ?? "all"}-${format(cursor, "yyyy-MM")}.ics`, ics);
    toast.success(`Exported ${filtered.filter((o) => o.status !== "DONE").length} deadlines to .ics`);
  };

  return (
    <div className="mx-auto max-w-6xl space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold tracking-tight">{t.nav.calendar}</h1>
          <p className="text-sm text-muted-foreground">
            {activeId ? companies.find((c) => c.id === activeId)?.legalName : t.common.allCompanies}
          </p>
        </div>
        <Button variant="outline" size="sm" className="gap-1.5" onClick={handleExport}>
          <Download className="h-4 w-4" />
          {t.common.export}
        </Button>
      </div>

      {/* Category filters */}
      <div className="flex flex-wrap items-center gap-2">
        {ALL_CATEGORIES.map((c) => {
          const active = cats.includes(c);
          return (
            <button
              key={c}
              onClick={() => toggleCat(c)}
              className={cn(
                "transition-opacity",
                active ? "opacity-100" : "opacity-35 grayscale hover:opacity-70",
              )}
            >
              <CategoryBadge category={c} />
            </button>
          );
        })}
      </div>

      <Card className="overflow-hidden">
        {/* Month nav */}
        <div className="flex items-center justify-between border-b px-4 py-3">
          <h2 className="nums text-sm font-semibold">{format(cursor, "MMMM yyyy")}</h2>
          <div className="flex items-center gap-1">
            <Button variant="ghost" size="sm" onClick={() => setCursor(startOfMonth(today()))}>
              Today
            </Button>
            <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => setCursor((c) => subMonths(c, 1))} aria-label="Previous month">
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => setCursor((c) => addMonths(c, 1))} aria-label="Next month">
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        </div>

        {/* Weekday header */}
        <div className="grid grid-cols-7 border-b bg-muted/30 text-center text-[11px] font-medium uppercase tracking-wide text-muted-foreground">
          {WEEKDAYS.map((w) => (
            <div key={w} className="py-2">
              {w}
            </div>
          ))}
        </div>

        {/* Day grid */}
        <div className="grid grid-cols-7">
          {days.map((day) => {
            const key = format(day, "yyyy-MM-dd");
            const items = byDay.get(key) ?? [];
            const inMonth = isSameMonth(day, cursor);
            const todayCell = isToday(day);
            return (
              <div
                key={key}
                className={cn(
                  "min-h-[92px] border-b border-r p-1.5 last:border-r-0 [&:nth-child(7n)]:border-r-0",
                  !inMonth && "bg-muted/20 text-muted-foreground/50",
                )}
              >
                <div className="mb-1 flex items-center justify-between px-0.5">
                  <span
                    className={cn(
                      "nums text-xs",
                      todayCell &&
                        "flex h-5 w-5 items-center justify-center rounded-full bg-primary text-[11px] font-semibold text-primary-foreground",
                    )}
                  >
                    {format(day, "d")}
                  </span>
                </div>
                <div className="space-y-1">
                  {items.slice(0, 3).map((o) => (
                    <button
                      key={o.id}
                      onClick={() => openObligation(o)}
                      className={cn(
                        "flex w-full items-center gap-1 rounded px-1 py-0.5 text-left text-[10px] font-medium leading-tight transition-opacity hover:opacity-80",
                        STATUS_META[o.status].tint,
                        STATUS_META[o.status].text,
                      )}
                    >
                      <span className={cn("h-1.5 w-1.5 shrink-0 rounded-full", STATUS_META[o.status].dot)} />
                      <span className="truncate">{o.title}</span>
                    </button>
                  ))}
                  {items.length > 3 && (
                    <button
                      onClick={() => openObligation(items[3])}
                      className="px-1 text-[10px] font-medium text-muted-foreground hover:text-foreground"
                    >
                      +{items.length - 3} more
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </Card>

      {/* This month list */}
      <Card>
        <div className="border-b px-4 py-3">
          <h2 className="text-sm font-semibold">{format(cursor, "MMMM")} — all deadlines</h2>
        </div>
        <div className="space-y-2 p-3">
          {monthObligations.length === 0 ? (
            <EmptyState
              icon={<CalendarDays className="h-5 w-5" />}
              title="No deadlines this month"
              description="Use the arrows above to browse other months."
              className="border-0"
            />
          ) : (
            monthObligations.map((o) => (
              <ObligationRow
                key={o.id}
                obligation={o}
                companyName={!activeId ? companiesById[o.companyId]?.legalName : undefined}
                showCompany={!activeId}
                onClick={() => openObligation(o)}
              />
            ))
          )}
        </div>
      </Card>

      <DisclaimerBanner />

      <ObligationDrawer
        obligation={selected}
        company={selected ? companiesById[selected.companyId] : undefined}
        open={drawerOpen}
        onOpenChange={setDrawerOpen}
      />
    </div>
  );
}
