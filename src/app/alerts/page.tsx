"use client";

import { useMemo, useState } from "react";
import { format, parseISO } from "date-fns";
import { Send, BellRing, MessageCircle, Mail } from "lucide-react";
import { toast } from "sonner";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { usePortfolio } from "@/lib/use-portfolio";
import { useI18n } from "@/lib/i18n/context";
import { CategoryIconBubble } from "@/components/common/category-badge";
import { StatusPill } from "@/components/common/status-pill";
import { DisclaimerBanner } from "@/components/common/disclaimer";
import { EmptyState } from "@/components/common/empty-state";
import { PhoneMockup, WhatsAppBubble, EmailPreview } from "@/components/alerts/previews";
import { ALERT_OFFSETS, buildAlertSchedule, offsetLabel } from "@/lib/alerts/schedule";
import { whatsappMessage, emailMessage } from "@/lib/alerts/templates";
import { mockSender } from "@/lib/alerts/mock-sender";
import { today } from "@/lib/date";
import { formatDate } from "@/lib/format";

export default function AlertsPage() {
  const { t } = useI18n();
  const { scopeObligations, companiesById } = usePortfolio();

  const upcoming = useMemo(
    () => scopeObligations.filter((o) => o.status !== "DONE" && o.estimatedFineAED >= 0).slice(0, 12),
    [scopeObligations],
  );

  const [selectedId, setSelectedId] = useState<string | null>(upcoming[0]?.id ?? null);
  const [offset, setOffset] = useState<number>(7);
  const [sending, setSending] = useState(false);

  const selected = upcoming.find((o) => o.id === selectedId) ?? upcoming[0] ?? null;
  const company = selected ? companiesById[selected.companyId] : undefined;

  const schedule = useMemo(
    () => (selected ? buildAlertSchedule(selected, today()) : []),
    [selected],
  );

  const handleSendTest = async () => {
    if (!selected || !company) return;
    setSending(true);
    const wa = schedule.find((e) => e.channel === "WHATSAPP" && e.offsetDays === offset) ?? schedule[0];
    const em = schedule.find((e) => e.channel === "EMAIL" && e.offsetDays === offset) ?? schedule[1];
    try {
      const [r1, r2] = await Promise.all([
        mockSender.send({ alert: wa, company, obligation: selected }),
        mockSender.send({ alert: em, company, obligation: selected }),
      ]);
      toast.success("Test alerts sent", { description: `WhatsApp → ${r1.to} · Email → ${r2.to}` });
    } finally {
      setSending(false);
    }
  };

  if (!selected) {
    return (
      <div className="mx-auto max-w-6xl space-y-5">
        <h1 className="text-xl font-semibold tracking-tight">{t.alerts.title}</h1>
        <EmptyState icon={<BellRing className="h-5 w-5" />} title="No upcoming deadlines to alert on" />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl space-y-5">
      <div>
        <h1 className="text-xl font-semibold tracking-tight">{t.alerts.title}</h1>
        <p className="text-sm text-muted-foreground">{t.alerts.scheduleSub}</p>
      </div>

      <div className="grid gap-5 lg:grid-cols-5">
        {/* Obligation picker */}
        <Card className="lg:col-span-2">
          <div className="border-b px-4 py-3">
            <h2 className="text-sm font-semibold">Upcoming deadlines</h2>
          </div>
          <div className="max-h-[520px] space-y-1 overflow-y-auto p-2">
            {upcoming.map((o) => (
              <button
                key={o.id}
                onClick={() => setSelectedId(o.id)}
                className={cn(
                  "flex w-full items-center gap-3 rounded-lg border px-3 py-2 text-left transition-colors",
                  o.id === selected.id ? "border-primary/40 bg-accent" : "bg-card hover:bg-accent/40",
                )}
              >
                <CategoryIconBubble category={o.category} />
                <div className="min-w-0 flex-1">
                  <div className="truncate text-sm font-medium">{o.title}</div>
                  <div className="truncate text-xs text-muted-foreground">
                    {companiesById[o.companyId]?.legalName} · <span className="nums">{formatDate(o.dueDate)}</span>
                  </div>
                </div>
                <StatusPill status={o.status} />
              </button>
            ))}
          </div>
        </Card>

        {/* Schedule + previews */}
        <div className="space-y-5 lg:col-span-3">
          <Card>
            <div className="flex items-center justify-between border-b px-4 py-3">
              <h2 className="text-sm font-semibold">{t.alerts.schedule}</h2>
              <Button size="sm" className="gap-1.5" onClick={handleSendTest} disabled={sending}>
                <Send className="h-4 w-4" />
                {sending ? "Sending…" : t.common.sendTest}
              </Button>
            </div>
            <div className="grid grid-cols-[auto_1fr_1fr] gap-px bg-border text-sm">
              <div className="bg-card px-3 py-2 text-xs font-medium text-muted-foreground">When</div>
              <div className="flex items-center gap-1.5 bg-card px-3 py-2 text-xs font-medium text-muted-foreground">
                <MessageCircle className="h-3.5 w-3.5" /> {t.alerts.whatsapp}
              </div>
              <div className="flex items-center gap-1.5 bg-card px-3 py-2 text-xs font-medium text-muted-foreground">
                <Mail className="h-3.5 w-3.5" /> {t.alerts.email}
              </div>
              {ALERT_OFFSETS.map((off) => {
                const wa = schedule.find((e) => e.channel === "WHATSAPP" && e.offsetDays === off);
                const em = schedule.find((e) => e.channel === "EMAIL" && e.offsetDays === off);
                const cell = (status?: string, dateIso?: string) => (
                  <div className="bg-card px-3 py-2">
                    <div className="nums text-xs">{dateIso ? format(parseISO(dateIso), "d MMM yyyy") : "—"}</div>
                    <span
                      className={cn(
                        "mt-0.5 inline-block rounded px-1.5 py-0.5 text-[10px] font-medium",
                        status === "SENT"
                          ? "bg-success/10 text-success"
                          : status === "SCHEDULED"
                            ? "bg-warning/10 text-warning"
                            : "bg-muted text-muted-foreground",
                      )}
                    >
                      {status?.toLowerCase()}
                    </span>
                  </div>
                );
                return (
                  <button
                    key={off}
                    onClick={() => setOffset(off)}
                    className={cn(
                      "contents",
                    )}
                  >
                    <div
                      className={cn(
                        "cursor-pointer bg-card px-3 py-2 text-xs font-medium",
                        offset === off && "bg-accent",
                      )}
                    >
                      {offsetLabel(off)}
                    </div>
                    {cell(wa?.status, wa?.scheduledFor)}
                    {cell(em?.status, em?.scheduledFor)}
                  </button>
                );
              })}
            </div>
            <div className="border-t px-4 py-2 text-xs text-muted-foreground">
              Previewing the <span className="font-medium text-foreground">{offsetLabel(offset)}</span> reminder. Click a row to change.
            </div>
          </Card>

          <div className="grid gap-5 sm:grid-cols-2">
            <PhoneMockup>
              <WhatsAppBubble
                text={whatsappMessage(company!, selected, offset)}
                time={format(today(), "HH:mm")}
              />
            </PhoneMockup>
            <EmailPreview
              to="owner@example.ae"
              subject={emailMessage(company!, selected, offset).subject}
              body={emailMessage(company!, selected, offset).body}
            />
          </div>
        </div>
      </div>

      <DisclaimerBanner />
    </div>
  );
}
