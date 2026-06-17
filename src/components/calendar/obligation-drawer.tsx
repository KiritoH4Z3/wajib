"use client";

import { toast } from "sonner";
import { CheckCircle2, Clock, ExternalLink, BookOpen, CalendarClock } from "lucide-react";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { CategoryBadge } from "@/components/common/category-badge";
import { StatusPill } from "@/components/common/status-pill";
import { formatAED, formatDate, daysRemainingLabel } from "@/lib/format";
import { useStore } from "@/lib/data/store";
import { useI18n } from "@/lib/i18n/context";
import type { Company, Obligation } from "@/lib/data/types";

export function ObligationDrawer({
  obligation,
  company,
  open,
  onOpenChange,
}: {
  obligation: Obligation | null;
  company?: Company;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const { t } = useI18n();
  const doneIds = useStore((s) => s.doneIds);
  const snoozedIds = useStore((s) => s.snoozedIds);
  const markDone = useStore((s) => s.markDone);
  const unmarkDone = useStore((s) => s.unmarkDone);
  const toggleSnooze = useStore((s) => s.toggleSnooze);

  const isDone = obligation ? doneIds.includes(obligation.id) : false;
  const isSnoozed = obligation ? snoozedIds.includes(obligation.id) : false;
  const displayStatus = isDone ? "DONE" : obligation?.status ?? "COMPLIANT";

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="right" className="w-full overflow-y-auto sm:max-w-md">
        {obligation && (
          <>
            <SheetHeader className="space-y-3 text-left">
              <div className="flex items-center gap-2">
                <CategoryBadge category={obligation.category} />
                <StatusPill status={displayStatus} />
              </div>
              <SheetTitle className="text-lg leading-tight">{obligation.title}</SheetTitle>
              {company && (
                <p className="text-sm text-muted-foreground">{company.legalName}</p>
              )}
            </SheetHeader>

            <div className="mt-6 space-y-5">
              <div className="grid grid-cols-2 gap-4 rounded-lg border bg-muted/30 p-4">
                <div>
                  <div className="text-xs text-muted-foreground">{t.common.dueDate}</div>
                  <div className="nums mt-0.5 text-sm font-semibold">{formatDate(obligation.dueDate)}</div>
                  <div className="nums text-xs text-muted-foreground">
                    {daysRemainingLabel(obligation.daysRemaining)}
                  </div>
                </div>
                <div>
                  <div className="text-xs text-muted-foreground">{t.common.fineAtRisk}</div>
                  <div className="nums mt-0.5 text-sm font-semibold">
                    {obligation.estimatedFineAED > 0 ? formatAED(obligation.estimatedFineAED) : "—"}
                  </div>
                  <div className="text-[11px] leading-tight text-muted-foreground">
                    {obligation.fineBasis}
                  </div>
                </div>
              </div>

              <div>
                <div className="mb-1 flex items-center gap-1.5 text-xs font-medium uppercase tracking-wide text-muted-foreground">
                  <BookOpen className="h-3.5 w-3.5" /> {t.common.whatToDo}
                </div>
                <p className="text-sm leading-relaxed">{obligation.plainEnglish}</p>
              </div>

              <Separator />

              <div className="space-y-1 text-xs text-muted-foreground">
                <div className="flex items-start justify-between gap-3">
                  <span>{t.common.source}</span>
                  <a
                    href={obligation.sourceUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-right font-medium text-primary hover:underline"
                  >
                    {obligation.sourceRef}
                    <ExternalLink className="h-3 w-3 shrink-0" />
                  </a>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <span>Effective from</span>
                  <span className="nums">{formatDate(obligation.effectiveFrom)}</span>
                </div>
              </div>

              <div className="flex flex-col gap-2 pt-2 sm:flex-row">
                <Button
                  className="flex-1 gap-1.5"
                  variant={isDone ? "outline" : "default"}
                  onClick={() => {
                    if (isDone) {
                      unmarkDone(obligation.id);
                      toast(`${obligation.title} reopened`);
                    } else {
                      markDone(obligation.id);
                      toast.success(`${obligation.title} — ${t.common.markedDone.toLowerCase()}`);
                    }
                  }}
                >
                  <CheckCircle2 className="h-4 w-4" />
                  {isDone ? t.common.markedDone : t.common.markDone}
                </Button>
                <Button
                  variant={isSnoozed ? "secondary" : "outline"}
                  className="flex-1 gap-1.5"
                  onClick={() => {
                    toggleSnooze(obligation.id);
                    toast(isSnoozed ? "Snooze cleared" : t.common.snooze);
                  }}
                >
                  {isSnoozed ? <CalendarClock className="h-4 w-4" /> : <Clock className="h-4 w-4" />}
                  {t.common.snooze}
                </Button>
              </div>
            </div>
          </>
        )}
      </SheetContent>
    </Sheet>
  );
}
