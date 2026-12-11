"use client";

import React from "react";
import Link from "next/link";
import { PRODUCTS } from "@/data/products";
import { ProductCard } from "@/components/home/ProductCard";
import { useLanguage } from "@/context/LanguageContext";

export function BestSellersSection() {
  const { t } = useLanguage();

  const topBestSellers = [...PRODUCTS]
    .filter((p) => p.bestseller)
    .sort((a, b) => b.rating - a.rating || a.name.localeCompare(b.name))
    .slice(0, 4);

  return (
    <section
      aria-labelledby="best-sellers-heading"
      className="mx-auto max-w-[1280px] px-4 py-7 sm:px-6 md:py-10 lg:px-8"
    >
      <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
        <div>
          <h2
            id="best-sellers-heading"
            className="scroll-mt-20 font-serif text-2xl font-semibold tracking-tight text-ink sm:text-[28px]"
          >
            {t.bestSellers.title}
          </h2>
          <p className="mt-1 text-sm text-muted">{t.bestSellers.subtitle}</p>
        </div>
        <Link
          href="/shop"
          className="inline-flex min-h-[44px] items-center text-sm font-medium text-primary underline-offset-4 hover:underline sm:min-h-0"
        >
          {t.bestSellers.viewAll}
        </Link>
      </div>

      <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {topBestSellers.map((product) => (
          <ProductCard key={product.slug} product={product} />
        ))}
      </div>
    </section>
  );
}
