"use client";

import React from "react";
import { CheckCircle2, Star } from "lucide-react";
import { ProductReview } from "@/data/products";
import { useLanguage } from "@/context/LanguageContext";

export function ReviewCard({ review }: { review: ProductReview }) {
  const { t } = useLanguage();

  return (
    <article className="flex flex-col justify-between rounded-[20px] border border-border bg-card p-5 shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md">
      <div>
        <div
          className="flex items-center gap-0.5"
          aria-label={`${review.rating} out of 5 stars`}
        >
          {Array.from({ length: review.rating }).map((_, idx) => (
            <Star
              key={idx}
              className="h-3.5 w-3.5 fill-clay text-clay"
              aria-hidden="true"
            />
          ))}
        </div>
        <blockquote className="mt-3 text-sm leading-relaxed text-ink">
          “{review.quote}”
        </blockquote>
      </div>
      <div className="mt-4 flex items-center justify-between gap-2 text-xs font-medium text-muted">
        <span>
          {review.author} · {review.city}
        </span>
        <span className="inline-flex items-center gap-1 text-[11px] font-medium text-sage">
          <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
          <span>{t("pdp.verifiedBuyer")}</span>
        </span>
      </div>
    </article>
  );
}
