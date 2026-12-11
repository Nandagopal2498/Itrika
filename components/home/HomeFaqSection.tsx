"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Accordion } from "@/components/product/Accordion";
import { useLanguage } from "@/context/LanguageContext";

export function HomeFaqSection() {
  const { t } = useLanguage();
  const [openIdx, setOpenIdx] = useState<number | null>(0);

  return (
    <section
      aria-labelledby="home-faq-heading"
      className="mx-auto max-w-[1280px] px-4 py-8 sm:px-6 md:py-10 lg:px-8"
    >
      <div className="flex items-end justify-between gap-2">
        <h2
          id="home-faq-heading"
          className="font-serif text-2xl font-semibold tracking-tight text-ink sm:text-[28px]"
        >
          {t("homeSections.faqTitle")}
        </h2>
        <Link
          href="/faq"
          className="text-sm font-medium text-primary underline-offset-4 hover:underline"
        >
          {t("scentFamilies.viewAll")}
        </Link>
      </div>

      <div className="mt-5 grid grid-cols-1 gap-3 md:grid-cols-2">
        {t.homeSections.faqItems.map((item, idx) => (
          <Accordion
            key={item.q}
            title={item.q}
            open={openIdx === idx}
            onToggle={() => setOpenIdx((prev) => (prev === idx ? null : idx))}
          >
            {item.a}
          </Accordion>
        ))}
      </div>
    </section>
  );
}
