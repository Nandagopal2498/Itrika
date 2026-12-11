"use client";

import React from "react";

export const CATEGORY_PILLS = [
  { id: "all", label: "All Scents" },
  { id: "Floral", label: "Floral" },
  { id: "Woody", label: "Woody" },
  { id: "Fresh", label: "Fresh" },
  { id: "Spicy", label: "Spicy" },
  { id: "Gourmand", label: "Gourmand" },
  { id: "Rose & Oud", label: "Rose & Oud" },
  { id: "Attar", label: "Attar Only" },
  { id: "Sampler", label: "Sampler" },
] as const;

export const SIZE_OPTIONS = [
  { value: "all", label: "Size: All" },
  { value: "10", label: "10 ml" },
  { value: "30", label: "30 ml" },
  { value: "50", label: "50 ml" },
  { value: "100", label: "100 ml" },
  { value: "sampler", label: "6 × 5 ml" },
] as const;

export const PROFILE_OPTIONS = [
  { value: "all", label: "Unisex (All)" },
  { value: "Unisex", label: "Balanced Unisex" },
  { value: "Airy & Floral", label: "Airy & Floral" },
  { value: "Warm & Spicy", label: "Warm & Spicy" },
] as const;

export const PRICE_OPTIONS = [
  { value: "all", label: "Price: All" },
  { value: "under-1000", label: "Under ₹1,000" },
  { value: "1000-1800", label: "₹1,000 – ₹1,800" },
  { value: "1800-2500", label: "₹1,800 – ₹2,500" },
  { value: "2500-plus", label: "₹2,500+" },
] as const;

interface FilterBarProps {
  category: string;
  sizeFilter: string;
  profileFilter: string;
  priceFilter?: string;
  hasActiveFilters?: boolean;
  onCategoryChange: (cat: string) => void;
  onSizeChange: (size: string) => void;
  onProfileChange: (profile: string) => void;
  onPriceChange?: (price: string) => void;
  onClearFilters?: () => void;
}

export function FilterBar({
  category,
  sizeFilter,
  profileFilter,
  priceFilter = "all",
  hasActiveFilters = false,
  onCategoryChange,
  onSizeChange,
  onProfileChange,
  onPriceChange,
  onClearFilters,
}: FilterBarProps) {
  return (
    <div className="rounded-[22px] border border-border bg-card p-3 shadow-xs sm:p-4">
      <div className="flex flex-col gap-3">
        {/* Category pills */}
        <div
          role="group"
          aria-label="Filter by scent family"
          className="flex items-center gap-2 overflow-x-auto pb-1 sm:flex-wrap sm:overflow-visible sm:pb-0"
        >
          {CATEGORY_PILLS.map((pill) => {
            const isActive = category.toLowerCase() === pill.id.toLowerCase();
            return (
              <button
                key={pill.id}
                type="button"
                aria-pressed={isActive}
                onClick={() => onCategoryChange(pill.id)}
                className={`inline-flex h-10 shrink-0 select-none items-center rounded-full border px-4 text-xs font-medium transition-colors sm:text-[13px] ${
                  isActive
                    ? "border-primary bg-blush/80 font-semibold text-primary"
                    : "border-border bg-ivory/60 text-ink hover:border-primary/40 hover:bg-blush/30"
                }`}
              >
                {pill.label}
              </button>
            );
          })}
        </div>

        {/* Size & Unisex dropdowns */}
        <div className="flex flex-wrap items-center gap-2.5">
          <div>
            <label htmlFor="shop-size-select" className="sr-only">
              Filter by bottle size
            </label>
            <select
              id="shop-size-select"
              value={sizeFilter}
              onChange={(e) => onSizeChange(e.target.value)}
              className="h-11 rounded-full border border-border bg-ivory/70 px-4 text-xs font-medium text-ink sm:text-[13px]"
            >
              {SIZE_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="shop-profile-select" className="sr-only">
              Filter by scent profile
            </label>
            <select
              id="shop-profile-select"
              value={profileFilter}
              onChange={(e) => onProfileChange(e.target.value)}
              className="h-11 rounded-full border border-border bg-ivory/70 px-4 text-xs font-medium text-ink sm:text-[13px]"
            >
              {PROFILE_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          {onPriceChange && (
            <div>
              <label htmlFor="shop-price-select" className="sr-only">
                Filter by price
              </label>
              <select
                id="shop-price-select"
                value={priceFilter}
                onChange={(e) => onPriceChange(e.target.value)}
                className="h-11 rounded-full border border-border bg-ivory/70 px-4 text-xs font-medium text-ink sm:text-[13px]"
              >
                {PRICE_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>
      </div>

      {hasActiveFilters && onClearFilters && (
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-border/70 pt-3 text-xs">
          <span className="font-medium text-muted">Filters active</span>
          <button
            type="button"
            onClick={onClearFilters}
            className="font-semibold text-primary underline-offset-2 hover:underline"
          >
            Clear filters
          </button>
        </div>
      )}
    </div>
  );
}
