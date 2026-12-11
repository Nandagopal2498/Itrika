"use client";

import React from "react";
import Link from "next/link";
import { Sparkles } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";

export function QuizCtaBandSection() {
  const { t } = useLanguage();

  return (
    <section
      aria-labelledby="home-quiz-cta-heading"
      className="mx-auto max-w-[1280px] px-4 py-8 sm:px-6 md:py-10 lg:px-8"
    >
      <div className="flex flex-col items-start justify-between gap-6 rounded-3xl border border-primary/20 bg-gradient-to-r from-blush via-blush/80 to-lavender/70 p-6 shadow-xs sm:p-8 lg:flex-row lg:items-center lg:p-10">
        <div className="max-w-xl">
          <span className="inline-flex select-none items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-primary">
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{t("homeSections.quizBandEyebrow")}</span>
          </span>
          <h2
            id="home-quiz-cta-heading"
            className="mt-2 font-serif text-2xl font-semibold text-ink sm:text-[30px]"
          >
            {t("homeSections.quizBandTitle")}
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-muted">
            {t("homeSections.quizBandDesc")}
          </p>
        </div>

        <Link
          href="/quiz"
          className="inline-flex h-12 shrink-0 items-center justify-center rounded-full bg-gradient-to-r from-[#A8485A] to-[#8E3A4A] px-7 text-sm font-medium text-white shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-md"
        >
          {t("homeSections.quizBandCta")}
        </Link>
      </div>
    </section>
  );
}
