"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Check, CheckCircle2, Circle, Sparkles } from "lucide-react";
import { PRODUCTS } from "@/data/products";
import { formatINR } from "@/lib/format";
import { useBag } from "@/context/BagContext";
import { useLanguage } from "@/context/LanguageContext";
import { ImageWithFallback } from "@/components/ImageWithFallback";

const GIFT_BOX_SCENT_SLUGS = [
  "mogra-mist",
  "chandan-noon",
  "gulab-dusk",
  "kesar-nights",
] as const;

const GIFT_BOX_PRICE = 2999;
const GIFT_BOX_SAVINGS = 399;

export function GiftingBuilderClient() {
  const { addItem } = useBag();
  const { t, locale } = useLanguage();

  const scentOptions = GIFT_BOX_SCENT_SLUGS.map((slug) =>
    PRODUCTS.find((p) => p.slug === slug)
  ).filter((p): p is NonNullable<typeof p> => Boolean(p));

  const [selectedSlugs, setSelectedSlugs] = useState<string[]>([
    "mogra-mist",
    "chandan-noon",
  ]);
  const [boxType, setBoxType] = useState<"blush" | "lavender">("blush");
  const [message, setMessage] = useState(
    "Wishing you a luminous Diwali filled with calm mornings and fresh jasmine."
  );
  const [added, setAdded] = useState(false);

  const toggleScent = (slug: string) => {
    setSelectedSlugs((prev) => {
      if (prev.includes(slug)) {
        return prev.length > 1 ? prev.filter((s) => s !== slug) : prev;
      }
      if (prev.length >= 2) {
        return [prev[1], slug];
      }
      return [...prev, slug];
    });
  };

  const selectedProducts = selectedSlugs
    .map((slug) => scentOptions.find((p) => p.slug === slug))
    .filter((p): p is NonNullable<typeof p> => Boolean(p));

  const handleAddGiftBox = () => {
    if (selectedProducts.length < 2) return;
    const first = selectedProducts[0];
    const second = selectedProducts[1];
    addItem({
      slug: first.slug,
      name: `${first.name} + ${second.name} (${
        boxType === "blush" ? "Blush Linen Box" : "Lavender Mist Box"
      })`,
      price: GIFT_BOX_PRICE,
      size: "2 × 50 ml Gift Box",
      image: first.image,
      giftWrap: true,
      giftNote: message.trim() || undefined,
    });
    setAdded(true);
    window.setTimeout(() => setAdded(false), 1800);
  };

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
            {t("nav.gifting")}
          </li>
        </ol>
      </nav>

      <div className="max-w-2xl">
        <span className="inline-flex items-center rounded-full bg-blush px-3.5 py-1 text-xs font-medium text-primary">
          {t("homeSections.giftingTags.0")} · {t("homeSections.giftingTags.1")} ·{" "}
          {t("homeSections.giftingTags.2")}
        </span>
        <h1 className="mt-3 font-serif text-3xl font-semibold tracking-tight text-ink sm:text-[40px]">
          {t("homeSections.giftingTitle")}
        </h1>
        <p className="mt-2.5 text-sm leading-relaxed text-muted sm:text-base">
          Curate two signature 50 ml bottles in a keepsake linen box with a handwritten
          note—starting at {formatINR(GIFT_BOX_PRICE)}.
        </p>
      </div>

      <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Left: 3 builder cards */}
        <div className="space-y-6 lg:col-span-7">
          <section className="rounded-[22px] border border-border bg-card p-5 shadow-xs sm:p-6">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-serif text-lg font-semibold text-ink">
                1. Pick 2 Signature Scents (50 ml each)
              </h2>
              <span className="text-xs font-medium text-muted">
                {selectedProducts.length} of 2 selected
              </span>
            </div>

            <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
              {scentOptions.map((item) => {
                const isSelected = selectedSlugs.includes(item.slug);
                const labelName = locale === "hi" ? item.name_hi : item.name;
                const labelFamily = locale === "hi" ? item.family_hi : item.category;
                return (
                  <button
                    key={item.slug}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => toggleScent(item.slug)}
                    className={`flex min-h-[68px] items-center gap-3 rounded-2xl border p-3 text-left transition-all ${
                      isSelected
                        ? "border-primary bg-blush/70 shadow-2xs"
                        : "border-border bg-ivory/60 hover:border-primary/40"
                    }`}
                  >
                    <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-xl bg-blush">
                      <ImageWithFallback
                        src={item.image}
                        alt={item.alt}
                        fill
                        sizes="48px"
                        className="object-cover"
                        fallbackTone={item.fallbackTone}
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="truncate text-sm font-semibold text-ink">
                        {labelName}
                      </div>
                      <div className="text-xs text-muted">
                        {labelFamily}
                        {isSelected ? " · Selected" : ""}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </section>

          <section className="rounded-[22px] border border-border bg-card p-5 shadow-xs sm:p-6">
            <h2 className="font-serif text-lg font-semibold text-ink">
              2. Choose Keepsake Box
            </h2>
            <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
              <button
                type="button"
                aria-pressed={boxType === "blush"}
                onClick={() => setBoxType("blush")}
                className={`flex min-h-[60px] items-center justify-between gap-3 rounded-2xl border px-4 py-3 text-left transition-colors ${
                  boxType === "blush"
                    ? "border-primary bg-blush/70"
                    : "border-border bg-ivory/60 hover:border-primary/40"
                }`}
              >
                <div>
                  <div className="text-sm font-semibold text-ink">
                    {t("pdp.blushLinenBox")}
                  </div>
                  <div className="text-xs text-muted">
                    {t("pdp.withCottonRibbon")}
                  </div>
                </div>
                {boxType === "blush" ? (
                  <CheckCircle2 className="h-5 w-5 shrink-0 text-primary" aria-hidden="true" />
                ) : (
                  <Circle className="h-5 w-5 shrink-0 text-muted" aria-hidden="true" />
                )}
              </button>

              <button
                type="button"
                aria-pressed={boxType === "lavender"}
                onClick={() => setBoxType("lavender")}
                className={`flex min-h-[60px] items-center justify-between gap-3 rounded-2xl border px-4 py-3 text-left transition-colors ${
                  boxType === "lavender"
                    ? "border-primary bg-lavender/90"
                    : "border-border bg-lavender/40 hover:border-primary/40"
                }`}
              >
                <div>
                  <div className="text-sm font-semibold text-ink">
                    {t("pdp.lavenderMistBox")}
                  </div>
                  <div className="text-xs text-muted">
                    {t("pdp.withPressedJasmine")}
                  </div>
                </div>
                {boxType === "lavender" ? (
                  <CheckCircle2 className="h-5 w-5 shrink-0 text-primary" aria-hidden="true" />
                ) : (
                  <Circle className="h-5 w-5 shrink-0 text-muted" aria-hidden="true" />
                )}
              </button>
            </div>
          </section>

          <section className="rounded-[22px] border border-border bg-card p-5 shadow-xs sm:p-6">
            <label
              htmlFor="gifting-builder-message"
              className="block font-serif text-lg font-semibold text-ink"
            >
              3. {t("pdp.handwrittenMessageLabel")}
            </label>
            <textarea
              id="gifting-builder-message"
              rows={3}
              maxLength={150}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder={t("pdp.giftNotePlaceholder")}
              className="mt-3 w-full rounded-2xl border border-border bg-ivory px-4 py-3 text-sm text-ink placeholder:text-muted"
            />
            <div className="mt-1 text-right text-xs text-muted">
              {message.length}/150
            </div>
          </section>
        </div>

        {/* Right: Live Gift Box Preview */}
        <div className="space-y-4 lg:col-span-5">
          <div
            className={`rounded-3xl border border-border p-5 shadow-xs sm:p-6 ${
              boxType === "blush" ? "bg-blush/65" : "bg-lavender/75"
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1 text-xs font-semibold text-ink">
                <Sparkles className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
                <span>Live Gift Box Preview</span>
              </span>
              <span className="rounded-full bg-clay px-2.5 py-0.5 text-[11px] font-semibold text-white">
                {t("pdp.savePrefix")} {formatINR(GIFT_BOX_SAVINGS)}
              </span>
            </div>

            <div className="mt-4 grid grid-cols-2 gap-3">
              {selectedProducts.map((item) => (
                <div
                  key={item.slug}
                  className="relative aspect-[4/3] overflow-hidden rounded-2xl border border-border bg-card"
                >
                  <ImageWithFallback
                    src={item.image}
                    alt={item.alt}
                    fill
                    sizes="200px"
                    className="object-cover"
                    fallbackTone={item.fallbackTone}
                  />
                </div>
              ))}
            </div>

            <div className="mt-4 rounded-2xl bg-card p-4 shadow-2xs">
              <div className="text-[11px] font-medium uppercase tracking-wider text-muted">
                Handwritten Card
              </div>
              <p className="mt-1.5 font-serif text-base leading-relaxed text-ink">
                {message.trim() || t("pdp.defaultGiftMessage")}
              </p>
            </div>
          </div>

          <div className="rounded-3xl border border-border bg-card p-5 shadow-xs sm:p-6">
            <div className="flex items-baseline justify-between gap-2">
              <div>
                <div className="font-serif text-lg font-semibold text-ink">
                  Custom Gift Duo
                </div>
                <div className="text-xs text-muted">
                  {selectedProducts.map((p) => (locale === "hi" ? p.name_hi : p.name)).join(" + ")} ·{" "}
                  {boxType === "blush" ? t("pdp.blushLinenBox") : t("pdp.lavenderMistBox")}
                </div>
              </div>
              <div className="text-right">
                <div className="text-xl font-semibold text-ink">
                  {formatINR(GIFT_BOX_PRICE)}
                </div>
                <div className="text-[11px] text-muted">{t("pdp.inclTaxes")}</div>
              </div>
            </div>

            <button
              type="button"
              onClick={handleAddGiftBox}
              className={`mt-4 inline-flex h-12 w-full items-center justify-center gap-2 rounded-full px-6 text-sm font-semibold text-white shadow-sm transition-all ${
                added
                  ? "bg-sage"
                  : "bg-gradient-to-r from-[#A8485A] to-[#8E3A4A] hover:-translate-y-0.5 hover:shadow-md"
              }`}
            >
              {added ? (
                <>
                  <Check className="h-4 w-4" aria-hidden="true" />
                  <span>{t("pdp.added")}</span>
                </>
              ) : (
                <span>Add Gift Box to Bag · {formatINR(GIFT_BOX_PRICE)}</span>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
