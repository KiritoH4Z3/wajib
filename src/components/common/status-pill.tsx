"use client";

import { cn } from "@/lib/utils";
import { useI18n } from "@/lib/i18n/context";
import { STATUS_META } from "./meta";
import type { ObligationStatus } from "@/lib/data/types";

export function StatusPill({
  status,
  className,
}: {
  status: ObligationStatus;
  className?: string;
}) {
  const { t } = useI18n();
  const m = STATUS_META[status];
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium",
        m.tint,
        m.text,
        className,
      )}
    >
      <span className={cn("h-1.5 w-1.5 rounded-full", m.dot)} />
      {t.status[status]}
    </span>
  );
}
