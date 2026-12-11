"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight, Droplets, Hourglass, MapPin, Package, Sprout } from "lucide-react";
import { PRODUCTS } from "@/data/products";
import { useLanguage } from "@/context/LanguageContext";
import { ImageWithFallback } from "@/components/ImageWithFallback";

interface IngredientItem {
  id: string;
  name: string;
  nameHi: string;
  origin: string;
  originHi: string;
  notes: string;
  notesHi: string;
  query: string;
  tint: string;
  image: string;
  alt: string;
}

const INGREDIENTS_DATA: IngredientItem[] = [
  {
    id: "mogra",
    name: "Kannauj Mogra",
    nameHi: "कन्नौज मोगरा",
    origin: "Madurai & Kannauj",
    originHi: "मदुरै और कन्नौज",
    notes: "Dewy night-blooming jasmine petals, honeyed white floral",
    notesHi: "रात में खिलने वाले ताज़ा मोगरा फूल, कोमल सफेद सुगंध",
    query: "mogra",
    tint: "bg-blush/60",
    image: "/images/ingredients/mogra.jpg",
    alt: "Ceramic bowl of night-blooming mogra jasmine blossoms on linen",
  },
  {
    id: "chandan",
    name: "Mysore Chandan",
    nameHi: "मैसूर चंदन",
    origin: "Mysuru, Karnataka",
    originHi: "मैसूर, कर्नाटक",
    notes: "Creamy heartwood, warm milky timber, grounding base",
    notesHi: "मलाईदार चंदन की लकड़ी, शांत और गहरा आधार",
    query: "chandan",
    tint: "bg-lavender/70",
    image: "/images/ingredients/chandan.jpg",
    alt: "Chips of Mysore sandalwood heartwood on natural linen",
  },
  {
    id: "gulab",
    name: "Kannauj Gulab",
    nameHi: "कन्नौज गुलाब",
    origin: "Pushkar & Kannauj",
    originHi: "पुष्कर और कन्नौज",
    notes: "Damask rose petals, velvety dew, soft spiced warmth",
    notesHi: "दमिश्क गुलाब की पंखुड़ियां, ताज़ा ओस और हल्की गर्माहट",
    query: "gulab",
    tint: "bg-blush/60",
    image: "/images/ingredients/gulab.jpg",
    alt: "Dried damask rose petals for Kannauj gulab attar",
  },
  {
    id: "khus",
    name: "Wild Khus",
    nameHi: "जंगली खस",
    origin: "North India",
    originHi: "उत्तर भारत",
    notes: "Monsoon petrichor, cool vetiver roots, rain-washed earth",
    notesHi: "मानसून की भीगी मिट्टी, ठंडी वेटिवर जड़ें",
    query: "khus",
    tint: "bg-sage/12",
    image: "/images/ingredients/khus.jpg",
    alt: "Bundle of wild khus vetiver roots on linen",
  },
  {
    id: "kesar",
    name: "Kashmiri Saffron",
    nameHi: "कश्मीरी केसर",
    origin: "Pampore, Kashmir",
    originHi: "पाम्पोर, कश्मीर",
    notes: "Luminous crimson threads, golden honeyed spice",
    notesHi: "चमकदार लाल केसर के रेशे, सुनहरी मसालेदार महक",
    query: "kesar",
    tint: "bg-[#F5EFE6]",
    image: "/images/ingredients/kesar.jpg",
    alt: "Pile of hand-harvested Pampore saffron threads",
  },
  {
    id: "elaichi",
    name: "Malabar Cardamom",
    nameHi: "मालाबार इलायची",
    origin: "Idukki, Kerala",
    originHi: "इडुक्की, केरल",
    notes: "Crushed green pods, warm spiced chai brightness",
    notesHi: "ताज़ी हरी इलायची, गर्मागर्म मसाला चाय की सुगंध",
    query: "elaichi",
    tint: "bg-lavender/70",
    image: "/images/ingredients/elaichi.jpg",
    alt: "Green Malabar cardamom pods on natural linen",
  },
];

const PROCESS_ICONS = [Sprout, Droplets, Hourglass, Package] as const;

export function IngredientsClient() {
  const { t, locale } = useLanguage();

  return (
    <div className="mx-auto max-w-[1280px] px-4 py-8 sm:px-6 lg:px-8 lg:py-12">
      <nav aria-label="Breadcrumb" className="mb-6 text-xs text-muted">
        <ol className="flex items-center gap-1.5">
          <li>
            <Link href="/" className="hover:text-primary">
              {t("pdp.home")}
            </Link>
          </li>
          <li aria-hidden="true">/</li>
          <li aria-current="page" className="font-medium text-ink">
            {t("nav.ingredients")}
          </li>
        </ol>
      </nav>

      <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
        <div className="lg:col-span-6">
          <span className="inline-block text-xs font-semibold uppercase tracking-wider text-primary">
            {t("homeSections.farmEyebrow")}
          </span>
          <h1 className="mt-2 font-serif text-3xl font-semibold tracking-tight text-ink sm:text-[40px]">
            {t("nav.ingredients")}
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-muted sm:text-base">
            {t("craftStory.description")}
          </p>
        </div>
        <div className="lg:col-span-6">
          <div className="relative aspect-[16/9] w-full overflow-hidden rounded-3xl border border-border bg-blush shadow-xs">
            <ImageWithFallback
              src="/images/kannauj-ingredients.jpg"
              alt="Fresh white jasmine, pink rose petals, cardamom, saffron, sandalwood, and vetiver on linen"
              fill
              priority
              sizes="(max-width: 1024px) 100vw, 50vw"
              className="object-cover"
              fallbackTone="blush"
            />
          </div>
        </div>
      </div>

      <section aria-labelledby="process-heading" className="mt-12 sm:mt-14">
        <span className="inline-block text-xs font-semibold uppercase tracking-wider text-primary">
          {t("ingredientsPage.processEyebrow")}
        </span>
        <h2
          id="process-heading"
          className="mt-2 font-serif text-2xl font-semibold tracking-tight text-ink sm:text-[30px]"
        >
          {t("ingredientsPage.processTitle")}
        </h2>

        <ol className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4 lg:gap-5">
          {[0, 1, 2, 3].map((idx) => {
            const Icon = PROCESS_ICONS[idx];
            return (
              <li
                key={idx}
                className="relative flex gap-4 rounded-[20px] border border-border bg-card p-5 shadow-xs lg:flex-col lg:items-center lg:px-4 lg:pb-6 lg:pt-5 lg:text-center"
              >
                <span className="relative z-10 inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-border bg-blush/70 text-primary">
                  <Icon className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" />
                </span>
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-primary">
                    {String(idx + 1).padStart(2, "0")}
                  </p>
                  <h3 className="mt-1 font-serif text-lg font-semibold leading-snug text-ink">
                    {t(`ingredientsPage.processSteps.${idx}.title`)}
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-muted sm:text-sm">
                    {t(`ingredientsPage.processSteps.${idx}.desc`)}
                  </p>
                </div>
              </li>
            );
          })}
        </ol>
      </section>

      <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {INGREDIENTS_DATA.map((ing) => {
          const matchingScents = PRODUCTS.filter(
            (p) =>
              !p.isSampler &&
              (p.name.toLowerCase().includes(ing.query) ||
                p.notesSummary.join(" ").toLowerCase().includes(ing.query) ||
                p.notes.top.join(" ").toLowerCase().includes(ing.query) ||
                p.notes.heart.join(" ").toLowerCase().includes(ing.query) ||
                p.notes.base.join(" ").toLowerCase().includes(ing.query))
          ).slice(0, 3);

          return (
            <article
              key={ing.id}
              className={`flex flex-col overflow-hidden rounded-[20px] border border-border shadow-xs transition-all duration-200 hover:-translate-y-1 hover:shadow-md ${ing.tint}`}
            >
              <div className="relative aspect-[4/3] w-full bg-blush">
                <ImageWithFallback
                  src={ing.image}
                  alt={ing.alt}
                  fill
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                  className="object-cover"
                  fallbackTone="blush"
                />
              </div>
              <div className="flex flex-1 flex-col justify-between p-6">
                <div>
                  <div className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-primary">
                    <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{locale === "hi" ? ing.originHi : ing.origin}</span>
                  </div>
                  <h2 className="mt-2 font-serif text-xl font-semibold text-ink">
                    {locale === "hi" ? ing.nameHi : ing.name}
                  </h2>
                  <p className="mt-2 text-sm leading-relaxed text-muted">
                    {locale === "hi" ? ing.notesHi : ing.notes}
                  </p>

                  {matchingScents.length > 0 && (
                    <div className="mt-4 flex flex-wrap gap-1.5">
                      {matchingScents.map((scent) => (
                        <Link
                          key={scent.slug}
                          href={`/product/${scent.slug}`}
                          className="rounded-full border border-border bg-card px-2.5 py-1 text-[11px] font-medium text-ink hover:border-primary/40 hover:text-primary"
                        >
                          {locale === "hi" ? scent.name_hi : scent.name}
                        </Link>
                      ))}
                    </div>
                  )}
                </div>

                <div className="mt-5 border-t border-border/70 pt-3">
                  <Link
                    href={`/shop?q=${encodeURIComponent(ing.query)}`}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-primary underline-offset-4 hover:underline"
                  >
                    <span>{t("ingredientsPage.shopWithThis")}</span>
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Link>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
