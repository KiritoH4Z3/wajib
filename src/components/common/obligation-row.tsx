"use client";

import { ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { CategoryIconBubble } from "./category-badge";
import { StatusPill } from "./status-pill";
import { formatAED, formatDate, daysRemainingLabel } from "@/lib/format";
import type { Obligation } from "@/lib/data/types";

export function ObligationRow({
  obligation,
  companyName,
  onClick,
  showCompany = true,
  className,
}: {
  obligation: Obligation;
  companyName?: string;
  onClick?: () => void;
  showCompany?: boolean;
  className?: string;
}) {
  const o = obligation;
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "group flex w-full items-center gap-3 rounded-lg border bg-card px-3 py-2.5 text-left transition-colors hover:bg-accent/40",
        className,
      )}
    >
      <CategoryIconBubble category={o.category} />
      <div className="min-w-0 flex-1">
        <div className="truncate text-sm font-medium">{o.title}</div>
        <div className="mt-0.5 flex items-center gap-1.5 text-xs text-muted-foreground">
          {showCompany && companyName && (
            <>
              <span className="truncate">{companyName}</span>
              <span aria-hidden>·</span>
            </>
          )}
          <span className="nums">{formatDate(o.dueDate)}</span>
        </div>
      </div>
      <div className="hidden shrink-0 text-right sm:block">
        {o.estimatedFineAED > 0 && (
          <div className="nums text-sm font-semibold">{formatAED(o.estimatedFineAED)}</div>
        )}
        <div className="nums text-xs text-muted-foreground">
          {daysRemainingLabel(o.daysRemaining)}
        </div>
      </div>
      <StatusPill status={o.status} />
      {onClick && (
        <ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground/50 transition-transform group-hover:translate-x-0.5" />
      )}
    </button>
  );
}
