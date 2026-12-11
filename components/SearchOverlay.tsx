"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Search, X } from "lucide-react";
import { RECENT_SEARCHES_KEY } from "@/lib/constants";
import { formatINR } from "@/lib/format";
import { getProducts } from "@/lib/products";
import { ImageWithFallback } from "@/components/ImageWithFallback";
import { BottleImage } from "@/components/BottleImage";

const SUGGESTED = ["Mogra Mist", "Alcohol-free Attar", "Mysore Chandan"];

interface SearchOverlayProps {
  open: boolean;
  onClose: () => void;
}

export function SearchOverlay({ open, onClose }: SearchOverlayProps) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [debouncedQuery, setDebouncedQuery] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [recent, setRecent] = useState<string[]>([]);

  const inputRef = useRef<HTMLInputElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    try {
      const raw = window.localStorage.getItem(RECENT_SEARCHES_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          setRecent(parsed.filter((s): s is string => typeof s === "string").slice(0, 5));
        }
      }
    } catch {
      // Ignore storage errors
    }

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    inputRef.current?.focus();

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [open, onClose]);

  // 250ms debounce with loading skeleton state
  useEffect(() => {
    if (!query.trim()) {
      setDebouncedQuery("");
      setIsLoading(false);
      return;
    }
    setIsLoading(true);
    const timer = window.setTimeout(() => {
      setDebouncedQuery(query.trim());
      setIsLoading(false);
    }, 250);
    return () => window.clearTimeout(timer);
  }, [query]);

  const saveRecent = (term: string) => {
    const cleaned = term.trim();
    if (!cleaned) return;
    const next = [cleaned, ...recent.filter((r) => r.toLowerCase() !== cleaned.toLowerCase())].slice(0, 5);
    setRecent(next);
    try {
      window.localStorage.setItem(RECENT_SEARCHES_KEY, JSON.stringify(next));
    } catch {
      // Ignore storage errors
    }
  };

  const results = useMemo(() => {
    if (!debouncedQuery) return [];
    return getProducts({ q: debouncedQuery, pageSize: 6 }).items;
  }, [debouncedQuery]);

  if (!open) return null;

  const chips = Array.from(new Set([...recent, ...SUGGESTED])).slice(0, 5);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = query.trim();
    if (trimmed) saveRecent(trimmed);
    onClose();
    router.push(trimmed ? `/shop?q=${encodeURIComponent(trimmed)}` : "/shop");
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center pt-16 sm:pt-20"
      role="dialog"
      aria-modal="true"
      aria-label="Search fragrances"
    >
      <div
        className="fixed inset-0 bg-ink/40 backdrop-blur-[2px]"
        onClick={onClose}
        aria-hidden="true"
      />

      <div
        ref={dialogRef}
        className="relative mx-4 w-full max-w-xl rounded-3xl border border-border bg-ivory p-5 shadow-2xl transition-all duration-200 ease-out sm:p-6"
      >
        <form onSubmit={handleSubmit} className="flex items-center gap-2">
          <div className="relative flex-1">
            <Search
              className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted"
              aria-hidden="true"
            />
            <label htmlFor="overlay-search-input" className="sr-only">
              Search scents, notes, attars
            </label>
            <input
              ref={inputRef}
              id="overlay-search-input"
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search scents, notes, attars…"
              className="h-11 w-full rounded-full border border-border bg-card pl-10 pr-4 text-sm text-ink placeholder:text-muted"
            />
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close search"
            className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-card text-ink hover:bg-blush/60"
          >
            <X className="h-4 w-4" />
          </button>
        </form>

        {/* Recent & Suggested chips */}
        <div className="mt-4">
          <div className="text-xs font-medium text-muted">
            Recent &amp; Suggested
          </div>
          <div className="mt-2 flex flex-wrap gap-2">
            {chips.map((chip) => (
              <button
                key={chip}
                type="button"
                onClick={() => {
                  setQuery(chip);
                  saveRecent(chip);
                }}
                className="inline-flex h-9 items-center rounded-full border border-border bg-card px-3.5 text-xs font-medium text-ink hover:border-primary/40 hover:bg-blush/40"
              >
                {chip}
              </button>
            ))}
          </div>
        </div>

        {/* Results / Skeleton / Empty */}
        {query.trim() && (
          <div className="mt-5 border-t border-border pt-4">
            {isLoading ? (
              <div className="space-y-3" aria-label="Loading search results">
                {Array.from({ length: 3 }).map((_, idx) => (
                  <div
                    key={idx}
                    className="flex items-center gap-3 rounded-2xl bg-card p-2.5"
                  >
                    <div className="h-12 w-12 animate-pulse rounded-xl bg-blush/70" />
                    <div className="flex-1 space-y-2">
                      <div className="h-3.5 w-32 animate-pulse rounded-full bg-blush/70" />
                      <div className="h-3 w-48 animate-pulse rounded-full bg-blush/50" />
                    </div>
                  </div>
                ))}
              </div>
            ) : results.length > 0 ? (
              <ul className="max-h-72 space-y-2 overflow-y-auto">
                {results.map((product) => (
                  <li key={product.slug}>
                    <Link
                      href={`/product/${product.slug}`}
                      onClick={() => {
                        saveRecent(product.name);
                        onClose();
                      }}
                      className="flex items-center justify-between gap-3 rounded-2xl bg-card p-2.5 transition-colors hover:bg-blush/40"
                    >
                      <div className="flex items-center gap-3">
                        <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-xl bg-blush">
                          {product.useBottleSvg ? (
                            <BottleImage
                              alt={product.alt}
                              scentFamily={product.scentFamily}
                              isAttar={product.isAttar}
                            />
                          ) : (
                            <ImageWithFallback
                              src={product.image}
                              alt={product.alt}
                              fill
                              sizes="48px"
                              className="object-cover"
                              fallbackTone={product.fallbackTone}
                            />
                          )}
                        </div>
                        <div>
                          <div className="font-serif text-sm font-semibold text-ink">
                            {product.name}
                          </div>
                          <div className="text-xs text-muted">
                            {product.size} · {product.scentFamily}
                          </div>
                        </div>
                      </div>
                      <span className="text-xs font-semibold text-ink">
                        {formatINR(product.price)}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            ) : (
              <div className="py-6 text-center">
                <p className="font-serif text-base font-semibold text-ink">
                  No results
                </p>
                <p className="mt-1 text-xs text-muted">
                  Try searching for mogra, chandan, oud, or attar.
                </p>
                <button
                  type="button"
                  onClick={() => setQuery("")}
                  className="mt-3 inline-flex h-9 items-center rounded-full border border-border bg-card px-4 text-xs font-medium text-ink hover:border-primary/40"
                >
                  Clear search
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
