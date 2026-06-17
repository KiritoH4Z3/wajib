"use client";

import { Languages } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useI18n } from "@/lib/i18n/context";

export function LocaleToggle() {
  const { locale, toggleLocale } = useI18n();
  return (
    <Button variant="ghost" size="sm" onClick={toggleLocale} className="gap-1.5" aria-label="Toggle language">
      <Languages className="h-4 w-4" />
      <span className="hidden sm:inline">{locale === "en" ? "العربية" : "English"}</span>
    </Button>
  );
}
