"use client";

import React from "react";
import Link from "next/link";
import { Droplets, Flame, FlaskConical, Flower2, Sparkles, Trees } from "lucide-react";
import { PRODUCTS } from "@/data/products";
import { useLanguage } from "@/context/LanguageContext";

const FAMILY_CARDS = [
  { id: "floral", name: "Floral", nameHi: "फ्लोरल", familyKey: "Floral", tint: "bg-blush", icon: Flower2 },
  { id: "woody", name: "Woody", nameHi: "वुडी", familyKey: "Woody", tint: "bg-lavender", icon: Trees },
  { id: "fresh", name: "Fresh", nameHi: "फ़्रेश", familyKey: "Fresh", tint: "bg-sage/12", icon: Droplets },
  { id: "spicy", name: "Spicy", nameHi: "मसालेदार", familyKey: "Spicy", tint: "bg-blush", icon: Flame },
  { id: "gourmand", name: "Gourmand", nameHi: "गोरमैंड", familyKey: "Gourmand", tint: "bg-lavender", icon: Sparkles },
  { id: "attar", name: "Pure Attar", nameHi: "शुद्ध अत्तर", familyKey: "Attar", tint: "bg-sage/12", icon: FlaskConical },
] as const;

export function ScentFamiliesSection() {
  const { t, locale } = useLanguage();

  return (
    <section
      aria-labelledby="scent-families-heading"
      className="mx-auto max-w-[1280px] px-4 py-8 sm:px-6 md:py-10 lg:px-8"
    >
      <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
        <div>
          <h2
            id="scent-families-heading"
            className="scroll-mt-20 font-serif text-2xl font-semibold tracking-tight text-ink sm:text-[28px]"
          >
            {t.scentFamilies.title}
          </h2>
          <p className="mt-1 select-none text-sm text-muted">{t.scentFamilies.subtitle}</p>
        </div>
        <Link
          href="/shop"
          className="inline-flex min-h-[44px] items-center text-sm font-medium text-primary underline-offset-4 hover:underline sm:min-h-0"
        >
          {t.scentFamilies.viewAll}
        </Link>
      </div>

      <div className="mt-6 grid grid-cols-2 gap-3.5 sm:grid-cols-3 lg:grid-cols-6">
        {FAMILY_CARDS.map((card) => {
          const Icon = card.icon;
          const matching = PRODUCTS.filter((p) =>
            card.familyKey === "Attar"
              ? p.isAttar
              : p.scentFamily === card.familyKey && !p.isSampler
          );
          const countLabel = `${matching.length} ${t("pdp.scentsCountSuffix")}`;

          return (
            <Link
              key={card.id}
              href={`/shop?family=${encodeURIComponent(card.familyKey.toLowerCase())}`}
              className={`group flex min-h-[132px] flex-col justify-between rounded-[20px] border border-border/70 p-4 shadow-2xs transition-all duration-200 hover:-translate-y-1 hover:shadow-md focus-visible:outline-2 focus-visible:outline-primary ${card.tint}`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-card shadow-xs">
                  <Icon className="h-5 w-5 text-primary" strokeWidth={1.75} aria-hidden="true" />
                </span>
                <span className="select-none text-[11px] font-medium text-muted">
                  {countLabel}
                </span>
              </div>

              <div className="mt-4">
                <div className="font-serif text-base font-semibold text-ink group-hover:text-primary">
                  {locale === "hi" ? card.nameHi : card.name}
                </div>
                <div className="mt-0.5 truncate text-xs text-muted">
                  {matching[0] ? (locale === "hi" ? matching[0].name_hi : matching[0].name) : ""}
                </div>
              </div>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
