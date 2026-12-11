"use client";

import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import { DEFAULT_PINCODE, PINCODE_STORAGE_KEY } from "@/lib/constants";

interface PincodeContextValue {
  pincode: string;
  mounted: boolean;
  setPincode: (next: string) => boolean;
}

const PincodeContext = createContext<PincodeContextValue | undefined>(undefined);

export function isValidPincode(code: string): boolean {
  return /^[1-9][0-9]{5}$/.test(code.trim());
}

export function PincodeProvider({ children }: { children: React.ReactNode }) {
  const [pincode, setPincodeState] = useState<string>(DEFAULT_PINCODE);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(PINCODE_STORAGE_KEY);
      if (saved && isValidPincode(saved)) {
        setPincodeState(saved.trim());
      }
    } catch {
      // Ignore storage errors
    }
    setMounted(true);
  }, []);

  const setPincode = useCallback((next: string) => {
    const cleaned = next.trim();
    if (!isValidPincode(cleaned)) return false;
    setPincodeState(cleaned);
    try {
      window.localStorage.setItem(PINCODE_STORAGE_KEY, cleaned);
    } catch {
      // Ignore storage errors
    }
    return true;
  }, []);

  return (
    <PincodeContext.Provider value={{ pincode, mounted, setPincode }}>
      {children}
    </PincodeContext.Provider>
  );
}

export function usePincode() {
  const ctx = useContext(PincodeContext);
  if (!ctx) {
    throw new Error("usePincode must be used within a PincodeProvider");
  }
  return ctx;
}
