/**
 * Mock AlertSender — pretends to deliver a WhatsApp/email alert and returns a
 * provider-style result after a short delay. No messages actually leave the app.
 */
import type { AlertResult } from "@/lib/data/types";
import type { AlertSender, AlertSendInput } from "./alert-sender";

const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export const mockSender: AlertSender = {
  async send({ alert, to }: AlertSendInput): Promise<AlertResult> {
    await delay(900);
    const recipient =
      to ?? (alert.channel === "WHATSAPP" ? "+971 50 123 4567" : "owner@example.ae");
    return {
      ok: true,
      channel: alert.channel,
      to: recipient,
      providerMessageId: `mock_${alert.channel.toLowerCase()}_${Math.random().toString(36).slice(2, 10)}`,
      sentAt: new Date().toISOString(),
    };
  },
};
