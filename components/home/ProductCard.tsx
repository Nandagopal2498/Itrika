"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Eye, Heart, Leaf, Star, X } from "lucide-react";
import { Product } from "@/data/products";
import { formatINR } from "@/lib/format";
import { ImageWithFallback } from "@/components/ImageWithFallback";
import { BottleImage } from "@/components/BottleImage";
import { NotifyMeSheet } from "@/components/NotifyMeSheet";
import { useBag } from "@/context/BagContext";
import { useWishlist } from "@/context/WishlistContext";
import { usePrefs } from "@/context/PrefsContext";
import { useLanguage } from "@/context/LanguageContext";

export function ProductCard({
  product,
  compact = false,
  showSizeChips = false,
  hidePickedBadge = false,
}: {
  product: Product;
  compact?: boolean;
  showSizeChips?: boolean;
  hidePickedBadge?: boolean;
}) {
  const { addItem } = useBag();
  const { isWishlisted, toggleWishlist, mounted } = useWishlist();
  const { matchesPrefs, prefs, mounted: prefsMounted } = usePrefs();
  const { t, locale } = useLanguage();
  const displayName = locale === "hi" ? product.name_hi : product.name;
  const displayNotes = locale === "hi" ? product.notes_hi : product.notesSummary;
  const displayFamily = locale === "hi" ? product.family_hi : product.category;
  const [justAdded, setJustAdded] = useState(false);
  const [notifyOpen, setNotifyOpen] = useState(false);
  const [quickViewOpen, setQuickViewOpen] = useState(false);
  const defaultIdx = Math.max(
    0,
    product.sizes.findIndex((s) => s.label === product.size)
  );
  const [selectedSizeIndex, setSelectedSizeIndex] = useState(defaultIdx);

  const activeSize = product.sizes[selectedSizeIndex];
  const displayPrice = activeSize?.price ?? product.price;
  const displaySizeLabel = activeSize?.label ?? product.size;

  const wishlisted = mounted && isWishlisted(product.slug);
  const hasPrefs =
    prefsMounted &&
    (prefs.families.length > 0 || (prefs.topPicks?.length ?? 0) > 0);
  const isPicked = !hidePickedBadge && hasPrefs && matchesPrefs(product);
  const isLowStock = product.inStock && product.stock <= product.lowStockThreshold;

  useEffect(() => {
    if (!justAdded) return;
    const timer = window.setTimeout(() => setJustAdded(false), 1500);
    return () => window.clearTimeout(timer);
  }, [justAdded]);

  const handleAddToBag = () => {
    if (!product.inStock) return;
    addItem({
      slug: product.slug,
      name: product.name,
      price: displayPrice,
      size: displaySizeLabel,
      image: product.image,
    });
    setJustAdded(true);
  };

  return (
    <article className="group relative flex flex-col overflow-hidden rounded-[20px] border border-border bg-card p-3 sm:p-3.5 shadow-xs transition-all duration-200 hover:-translate-y-1 hover:shadow-md">
      {/* Square / Tablet 4:3 product image */}
      <div
        className={`relative w-full overflow-hidden rounded-2xl bg-blush ${
          compact ? "aspect-square md:aspect-[4/3] lg:aspect-square" : "aspect-square"
        }`}
      >
        {product.useBottleSvg ? (
          <BottleImage
            alt={product.alt}
            scentFamily={product.scentFamily}
            isAttar={product.isAttar}
            className="transition-transform duration-300 group-hover:scale-[1.04]"
          />
        ) : (
          <ImageWithFallback
            src={product.image}
            alt={product.alt}
            fill
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 50vw, 25vw"
            className="object-cover transition-transform duration-300 group-hover:scale-[1.04]"
            fallbackTone={product.fallbackTone}
          />
        )}

        {!product.inStock ? (
          <span className="absolute left-2.5 top-2.5 z-10 rounded-full bg-lavender px-2.5 py-0.5 text-[11px] font-medium text-ink">
            {t("badges.soldOut")}
          </span>
        ) : product.bestseller ? (
          <span className="absolute left-2.5 top-2.5 z-10 rounded-full bg-clay px-2.5 py-0.5 text-[11px] font-medium text-white">
            {t("badges.bestseller")}
          </span>
        ) : Boolean((product as { isNew?: boolean }).isNew) ? (
          <span className="absolute left-2.5 top-2.5 z-10 rounded-full bg-primary px-2.5 py-0.5 text-[11px] font-medium text-white">
            {t("badges.new")}
          </span>
        ) : isPicked ? (
          <span className="absolute left-2.5 top-2.5 z-10 rounded-full bg-sage px-2.5 py-0.5 text-[11px] font-medium text-white">
            {t("pickedForYou.badge")}
          </span>
        ) : null}

        <div className="absolute right-2.5 top-2.5 z-10 flex items-center gap-1.5 transition-opacity duration-200 md:opacity-0 md:group-hover:opacity-100 md:focus-within:opacity-100">
          <button
            type="button"
            onClick={() => setQuickViewOpen(true)}
            aria-label={`Quick view ${product.name}`}
            className="flex h-9 w-9 items-center justify-center rounded-full bg-card/85 text-ink backdrop-blur-xs transition-colors hover:bg-card hover:text-primary"
          >
            <Eye className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => toggleWishlist(product.slug)}
            aria-label={wishlisted ? `Remove ${product.name} from wishlist` : `Save ${product.name} to wishlist`}
            aria-pressed={wishlisted}
            className="flex h-9 w-9 items-center justify-center rounded-full bg-card/85 text-ink backdrop-blur-xs transition-colors hover:bg-card"
          >
            <Heart
              className={`h-4 w-4 ${wishlisted ? "fill-primary text-primary" : "text-ink"}`}
              strokeWidth={1.75}
              aria-hidden="true"
            />
          </button>
        </div>
      </div>

      {/* Category & Rating · Longevity */}
      <div className="mt-3 flex items-center justify-between gap-1 text-[11px] sm:text-xs">
        <span className="font-medium uppercase tracking-wider text-primary">
          {displayFamily}
        </span>
        <span className="inline-flex items-center gap-1 font-medium text-muted">
          <span>{product.rating.toFixed(1)}</span>
          <Star className="h-3 w-3 fill-clay text-clay" aria-hidden="true" />
          <span>({product.reviewCount})</span>
          {!product.isSampler && (
            <span
              title={
                locale === "hi"
                  ? `सुगंध की अवधि: ${product.longevityHours} घंटे`
                  : `Longevity: lasts ${product.longevityHours} hours`
              }
              aria-label={`Longevity ${product.longevityHours} hours`}
            >
              · {product.longevityHours}h {locale === "hi" ? "टिकाव" : "wear"}
            </span>
          )}
        </span>
      </div>

      {/* Stretched link on title so card navigates to /product/[slug] */}
      <h3 className="mt-1 font-serif text-base font-semibold text-ink sm:text-lg">
        <Link
          href={`/product/${product.slug}`}
          className="after:absolute after:inset-0 after:content-[''] group-hover:text-primary"
        >
          {displayName}
        </Link>
      </h3>

      <div className="mt-2 flex flex-wrap gap-1.5" aria-label="Fragrance notes">
        {displayNotes.slice(0, 3).map((note) => (
          <span
            key={note}
            className="inline-flex items-center gap-1 rounded-full border border-border/80 bg-ivory px-2 py-0.5 text-[11px] font-medium text-muted"
          >
            <Leaf className="h-2.5 w-2.5 shrink-0 text-sage" aria-hidden="true" />
            <span>{note}</span>
          </span>
        ))}
      </div>

      {isLowStock && (
        <p className="mt-1 text-[11px] font-semibold text-clay">
          {t("badges.onlyLeftPrefix")} {product.stock} {t("badges.onlyLeftSuffix")}
        </p>
      )}

      {showSizeChips && product.sizes.length > 1 && (
        <div className="relative z-10 mt-2.5 flex flex-wrap gap-1.5">
          {product.sizes
            .filter((s) => s.ml >= 30 || product.sizes.length <= 3)
            .map((size) => {
              const idx = product.sizes.findIndex((x) => x.label === size.label);
              const active = idx === selectedSizeIndex;
              const soldOut = size.stock === 0;
              return (
                <button
                  key={size.label}
                  type="button"
                  disabled={soldOut}
                  onClick={() => setSelectedSizeIndex(idx)}
                  className={`rounded-full border px-2 py-0.5 text-[10px] font-medium transition-colors ${
                    soldOut
                      ? "cursor-not-allowed border-border bg-ivory text-muted line-through opacity-50"
                      : active
                        ? "border-primary bg-blush/80 font-semibold text-primary"
                        : "border-border bg-ivory text-ink hover:border-primary/40"
                  }`}
                >
                  {size.ml} ml
                </button>
              );
            })}
        </div>
      )}

      {/* Price + Round Add / Tablet Add to Bag / Notify Me button */}
      <div
        className={`mt-auto flex items-center justify-between gap-2 ${
          compact
            ? "pt-3.5 md:mt-3.5 md:border-t md:border-border md:pt-3 lg:mt-auto lg:border-0 lg:pt-3.5"
            : "pt-3.5"
        }`}
      >
        <div className="text-xs sm:text-sm">
          <span className="font-semibold text-ink">{formatINR(displayPrice)}</span>
          {!product.isSampler && (
            <span className="text-muted md:hidden lg:inline"> · {displaySizeLabel}</span>
          )}
        </div>

        {!product.inStock ? (
          <button
            type="button"
            onClick={() => setNotifyOpen(true)}
            aria-label={`Notify me when ${product.name} is back in stock`}
            className="relative z-10 inline-flex h-10 shrink-0 items-center justify-center rounded-full bg-sage px-4 text-xs font-medium text-white transition-opacity hover:opacity-90"
          >
            {t("badges.notifyMe")}
          </button>
        ) : (
          <button
            type="button"
            onClick={handleAddToBag}
            aria-label={`Add ${product.name} to bag`}
            className={`relative z-10 inline-flex h-10 shrink-0 items-center justify-center rounded-full px-4 text-xs font-medium transition-colors ${
              justAdded
                ? "bg-sage text-white"
                : "bg-primary text-white hover:bg-primary-hover"
            }`}
          >
            {justAdded ? (
              t("bestSellers.added")
            ) : compact ? (
              <>
                <span className="hidden md:inline lg:hidden">{t("bestSellers.addToBag")}</span>
                <span className="md:hidden lg:inline">{t("badges.addShort")}</span>
              </>
            ) : (
              t("badges.addShort")
            )}
          </button>
        )}
      </div>

      <NotifyMeSheet
        open={notifyOpen}
        productName={product.name}
        onClose={() => setNotifyOpen(false)}
      />

      {quickViewOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-ink/45 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-label={`Quick view ${product.name}`}
          onClick={() => setQuickViewOpen(false)}
          onKeyDown={(e) => {
            if (e.key === "Escape") setQuickViewOpen(false);
          }}
        >
          <div
            className="relative w-full max-w-lg overflow-hidden rounded-[24px] border border-border bg-card p-5 shadow-xl sm:p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setQuickViewOpen(false)}
              aria-label="Close quick view"
              className="absolute right-4 top-4 flex h-9 w-9 items-center justify-center rounded-full border border-border bg-ivory text-ink transition-colors hover:border-primary/40 hover:text-primary"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <div className="relative aspect-square overflow-hidden rounded-2xl bg-blush">
                {product.useBottleSvg ? (
                  <BottleImage
                    alt={product.alt}
                    scentFamily={product.scentFamily}
                    isAttar={product.isAttar}
                  />
                ) : (
                  <ImageWithFallback
                    src={product.image}
                    alt={product.alt}
                    fill
                    sizes="(max-width: 640px) 80vw, 240px"
                    className="object-cover"
                    fallbackTone={product.fallbackTone}
                  />
                )}
              </div>

              <div className="flex flex-col">
                <span className="text-[11px] font-medium uppercase tracking-wider text-primary">
                  {product.category}
                </span>
                <h4 className="mt-1 font-serif text-xl font-semibold text-ink">
                  {product.name}
                </h4>
                <div className="mt-1 flex items-center gap-1 text-xs text-muted">
                  <span className="font-medium text-ink">{product.rating.toFixed(1)}</span>
                  <Star className="h-3.5 w-3.5 fill-clay text-clay" aria-hidden="true" />
                  <span>({product.reviewCount} reviews)</span>
                  {!product.isSampler && (
            <span
              title={
                locale === "hi"
                  ? `सुगंध की अवधि: ${product.longevityHours} घंटे`
                  : `Longevity: lasts ${product.longevityHours} hours`
              }
              aria-label={`Longevity ${product.longevityHours} hours`}
            >
              · {product.longevityHours}h {locale === "hi" ? "टिकाव" : "wear"}
            </span>
          )}
                </div>
                <p className="mt-2.5 line-clamp-3 text-xs leading-relaxed text-muted">
                  {product.description}
                </p>

                <div className="mt-3 space-y-1 text-[11px] text-muted">
                  <p><span className="font-semibold text-ink">Top:</span> {product.notes.top.join(", ")}</p>
                  <p><span className="font-semibold text-ink">Heart:</span> {product.notes.heart.join(", ")}</p>
                  <p><span className="font-semibold text-ink">Base:</span> {product.notes.base.join(", ")}</p>
                </div>

                {product.sizes && product.sizes.length > 0 && (
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {product.sizes.map((s, idx) => (
                      <button
                        key={s.label}
                        type="button"
                        onClick={() => setSelectedSizeIndex(idx)}
                        className={`rounded-full border px-2.5 py-1 text-[11px] font-medium transition-colors ${
                          selectedSizeIndex === idx
                            ? "border-primary bg-blush/80 text-primary"
                            : "border-border bg-ivory text-ink hover:border-primary/40"
                        }`}
                      >
                        {s.label}
                      </button>
                    ))}
                  </div>
                )}

                <div className="mt-auto pt-4">
                  <div className="mb-2.5 flex items-baseline justify-between">
                    <span className="text-base font-semibold text-ink">
                      {formatINR(
                        product.sizes?.[selectedSizeIndex]?.price ?? product.price
                      )}
                    </span>
                    <span className="text-[11px] text-muted">Inclusive of all taxes</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      disabled={!product.inStock}
                      onClick={() => {
                        const chosen = product.sizes?.[selectedSizeIndex];
                        addItem({
                          slug: product.slug,
                          name: product.name,
                          price: chosen?.price ?? product.price,
                          size: chosen?.label ?? product.size,
                          image: product.image,
                        });
                        setJustAdded(true);
                        setQuickViewOpen(false);
                      }}
                      className="inline-flex h-10 flex-1 items-center justify-center rounded-full bg-primary px-4 text-xs font-medium text-white transition-colors hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      {product.inStock ? "Add to Bag" : "Sold Out"}
                    </button>
                    <Link
                      href={`/product/${product.slug}`}
                      onClick={() => setQuickViewOpen(false)}
                      className="inline-flex h-10 items-center justify-center rounded-full border border-border px-3.5 text-xs font-medium text-ink transition-colors hover:border-primary/40 hover:text-primary"
                    >
                      Details
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </article>
  );
}

export function ProductCardSkeleton({ compact = false }: { compact?: boolean }) {
  return (
    <div
      aria-hidden="true"
      className="flex animate-pulse flex-col overflow-hidden rounded-[22px] border border-border bg-card p-3 sm:p-3.5"
    >
      <div
        className={`w-full rounded-2xl bg-blush/60 ${
          compact ? "aspect-square md:aspect-[4/3] lg:aspect-square" : "aspect-square"
        }`}
      />
      <div className="mt-3 flex items-center justify-between gap-2">
        <div className="h-3 w-14 rounded-full bg-blush/70" />
        <div className="h-3 w-16 rounded-full bg-ivory" />
      </div>
      <div className="mt-2 h-5 w-3/4 rounded-md bg-ivory" />
      <div className="mt-2 flex gap-1.5">
        <div className="h-5 w-16 rounded-full bg-ivory" />
        <div className="h-5 w-14 rounded-full bg-ivory" />
      </div>
      <div className="mt-auto flex items-center justify-between pt-3.5">
        <div className="h-4 w-20 rounded-md bg-ivory" />
        <div className="h-10 w-16 rounded-full bg-blush/70" />
      </div>
    </div>
  );
}
