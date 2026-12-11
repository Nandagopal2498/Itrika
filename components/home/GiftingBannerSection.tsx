"use client";

import React from "react";
import Link from "next/link";
import { SafeImage } from "@/components/SafeImage";
import { useLanguage } from "@/context/LanguageContext";

export function GiftingBannerSection() {
  const { t } = useLanguage();

  return (
    <section
      aria-labelledby="gifting-heading"
      className="mx-auto max-w-[1280px] px-4 py-8 sm:px-6 md:py-10 lg:px-8"
    >
      <div className="grid grid-cols-1 items-center gap-6 overflow-hidden rounded-3xl border border-border bg-blush/80 p-6 shadow-xs sm:p-8 lg:grid-cols-12 lg:gap-10 lg:p-10">
        <div className="relative aspect-[16/10] w-full overflow-hidden rounded-2xl border border-border bg-card lg:col-span-5">
          <SafeImage
            src="/images/linen-gifting.jpg"
            alt="Itrika perfume bottle wrapped in hand-loomed natural linen with a handwritten card"
            fill
            sizes="(max-width: 1024px) 100vw, 40vw"
            className="object-cover"
            fallbackTone="blush"
          />
        </div>

        <div className="lg:col-span-7">
          <span className="select-none text-[11px] font-semibold uppercase tracking-wider text-primary">
            {t.giftingBanner.eyebrow}
          </span>
          <h2
            id="gifting-heading"
            className="scroll-mt-20 mt-2 font-serif text-2xl font-semibold text-ink sm:text-[30px]"
          >
            {t("homeSections.giftingTitle")}
          </h2>
          <p className="mt-2.5 max-w-xl text-sm leading-relaxed text-muted">
            {t.giftingBanner.description}
          </p>

          <div className="mt-4 flex flex-wrap gap-2">
            {[0, 1, 2].map((idx) => (
              <Link
                key={idx}
                href="/gifting"
                className="inline-flex h-9 items-center rounded-full border border-border bg-card px-3.5 text-xs font-medium text-ink transition-colors hover:border-primary hover:text-primary"
              >
                {t(`homeSections.giftingTags.${idx}`)}
              </Link>
            ))}
          </div>

          <div className="mt-6">
            <Link
              href="/gifting"
              className="inline-flex h-11 items-center justify-center rounded-full bg-gradient-to-r from-[#A8485A] to-[#8E3A4A] px-6 text-sm font-medium text-white shadow-xs transition-all hover:-translate-y-0.5 hover:shadow-md"
            >
              {t.giftingBanner.cta}
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
