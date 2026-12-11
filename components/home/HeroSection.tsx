"use client";

import React from "react";
import Link from "next/link";
import { CheckCircle2, Star } from "lucide-react";
import { SafeImage } from "@/components/SafeImage";
import { useLanguage } from "@/context/LanguageContext";

export function HeroSection() {
  const { t } = useLanguage();

  return (
    <section className="mx-auto max-w-[1280px] px-4 pb-8 pt-6 sm:px-6 sm:pb-10 sm:pt-10 lg:px-8 lg:pb-10 lg:pt-12">
      <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-12">
        {/* Text column: below image on mobile, left on desktop */}
        <div className="order-2 lg:order-1 lg:col-span-6">
          <span className="inline-flex items-center rounded-full bg-blush px-3.5 py-1.5 text-xs font-medium text-ink">
            {t("hero.pill")}
          </span>

          <h1 className="mt-5 text-balance font-serif text-[clamp(2.125rem,4.4vw,3.25rem)] font-semibold leading-[1.12] tracking-[-0.02em] text-ink">
            {t("hero.title")}
          </h1>

          <p className="mt-4 max-w-lg text-base leading-relaxed text-muted sm:text-[17px]">
            {t("hero.subtitle")}
          </p>

          <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:items-center">
            <Link
              href="/shop"
              className="inline-flex h-12 items-center justify-center rounded-full bg-primary px-7 text-sm font-medium text-white shadow-sm transition-colors hover:bg-primary-hover"
            >
              {t("hero.ctaPrimary")}
            </Link>
            <Link
              href="/quiz"
              className="inline-flex h-12 items-center justify-center rounded-full border border-border bg-card px-7 text-sm font-medium text-ink transition-colors hover:border-primary/40 hover:bg-blush/30"
            >
              {t("hero.ctaSecondary")}
            </Link>
          </div>

          <div className="mt-3.5">
            <Link
              href="/product/discovery-set"
              className="inline-flex items-center text-xs font-semibold text-primary underline-offset-4 hover:underline sm:text-sm"
            >
              {t("hero.ctaDiscovery")}
            </Link>
          </div>

          {/* Mock rating line under CTAs */}
          <p className="mt-4 inline-flex items-center gap-1.5 text-xs font-medium text-muted">
            <Star className="h-3.5 w-3.5 fill-clay text-clay" aria-hidden="true" />
            <span>
              <strong className="font-semibold text-ink">4.8 ★</strong> {t("hero.ratingSuffix")}
            </span>
          </p>
        </div>

        {/* Image column: above text on mobile, right on desktop */}
        <div className="order-1 lg:order-2 lg:col-span-6">
          <div className="relative aspect-[4/3] w-full overflow-hidden rounded-3xl border border-border bg-blush shadow-sm transition-transform duration-500 motion-reduce:transition-none">
            <SafeImage
              src="/images/hero-bottles.jpg"
              alt="Three artisanal Itrika glass perfume and attar bottles on blush stone plinths with fresh white mogra flowers"
              fill
              priority
              sizes="(max-width: 1024px) 100vw, 50vw"
              className="object-cover"
              fallbackTone="blush"
            />
            <div className="absolute bottom-3.5 left-3.5 right-3.5 sm:right-auto">
              <span className="inline-flex select-none items-center gap-1.5 rounded-full border border-white/50 bg-ivory/85 px-3.5 py-1.5 text-xs font-medium text-ink shadow-sm backdrop-blur-md">
                <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-sage" aria-hidden="true" />
                <span>{t("hero.floatingChip")}</span>
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Trust strip under hero */}
      <ul className="mt-8 grid grid-cols-2 gap-3 rounded-2xl border border-border bg-card/80 px-4 py-3.5 sm:grid-cols-4 sm:gap-4">
        {t.hero.trustItems.map((item) => (
          <li
            key={item}
            className="flex items-center gap-2 text-xs font-medium text-ink"
          >
            <CheckCircle2
              className="h-4 w-4 shrink-0 text-sage"
              strokeWidth={1.75}
              aria-hidden="true"
            />
            <span>{item}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}
