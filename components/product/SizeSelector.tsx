"use client";

import React from "react";
import { ProductSize } from "@/data/products";
import { useLanguage } from "@/context/LanguageContext";

interface SizeSelectorProps {
  sizes: ProductSize[];
  selectedLabel: string;
  onSelect: (size: ProductSize) => void;
}

export function SizeSelector({
  sizes,
  selectedLabel,
  onSelect,
}: SizeSelectorProps) {
  const { t } = useLanguage();

  return (
    <div>
      <div className="select-none text-xs font-semibold text-ink">
        {t("pdp.selectSize")}
      </div>
      <div
        role="radiogroup"
        aria-label={t("pdp.selectSize")}
        className="mt-2.5 flex flex-wrap gap-2"
      >
        {sizes.map((size) => {
          const isSelected = size.label === selectedLabel;
          const isSoldOut = size.stock === 0;
          return (
            <button
              key={size.label}
              type="button"
              role="radio"
              aria-checked={isSelected}
              disabled={isSoldOut}
              onClick={() => onSelect(size)}
              className={`inline-flex min-h-[44px] items-center rounded-full border px-4 text-xs font-medium transition-colors sm:text-[13px] ${
                isSoldOut
                  ? "cursor-not-allowed border-border bg-ivory text-muted line-through opacity-50"
                  : isSelected
                    ? "border-primary bg-blush/80 font-semibold text-primary"
                    : "border-border bg-card text-ink hover:border-primary/40 hover:bg-blush/30"
              }`}
            >
              {size.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}
