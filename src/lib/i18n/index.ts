import { en, type Dictionary } from "./en";
import { ar } from "./ar";

export type Locale = "en" | "ar";

export const dictionaries: Record<Locale, Dictionary> = { en, ar };

export const isRtl = (locale: Locale): boolean => locale === "ar";

export type { Dictionary };
export { en, ar };
