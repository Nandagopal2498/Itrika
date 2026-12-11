"use client";

import React, { useEffect, useRef, useState } from "react";
import { Info } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";

interface NotesPyramidProps {
  notes: {
    top: string[];
    heart: string[];
    base: string[];
  };
  notesHi?: string[];
  longevityHours: number;
  sillage: "Intimate" | "Soft & Airy" | "Moderate" | "Strong";
}

function getSillagePercent(sillage: NotesPyramidProps["sillage"]): number {
  switch (sillage) {
    case "Intimate":
      return 35;
    case "Soft & Airy":
      return 55;
    case "Moderate":
      return 70;
    case "Strong":
      return 90;
  }
}

export function NotesPyramid({
  notes,
  notesHi,
  longevityHours,
  sillage,
}: NotesPyramidProps) {
  const { t, locale } = useLanguage();
  const containerRef = useRef<HTMLDivElement>(null);
  const [barsVisible, setBarsVisible] = useState(false);

  const longevityPct = Math.min(100, Math.round((longevityHours / 12) * 100));
  const sillagePct = getSillagePercent(sillage);

  useEffect(() => {
    const el = containerRef.current;
    if (!el || typeof IntersectionObserver === "undefined") {
      setBarsVisible(true);
      return;
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setBarsVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.2 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const topText = locale === "hi" && notesHi?.[1] ? notesHi[1] : notes.top.join(", ");
  const heartText = locale === "hi" && notesHi?.[0] ? notesHi[0] : notes.heart.join(", ");
  const baseText = locale === "hi" && notesHi?.[2] ? notesHi[2] : notes.base.join(", ");
  const sillageText = t(`pdpSillage.${sillage}`, sillage);

  return (
    <div
      ref={containerRef}
      className="rounded-[20px] border border-border bg-card p-4 shadow-xs sm:p-5"
    >
      <h2 className="font-serif text-base font-semibold text-ink">
        {t("pdp.notesPyramidTitle")}
      </h2>

      <div className="mt-3.5 grid grid-cols-1 gap-2.5 sm:grid-cols-3">
        <div className="rounded-xl bg-blush/70 p-3">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-primary">
            {t("pdp.top")}
          </div>
          <div className="mt-1 text-xs font-medium leading-relaxed text-ink">
            {topText}
          </div>
        </div>

        <div className="rounded-xl bg-lavender/80 p-3">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-primary">
            {t("pdp.heart")}
          </div>
          <div className="mt-1 text-xs font-medium leading-relaxed text-ink">
            {heartText}
          </div>
        </div>

        <div className="rounded-xl bg-[#F5EFE6] p-3">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-[#7D5E42]">
            {t("pdp.base")}
          </div>
          <div className="mt-1 text-xs font-medium leading-relaxed text-ink">
            {baseText}
          </div>
        </div>
      </div>

      <div className="mt-4 grid grid-cols-1 gap-4 border-t border-border pt-3.5 sm:grid-cols-2">
        <div>
          <div className="flex items-center justify-between text-xs">
            <span
              className="inline-flex items-center gap-1 font-medium text-muted"
              title={t("pdp.longevityTooltip")}
            >
              <span>{t("pdp.longevity")}</span>
              <Info className="h-3.5 w-3.5 text-muted" aria-label={t("pdp.longevityTooltip")} />
            </span>
            <span className="font-semibold text-ink">
              {longevityHours}–{longevityHours + 2} {t("pdp.hoursSuffix")}
            </span>
          </div>
          <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-blush">
            <div
              className="h-full rounded-full bg-primary transition-[width] duration-700 ease-out"
              style={{ width: barsVisible ? `${longevityPct}%` : "0%" }}
            />
          </div>
        </div>

        <div>
          <div className="flex items-center justify-between text-xs">
            <span
              className="inline-flex items-center gap-1 font-medium text-muted"
              title={t("pdp.sillageTooltip")}
            >
              <span>{t("pdp.sillage")}</span>
              <Info className="h-3.5 w-3.5 text-muted" aria-label={t("pdp.sillageTooltip")} />
            </span>
            <span className="font-semibold text-ink">{sillageText}</span>
          </div>
          <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-sage/20">
            <div
              className="h-full rounded-full bg-sage transition-[width] duration-700 ease-out"
              style={{ width: barsVisible ? `${sillagePct}%` : "0%" }}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
