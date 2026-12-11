"use client";

import React from "react";
import Link from "next/link";
import { Droplets, FlaskConical, Sprout } from "lucide-react";
import { SafeImage } from "@/components/SafeImage";
import { useLanguage } from "@/context/LanguageContext";

const STEP_ICONS = [Sprout, Droplets, FlaskConical] as const;

export function IngredientsStorySection() {
  const { t } = useLanguage();

  return (
    <section
      aria-labelledby="craft-story-heading"
      className="mx-auto max-w-[1280px] px-4 py-8 sm:px-6 md:py-10 lg:px-8"
    >
      <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-12">
        <div className="lg:col-span-6">
          <div className="relative aspect-[4/3] w-full overflow-hidden rounded-3xl border border-border bg-blush shadow-xs">
            <SafeImage
              src="/images/kannauj-ingredients.jpg"
              alt="Overhead flatlay of fresh white mogra flowers, pink rose petals, green cardamom pods, sandalwood, vetiver roots, and saffron on natural linen"
              fill
              sizes="(max-width: 1024px) 100vw, 50vw"
              className="object-cover"
              fallbackTone="blush"
            />
          </div>
        </div>

        <div className="lg:col-span-6">
          <span className="select-none text-[11px] font-semibold uppercase tracking-wider text-primary">
            {t("homeSections.farmEyebrow")}
          </span>
          <h2
            id="craft-story-heading"
            className="scroll-mt-20 mt-2 font-serif text-2xl font-semibold text-ink sm:text-[30px]"
          >
            {t("homeSections.farmTitle")}
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-muted sm:text-base">
            {t.craftStory.description}
          </p>

          <div className="mt-6">
            <Link
              href="/ingredients"
              className="inline-flex items-center text-sm font-semibold text-primary underline-offset-4 hover:underline"
            >
              {t("homeSections.exploreIngredients")}
            </Link>
          </div>
        </div>
      </div>

      {/* 3-column From Farm to Bottle row: Grow, Distill, Bottle */}
      <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-3">
        {[0, 1, 2].map((idx) => {
          const Icon = STEP_ICONS[idx];
          return (
            <div
              key={idx}
              className="flex h-full flex-col rounded-[20px] border border-border bg-card p-6 shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md"
            >
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-blush/70 text-primary">
                <Icon className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" />
              </span>
              <h3 className="mt-3.5 font-serif text-lg font-semibold text-ink">
                {t(`homeSections.farmSteps.${idx}.title`)}
              </h3>
              <p className="mt-1.5 text-xs leading-relaxed text-muted sm:text-sm">
                {t(`homeSections.farmSteps.${idx}.desc`)}
              </p>
            </div>
          );
        })}
      </div>
    </section>
  );
}
