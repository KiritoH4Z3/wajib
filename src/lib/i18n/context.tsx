"use client";

import { createContext, useContext, useState, useCallback, type ReactNode } from "react";
import { dictionaries, isRtl, type Dictionary, type Locale } from "./index";

interface I18nContextValue {
  locale: Locale;
  t: Dictionary;
  dir: "ltr" | "rtl";
  setLocale: (l: Locale) => void;
  toggleLocale: () => void;
}

const I18nContext = createContext<I18nContextValue | null>(null);

export function I18nProvider({
  children,
  initialLocale = "en",
}: {
  children: ReactNode;
  initialLocale?: Locale;
}) {
  const [locale, setLocale] = useState<Locale>(initialLocale);

  const toggleLocale = useCallback(() => {
    setLocale((prev) => (prev === "en" ? "ar" : "en"));
  }, []);

  const value: I18nContextValue = {
    locale,
    t: dictionaries[locale],
    dir: isRtl(locale) ? "rtl" : "ltr",
    setLocale,
    toggleLocale,
  };

  return (
    <I18nContext.Provider value={value}>
      <div dir={value.dir} className="contents">
        {children}
      </div>
    </I18nContext.Provider>
  );
}

export function useI18n(): I18nContextValue {
  const ctx = useContext(I18nContext);
  if (!ctx) throw new Error("useI18n must be used within I18nProvider");
  return ctx;
}
