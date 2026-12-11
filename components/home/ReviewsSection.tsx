"use client";

import React from "react";
import Link from "next/link";
import { Star } from "lucide-react";
import { REVIEWS } from "@/data/reviews";
import { useLanguage } from "@/context/LanguageContext";

export function ReviewsSection() {
  const { t } = useLanguage();

  return (
    <section
      aria-labelledby="reviews-heading"
      className="mx-auto max-w-[1280px] px-4 py-7 sm:px-6 md:py-10 lg:px-8"
    >
      <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
        <div>
          <h2
            id="reviews-heading"
            className="scroll-mt-20 font-serif text-2xl font-semibold tracking-tight text-ink sm:text-[28px]"
          >
            {t.reviews.title}
          </h2>
          <p className="mt-1 text-sm font-medium text-muted">
            <span className="text-ink">4.8 ★</span> · 2,000+ reviews
          </p>
        </div>

        <Link
          href="/about"
          className="inline-flex min-h-[44px] items-center text-sm font-medium text-primary underline-offset-4 hover:underline sm:min-h-0"
        >
          Read all reviews
        </Link>
      </div>

      {/* Swipe carousel on mobile, 3-col grid on md+ */}
      <div className="mt-6 flex snap-x snap-mandatory gap-4 overflow-x-auto pb-2 md:grid md:grid-cols-3 md:gap-5 md:overflow-visible md:pb-0">
        {REVIEWS.slice(0, 6).map((review, idx) => (
          <article
            key={review.id}
            className={`flex min-w-[84%] snap-start flex-col justify-between rounded-2xl border border-border bg-card p-6 shadow-xs md:min-w-0 ${
              idx >= 3 ? "md:hidden" : ""
            }`}
          >
            <div>
              <div className="flex items-center gap-0.5" aria-label={`${review.rating} out of 5 stars`}>
                {Array.from({ length: review.rating }).map((_, starIdx) => (
                  <Star
                    key={starIdx}
                    className="h-3.5 w-3.5 fill-clay text-clay"
                    aria-hidden="true"
                  />
                ))}
              </div>
              <blockquote className="mt-3 text-sm leading-relaxed text-ink">
                “{review.quote}”
              </blockquote>
            </div>

            <div className="mt-5 flex items-center justify-between gap-2 border-t border-border pt-3 text-xs text-muted">
              <div>
                <span className="font-semibold text-ink">{review.author}</span> ·{" "}
                <span>{review.city}</span>
              </div>
              <span className="text-[11px] font-medium text-sage">
                Verified buyer
              </span>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
