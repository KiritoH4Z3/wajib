"use client";

/**
 * App state store.
 *
 * `DataStore` is the swap-ready persistence contract (in-memory / localStorage
 * now, Supabase or another backend later). The concrete implementation here is a
 * Zustand store with `persist` → localStorage, plus the small amount of UI state
 * the prototype needs. Marked-done / snoozed obligations are kept as string
 * arrays (JSON-serialisable) and converted to Sets for the engine.
 */
import { create } from "zustand";
import { persist, createJSONStorage, type StateStorage } from "zustand/middleware";
import type { Company, Locale } from "./types";
import type { EngineState } from "@/lib/rules/engine";
import { SEED_COMPANIES } from "./seed";

/** Persistence contract — implement against Supabase/Postgres later. */
export interface DataStore {
  listCompanies(): Company[];
  getCompany(id: string): Company | undefined;
  addCompany(company: Company): void;
  removeCompany(id: string): void;
  resetDemo(): void;
}

interface WajibState extends DataStore {
  companies: Company[];
  doneIds: string[];
  snoozedIds: string[];
  locale: Locale;
  firmMode: boolean;
  activeCompanyId: string | null; // null ⇒ "all companies" (portfolio) view

  // obligation actions
  markDone(id: string): void;
  unmarkDone(id: string): void;
  toggleSnooze(id: string): void;

  // ui actions
  setLocale(locale: Locale): void;
  toggleFirmMode(): void;
  setActiveCompany(id: string | null): void;
}

const noopStorage: StateStorage = {
  getItem: () => null,
  setItem: () => {},
  removeItem: () => {},
};

export const useStore = create<WajibState>()(
  persist(
    (set, get) => ({
      companies: SEED_COMPANIES,
      doneIds: [],
      snoozedIds: [],
      locale: "en",
      firmMode: false,
      activeCompanyId: null,

      // DataStore contract
      listCompanies: () => get().companies,
      getCompany: (id) => get().companies.find((c) => c.id === id),
      addCompany: (company) => set((s) => ({ companies: [...s.companies, company] })),
      removeCompany: (id) =>
        set((s) => ({
          companies: s.companies.filter((c) => c.id !== id),
          activeCompanyId: s.activeCompanyId === id ? null : s.activeCompanyId,
        })),
      resetDemo: () =>
        set({
          companies: SEED_COMPANIES,
          doneIds: [],
          snoozedIds: [],
          activeCompanyId: null,
          firmMode: false,
        }),

      // obligation actions
      markDone: (id) =>
        set((s) => ({
          doneIds: s.doneIds.includes(id) ? s.doneIds : [...s.doneIds, id],
          snoozedIds: s.snoozedIds.filter((x) => x !== id),
        })),
      unmarkDone: (id) => set((s) => ({ doneIds: s.doneIds.filter((x) => x !== id) })),
      toggleSnooze: (id) =>
        set((s) => ({
          snoozedIds: s.snoozedIds.includes(id)
            ? s.snoozedIds.filter((x) => x !== id)
            : [...s.snoozedIds, id],
        })),

      // ui actions
      setLocale: (locale) => set({ locale }),
      toggleFirmMode: () => set((s) => ({ firmMode: !s.firmMode })),
      setActiveCompany: (id) => set({ activeCompanyId: id }),
    }),
    {
      name: "wajib-store",
      version: 1,
      storage: createJSONStorage(() =>
        typeof window !== "undefined" ? window.localStorage : noopStorage,
      ),
      partialize: (s) => ({
        companies: s.companies,
        doneIds: s.doneIds,
        snoozedIds: s.snoozedIds,
        locale: s.locale,
        firmMode: s.firmMode,
        activeCompanyId: s.activeCompanyId,
      }),
    },
  ),
);

/** Convert persisted id arrays into the Sets the engine consumes. */
export function useEngineState(): EngineState {
  const doneIds = useStore((s) => s.doneIds);
  const snoozedIds = useStore((s) => s.snoozedIds);
  return { doneIds: new Set(doneIds), snoozedIds: new Set(snoozedIds) };
}
