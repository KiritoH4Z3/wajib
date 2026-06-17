/**
 * Alert delivery contract.
 * Mock implementation now (mock-sender.ts); a real WhatsApp BSP / email provider
 * drops in later by implementing this same interface.
 */
import type { AlertEvent, AlertResult, Company, Obligation } from "@/lib/data/types";

export interface AlertSendInput {
  alert: AlertEvent;
  company: Company;
  obligation: Obligation;
  to?: string; // phone or email; defaults to a demo recipient
}

export interface AlertSender {
  send(input: AlertSendInput): Promise<AlertResult>;
}
