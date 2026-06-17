/** Approved-style WhatsApp & email message templates for compliance reminders. */
import { formatAED, formatDate } from "@/lib/format";
import type { Company, Obligation } from "@/lib/data/types";

function urgencyEmoji(offsetDays: number): string {
  if (offsetDays <= 7) return "🔴";
  if (offsetDays <= 30) return "🟠";
  return "🟢";
}

function offsetPhrase(offsetDays: number): string {
  if (offsetDays === 1) return "tomorrow";
  if (offsetDays === 7) return "in 1 week";
  return `in ${offsetDays} days`;
}

export function whatsappMessage(
  company: Company,
  obligation: Obligation,
  offsetDays: number,
): string {
  const fine =
    obligation.estimatedFineAED > 0
      ? `Estimated exposure if missed: *${formatAED(obligation.estimatedFineAED)}*.\n`
      : "";
  return (
    `*Wajib · ${company.legalName}*\n` +
    `${urgencyEmoji(offsetDays)} Your *${obligation.title}* is due *${formatDate(obligation.dueDate)}* (${offsetPhrase(offsetDays)}).\n` +
    fine +
    `✅ ${obligation.plainEnglish}\n` +
    `Reply *DONE* once completed, or *SNOOZE* to defer this reminder.`
  );
}

export interface EmailMessage {
  subject: string;
  body: string;
}

export function emailMessage(
  company: Company,
  obligation: Obligation,
  offsetDays: number,
): EmailMessage {
  const fineLine =
    obligation.estimatedFineAED > 0
      ? `  • Estimated fine if missed: ${formatAED(obligation.estimatedFineAED)}\n`
      : "  • No direct fine — but acting protects your relief/standing\n";
  return {
    subject: `Action needed: ${obligation.title} due ${formatDate(obligation.dueDate)} — ${company.legalName}`,
    body:
      `Hi ${company.legalName} team,\n\n` +
      `This is a reminder from Wajib that a compliance obligation is approaching (${offsetPhrase(offsetDays)}):\n\n` +
      `  • Obligation: ${obligation.title}\n` +
      `  • Due date:   ${formatDate(obligation.dueDate)}\n` +
      fineLine +
      `\nWhat to do:\n${obligation.plainEnglish}\n\n` +
      `Source: ${obligation.sourceRef}\n\n` +
      `— Wajib\n` +
      `Informational only — not tax or legal advice. Figures are indicative.`,
  };
}
