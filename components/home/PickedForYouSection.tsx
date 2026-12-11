"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { BEST_SELLERS, PRODUCTS, Product } from "@/data/products";
import { PREFS_STORAGE_KEY } from "@/lib/constants";
import { ProductCard } from "@/components/home/ProductCard";
import { useLanguage } from "@/context/LanguageContext";

export function PickedForYouSection() {
  const { t } = useLanguage();
  const [picked, setPicked] = useState<Product[]>([]);
  const [hasPrefs, setHasPrefs] = useState(false);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(PREFS_STORAGE_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw) as { families?: string[] };
      const families = Array.isArray(parsed?.families)
        ? parsed.families.map((f) => f.toLowerCase())
        : [];
      if (families.length === 0) return;

      const matched = PRODUCTS.filter(
        (p) =>
          !p.isSampler &&
          (families.includes(p.scentFamily.toLowerCase()) ||
            (families.includes("pure attar") && p.isAttar))
      ).slice(0, 4);

      if (matched.length > 0) {
        setHasPrefs(true);
        setPicked(matched);
      }
    } catch {
      // Ignore malformed preferences
    }
  }, []);

  const displayList =
    hasPrefs && picked.length > 0
      ? picked
      : [...BEST_SELLERS]
          .sort((a, b) => b.rating - a.rating || a.name.localeCompare(b.name))
          .slice(0, 4);

  return (
    <section
      aria-labelledby="picked-for-you-heading"
      className="mx-auto max-w-[1280px] px-4 py-8 sm:px-6 lg:px-8"
    >
      <div className="flex items-end justify-between gap-2">
        <div>
          <span className="select-none text-[11px] font-semibold uppercase tracking-wider text-primary">
            {hasPrefs ? t("pickedForYou.eyebrow") : t("bestSellers.subtitle")}
          </span>
          <h2
            id="picked-for-you-heading"
            className="mt-1 font-serif text-2xl font-semibold tracking-tight text-ink sm:text-[28px]"
          >
            {hasPrefs ? t("pickedForYou.title") : t("bestSellers.title")}
          </h2>
        </div>
        <Link
          href={hasPrefs ? "/welcome" : "/quiz"}
          className="text-sm font-medium text-primary underline-offset-4 hover:underline"
        >
          {hasPrefs ? t("pickedForYou.updatePrefs") : t("pickedForYou.takeQuiz")}
        </Link>
      </div>

      <div className="mt-5 flex snap-x snap-mandatory gap-4 overflow-x-auto pb-2 sm:grid sm:grid-cols-2 sm:overflow-visible sm:pb-0 lg:grid-cols-4 lg:gap-5">
        {displayList.map((product) => (
          <div key={product.slug} className="w-[74vw] min-w-[240px] shrink-0 snap-start sm:w-auto sm:min-w-0">
            <ProductCard product={product} hidePickedBadge showSizeChips />
          </div>
        ))}
      </div>
    </section>
  );
}
