"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Menu, PlusCircle, Building2 } from "lucide-react";
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useI18n } from "@/lib/i18n/context";
import { useStore } from "@/lib/data/store";
import { Brand, NavLinks } from "./sidebar";
import { CompanySwitcher } from "./company-switcher";
import { LocaleToggle } from "./locale-toggle";

function FirmModeToggle() {
  const { t } = useI18n();
  const firmMode = useStore((s) => s.firmMode);
  const toggle = useStore((s) => s.toggleFirmMode);
  const router = useRouter();
  return (
    <button
      onClick={() => {
        toggle();
        router.push(firmMode ? "/dashboard" : "/firm");
      }}
      className={cn(
        "flex h-9 items-center gap-2 rounded-lg border px-3 text-sm font-medium transition-colors",
        firmMode ? "border-primary/40 bg-primary/10 text-primary" : "bg-card hover:bg-accent",
      )}
      aria-pressed={firmMode}
    >
      <Building2 className="h-4 w-4" />
      <span className="hidden sm:inline">{t.nav.firm}</span>
      <span className={cn("h-2 w-2 rounded-full", firmMode ? "bg-primary" : "bg-muted-foreground/40")} />
    </button>
  );
}

export function Topbar() {
  const { t } = useI18n();
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center gap-3 border-b bg-background/80 px-4 backdrop-blur">
      <Sheet open={open} onOpenChange={setOpen}>
        <SheetTrigger asChild>
          <Button variant="ghost" size="icon" className="md:hidden" aria-label="Open menu">
            <Menu className="h-5 w-5" />
          </Button>
        </SheetTrigger>
        <SheetContent side="left" className="w-64 p-0">
          <SheetTitle className="sr-only">Navigation</SheetTitle>
          <div className="flex h-16 items-center border-b px-3">
            <Brand />
          </div>
          <div className="p-3">
            <NavLinks onNavigate={() => setOpen(false)} />
          </div>
        </SheetContent>
      </Sheet>

      <CompanySwitcher />

      <div className="ml-auto flex items-center gap-2">
        <FirmModeToggle />
        <LocaleToggle />
        <Button asChild size="sm" className="gap-1.5">
          <Link href="/onboarding">
            <PlusCircle className="h-4 w-4" />
            <span className="hidden sm:inline">{t.common.addCompany}</span>
          </Link>
        </Button>
      </div>
    </header>
  );
}
