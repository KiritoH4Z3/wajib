/** Alert scheduling — reminders fire at fixed offsets before each deadline. */
import { subDays, parseISO } from "date-fns";
import type { AlertChannel, AlertEvent, Obligation } from "@/lib/data/types";

export const ALERT_OFFSETS = [90, 60, 30, 7, 1] as const;
export const ALERT_CHANNELS: AlertChannel[] = ["WHATSAPP", "EMAIL"];

/** Build the full 90/60/30/7/1-day schedule across both channels for one obligation. */
export function buildAlertSchedule(obligation: Obligation, today: Date): AlertEvent[] {
  const due = parseISO(obligation.dueDate);
  const events: AlertEvent[] = [];
  for (const offset of ALERT_OFFSETS) {
    const scheduledFor = subDays(due, offset);
    for (const channel of ALERT_CHANNELS) {
      const isDone = obligation.status === "DONE";
      events.push({
        id: `${obligation.id}:${offset}:${channel}`,
        obligationId: obligation.id,
        companyId: obligation.companyId,
        channel,
        offsetDays: offset,
        scheduledFor: scheduledFor.toISOString(),
        status: isDone ? "SKIPPED" : scheduledFor.getTime() < today.getTime() ? "SENT" : "SCHEDULED",
      });
    }
  }
  return events;
}

export function offsetLabel(offsetDays: number): string {
  if (offsetDays === 1) return "1 day before";
  if (offsetDays === 7) return "1 week before";
  return `${offsetDays} days before`;
}
