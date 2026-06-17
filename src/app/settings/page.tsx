"use client";

import { useState } from "react";
import { MessageCircle, Mail, Smartphone, RotateCcw, ShieldCheck, Globe } from "lucide-react";
import { toast } from "sonner";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { cn } from "@/lib/utils";
import { useStore } from "@/lib/data/store";
import { useI18n } from "@/lib/i18n/context";
import { DisclaimerBanner } from "@/components/common/disclaimer";
import { RULES_VERSION } from "@/lib/rules/uae-compliance-rules";
import { ALERT_OFFSETS, offsetLabel } from "@/lib/alerts/schedule";

function Toggle({ checked, onChange }: { checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className={cn(
        "relative h-6 w-11 rounded-full transition-colors",
        checked ? "bg-primary" : "bg-muted-foreground/30",
      )}
    >
      <span
        className={cn(
          "absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform",
          checked ? "left-0.5 translate-x-5" : "left-0.5",
        )}
      />
    </button>
  );
}

export default function SettingsPage() {
  const { t, locale, setLocale } = useI18n();
  const companies = useStore((s) => s.companies);
  const resetDemo = useStore((s) => s.resetDemo);

  const [channels, setChannels] = useState({ whatsapp: true, email: true, sms: false });

  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <div>
        <h1 className="text-xl font-semibold tracking-tight">{t.nav.settings}</h1>
        <p className="text-sm text-muted-foreground">Profile, notifications and demo controls.</p>
      </div>

      {/* Profile */}
      <Card className="space-y-4 p-5">
        <h2 className="text-sm font-semibold">Profile</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label htmlFor="name">Full name</Label>
            <Input id="name" defaultValue="Abdullah Al Mansoori" />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="email">Email</Label>
            <Input id="email" type="email" defaultValue="owner@example.ae" />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="phone">WhatsApp number</Label>
            <Input id="phone" defaultValue="+971 50 123 4567" />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="firm">Firm / company</Label>
            <Input id="firm" defaultValue="Mansoori Advisory" />
          </div>
        </div>
        <p className="text-xs text-muted-foreground">Stub only — not persisted in the prototype.</p>
      </Card>

      {/* Notifications */}
      <Card className="space-y-4 p-5">
        <h2 className="text-sm font-semibold">Notification channels</h2>
        <div className="space-y-3">
          {[
            { key: "whatsapp" as const, Icon: MessageCircle, label: "WhatsApp", desc: "Reminders to the registered number" },
            { key: "email" as const, Icon: Mail, label: "Email", desc: "Reminders to the registered inbox" },
            { key: "sms" as const, Icon: Smartphone, label: "SMS", desc: "Coming soon" },
          ].map(({ key, Icon, label, desc }) => (
            <div key={key} className="flex items-center justify-between gap-3 rounded-lg border p-3">
              <div className="flex items-center gap-3">
                <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-muted text-muted-foreground">
                  <Icon className="h-4 w-4" />
                </span>
                <div>
                  <div className="text-sm font-medium">{label}</div>
                  <div className="text-xs text-muted-foreground">{desc}</div>
                </div>
              </div>
              <Toggle checked={channels[key]} onChange={(v) => setChannels((c) => ({ ...c, [key]: v }))} />
            </div>
          ))}
        </div>
        <Separator />
        <div>
          <div className="mb-2 text-xs font-medium uppercase tracking-wide text-muted-foreground">Reminder schedule</div>
          <div className="flex flex-wrap gap-2">
            {ALERT_OFFSETS.map((o) => (
              <span key={o} className="rounded-md bg-accent px-2 py-1 text-xs font-medium text-accent-foreground">
                {offsetLabel(o)}
              </span>
            ))}
          </div>
        </div>
      </Card>

      {/* Language */}
      <Card className="flex items-center justify-between gap-3 p-5">
        <div className="flex items-center gap-3">
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-muted text-muted-foreground">
            <Globe className="h-4 w-4" />
          </span>
          <div>
            <div className="text-sm font-medium">Language</div>
            <div className="text-xs text-muted-foreground">English default · Arabic (RTL) preview</div>
          </div>
        </div>
        <div className="flex gap-1 rounded-lg border p-0.5">
          {(["en", "ar"] as const).map((l) => (
            <button
              key={l}
              onClick={() => setLocale(l)}
              className={cn(
                "rounded-md px-3 py-1 text-sm font-medium transition-colors",
                locale === l ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground",
              )}
            >
              {l === "en" ? "English" : "العربية"}
            </button>
          ))}
        </div>
      </Card>

      {/* Data + about */}
      <Card className="space-y-4 p-5">
        <h2 className="text-sm font-semibold">Demo data</h2>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="text-sm text-muted-foreground">
            <span className="nums font-medium text-foreground">{companies.length}</span> companies loaded · rules config{" "}
            <span className="nums font-medium text-foreground">v{RULES_VERSION}</span>
          </div>
          <Button
            variant="outline"
            size="sm"
            className="gap-1.5"
            onClick={() => {
              resetDemo();
              toast.success("Demo data reset to seed");
            }}
          >
            <RotateCcw className="h-4 w-4" />
            {t.common.reset}
          </Button>
        </div>
        <div className="flex items-start gap-2 rounded-lg bg-muted/40 p-3 text-xs text-muted-foreground">
          <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
          <span>
            Rules are sourced from the UAE FTA, MoHRE and ICP/GDRFA and versioned in code. Figures are
            indicative.
          </span>
        </div>
      </Card>

      <DisclaimerBanner />
    </div>
  );
}
