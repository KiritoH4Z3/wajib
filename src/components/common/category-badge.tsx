"use client";

import { cn } from "@/lib/utils";
import { useI18n } from "@/lib/i18n/context";
import { CATEGORY_META } from "./meta";
import type { ObligationCategory } from "@/lib/data/types";

export function CategoryBadge({
  category,
  withLabel = true,
  className,
}: {
  category: ObligationCategory;
  withLabel?: boolean;
  className?: string;
}) {
  const { t } = useI18n();
  const { Icon, text, tint } = CATEGORY_META[category];
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-md px-2 py-1 text-xs font-medium",
        tint,
        text,
        className,
      )}
    >
      <Icon className="h-3.5 w-3.5" />
      {withLabel && t.category[category]}
    </span>
  );
}

export function CategoryIconBubble({
  category,
  className,
}: {
  category: ObligationCategory;
  className?: string;
}) {
  const { Icon, text, tint } = CATEGORY_META[category];
  return (
    <span
      className={cn(
        "inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg",
        tint,
        text,
        className,
      )}
    >
      <Icon className="h-5 w-5" />
    </span>
  );
}
