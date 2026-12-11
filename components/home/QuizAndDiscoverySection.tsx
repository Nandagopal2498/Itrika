"use client";

import React from "react";
import Link from "next/link";
import { DISCOVERY_SET, PRODUCTS } from "@/data/products";
import { formatINR } from "@/lib/format";
import { SafeImage } from "@/components/SafeImage";
import { useLanguage } from "@/context/LanguageContext";

export function QuizAndDiscoverySection() {
  const { t, locale } = useLanguage();

  const vialNames = [
    ...DISCOVERY_SET.notes.top,
    ...DISCOVERY_SET.notes.heart,
    ...DISCOVERY_SET.notes.base,
  ];

  const perMlWorth = vialNames.reduce((sum, name) => {
    const match = PRODUCTS.find((p) => p.name === name);
    const price50 = match?.sizes.find((s) => s.ml === 50)?.price ?? match?.price ?? 1500;
    return sum + Math.round((price50 / 50) * 5);
  }, 0);

  return (
    <section
      aria-label={t.discoveryCard.title}
      className="mx-auto max-w-[1280px] px-4 py-8 sm:px-6 md:py-10 lg:px-8"
    >
      <div className="group flex flex-col overflow-hidden rounded-3xl border border-lavender bg-gradient-to-r from-lavender/90 via-lavender/75 to-blush/40 p-5 shadow-xs transition-shadow hover:shadow-md sm:flex-row sm:items-center sm:gap-8 sm:p-8">
        <div className="relative aspect-[4/3] w-full shrink-0 overflow-hidden rounded-2xl bg-card sm:w-64 md:w-72">
          <SafeImage
            src={DISCOVERY_SET.image}
            alt={DISCOVERY_SET.alt}
            fill
            sizes="(max-width: 640px) 100vw, 288px"
            className="object-cover transition-transform duration-300 group-hover:-rotate-1 group-hover:scale-[1.03]"
            fallbackTone="lavender"
          />
        </div>

        <div className="mt-5 flex flex-1 flex-col justify-between sm:mt-0">
          <div>
            <span className="select-none text-[11px] font-semibold uppercase tracking-wider text-primary">
              {DISCOVERY_SET.size.toUpperCase()} VIALS · {formatINR(DISCOVERY_SET.price)}
            </span>
            <h2 className="scroll-mt-20 mt-1.5 font-serif text-2xl font-semibold text-ink sm:text-[30px]">
              {t.discoveryCard.title}
            </h2>
            <p className="mt-2 max-w-xl text-sm leading-relaxed text-muted">
              {locale === "hi"
                ? t.discoveryCard.description
                : `Try all six signature blends at home: ${vialNames.join(", ")}.`}
            </p>
            <p className="mt-2 text-xs font-semibold text-sage">
              {t("homeSections.discoverySteps")} · Worth {formatINR(perMlWorth)}
            </p>
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-3">
            <Link
              href="/product/discovery-set"
              className="inline-flex h-11 items-center justify-center rounded-full bg-gradient-to-r from-[#A8485A] to-[#8E3A4A] px-6 text-sm font-medium text-white shadow-xs transition-all hover:-translate-y-0.5 hover:shadow-md"
            >
              {t.discoveryCard.cta} · {formatINR(DISCOVERY_SET.price)}
            </Link>
            <Link
              href="/shop?family=sampler"
              className="text-xs font-semibold text-primary underline-offset-4 hover:underline"
            >
              {t("pdp.viewAllScents")}
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
