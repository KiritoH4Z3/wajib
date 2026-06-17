"use client";

import { Check, ChevronsUpDown } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";
import { useI18n } from "@/lib/i18n/context";
import { useStore } from "@/lib/data/store";

export function CompanySwitcher() {
  const { t } = useI18n();
  const companies = useStore((s) => s.companies);
  const activeId = useStore((s) => s.activeCompanyId);
  const setActive = useStore((s) => s.setActiveCompany);
  const active = companies.find((c) => c.id === activeId);

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button className="flex h-9 items-center gap-2 rounded-lg border bg-card px-3 text-sm font-medium shadow-card transition-colors hover:bg-accent">
          <span className={cn("h-2 w-2 rounded-full bg-current", active?.accent ?? "text-primary")} />
          <span className="max-w-[10rem] truncate">{active ? active.legalName : t.common.allCompanies}</span>
          <ChevronsUpDown className="h-3.5 w-3.5 text-muted-foreground" />
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" className="w-64">
        <DropdownMenuItem onClick={() => setActive(null)} className="gap-2">
          <span className="h-2 w-2 rounded-full bg-primary" />
          <span className="flex-1">{t.common.allCompanies}</span>
          {!activeId && <Check className="h-4 w-4" />}
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        {companies.map((c) => (
          <DropdownMenuItem key={c.id} onClick={() => setActive(c.id)} className="gap-2">
            <span className={cn("h-2 w-2 rounded-full bg-current", c.accent)} />
            <span className="flex-1 truncate">{c.legalName}</span>
            {activeId === c.id && <Check className="h-4 w-4" />}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
