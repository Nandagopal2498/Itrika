"use client";

import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import { WISHLIST_STORAGE_KEY } from "@/lib/constants";

interface WishlistContextValue {
  slugs: string[];
  mounted: boolean;
  isWishlisted: (slug: string) => boolean;
  toggleWishlist: (slug: string) => void;
}

const WishlistContext = createContext<WishlistContextValue | undefined>(undefined);

export function WishlistProvider({ children }: { children: React.ReactNode }) {
  const [slugs, setSlugs] = useState<string[]>([]);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(WISHLIST_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          setSlugs(parsed.filter((item): item is string => typeof item === "string"));
        }
      }
    } catch {
      // Ignore malformed localStorage
    }
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!mounted) return;
    try {
      window.localStorage.setItem(WISHLIST_STORAGE_KEY, JSON.stringify(slugs));
    } catch {
      // Ignore storage errors
    }
  }, [slugs, mounted]);

  const isWishlisted = useCallback(
    (slug: string) => slugs.includes(slug),
    [slugs]
  );

  const toggleWishlist = useCallback((slug: string) => {
    setSlugs((prev) =>
      prev.includes(slug) ? prev.filter((s) => s !== slug) : [...prev, slug]
    );
  }, []);

  return (
    <WishlistContext.Provider value={{ slugs, mounted, isWishlisted, toggleWishlist }}>
      {children}
    </WishlistContext.Provider>
  );
}

export function useWishlist() {
  const ctx = useContext(WishlistContext);
  if (!ctx) {
    throw new Error("useWishlist must be used within a WishlistProvider");
  }
  return ctx;
}
