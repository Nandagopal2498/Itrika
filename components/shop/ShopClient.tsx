"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Check, Search, SlidersHorizontal, X } from "lucide-react";
import { Product } from "@/data/products";
import { RECENT_SEARCHES_KEY } from "@/lib/constants";
import { formatINR } from "@/lib/format";
import { getProducts, SortOption } from "@/lib/products";
import { ImageWithFallback } from "@/components/ImageWithFallback";
import { BottleImage } from "@/components/BottleImage";
import { NotifyMeSheet } from "@/components/NotifyMeSheet";
import { ProductCard } from "@/components/home/ProductCard";
import {
  CATEGORY_PILLS,
  FilterBar,
  PROFILE_OPTIONS,
  SIZE_OPTIONS,
} from "@/components/shop/FilterBar";
import { Pagination } from "@/components/shop/Pagination";
import { useBag } from "@/context/BagContext";
import { usePrefs } from "@/context/PrefsContext";

const ITEMS_PER_PAGE = 12;

const MOBILE_FILTER_CHIPS = [
  { id: "floral", label: "Floral" },
  { id: "woody", label: "Woody" },
  { id: "fresh", label: "Fresh" },
  { id: "spicy", label: "Spicy" },
  { id: "gourmand", label: "Gourmand" },
  { id: "rose & oud", label: "Rose & Oud" },
  { id: "attar", label: "Attar Only" },
  { id: "sampler", label: "Sampler" },
] as const;

const SUGGESTED_SEARCHES = [
  "Mogra Mist",
  "Alcohol-free Attar",
  "Mysore Chandan",
];

export function ShopClient() {
  const { prefs, mounted: prefsMounted } = usePrefs();
  const { addItem } = useBag();
  const searchParams = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();

  const rawFamily =
    searchParams.get("family") ?? searchParams.get("category") ?? "all";
  const familyList = useMemo(
    () =>
      rawFamily === "all"
        ? []
        : rawFamily
            .split(",")
            .map((s) => s.trim().toLowerCase())
            .filter(Boolean),
    [rawFamily]
  );
  const singleCategory =
    familyList.length === 1
      ? CATEGORY_PILLS.find((p) => p.id.toLowerCase() === familyList[0])?.id ??
        rawFamily
      : "all";

  const urlQuery = searchParams.get("q") ?? "";
  const sort = (searchParams.get("sort") as SortOption) || "bestsellers";
  const sizeFilter = searchParams.get("size") ?? "all";
  const profileFilter = searchParams.get("profile") ?? "all";
  const priceFilter = searchParams.get("price") ?? "all";
  const rawPage = Number(searchParams.get("page") ?? "1");

  // Mobile search input (debounced 200ms) + recent searches
  const [mobileQuery, setMobileQuery] = useState(urlQuery);
  const [searchFocused, setSearchFocused] = useState(false);
  const [recentSearches, setRecentSearches] = useState<string[]>([]);
  const [addedSlug, setAddedSlug] = useState<string | null>(null);
  const [notifyProduct, setNotifyProduct] = useState<string | null>(null);

  // Mobile filter bottom sheet state
  const [mobileSheetOpen, setMobileSheetOpen] = useState(false);
  const [draftMobileFamilies, setDraftMobileFamilies] = useState<string[]>([]);
  const mobileFilterBtnRef = useRef<HTMLButtonElement>(null);
  const mobileSheetRef = useRef<HTMLDivElement>(null);

  // Tablet Filters bottom sheet state
  const [sheetOpen, setSheetOpen] = useState(false);
  const [draftCategory, setDraftCategory] = useState(singleCategory);
  const [draftSize, setDraftSize] = useState(sizeFilter);
  const [draftProfile, setDraftProfile] = useState(profileFilter);
  const filterBtnRef = useRef<HTMLButtonElement>(null);
  const sheetRef = useRef<HTMLDivElement>(null);

  const gridTopRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setMobileQuery(urlQuery);
  }, [urlQuery]);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(RECENT_SEARCHES_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          setRecentSearches(
            parsed.filter((s): s is string => typeof s === "string").slice(0, 5)
          );
        }
      }
    } catch {
      // Ignore storage errors
    }
  }, []);

  const saveRecentSearch = useCallback((term: string) => {
    const cleaned = term.trim();
    if (!cleaned) return;
    setRecentSearches((prev) => {
      const next = [
        cleaned,
        ...prev.filter((s) => s.toLowerCase() !== cleaned.toLowerCase()),
      ].slice(0, 5);
      try {
        window.localStorage.setItem(RECENT_SEARCHES_KEY, JSON.stringify(next));
      } catch {
        // Ignore storage errors
      }
      return next;
    });
  }, []);

  const updateParams = useCallback(
    (updates: Record<string, string | null>, resetPage = true) => {
      const params = new URLSearchParams(searchParams.toString());
      Object.entries(updates).forEach(([key, value]) => {
        if (
          !value ||
          value === "all" ||
          (key === "sort" && value === "bestsellers") ||
          (key === "page" && value === "1")
        ) {
          params.delete(key);
        } else {
          params.set(key, value);
        }
      });
      if (resetPage && !("page" in updates)) {
        params.delete("page");
      }
      const qs = params.toString();
      router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
    },
    [pathname, router, searchParams]
  );

  // Debounce mobile search 200ms into URL
  useEffect(() => {
    const timer = window.setTimeout(() => {
      if (mobileQuery !== urlQuery) {
        updateParams({ q: mobileQuery.trim() || null });
      }
    }, 200);
    return () => window.clearTimeout(timer);
  }, [mobileQuery, updateParams, urlQuery]);

  // Focus trap & Esc for Mobile Filter Sheet
  useEffect(() => {
    if (!mobileSheetOpen) return;
    setDraftMobileFamilies(familyList);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const container = mobileSheetRef.current;
    const focusables = container?.querySelectorAll<HTMLElement>(
      'button:not([disabled]), [tabindex]:not([tabindex="-1"])'
    );
    const first = focusables?.[0];
    const last = focusables?.[focusables.length - 1];
    first?.focus();

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setMobileSheetOpen(false);
        mobileFilterBtnRef.current?.focus();
        return;
      }
      if (e.key === "Tab" && first && last) {
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [familyList, mobileSheetOpen]);

  // Focus trap & Esc close for tablet filter bottom sheet
  useEffect(() => {
    if (!sheetOpen) return;
    setDraftCategory(singleCategory);
    setDraftSize(sizeFilter);
    setDraftProfile(profileFilter);

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const container = sheetRef.current;
    const focusables = container?.querySelectorAll<HTMLElement>(
      'button:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])'
    );
    const first = focusables?.[0];
    const last = focusables?.[focusables.length - 1];
    first?.focus();

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setSheetOpen(false);
        filterBtnRef.current?.focus();
        return;
      }
      if (e.key === "Tab" && first && last) {
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [profileFilter, sheetOpen, singleCategory, sizeFilter]);

  const { items: paginatedProducts, total, totalPages, page: currentPage } = useMemo(
    () =>
      getProducts({
        family: familyList,
        size: sizeFilter,
        gender: profileFilter,
        price: priceFilter,
        q: urlQuery,
        sort,
        page: rawPage,
        pageSize: ITEMS_PER_PAGE,
        preferredSlugs: prefsMounted ? prefs.topPicks ?? [] : [],
        preferredFamilies: prefsMounted
          ? prefs.families.map((f) => f.toLowerCase())
          : [],
      }),
    [
      familyList,
      prefs.families,
      prefs.topPicks,
      prefsMounted,
      priceFilter,
      profileFilter,
      rawPage,
      sizeFilter,
      sort,
      urlQuery,
    ]
  );

  // Mobile "Load more" cumulative items (1..currentPage * 12)
  const mobileCumulative = useMemo(
    () =>
      getProducts({
        family: familyList,
        size: sizeFilter,
        gender: profileFilter,
        q: urlQuery,
        sort,
        page: 1,
        pageSize: currentPage * ITEMS_PER_PAGE,
        preferredSlugs: prefsMounted ? prefs.topPicks ?? [] : [],
        preferredFamilies: prefsMounted
          ? prefs.families.map((f) => f.toLowerCase())
          : [],
      }),
    [
      currentPage,
      familyList,
      prefs.families,
      prefs.topPicks,
      prefsMounted,
      profileFilter,
      sizeFilter,
      sort,
      urlQuery,
    ]
  );

  // Live count for mobile filter sheet
  const draftMobileCount = useMemo(
    () =>
      getProducts({
        family: draftMobileFamilies,
        q: mobileQuery,
        pageSize: 100,
      }).total,
    [draftMobileFamilies, mobileQuery]
  );

  const clearAllFilters = () => {
    setMobileQuery("");
    router.replace(pathname, { scroll: false });
  };

  const handlePageChange = (nextPage: number) => {
    updateParams({ page: String(nextPage) }, false);
    gridTopRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const handleMobileAdd = (product: Product) => {
    if (!product.inStock) {
      setNotifyProduct(product.name);
      return;
    }
    addItem(
      {
        slug: product.slug,
        name: product.name,
        price: product.price,
        size: product.size,
        image: product.image,
      },
      false
    );
    setAddedSlug(product.slug);
    window.setTimeout(() => {
      setAddedSlug((curr) => (curr === product.slug ? null : curr));
    }, 1500);
  };

  const chipsToShow = Array.from(
    new Set([...recentSearches, ...SUGGESTED_SEARCHES])
  ).slice(0, 5);

  const startNum = total === 0 ? 0 : (currentPage - 1) * ITEMS_PER_PAGE + 1;
  const endNum = Math.min(total, currentPage * ITEMS_PER_PAGE);

  return (
    <div className="mx-auto max-w-[1280px] px-4 py-5 sm:px-6 md:py-8 lg:px-8 lg:py-10">
      {/* MOBILE (< 768px) Layout */}
      <div className="md:hidden">
        <div className="flex items-center gap-2.5">
          <div className="relative flex-1">
            <Search
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted"
              aria-hidden="true"
            />
            <label htmlFor="mobile-shop-search" className="sr-only">
              Search notes, e.g. mogra
            </label>
            <input
              id="mobile-shop-search"
              type="search"
              value={mobileQuery}
              onFocus={() => setSearchFocused(true)}
              onBlur={() => window.setTimeout(() => setSearchFocused(false), 150)}
              onChange={(e) => setMobileQuery(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  saveRecentSearch(mobileQuery);
                  setSearchFocused(false);
                }
              }}
              placeholder="Search notes, e.g. mogra"
              className="h-11 w-full rounded-full border border-border bg-card pl-10 pr-4 text-sm text-ink placeholder:text-muted"
            />
          </div>

          <button
            ref={mobileFilterBtnRef}
            type="button"
            onClick={() => setMobileSheetOpen(true)}
            aria-label="Filter scents"
            className={`inline-flex h-11 shrink-0 items-center gap-1.5 rounded-full border px-4 text-xs font-semibold transition-colors ${
              familyList.length > 0
                ? "border-primary bg-blush text-primary"
                : "border-primary/20 bg-blush/70 text-primary"
            }`}
          >
            <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Filter</span>
          </button>
        </div>

        {/* Horizontal scrollable chips */}
        <div className="mt-3 flex gap-2 overflow-x-auto pb-1">
          {MOBILE_FILTER_CHIPS.map((chip) => {
            const active = familyList.includes(chip.id);
            return (
              <button
                key={chip.id}
                type="button"
                aria-pressed={active}
                onClick={() =>
                  updateParams({
                    family: active ? null : chip.id,
                    category: null,
                  })
                }
                className={`inline-flex h-9 shrink-0 items-center rounded-full border px-3.5 text-xs font-medium ${
                  active
                    ? "border-primary bg-blush font-semibold text-primary"
                    : "border-border bg-card text-ink"
                }`}
              >
                {chip.label}
              </button>
            );
          })}
        </div>

        {/* Recent & Suggested chips */}
        {(searchFocused || !mobileQuery.trim() || recentSearches.length > 0) && (
          <div className="mt-3">
            <div className="text-xs font-medium text-muted">
              Recent &amp; Suggested
            </div>
            <div className="mt-2 flex flex-wrap gap-2">
              {chipsToShow.map((chip) => (
                <button
                  key={chip}
                  type="button"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => {
                    setMobileQuery(chip);
                    saveRecentSearch(chip);
                    updateParams({ q: chip });
                    setSearchFocused(false);
                  }}
                  className="inline-flex h-9 items-center rounded-full border border-border bg-card px-3.5 text-xs font-medium text-ink hover:border-primary/40 hover:bg-blush/40"
                >
                  {chip}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Mobile 2-col product grid (16px gap) */}
        {mobileCumulative.items.length > 0 ? (
          <>
            <div className="mt-5 grid grid-cols-2 gap-4">
              {mobileCumulative.items.map((product) => {
                const isAdded = addedSlug === product.slug;
                const isLowStock =
                  product.inStock && product.stock <= product.lowStockThreshold;
                return (
                  <article
                    key={product.slug}
                    className="relative flex flex-col overflow-hidden rounded-2xl border border-border bg-card p-2.5 shadow-xs"
                  >
                    <div className="relative aspect-square w-full overflow-hidden rounded-xl bg-blush">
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
                          sizes="50vw"
                          className="object-cover"
                          fallbackTone={product.fallbackTone}
                        />
                      )}
                      {!product.inStock && (
                        <span className="absolute left-2 top-2 rounded-full bg-lavender px-2 py-0.5 text-[10px] font-medium text-ink">
                          Sold Out
                        </span>
                      )}
                    </div>

                    <h2 className="mt-2.5 font-serif text-base font-semibold text-ink">
                      <Link
                        href={`/product/${product.slug}`}
                        className="after:absolute after:inset-0 after:content-['']"
                      >
                        {product.name}
                      </Link>
                    </h2>
                    <p className="text-xs text-muted">
                      {product.size} · {product.scentFamily}
                    </p>
                    {isLowStock && (
                      <p className="mt-0.5 text-[10px] font-semibold text-clay">
                        Only {product.stock} left
                      </p>
                    )}

                    <div className="mt-auto flex items-center justify-between pt-3">
                      <span className="text-sm font-semibold text-ink">
                        {formatINR(product.price)}
                      </span>
                      {!product.inStock ? (
                        <button
                          type="button"
                          onClick={() => setNotifyProduct(product.name)}
                          className="relative z-10 inline-flex h-10 items-center justify-center rounded-full bg-sage px-3 text-[11px] font-medium text-white"
                        >
                          Notify Me
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => handleMobileAdd(product)}
                          aria-label={`Add ${product.name} to bag`}
                          className={`relative z-10 inline-flex h-10 items-center justify-center rounded-full px-4 text-xs font-medium text-white transition-colors ${
                            isAdded
                              ? "bg-sage"
                              : "bg-primary hover:bg-primary-hover"
                          }`}
                        >
                          {isAdded ? (
                            <span className="inline-flex items-center gap-1">
                              <Check className="h-3 w-3" aria-hidden="true" />
                              Added
                            </span>
                          ) : (
                            "Add"
                          )}
                        </button>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>

            {/* Mobile Load More + progress bar */}
            <div className="mt-6 text-center">
              <p aria-live="polite" className="text-xs text-muted">
                Showing {mobileCumulative.items.length} of {total}
              </p>
              <div className="mx-auto mt-2 h-1 w-40 overflow-hidden rounded-full bg-border">
                <div
                  className="h-full rounded-full bg-primary transition-all"
                  style={{
                    width: `${Math.round(
                      (mobileCumulative.items.length / Math.max(1, total)) * 100
                    )}%`,
                  }}
                />
              </div>
              {currentPage < totalPages && (
                <button
                  type="button"
                  onClick={() =>
                    updateParams({ page: String(currentPage + 1) }, false)
                  }
                  className="mt-4 inline-flex h-11 items-center justify-center rounded-full border border-border bg-card px-6 text-xs font-semibold text-ink"
                >
                  Load more
                </button>
              )}
            </div>
          </>
        ) : (
          <div className="mt-8 rounded-3xl border border-border bg-card p-8 text-center">
            <h2 className="font-serif text-xl font-semibold text-ink">
              No scents found
            </h2>
            <p className="mt-1.5 text-xs text-muted">
              Try clearing your search or selected scent families.
            </p>
            <button
              type="button"
              onClick={clearAllFilters}
              className="mt-4 inline-flex h-11 items-center justify-center rounded-full bg-primary px-6 text-xs font-medium text-white"
            >
              Clear filters
            </button>
          </div>
        )}
      </div>

      {/* TABLET & DESKTOP (768px+) Layout */}
      <div ref={gridTopRef} className="hidden md:block">
        <nav aria-label="Breadcrumb" className="text-xs text-muted">
          <ol className="flex items-center gap-1.5">
            <li>
              <Link href="/" className="hover:text-primary">
                Home
              </Link>
            </li>
            <li aria-hidden="true">/</li>
            <li aria-current="page" className="font-medium text-ink">
              {singleCategory.toLowerCase() === "attar"
                ? "Attars"
                : "Shop All Fragrances"}
            </li>
          </ol>
        </nav>

        <div className="mt-4 flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div>
            <h1 className="font-serif text-3xl font-semibold tracking-tight text-ink sm:text-[36px]">
              <span className="hidden md:inline lg:hidden">Shop Fragrances</span>
              <span className="md:hidden lg:inline">All Fragrances &amp; Attars</span>
            </h1>
            <p aria-live="polite" className="mt-1.5 text-sm text-muted">
              {total === 0
                ? "Showing 0 scents"
                : `Showing ${startNum}–${endNum} of ${total} scents`}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {/* Note search (desktop) */}
            <div className="relative w-full sm:w-64 md:hidden lg:block">
              <Search
                className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted"
                aria-hidden="true"
              />
              <label htmlFor="shop-note-search" className="sr-only">
                Search notes, e.g. mogra
              </label>
              <input
                id="shop-note-search"
                type="search"
                value={urlQuery}
                onChange={(e) => updateParams({ q: e.target.value })}
                placeholder="Search notes, e.g. mogra"
                className="h-11 w-full rounded-full border border-border bg-card pl-10 pr-9 text-sm text-ink placeholder:text-muted"
              />
              {urlQuery && (
                <button
                  type="button"
                  aria-label="Clear search"
                  onClick={() => updateParams({ q: null })}
                  className="absolute right-2.5 top-1/2 inline-flex h-6 w-6 -translate-y-1/2 items-center justify-center rounded-full text-muted hover:text-ink"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>

            <button
              ref={filterBtnRef}
              type="button"
              onClick={() => setSheetOpen(true)}
              className="hidden h-11 items-center gap-2 rounded-full border border-border bg-card px-4 text-sm font-medium text-ink transition-colors hover:border-primary/40 hover:bg-blush/30 md:inline-flex lg:hidden"
            >
              <SlidersHorizontal className="h-4 w-4 text-primary" aria-hidden="true" />
              <span>Filters</span>
            </button>

            <div>
              <label htmlFor="shop-sort-select" className="sr-only">
                Sort fragrances
              </label>
              <select
                id="shop-sort-select"
                value={sort}
                onChange={(e) => updateParams({ sort: e.target.value })}
                className="h-11 w-full cursor-pointer rounded-full border border-border bg-card px-4 text-sm font-medium text-ink focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 sm:w-auto"
              >
                <option value="bestsellers">Sort: Bestsellers</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
                <option value="rating">Sort: Rating</option>
              </select>
            </div>
          </div>
        </div>

        <div className="mt-6 md:hidden lg:block">
          <FilterBar
            category={singleCategory}
            sizeFilter={sizeFilter}
            profileFilter={profileFilter}
            priceFilter={priceFilter}
            hasActiveFilters={
              singleCategory !== "all" ||
              sizeFilter !== "all" ||
              profileFilter !== "all" ||
              priceFilter !== "all" ||
              Boolean(urlQuery.trim())
            }
            onCategoryChange={(cat) =>
              updateParams({
                family: cat === "all" ? null : cat.toLowerCase(),
                category: null,
              })
            }
            onSizeChange={(size) => updateParams({ size })}
            onProfileChange={(profile) => updateParams({ profile })}
            onPriceChange={(price) => updateParams({ price })}
            onClearFilters={clearAllFilters}
          />
        </div>

        {paginatedProducts.length > 0 ? (
          <>
            <div className="mt-7 grid grid-cols-2 gap-3.5 sm:gap-5 lg:grid-cols-4">
              {paginatedProducts.map((product) => (
                <ProductCard key={product.slug} product={product} compact />
              ))}
            </div>

            <Pagination
              currentPage={currentPage}
              totalPages={totalPages}
              onPageChange={handlePageChange}
            />
          </>
        ) : (
          <div className="mt-10 rounded-3xl border border-border bg-card p-10 text-center">
            <h2 className="font-serif text-2xl font-semibold text-ink">
              No scents match those filters
            </h2>
            <p className="mt-2 text-sm text-muted">
              Try clearing one of your active note, category, or size filters to see all 28 botanical blends.
            </p>
            <button
              type="button"
              onClick={clearAllFilters}
              className="mt-5 inline-flex h-11 items-center justify-center rounded-full bg-primary px-6 text-sm font-medium text-white transition-colors hover:bg-primary-hover"
            >
              Clear filters
            </button>
          </div>
        )}
      </div>

      {/* MOBILE Filter Bottom Sheet (< 768px) */}
      {mobileSheetOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center md:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Filter Scents"
        >
          <div
            className="fixed inset-0 bg-ink/40 backdrop-blur-[2px]"
            onClick={() => {
              setMobileSheetOpen(false);
              mobileFilterBtnRef.current?.focus();
            }}
            aria-hidden="true"
          />

          <div
            ref={mobileSheetRef}
            className="relative w-full rounded-t-3xl border-t border-border bg-ivory p-5 pb-6 shadow-2xl"
          >
            <div className="flex items-center justify-between pb-3">
              <h2 className="font-serif text-xl font-semibold text-ink">
                Filter Scents
              </h2>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setDraftMobileFamilies([])}
                  className="text-xs font-medium text-muted underline-offset-2 hover:text-ink hover:underline"
                >
                  Clear
                </button>
                <button
                  type="button"
                  aria-label="Close filter sheet"
                  onClick={() => {
                    setMobileSheetOpen(false);
                    mobileFilterBtnRef.current?.focus();
                  }}
                  className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-card text-ink"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div className="mt-2 flex flex-wrap gap-2">
              {MOBILE_FILTER_CHIPS.map((chip) => {
                const selected = draftMobileFamilies.includes(chip.id);
                return (
                  <button
                    key={chip.id}
                    type="button"
                    aria-pressed={selected}
                    onClick={() =>
                      setDraftMobileFamilies((prev) =>
                        prev.includes(chip.id)
                          ? prev.filter((f) => f !== chip.id)
                          : [...prev, chip.id]
                      )
                    }
                    className={`inline-flex h-10 items-center rounded-full border px-4 text-xs font-medium transition-colors ${
                      selected
                        ? "border-primary bg-blush/85 font-semibold text-primary"
                        : "border-border bg-card text-ink"
                    }`}
                  >
                    {chip.label}
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={() => {
                updateParams({
                  family:
                    draftMobileFamilies.length > 0
                      ? draftMobileFamilies.join(",")
                      : null,
                  category: null,
                });
                setMobileSheetOpen(false);
                mobileFilterBtnRef.current?.focus();
              }}
              className="mt-5 h-12 w-full rounded-full bg-primary text-sm font-medium text-white shadow-sm hover:bg-primary-hover"
            >
              Show {draftMobileCount} Scents
            </button>
          </div>
        </div>
      )}

      {/* Tablet Filters Bottom Sheet (768px-1023px) */}
      {sheetOpen && (
        <div
          className="fixed inset-0 z-50 hidden items-end justify-center md:flex lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Filter fragrances"
        >
          <div
            className="fixed inset-0 bg-ink/40 backdrop-blur-[2px]"
            onClick={() => {
              setSheetOpen(false);
              filterBtnRef.current?.focus();
            }}
            aria-hidden="true"
          />

          <div
            ref={sheetRef}
            className="relative w-full max-w-2xl rounded-t-3xl border-t border-border bg-ivory p-6 shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-border pb-4">
              <h2 className="font-serif text-xl font-semibold text-ink">
                Filter Fragrances
              </h2>
              <button
                type="button"
                aria-label="Close filters"
                onClick={() => {
                  setSheetOpen(false);
                  filterBtnRef.current?.focus();
                }}
                className="inline-flex h-10 w-10 items-center justify-center rounded-full text-ink hover:bg-blush/60"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-5 space-y-5">
              <div>
                <div className="text-xs font-semibold uppercase tracking-wider text-muted">
                  Scent Family
                </div>
                <div className="mt-2.5 flex flex-wrap gap-2">
                  {CATEGORY_PILLS.map((pill) => {
                    const active = draftCategory === pill.id;
                    return (
                      <button
                        key={pill.id}
                        type="button"
                        aria-pressed={active}
                        onClick={() => setDraftCategory(pill.id)}
                        className={`inline-flex h-10 items-center rounded-full border px-4 text-xs font-medium transition-colors ${
                          active
                            ? "border-primary bg-blush/80 font-semibold text-primary"
                            : "border-border bg-card text-ink"
                        }`}
                      >
                        {pill.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label htmlFor="sheet-size" className="block text-xs font-semibold text-ink">
                    Bottle Size
                  </label>
                  <select
                    id="sheet-size"
                    value={draftSize}
                    onChange={(e) => setDraftSize(e.target.value)}
                    className="mt-1.5 h-11 w-full rounded-full border border-border bg-card px-4 text-xs font-medium text-ink"
                  >
                    {SIZE_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="sheet-profile" className="block text-xs font-semibold text-ink">
                    Scent Profile
                  </label>
                  <select
                    id="sheet-profile"
                    value={draftProfile}
                    onChange={(e) => setDraftProfile(e.target.value)}
                    className="mt-1.5 h-11 w-full rounded-full border border-border bg-card px-4 text-xs font-medium text-ink"
                  >
                    {PROFILE_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            <div className="mt-6 flex items-center gap-3 border-t border-border pt-4">
              <button
                type="button"
                onClick={() => {
                  setDraftCategory("all");
                  setDraftSize("all");
                  setDraftProfile("all");
                  clearAllFilters();
                  setSheetOpen(false);
                  filterBtnRef.current?.focus();
                }}
                className="h-11 flex-1 rounded-full border border-border bg-card text-sm font-medium text-ink hover:bg-blush/30"
              >
                Clear
              </button>
              <button
                type="button"
                onClick={() => {
                  updateParams({
                    family:
                      draftCategory === "all"
                        ? null
                        : draftCategory.toLowerCase(),
                    category: null,
                    size: draftSize,
                    profile: draftProfile,
                  });
                  setSheetOpen(false);
                  filterBtnRef.current?.focus();
                }}
                className="h-11 flex-1 rounded-full bg-primary text-sm font-medium text-white hover:bg-primary-hover"
              >
                Apply
              </button>
            </div>
          </div>
        </div>
      )}

      <NotifyMeSheet
        open={Boolean(notifyProduct)}
        productName={notifyProduct ?? ""}
        onClose={() => setNotifyProduct(null)}
      />
    </div>
  );
}
