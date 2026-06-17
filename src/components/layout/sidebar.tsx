"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  CalendarDays,
  BellRing,
  Building2,
  PlusCircle,
  Settings,
  Palette,
  ShieldCheck,
  type LucideIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useI18n } from "@/lib/i18n/context";
import type { Dictionary } from "@/lib/i18n";

type NavKey = keyof Dictionary["nav"];

const NAV: { href: string; key: NavKey; Icon: LucideIcon }[] = [
  { href: "/dashboard", key: "dashboard", Icon: LayoutDashboard },
  { href: "/calendar", key: "calendar", Icon: CalendarDays },
  { href: "/alerts", key: "alerts", Icon: BellRing },
  { href: "/firm", key: "firm", Icon: Building2 },
  { href: "/onboarding", key: "onboarding", Icon: PlusCircle },
  { href: "/settings", key: "settings", Icon: Settings },
  { href: "/design", key: "design", Icon: Palette },
];

export function Brand() {
  const { t } = useI18n();
  return (
    <Link href="/dashboard" className="flex items-center gap-2.5 px-2 py-1">
      <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-sm">
        <ShieldCheck className="h-5 w-5" />
      </span>
      <div className="leading-tight">
        <div className="text-sm font-semibold tracking-tight">{t.app.name}</div>
        <div className="text-[10px] text-muted-foreground">{t.app.tagline}</div>
      </div>
    </Link>
  );
}

export function NavLinks({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();
  const { t } = useI18n();
  return (
    <nav className="flex flex-col gap-0.5">
      {NAV.map(({ href, key, Icon }) => {
        const active = pathname === href || pathname.startsWith(href + "/");
        const isUtility = key === "design";
        return (
          <Link
            key={href}
            href={href}
            onClick={onNavigate}
            className={cn(
              "flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
              active
                ? "bg-accent text-accent-foreground"
                : "text-muted-foreground hover:bg-muted hover:text-foreground",
              isUtility && "mt-2 border-t pt-3",
            )}
          >
            <Icon className="h-4 w-4 shrink-0" />
            {t.nav[key]}
          </Link>
        );
      })}
    </nav>
  );
}

export function Sidebar() {
  return (
    <aside className="hidden w-60 shrink-0 flex-col border-r bg-sidebar md:flex">
      <div className="flex h-16 items-center border-b px-3">
        <Brand />
      </div>
      <div className="flex-1 overflow-y-auto p-3">
        <NavLinks />
      </div>
      <div className="border-t p-3 text-[10px] leading-relaxed text-muted-foreground">
        Prototype · seed data · figures indicative
      </div>
    </aside>
  );
}
