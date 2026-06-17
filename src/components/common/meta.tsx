/** Shared display metadata — colours and icons for statuses and categories. */
import {
  Landmark,
  ReceiptText,
  BadgeCheck,
  Wallet,
  IdCard,
  PiggyBank,
  type LucideIcon,
} from "lucide-react";
import type { ObligationCategory, ObligationStatus } from "@/lib/data/types";

export interface StatusVisual {
  /** tailwind text colour for the value/icon */
  text: string;
  /** tailwind background tint for pills/badges */
  tint: string;
  /** solid dot colour */
  dot: string;
  /** solid colour (for charts / bars) */
  solid: string;
}

export const STATUS_META: Record<ObligationStatus, StatusVisual> = {
  COMPLIANT: { text: "text-success", tint: "bg-success/10", dot: "bg-success", solid: "hsl(var(--success))" },
  DUE_SOON: { text: "text-warning", tint: "bg-warning/10", dot: "bg-warning", solid: "hsl(var(--warning))" },
  OVERDUE: { text: "text-danger", tint: "bg-danger/10", dot: "bg-danger", solid: "hsl(var(--danger))" },
  DONE: { text: "text-muted-foreground", tint: "bg-muted", dot: "bg-muted-foreground", solid: "hsl(var(--muted-foreground))" },
};

export interface CategoryVisual {
  Icon: LucideIcon;
  text: string;
  tint: string;
}

export const CATEGORY_META: Record<ObligationCategory, CategoryVisual> = {
  CORPORATE_TAX: { Icon: Landmark, text: "text-chart-1", tint: "bg-chart-1/10" },
  VAT: { Icon: ReceiptText, text: "text-chart-2", tint: "bg-chart-2/10" },
  TRADE_LICENCE: { Icon: BadgeCheck, text: "text-chart-3", tint: "bg-chart-3/10" },
  WPS_PAYROLL: { Icon: Wallet, text: "text-chart-4", tint: "bg-chart-4/10" },
  IMMIGRATION: { Icon: IdCard, text: "text-chart-5", tint: "bg-chart-5/10" },
  RELIEF: { Icon: PiggyBank, text: "text-gold", tint: "bg-gold/10" },
};
