"use client";

import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import { ONBOARDED_STORAGE_KEY, PREFS_STORAGE_KEY } from "@/lib/constants";
import { Product } from "@/data/products";

export interface UserPrefs {
  families: string[];
  budget?: string;
  occasion?: string;
  occasions?: string[];
  strength?: string;
  format?: string;
  topPicks?: string[];
  alerts?: boolean;
}

const DEFAULT_PREFS: UserPrefs = {
  families: [],
};

interface PrefsContextValue {
  prefs: UserPrefs;
  onboarded: boolean;
  mounted: boolean;
  savePrefs: (next: UserPrefs) => void;
  skipOnboarding: () => void;
  matchesPrefs: (product: Product) => boolean;
  sortByPrefs: (products: Product[]) => Product[];
}

const PrefsContext = createContext<PrefsContextValue | undefined>(undefined);

export function PrefsProvider({ children }: { children: React.ReactNode }) {
  const [prefs, setPrefs] = useState<UserPrefs>(DEFAULT_PREFS);
  const [onboarded, setOnboarded] = useState<boolean>(true);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    try {
      const rawPrefs = window.localStorage.getItem(PREFS_STORAGE_KEY);
      if (rawPrefs) {
        const parsed = JSON.parse(rawPrefs) as Partial<UserPrefs>;
        setPrefs({
          families: Array.isArray(parsed.families) ? parsed.families : [],
          budget: typeof parsed.budget === "string" ? parsed.budget : undefined,
          occasion: typeof parsed.occasion === "string" ? parsed.occasion : undefined,
          occasions: Array.isArray(parsed.occasions) ? parsed.occasions : undefined,
          strength: typeof parsed.strength === "string" ? parsed.strength : undefined,
          format: typeof parsed.format === "string" ? parsed.format : undefined,
          topPicks: Array.isArray(parsed.topPicks) ? parsed.topPicks : undefined,
          alerts: typeof parsed.alerts === "boolean" ? parsed.alerts : true,
        });
      }
      const rawOnboarded = window.localStorage.getItem(ONBOARDED_STORAGE_KEY);
      setOnboarded(rawOnboarded === "true");
    } catch {
      setOnboarded(false);
    }
    setMounted(true);
  }, []);

  const savePrefs = useCallback((next: UserPrefs) => {
    setPrefs(next);
    setOnboarded(true);
    try {
      window.localStorage.setItem(PREFS_STORAGE_KEY, JSON.stringify(next));
      window.localStorage.setItem(ONBOARDED_STORAGE_KEY, "true");
    } catch {
      // Ignore storage errors
    }
  }, []);

  const skipOnboarding = useCallback(() => {
    setOnboarded(true);
    try {
      window.localStorage.setItem(ONBOARDED_STORAGE_KEY, "true");
    } catch {
      // Ignore storage errors
    }
  }, []);

  const matchesPrefs = useCallback(
    (product: Product) => {
      if (prefs.topPicks?.includes(product.slug)) return true;
      if (prefs.families.length === 0) return false;
      const normalized = prefs.families.map((f) => f.toLowerCase());
      return (
        normalized.includes(product.scentFamily.toLowerCase()) ||
        normalized.includes(product.category.toLowerCase()) ||
        (normalized.includes("pure attar") && product.isAttar)
      );
    },
    [prefs.families, prefs.topPicks]
  );

  const sortByPrefs = useCallback(
    (products: Product[]) => {
      if (prefs.families.length === 0 && (!prefs.topPicks || prefs.topPicks.length === 0)) {
        return products;
      }
      return [...products].sort((a, b) => {
        const aTop = prefs.topPicks?.indexOf(a.slug) ?? -1;
        const bTop = prefs.topPicks?.indexOf(b.slug) ?? -1;
        if (aTop !== -1 || bTop !== -1) {
          if (aTop === -1) return 1;
          if (bTop === -1) return -1;
          return aTop - bTop;
        }
        const aMatch = matchesPrefs(a) ? 1 : 0;
        const bMatch = matchesPrefs(b) ? 1 : 0;
        return bMatch - aMatch;
      });
    },
    [matchesPrefs, prefs.families.length, prefs.topPicks]
  );

  return (
    <PrefsContext.Provider
      value={{
        prefs,
        onboarded,
        mounted,
        savePrefs,
        skipOnboarding,
        matchesPrefs,
        sortByPrefs,
      }}
    >
      {children}
    </PrefsContext.Provider>
  );
}

export function usePrefs() {
  const ctx = useContext(PrefsContext);
  if (!ctx) {
    throw new Error("usePrefs must be used within a PrefsProvider");
  }
  return ctx;
}
