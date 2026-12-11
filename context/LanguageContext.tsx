"use client";

import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { DICTIONARY, Dictionary, Locale } from "@/data/i18n";
import { LANG_STORAGE_KEY } from "@/lib/constants";

export type TranslateFn = ((key: string, fallback?: string) => string) & Dictionary;

interface LanguageContextValue {
  locale: Locale;
  t: TranslateFn;
  toggleLocale: () => void;
  setLocale: (locale: Locale) => void;
}

function resolveKey(dict: Dictionary, key: string): string | undefined {
  const parts = key.split(".");
  let current: unknown = dict;
  for (const part of parts) {
    if (current == null || typeof current !== "object") return undefined;
    current = (current as Record<string, unknown>)[part];
  }
  return typeof current === "string" ? current : undefined;
}

const LanguageContext = createContext<LanguageContextValue | undefined>(undefined);

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>("en");

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(LANG_STORAGE_KEY);
      if (saved === "en" || saved === "hi") {
        setLocaleState(saved);
        document.documentElement.lang = saved;
      }
    } catch {
      // Ignore storage errors
    }
  }, []);

  const setLocale = useCallback((next: Locale) => {
    setLocaleState(next);
    document.documentElement.lang = next;
    try {
      window.localStorage.setItem(LANG_STORAGE_KEY, next);
      document.cookie = `${LANG_STORAGE_KEY}=${next}; path=/; max-age=31536000; SameSite=Lax`;
    } catch {
      // Ignore storage errors
    }
  }, []);

  const toggleLocale = useCallback(() => {
    setLocale(locale === "en" ? "hi" : "en");
  }, [locale, setLocale]);

  const t = useMemo<TranslateFn>(() => {
    const dict = DICTIONARY[locale];
    const fn = ((key: string, fallback?: string) => {
      return resolveKey(dict, key) ?? resolveKey(DICTIONARY.en, key) ?? fallback ?? key;
    }) as TranslateFn;
    return Object.assign(fn, dict);
  }, [locale]);

  return (
    <LanguageContext.Provider value={{ locale, t, toggleLocale, setLocale }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const ctx = useContext(LanguageContext);
  if (!ctx) {
    throw new Error("useLanguage must be used within a LanguageProvider");
  }
  return ctx;
}
