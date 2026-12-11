"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Check,
  CheckCircle2,
  Circle,
  Droplets,
  Flower2,
  Heart,
  Plus,
  ShoppingBag,
  Sparkles,
  Star,
  Trees,
  Truck,
  X,
} from "lucide-react";
import { DISCOVERY_SET, PRODUCTS, Product, ProductSize } from "@/data/products";
import { formatINR } from "@/lib/format";
import {
  getEstimatedDeliveryDate,
  isCodBlockedPincode,
} from "@/lib/pincode";
import { isValidPincode, usePincode } from "@/context/PincodeContext";
import { useLanguage } from "@/context/LanguageContext";
import { ImageWithFallback } from "@/components/ImageWithFallback";
import { BottleImage } from "@/components/BottleImage";
import { NotifyMeSheet } from "@/components/NotifyMeSheet";
import { SizeSelector } from "@/components/product/SizeSelector";
import { DeliveryCheck } from "@/components/product/DeliveryCheck";
import { NotesPyramid } from "@/components/product/NotesPyramid";
import { Accordion } from "@/components/product/Accordion";
import { ReviewCard } from "@/components/product/ReviewCard";
import { ProductCard } from "@/components/home/ProductCard";
import { useBag } from "@/context/BagContext";
import { useWishlist } from "@/context/WishlistContext";

const GIFT_NOTE_LIMIT = 150;

export function ProductDetailClient({ product }: { product: Product }) {
  const router = useRouter();
  const { addItem } = useBag();
  const { isWishlisted, toggleWishlist, mounted } = useWishlist();
  const { pincode, mounted: pinMounted, setPincode } = usePincode();
  const { t, locale } = useLanguage();

  const defaultSize =
    product.sizes.find((s) => s.label === product.size) ?? product.sizes[0];
  const [selectedSize, setSelectedSize] = useState<ProductSize>(defaultSize);
  const [activeImageIdx, setActiveImageIdx] = useState(0);
  const [giftWrap, setGiftWrap] = useState(false);
  const [giftBox, setGiftBox] = useState<"blush" | "lavender">("blush");
  const [giftNote, setGiftNote] = useState("");
  const [justAdded, setJustAdded] = useState(false);
  const [duoAdded, setDuoAdded] = useState(false);
  const [setAdded, setSetAdded] = useState(false);
  const [notifyOpen, setNotifyOpen] = useState(false);
  const [openAccordion, setOpenAccordion] = useState<"ingredients" | "shipping" | null>("ingredients");
  const [showStickyMiniBar, setShowStickyMiniBar] = useState(false);
  const desktopAddBtnRef = useRef<HTMLDivElement>(null);

  // Only Itrika local product/studio 1:1 images for the 3 thumbnails, varied by scent family
  const galleryImages: [string, string, string] =
    product.isAttar
      ? [product.image, "/images/products/studio-attar.jpg", "/images/products/studio-woody.jpg"]
      : product.scentFamily === "Woody" || product.scentFamily === "Spicy"
        ? [product.image, "/images/products/studio-woody.jpg", "/images/products/studio-attar.jpg"]
        : product.scentFamily === "Fresh" || product.scentFamily === "Gourmand"
          ? [product.image, "/images/products/studio-fresh.jpg", "/images/products/studio-floral.jpg"]
          : [product.image, "/images/products/studio-floral.jpg", "/images/products/studio-fresh.jpg"];

  // Mobile pincode sheet state
  const [pinSheetOpen, setPinSheetOpen] = useState(false);
  const [pinDraft, setPinDraft] = useState("");
  const [pinError, setPinError] = useState<string | null>(null);
  const changePinBtnRef = useRef<HTMLButtonElement>(null);
  const pinInputRef = useRef<HTMLInputElement>(null);

  // Swipe tracking for mobile hero gallery
  const touchStartX = useRef<number | null>(null);

  const wishlisted = mounted && isWishlisted(product.slug);

  const displayName = locale === "hi" ? product.name_hi : product.name;
  const displayFamily = locale === "hi" ? product.family_hi : product.category;

  // Pair product for Scent Layering Ritual (Chandan Noon 10 ml Attar, or fallback)
  const chandanNoon = PRODUCTS.find((p) => p.slug === "chandan-noon") ?? PRODUCTS[0];
  const chandanAttarSize =
    chandanNoon.sizes.find((s) => s.ml === 10) ?? chandanNoon.sizes[0];
  const duoPrice = selectedSize.price + chandanAttarSize.price;

  useEffect(() => {
    if (!justAdded) return;
    const timer = window.setTimeout(() => setJustAdded(false), 1500);
    return () => window.clearTimeout(timer);
  }, [justAdded]);

  useEffect(() => {
    if (!duoAdded) return;
    const timer = window.setTimeout(() => setDuoAdded(false), 1800);
    return () => window.clearTimeout(timer);
  }, [duoAdded]);

  useEffect(() => {
    if (!setAdded) return;
    const timer = window.setTimeout(() => setSetAdded(false), 1800);
    return () => window.clearTimeout(timer);
  }, [setAdded]);

  useEffect(() => {
    const el = desktopAddBtnRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        setShowStickyMiniBar(!entry.isIntersecting && entry.boundingClientRect.top < 0);
      },
      { threshold: 0 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!pinSheetOpen) return;
    setPinDraft(pincode);
    setPinError(null);
    pinInputRef.current?.focus();

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setPinSheetOpen(false);
        changePinBtnRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [pinSheetOpen, pincode]);

  const handleAddToBag = () => {
    if (!product.inStock) return;
    addItem({
      slug: product.slug,
      name: product.name,
      price: selectedSize.price,
      size: selectedSize.label,
      image: product.image,
      giftWrap,
      giftNote: giftWrap && giftNote.trim() ? giftNote.trim() : undefined,
    });
    setJustAdded(true);
  };

  const handleAddDuo = () => {
    if (!product.inStock) return;
    addItem(
      {
        slug: product.slug,
        name: product.name,
        price: selectedSize.price,
        size: selectedSize.label,
        image: product.image,
      },
      false
    );
    addItem(
      {
        slug: chandanNoon.slug,
        name: chandanNoon.name,
        price: chandanAttarSize.price,
        size: chandanAttarSize.label,
        image: chandanNoon.image,
      },
      true
    );
    setDuoAdded(true);
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null) return;
    const diff = touchStartX.current - e.changedTouches[0].clientX;
    if (Math.abs(diff) > 40) {
      if (diff > 0) {
        setActiveImageIdx((prev) => (prev + 1) % product.images.length);
      } else {
        setActiveImageIdx(
          (prev) => (prev - 1 + product.images.length) % product.images.length
        );
      }
    }
    touchStartX.current = null;
  };

  const handleGalleryKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowRight") {
      e.preventDefault();
      setActiveImageIdx((prev) => (prev + 1) % product.images.length);
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      setActiveImageIdx(
        (prev) => (prev - 1 + product.images.length) % product.images.length
      );
    }
  };

  const handlePinSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isValidPincode(pinDraft)) {
      setPinError(t("pdp.invalidPin"));
      return;
    }
    if (pinDraft.startsWith("00") || pinDraft.startsWith("99")) {
      setPinError(t("pdp.deliveryUnavailable"));
      return;
    }
    setPincode(pinDraft);
    setPinSheetOpen(false);
    changePinBtnRef.current?.focus();
  };

  // Show only perfumes & attars (never Discovery Set): same family first, then bestsellers
  const nonSamplerOthers = PRODUCTS.filter(
    (p) => p.slug !== product.slug && !p.isSampler
  );
  const sameFamily = nonSamplerOthers.filter(
    (p) => p.scentFamily === product.scentFamily
  );
  const otherBestsellers = nonSamplerOthers
    .filter((p) => p.scentFamily !== product.scentFamily)
    .sort((a, b) => Number(b.bestseller) - Number(a.bestseller));
  const relatedList = [...sameFamily, ...otherBestsellers].slice(0, 4);

  const floralCount = PRODUCTS.filter((p) => p.scentFamily === "Floral").length;
  const woodyCount = PRODUCTS.filter((p) => p.scentFamily === "Woody").length;
  const attarCount = PRODUCTS.filter((p) => p.isAttar).length;

  const activePincode = pinMounted ? pincode : "560001";
  const estDate = getEstimatedDeliveryDate(activePincode, locale);
  const codAvailable = !isCodBlockedPincode(activePincode);
  const isLowStock = product.inStock && product.stock <= product.lowStockThreshold;

  // Compute savings chip if a larger size is cheaper per ml than the smallest size
  const sortedByMl = [...product.sizes]
    .filter((s) => s.ml > 0)
    .sort((a, b) => a.ml - b.ml);
  const baseSmallSize = sortedByMl[0];
  let savingsAmount = 0;
  if (
    baseSmallSize &&
    selectedSize.ml > baseSmallSize.ml &&
    baseSmallSize.ml > 0
  ) {
    const smallPerMl = baseSmallSize.price / baseSmallSize.ml;
    const currentPerMl = selectedSize.price / selectedSize.ml;
    if (currentPerMl < smallPerMl) {
      savingsAmount = Math.round((smallPerMl - currentPerMl) * selectedSize.ml);
    }
  }

  const productJsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    description: product.description,
    image: product.images,
    brand: { "@type": "Brand", name: "Itrika" },
    offers: {
      "@type": "Offer",
      priceCurrency: "INR",
      price: selectedSize.price,
      availability: product.inStock
        ? "https://schema.org/InStock"
        : "https://schema.org/OutOfStock",
    },
    aggregateRating: {
      "@type": "AggregateRating",
      ratingValue: product.rating,
      reviewCount: product.reviewCount,
    },
  };

  const handleToggleGiftWrap = () => {
    setGiftWrap((prev) => {
      const next = !prev;
      if (next) {
        setGiftBox("blush");
        if (!giftNote) {
          setGiftNote(t("pdp.defaultGiftMessage"));
        }
      }
      return next;
    });
  };

  const handleSelectGiftBox = (box: "blush" | "lavender") => {
    setGiftBox(box);
    setGiftWrap(true);
    if (!giftNote) {
      setGiftNote(t("pdp.defaultGiftMessage"));
    }
  };

  const handleAddDiscoverySet = () => {
    addItem({
      slug: DISCOVERY_SET.slug,
      name: DISCOVERY_SET.name,
      price: DISCOVERY_SET.price,
      size: DISCOVERY_SET.size,
      image: DISCOVERY_SET.image,
    });
    setSetAdded(true);
  };

  const renderGiftWrapCard = (idSuffix: string) => (
    <div className="rounded-[20px] border border-border bg-card p-4 shadow-xs">
      <div className="flex items-center justify-between gap-3">
        <div>
          <div className="text-sm font-semibold text-ink">
            {t("pdp.giftWrapTitle")}
          </div>
          <div className="text-xs text-muted">{t("pdp.giftWrapSub")}</div>
        </div>
        <div className="flex items-center gap-2.5">
          <span className="shrink-0 rounded-full bg-blush px-2.5 py-0.5 text-[11px] font-semibold text-primary">
            {t("pdp.freeLabel")}
          </span>
          <button
            type="button"
            role="switch"
            aria-checked={giftWrap}
            aria-label={t("pdp.giftWrapTitle")}
            onClick={handleToggleGiftWrap}
            className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full transition-colors ${
              giftWrap ? "bg-primary" : "bg-border"
            }`}
          >
            <span
              className={`inline-block h-5 w-5 transform rounded-full bg-white shadow-xs transition-transform ${
                giftWrap ? "translate-x-5" : "translate-x-0.5"
              }`}
            />
          </button>
        </div>
      </div>

      {giftWrap && (
        <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
          <button
            type="button"
            onClick={() => handleSelectGiftBox("blush")}
            aria-pressed={giftBox === "blush"}
            className={`flex min-h-[56px] items-center justify-between gap-3 rounded-2xl border px-3.5 py-2.5 text-left transition-colors ${
              giftBox === "blush"
                ? "border-primary bg-blush/70"
                : "border-border bg-ivory/60 hover:border-primary/40"
            }`}
          >
            <div>
              <div className="text-xs font-semibold text-ink">
                {t("pdp.blushLinenBox")}
              </div>
              <div className="text-[11px] text-muted">
                {t("pdp.withCottonRibbon")}
              </div>
            </div>
            {giftBox === "blush" ? (
              <CheckCircle2 className="h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
            ) : (
              <Circle className="h-4 w-4 shrink-0 text-muted" aria-hidden="true" />
            )}
          </button>

          <button
            type="button"
            onClick={() => handleSelectGiftBox("lavender")}
            aria-pressed={giftBox === "lavender"}
            className={`flex min-h-[56px] items-center justify-between gap-3 rounded-2xl border px-3.5 py-2.5 text-left transition-colors ${
              giftBox === "lavender"
                ? "border-primary bg-lavender/90"
                : "border-border bg-lavender/40 hover:border-primary/40"
            }`}
          >
            <div>
              <div className="text-xs font-semibold text-ink">
                {t("pdp.lavenderMistBox")}
              </div>
              <div className="text-[11px] text-muted">
                {t("pdp.withPressedJasmine")}
              </div>
            </div>
            {giftBox === "lavender" ? (
              <CheckCircle2 className="h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
            ) : (
              <Circle className="h-4 w-4 shrink-0 text-muted" aria-hidden="true" />
            )}
          </button>
        </div>
      )}

      {giftWrap && (
        <div className="mt-3">
          <label
            htmlFor={`gift-note-input-${idSuffix}`}
            className="mb-1.5 block text-xs font-semibold text-ink"
          >
            {t("pdp.handwrittenMessageLabel")}
          </label>
          <textarea
            id={`gift-note-input-${idSuffix}`}
            rows={2}
            maxLength={GIFT_NOTE_LIMIT}
            value={giftNote}
            onChange={(e) => setGiftNote(e.target.value)}
            placeholder={t("pdp.giftNotePlaceholder")}
            className="w-full rounded-xl border border-border bg-ivory px-3.5 py-2.5 text-sm text-ink placeholder:text-muted"
          />
          <div className="mt-1 text-right text-[11px] text-muted">
            {giftNote.length}/{GIFT_NOTE_LIMIT}
          </div>
        </div>
      )}

      <div className="mt-3 border-t border-border/70 pt-2.5">
        <Link
          href="/gifting"
          className="inline-flex items-center text-xs font-semibold text-primary underline-offset-4 hover:underline"
        >
          {t("pdp.buildFullGiftBox")} →
        </Link>
      </div>
    </div>
  );

  const renderScentFamilyStrip = () => {
    const isFloral = product.scentFamily === "Floral";
    const isWoody = product.scentFamily === "Woody";
    const isAttar = product.isAttar;

    return (
      <section aria-label={t("pdp.shopByScentFamily")} className="mt-12">
        <h2 className="font-serif text-xl font-semibold text-ink sm:text-2xl">
          {t("pdp.shopByScentFamily")}
        </h2>
        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
          <Link
            href="/shop?family=floral"
            className={`flex min-h-[76px] items-center justify-between rounded-[20px] bg-blush/65 px-4 py-3.5 shadow-2xs transition-all duration-200 hover:-translate-y-0.5 hover:shadow-sm ${
              isFloral
                ? "border-2 border-primary ring-2 ring-primary/15"
                : "border border-border hover:border-primary/40"
            }`}
          >
            <div>
              <div className="text-sm font-semibold text-ink">
                {t("pdp.floralTitle")}{" "}
                <span className="text-xs font-medium text-primary">
                  · {floralCount} {t("pdp.scentsCountSuffix")}
                </span>
              </div>
              <div className="mt-0.5 text-xs text-muted">{t("pdp.floralSub")}</div>
            </div>
            <Flower2 className="h-5 w-5 shrink-0 text-primary" strokeWidth={1.75} aria-hidden="true" />
          </Link>
          <Link
            href="/shop?family=woody"
            className={`flex min-h-[76px] items-center justify-between rounded-[20px] bg-lavender/75 px-4 py-3.5 shadow-2xs transition-all duration-200 hover:-translate-y-0.5 hover:shadow-sm ${
              isWoody
                ? "border-2 border-primary ring-2 ring-primary/15"
                : "border border-border hover:border-primary/40"
            }`}
          >
            <div>
              <div className="text-sm font-semibold text-ink">
                {t("pdp.woodyTitle")}{" "}
                <span className="text-xs font-medium text-primary">
                  · {woodyCount} {t("pdp.scentsCountSuffix")}
                </span>
              </div>
              <div className="mt-0.5 text-xs text-muted">{t("pdp.woodySub")}</div>
            </div>
            <Trees className="h-5 w-5 shrink-0 text-ink" strokeWidth={1.75} aria-hidden="true" />
          </Link>
          <Link
            href="/shop?family=attar"
            className={`flex min-h-[76px] items-center justify-between rounded-[20px] bg-card px-4 py-3.5 shadow-2xs transition-all duration-200 hover:-translate-y-0.5 hover:shadow-sm ${
              isAttar
                ? "border-2 border-primary ring-2 ring-primary/15"
                : "border border-border hover:border-primary/40"
            }`}
          >
            <div>
              <div className="text-sm font-semibold text-ink">
                {t("pdp.pureAttarTitle")}{" "}
                <span className="text-xs font-medium text-primary">
                  · {attarCount} {t("pdp.scentsCountSuffix")}
                </span>
              </div>
              <div className="mt-0.5 text-xs text-muted">{t("pdp.pureAttarSub")}</div>
            </div>
            <Droplets className="h-5 w-5 shrink-0 text-primary" strokeWidth={1.75} aria-hidden="true" />
          </Link>
        </div>
      </section>
    );
  };

  const renderDiscoveryBanner = () => (
    <section
      aria-label={t("pdp.discoveryBannerTitle")}
      className="group mt-10 flex flex-col items-start justify-between gap-5 rounded-3xl border border-lavender bg-gradient-to-r from-lavender/90 via-lavender/75 to-blush/40 p-5 shadow-xs transition-shadow hover:shadow-md sm:flex-row sm:items-center sm:p-6"
    >
      <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-center">
        <div className="relative aspect-[4/3] w-full overflow-hidden rounded-2xl bg-card sm:h-32 sm:w-44 sm:shrink-0">
          <ImageWithFallback
            src={DISCOVERY_SET.image}
            alt={DISCOVERY_SET.alt}
            fill
            sizes="(max-width: 640px) 100vw, 176px"
            className="object-cover transition-transform duration-300 group-hover:-rotate-2 group-hover:scale-[1.03]"
            fallbackTone="lavender"
          />
        </div>
        <div>
          <span className="text-[11px] font-semibold uppercase tracking-wider text-primary">
            {t("pdp.discoveryBannerMeta")}
          </span>
          <h2 className="mt-0.5 font-serif text-xl font-semibold text-ink sm:text-2xl">
            {t("pdp.discoveryBannerTitle")}
          </h2>
          <p className="mt-1 max-w-md text-xs leading-relaxed text-muted sm:text-sm">
            {t("pdp.discoveryBannerDesc")}
          </p>
          <p className="mt-2 text-[11px] font-semibold text-primary sm:text-xs">
            {t("pdp.discoveryBannerSteps")}
          </p>
        </div>
      </div>

      <button
        type="button"
        onClick={handleAddDiscoverySet}
        className={`inline-flex h-11 w-full shrink-0 items-center justify-center rounded-full px-6 text-xs font-semibold text-white shadow-xs transition-all sm:w-auto sm:text-sm ${
          setAdded
            ? "bg-sage"
            : "bg-gradient-to-r from-[#A8485A] to-[#8E3A4A] hover:-translate-y-0.5 hover:shadow-md"
        }`}
      >
        {setAdded
          ? t("pdp.added")
          : `${t("pdp.addSet")} · ${formatINR(DISCOVERY_SET.price)}`}
      </button>
    </section>
  );

  const renderAccordions = () => (
    <div className="space-y-3">
      <Accordion
        title={t("pdp.ingredientsTitle")}
        open={openAccordion === "ingredients"}
        onToggle={() =>
          setOpenAccordion((prev) =>
            prev === "ingredients" ? null : "ingredients"
          )
        }
      >
        {product.ingredients}
      </Accordion>
      <Accordion
        title={t("pdp.shippingTitle")}
        open={openAccordion === "shipping"}
        onToggle={() =>
          setOpenAccordion((prev) => (prev === "shipping" ? null : "shipping"))
        }
      >
        {t("pdp.shippingBody")}
      </Accordion>
    </div>
  );

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(productJsonLd) }}
      />

      {/* MOBILE (< 768px) Product Detail Layout */}
      <div className="pb-40 md:hidden">
        {/* Mobile Header: back arrow, product name centered, heart */}
        <header
          style={{ paddingTop: "env(safe-area-inset-top, 0px)" }}
          className="sticky top-0 z-30 flex min-h-[56px] items-center justify-between border-b border-border bg-ivory/95 px-3 backdrop-blur-sm"
        >
          <button
            type="button"
            onClick={() => router.back()}
            aria-label={t("pdp.backAria")}
            className="inline-flex h-11 w-11 items-center justify-center rounded-full text-ink hover:bg-blush/50"
          >
            <ArrowLeft className="h-5 w-5" strokeWidth={1.75} />
          </button>

          <span className="truncate px-2 text-sm font-semibold text-ink">
            {displayName}
          </span>

          <button
            type="button"
            onClick={() => toggleWishlist(product.slug)}
            aria-label={
              wishlisted
                ? `Remove ${product.name} from wishlist`
                : `Save ${product.name} to wishlist`
            }
            aria-pressed={wishlisted}
            className="inline-flex h-11 w-11 items-center justify-center rounded-full text-ink hover:bg-blush/50"
          >
            <Heart
              className={`h-5 w-5 ${
                wishlisted ? "fill-primary text-primary" : "text-primary"
              }`}
              strokeWidth={1.75}
            />
          </button>
        </header>

        <div className="space-y-4 px-4 pt-4">
          {/* Swipeable Hero Image Gallery */}
          <div>
            <div
              tabIndex={0}
              onKeyDown={handleGalleryKeyDown}
              onTouchStart={handleTouchStart}
              onTouchEnd={handleTouchEnd}
              className="relative aspect-[4/3] w-full overflow-hidden rounded-3xl border border-border bg-blush shadow-xs"
            >
              {product.useBottleSvg ? (
                <BottleImage
                  alt={product.alt}
                  scentFamily={product.scentFamily}
                  isAttar={product.isAttar}
                />
              ) : (
                <ImageWithFallback
                  src={galleryImages[activeImageIdx]}
                  alt={product.alt}
                  fill
                  priority
                  sizes="100vw"
                  className="object-cover transition-opacity duration-300"
                  fallbackTone={product.fallbackTone}
                />
              )}
              {!product.useBottleSvg && (
                <span className="absolute bottom-3 right-3 rounded-full bg-ink/70 px-2.5 py-0.5 text-[11px] font-medium text-white backdrop-blur-xs">
                  {activeImageIdx + 1}/{galleryImages.length}
                </span>
              )}
            </div>

            {galleryImages.length > 1 && (
              <div className="mt-2.5 flex items-center justify-center gap-1.5">
                {galleryImages.map((_, idx) => (
                  <button
                    key={idx}
                    type="button"
                    aria-label={`View image ${idx + 1}`}
                    onClick={() => setActiveImageIdx(idx)}
                    className={`h-2 rounded-full transition-all ${
                      idx === activeImageIdx
                        ? "w-5 bg-primary"
                        : "w-2 bg-border"
                    }`}
                  />
                ))}
              </div>
            )}
          </div>

          {/* Tag chip + Rating & wear */}
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <Link
              href={`/shop?category=${encodeURIComponent(product.scentFamily)}`}
              className="rounded-full bg-blush px-3 py-1 font-medium text-primary hover:bg-blush/80"
            >
              {displayFamily} · {t("pdp.unisex")}
            </Link>
            <span className="inline-flex items-center gap-1 font-medium text-ink">
              <span>{product.rating.toFixed(1)}</span>
              <Star className="h-3.5 w-3.5 fill-clay text-clay" aria-hidden="true" />
              <span className="text-muted">
                · {product.longevityHours}–{product.longevityHours + 2}h {t("pdp.wearSuffix")}
              </span>
            </span>
          </div>

          {/* Name + description */}
          <div>
            <h1 className="font-serif text-[28px] font-semibold leading-tight text-ink">
              {displayName}
            </h1>
            <p className="mt-1.5 text-sm leading-relaxed text-muted">
              {product.description}
            </p>
          </div>

          {/* Size selector */}
          <SizeSelector
            sizes={product.sizes}
            selectedLabel={selectedSize.label}
            onSelect={setSelectedSize}
          />

          {/* Notes Pyramid card */}
          <div className="rounded-2xl border border-border bg-card p-4 shadow-xs">
            <h2 className="font-serif text-base font-semibold text-ink">
              {t("pdp.notesPyramidMobileTitle")}
            </h2>
            <div className="mt-3 space-y-2">
              <div className="flex items-center justify-between gap-3 rounded-xl bg-blush/70 px-3.5 py-2.5 text-xs">
                <span className="font-semibold text-primary">{t("pdp.top")}</span>
                <span className="text-right font-medium text-ink">
                  {locale === "hi" && product.notes_hi[1]
                    ? product.notes_hi[1]
                    : product.notes.top.join(", ")}
                </span>
              </div>
              <div className="flex items-center justify-between gap-3 rounded-xl bg-lavender/80 px-3.5 py-2.5 text-xs">
                <span className="font-semibold text-primary">{t("pdp.heart")}</span>
                <span className="text-right font-medium text-ink">
                  {locale === "hi" && product.notes_hi[0]
                    ? product.notes_hi[0]
                    : product.notes.heart.join(", ")}
                </span>
              </div>
              <div className="flex items-center justify-between gap-3 rounded-xl bg-[#F5EFE6] px-3.5 py-2.5 text-xs">
                <span className="font-semibold text-[#7D5E42]">{t("pdp.base")}</span>
                <span className="text-right font-medium text-ink">
                  {locale === "hi" && product.notes_hi[2]
                    ? product.notes_hi[2]
                    : product.notes.base.join(", ")}
                </span>
              </div>
            </div>
          </div>

          {/* Delivery card */}
          <div className="flex items-center justify-between gap-3 rounded-2xl border border-border bg-card p-4 shadow-xs">
            <div>
              <div className="text-sm font-semibold text-ink">
                {t("pdp.deliveryTo")} {activePincode}
              </div>
              <div className="mt-0.5 text-xs text-muted">
                {t("pdp.arrives")} {estDate} ·{" "}
                {codAvailable ? t("pdp.freeAndCod") : t("pdp.codUnavailable")}
              </div>
            </div>
            <button
              ref={changePinBtnRef}
              type="button"
              onClick={() => setPinSheetOpen(true)}
              className="inline-flex min-h-[44px] shrink-0 items-center rounded-full border border-border bg-ivory px-4 text-xs font-semibold text-ink hover:border-primary/40"
            >
              {t("pdp.change")}
            </button>
          </div>

          {/* Perfect for chips */}
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-medium text-muted">
              {t("pdp.perfectForLabel")}
            </span>
            {product.perfectFor.map((tag) => (
              <span
                key={tag}
                className="rounded-full border border-border bg-card px-3 py-1 text-xs font-medium text-ink"
              >
                {t(`pdpTags.${tag}`, tag)}
              </span>
            ))}
          </div>

          {/* Gift option */}
          {renderGiftWrapCard("mobile")}

          {/* Accordions */}
          {renderAccordions()}

          {/* Mobile Layering Ritual card (below accordions, stacked full-width button) */}
          <div className="flex flex-col gap-3 rounded-2xl border border-lavender bg-lavender/75 p-4 shadow-xs">
            <div className="flex items-center gap-3">
              <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-xl bg-card">
                <ImageWithFallback
                  src={chandanNoon.image}
                  alt={chandanNoon.alt}
                  fill
                  sizes="48px"
                  className="object-cover"
                  fallbackTone="lavender"
                />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-1 text-[11px] font-semibold uppercase tracking-wider text-primary">
                  <Sparkles className="h-3 w-3" aria-hidden="true" />
                  <span>{t("pdp.layeringEyebrow")}</span>
                </div>
                <div className="text-sm font-semibold text-ink">
                  {t("pdp.layeringMobileTitle")}
                </div>
                <p className="mt-0.5 text-xs text-muted">{t("pdp.layeringDesc")}</p>
              </div>
            </div>
            <button
              type="button"
              disabled={!product.inStock}
              onClick={handleAddDuo}
              className={`inline-flex min-h-[44px] w-full items-center justify-center rounded-full px-4 text-xs font-semibold text-white transition-colors disabled:opacity-50 ${
                duoAdded ? "bg-sage" : "bg-primary hover:bg-primary-hover"
              }`}
            >
              {duoAdded
                ? t("pdp.duoAdded")
                : `${t("pdp.addDuo")} · ${formatINR(duoPrice)}`}
            </button>
          </div>

          {/* Mobile Reviews (horizontal scroll) */}
          <section aria-labelledby="mobile-pdp-reviews" className="pt-2">
            <div className="flex items-center justify-between gap-2">
              <h2
                id="mobile-pdp-reviews"
                className="font-serif text-xl font-semibold text-ink"
              >
                {t("pdp.customerReviews")} ({product.reviewCount})
              </h2>
              <Link
                href="#mobile-pdp-reviews"
                className="text-xs font-semibold text-primary underline-offset-4 hover:underline"
              >
                {t("pdp.writeReview")}
              </Link>
            </div>
            {product.reviews.length > 0 ? (
              <div className="mt-3 flex snap-x snap-mandatory gap-3 overflow-x-auto pb-2">
                {product.reviews.map((review) => (
                  <div key={review.id} className="w-[82vw] max-w-[300px] shrink-0 snap-start">
                    <ReviewCard review={review} />
                  </div>
                ))}
              </div>
            ) : (
              <p className="mt-2 text-xs text-muted">{t("pdp.noReviews")}</p>
            )}
          </section>

          {/* You may also like (mobile 2-card horizontal scroll) */}
          <section aria-labelledby="mobile-related-heading" className="pt-2">
            <div className="flex items-center justify-between gap-2">
              <h2
                id="mobile-related-heading"
                className="font-serif text-xl font-semibold text-ink"
              >
                {t("pdp.youMayAlsoLike")}
              </h2>
              <Link
                href="/shop"
                className="text-xs font-semibold text-primary underline-offset-4 hover:underline"
              >
                {t("pdp.viewAllScents")}
              </Link>
            </div>
            <div className="mt-3 flex snap-x snap-mandatory gap-3 overflow-x-auto pb-2">
              {relatedList.map((item) => (
                <div key={item.slug} className="w-[72vw] min-w-[240px] shrink-0 snap-start">
                  <ProductCard product={item} compact showSizeChips />
                </div>
              ))}
            </div>
          </section>

          {renderScentFamilyStrip()}
          {renderDiscoveryBanner()}
        </div>

        {/* Sticky Footer above BottomNav */}
        <div
          style={{
            bottom: "calc(3.35rem + env(safe-area-inset-bottom, 0px))",
          }}
          className="fixed inset-x-0 z-30 flex items-center justify-between gap-3 border-t border-border bg-ivory/95 px-4 py-3 backdrop-blur-sm"
        >
          <div>
            <div className="text-base font-semibold text-ink">
              {formatINR(selectedSize.price)}
            </div>
            <div className="text-[11px] text-muted">{t("pdp.inclTaxes")}</div>
          </div>
          {!product.inStock ? (
            <button
              type="button"
              onClick={() => setNotifyOpen(true)}
              className="inline-flex h-11 flex-1 max-w-[210px] items-center justify-center rounded-full bg-sage px-5 text-sm font-medium text-white"
            >
              {t("pdp.notifyMe")}
            </button>
          ) : (
            <button
              type="button"
              onClick={handleAddToBag}
              className={`inline-flex h-11 flex-1 max-w-[210px] items-center justify-center gap-1.5 rounded-full px-5 text-sm font-medium text-white transition-colors ${
                justAdded ? "bg-sage" : "bg-primary hover:bg-primary-hover"
              }`}
            >
              {justAdded ? (
                <>
                  <Check className="h-4 w-4" aria-hidden="true" />
                  <span>{t("pdp.added")}</span>
                </>
              ) : (
                <span>{t("pdp.addToBag")}</span>
              )}
            </button>
          )}
        </div>

        {/* Pincode Change Sheet */}
        {pinSheetOpen && (
          <div
            className="fixed inset-0 z-50 flex items-end justify-center"
            role="dialog"
            aria-modal="true"
            aria-label={t("pdp.changePinTitle")}
          >
            <div
              className="fixed inset-0 bg-ink/40 backdrop-blur-[2px]"
              onClick={() => {
                setPinSheetOpen(false);
                changePinBtnRef.current?.focus();
              }}
              aria-hidden="true"
            />
            <div className="relative w-full rounded-t-3xl border-t border-border bg-ivory p-5 pb-7 shadow-2xl">
              <div className="flex items-center justify-between pb-3">
                <h2 className="font-serif text-lg font-semibold text-ink">
                  {t("pdp.changePinTitle")}
                </h2>
                <button
                  type="button"
                  aria-label="Close pincode sheet"
                  onClick={() => {
                    setPinSheetOpen(false);
                    changePinBtnRef.current?.focus();
                  }}
                  className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-card text-ink"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <form onSubmit={handlePinSave} className="mt-2 flex gap-2">
                <label htmlFor="mobile-pdp-pin" className="sr-only">
                  {t("pdp.changePinTitle")}
                </label>
                <input
                  ref={pinInputRef}
                  id="mobile-pdp-pin"
                  type="text"
                  inputMode="numeric"
                  maxLength={6}
                  value={pinDraft}
                  onChange={(e) => {
                    setPinDraft(e.target.value.replace(/\D/g, "").slice(0, 6));
                    if (pinError) setPinError(null);
                  }}
                  placeholder="560001"
                  className="h-11 flex-1 rounded-full border border-border bg-card px-4 text-sm text-ink"
                />
                <button
                  type="submit"
                  className="h-11 rounded-full bg-primary px-6 text-xs font-semibold text-white"
                >
                  {t("pdp.apply")}
                </button>
              </form>
              {pinError && (
                <p role="alert" className="mt-2 text-xs text-error">
                  {pinError}
                </p>
              )}
            </div>
          </div>
        )}
      </div>

      {/* TABLET & DESKTOP (768px+) Sticky Mini Bar */}
      {showStickyMiniBar && (
        <div className="fixed inset-x-0 top-0 z-40 hidden border-b border-border bg-ivory/95 px-6 py-2.5 shadow-sm backdrop-blur-md md:block">
          <div className="mx-auto flex max-w-[1280px] items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <span className="font-serif text-base font-semibold text-ink">
                {displayName}
              </span>
              <span className="text-xs text-muted">· {selectedSize.label}</span>
            </div>
            <div className="flex items-center gap-4">
              <span className="text-base font-semibold text-ink">
                {formatINR(selectedSize.price)}
              </span>
              {product.inStock && (
                <button
                  type="button"
                  onClick={handleAddToBag}
                  className={`inline-flex h-10 items-center gap-1.5 rounded-full px-5 text-xs font-semibold text-white shadow-xs transition-all ${
                    justAdded
                      ? "bg-sage"
                      : "bg-gradient-to-r from-[#A8485A] to-[#8E3A4A] hover:-translate-y-0.5 hover:shadow-md"
                  }`}
                >
                  {justAdded ? (
                    <>
                      <Check className="h-3.5 w-3.5 animate-bounce" aria-hidden="true" />
                      <span>{t("pdp.added")}</span>
                    </>
                  ) : (
                    <>
                      <ShoppingBag className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{t("pdp.addToBag")}</span>
                    </>
                  )}
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* TABLET & DESKTOP (768px+) Product Detail Layout */}
      <div className="mx-auto hidden max-w-[1280px] px-4 pb-12 pt-6 sm:px-6 md:block lg:px-8 lg:pt-8">
        {/* Breadcrumb */}
        <nav aria-label="Breadcrumb" className="text-xs text-muted">
          <ol className="flex flex-wrap items-center gap-1.5">
            <li>
              <Link href="/" className="hover:text-primary">
                {t("pdp.home")}
              </Link>
            </li>
            <li aria-hidden="true">/</li>
            <li>
              <Link
                href={`/shop?category=${encodeURIComponent(product.scentFamily)}`}
                className="hover:text-primary"
              >
                {displayFamily}
              </Link>
            </li>
            <li aria-hidden="true">/</li>
            <li aria-current="page" className="font-medium text-ink">
              {displayName}
            </li>
          </ol>
        </nav>

        {/* Main 2-column PDP */}
        <div className="mt-6 grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-12">
          {/* Left: Sticky Gallery */}
          <div className="lg:sticky lg:top-24 lg:col-span-6 lg:self-start">
            <div
              tabIndex={0}
              onKeyDown={handleGalleryKeyDown}
              className="group relative aspect-square w-full overflow-hidden rounded-3xl border border-border bg-blush shadow-xs"
            >
              {product.useBottleSvg ? (
                <BottleImage
                  alt={product.alt}
                  scentFamily={product.scentFamily}
                  isAttar={product.isAttar}
                  className="transition-transform duration-500 group-hover:scale-105"
                />
              ) : (
                <ImageWithFallback
                  key={galleryImages[activeImageIdx]}
                  src={galleryImages[activeImageIdx]}
                  alt={product.alt}
                  fill
                  priority
                  sizes="(max-width: 1024px) 100vw, 50vw"
                  className="object-cover transition-all duration-500 group-hover:scale-105"
                  fallbackTone={product.fallbackTone}
                />
              )}
            </div>

            <div className="mt-3.5 grid grid-cols-3 gap-3">
              {galleryImages.map((imgSrc, idx) => {
                const isActive = idx === activeImageIdx;
                return (
                  <button
                    key={`${imgSrc}-${idx}`}
                    type="button"
                    onClick={() => setActiveImageIdx(idx)}
                    aria-label={`View ${product.name} image ${idx + 1}`}
                    aria-pressed={isActive}
                    className={`relative aspect-[4/3] overflow-hidden rounded-2xl border-2 bg-blush transition-all ${
                      isActive
                        ? "border-primary ring-2 ring-primary/20"
                        : "border-border hover:border-primary/40"
                    }`}
                  >
                    <ImageWithFallback
                      src={imgSrc}
                      alt={`${product.name} thumbnail ${idx + 1}`}
                      fill
                      sizes="180px"
                      className="object-cover"
                      fallbackTone={product.fallbackTone}
                    />
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right: Product Info & Actions */}
          <div className="space-y-5 lg:col-span-6">
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <Link
                href={`/shop?category=${encodeURIComponent(product.scentFamily)}`}
                className="rounded-full bg-blush px-3 py-1 font-medium text-primary hover:bg-blush/80"
              >
                {displayFamily} · {t("pdp.unisex")}
              </Link>
              {product.bestseller && (
                <span className="rounded-full bg-clay px-3 py-1 font-medium text-white">
                  {t("badges.bestseller")}
                </span>
              )}
              <span className="inline-flex items-center gap-1 font-medium text-ink">
                <span>{product.rating.toFixed(1)}</span>
                <Star className="h-3.5 w-3.5 fill-clay text-clay" aria-hidden="true" />
                <span className="text-muted">
                  ({product.reviewCount} {t("pdp.reviewsCountSuffix")})
                </span>
              </span>
            </div>

            <div>
              <h1 className="font-serif text-3xl font-semibold tracking-tight text-ink sm:text-[38px]">
                {displayName}
              </h1>
              <p className="mt-2.5 text-sm leading-relaxed text-muted sm:text-base">
                {product.description}
              </p>
            </div>

            <div className="flex flex-wrap items-baseline gap-2.5">
              <span className="text-3xl font-semibold tracking-tight text-ink">
                {formatINR(selectedSize.price)}
              </span>
              {savingsAmount > 0 && (
                <span className="rounded-full bg-sage/15 px-2.5 py-0.5 text-xs font-semibold text-sage">
                  {t("pdp.savePrefix")} {formatINR(savingsAmount)}
                </span>
              )}
              <span className="text-xs text-muted">{t("pdp.inclTaxes")}</span>
            </div>

            <SizeSelector
              sizes={product.sizes}
              selectedLabel={selectedSize.label}
              onSelect={setSelectedSize}
            />

            {!product.inStock ? (
              <span className="inline-block rounded-full bg-lavender px-3 py-1 text-xs font-medium text-ink">
                {t("pdp.soldOut")}
              </span>
            ) : isLowStock ? (
              <span className="inline-block text-xs font-semibold text-clay">
                {t("badges.onlyLeftPrefix")} {product.stock} {t("badges.onlyLeftSuffix")}
              </span>
            ) : null}

            <div ref={desktopAddBtnRef} className="space-y-3">
              <div className="flex items-center gap-3">
                {!product.inStock ? (
                  <button
                    type="button"
                    onClick={() => setNotifyOpen(true)}
                    className="inline-flex h-12 flex-1 items-center justify-center rounded-full bg-sage px-6 text-sm font-medium text-white shadow-sm hover:opacity-90"
                  >
                    {t("pdp.notifyMe")}
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={handleAddToBag}
                    className={`inline-flex h-12 flex-1 items-center justify-center gap-2 rounded-full px-6 text-sm font-medium text-white shadow-sm transition-all duration-200 ${
                      justAdded
                        ? "bg-sage"
                        : "bg-gradient-to-r from-[#A8485A] to-[#8E3A4A] hover:-translate-y-0.5 hover:shadow-md"
                    }`}
                  >
                    {justAdded ? (
                      <>
                        <Check className="h-4 w-4 animate-bounce" aria-hidden="true" />
                        <span>{t("pdp.added")}</span>
                      </>
                    ) : (
                      <>
                        <ShoppingBag className="h-4 w-4" aria-hidden="true" />
                        <span>{t("pdp.addToBag")}</span>
                      </>
                    )}
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => toggleWishlist(product.slug)}
                  aria-label={
                    wishlisted
                      ? `Remove ${product.name} from wishlist`
                      : `Save ${product.name} to wishlist`
                  }
                  aria-pressed={wishlisted}
                  className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-border bg-card text-ink transition-colors hover:border-primary/40 hover:bg-blush/40"
                >
                  <Heart
                    className={`h-5 w-5 ${
                      wishlisted ? "fill-primary text-primary" : "text-ink"
                    }`}
                    strokeWidth={1.75}
                    aria-hidden="true"
                  />
                </button>
              </div>

              {/* 4-item trust row under Add to Bag */}
              <div className="grid grid-cols-2 gap-2 rounded-2xl border border-border/80 bg-card/70 px-3.5 py-2.5 text-[11px] font-medium text-ink sm:grid-cols-4">
                <span className="inline-flex items-center gap-1.5">
                  <Droplets className="h-3.5 w-3.5 shrink-0 text-primary" aria-hidden="true" />
                  <span>{t("pdp.trustAlcoholFree")}</span>
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Sparkles className="h-3.5 w-3.5 shrink-0 text-primary" aria-hidden="true" />
                  <span>{t("pdp.trustHandBlended")}</span>
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Heart className="h-3.5 w-3.5 shrink-0 text-sage" aria-hidden="true" />
                  <span>{t("pdp.trustCrueltyFree")}</span>
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Truck className="h-3.5 w-3.5 shrink-0 text-sage" aria-hidden="true" />
                  <span>{t("pdp.trustCod")}</span>
                </span>
              </div>
            </div>

            <DeliveryCheck />

            <NotesPyramid
              notes={product.notes}
              notesHi={product.notes_hi}
              longevityHours={product.longevityHours}
              sillage={product.sillage}
            />

            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-medium text-muted">
                {t("pdp.perfectForLabel")}
              </span>
              {product.perfectFor.map((tag) => (
                <span
                  key={tag}
                  className="rounded-full border border-border bg-card px-3 py-1 text-xs font-medium text-ink"
                >
                  {t(`pdpTags.${tag}`, tag)}
                </span>
              ))}
            </div>

            {renderGiftWrapCard("desktop")}

            {renderAccordions()}
          </div>
        </div>

        {/* Full-width Scent Layering Ritual Banner */}
        <section
          aria-label={t("pdp.layeringEyebrow")}
          className="mt-12 flex flex-col items-start justify-between gap-4 rounded-3xl border border-lavender bg-gradient-to-r from-lavender/90 via-lavender/70 to-blush/40 p-5 shadow-xs transition-all duration-300 hover:shadow-md sm:flex-row sm:items-center sm:p-6"
        >
          <div className="flex items-center gap-4">
            <div className="flex shrink-0 items-center gap-1.5">
              <div className="relative h-14 w-14 overflow-hidden rounded-2xl border border-border bg-card shadow-2xs">
                <ImageWithFallback
                  src={product.image}
                  alt={product.alt}
                  fill
                  sizes="56px"
                  className="object-cover"
                  fallbackTone="blush"
                />
              </div>
              <Plus className="h-4 w-4 text-primary" aria-hidden="true" />
              <div className="relative h-14 w-14 overflow-hidden rounded-2xl border border-border bg-card shadow-2xs">
                <ImageWithFallback
                  src={chandanNoon.image}
                  alt={chandanNoon.alt}
                  fill
                  sizes="56px"
                  className="object-cover"
                  fallbackTone="lavender"
                />
              </div>
            </div>
            <div>
              <span className="inline-flex items-center gap-1 text-[11px] font-semibold uppercase tracking-wider text-primary">
                <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{t("pdp.layeringEyebrow")}</span>
              </span>
              <h2 className="mt-0.5 font-serif text-lg font-semibold text-ink sm:text-xl">
                {t("pdp.layeringTitlePrefix")} {displayName} {t("pdp.layeringWith")}
              </h2>
              <p className="mt-1 text-xs leading-relaxed text-muted sm:text-sm">
                {t("pdp.layeringDesc")}
              </p>
            </div>
          </div>

          <button
            type="button"
            disabled={!product.inStock}
            onClick={handleAddDuo}
            className={`inline-flex h-11 w-full shrink-0 items-center justify-center rounded-full px-6 text-xs font-semibold text-white shadow-xs transition-colors disabled:opacity-50 sm:w-auto sm:text-sm ${
              duoAdded ? "bg-sage" : "bg-primary hover:bg-primary-hover"
            }`}
          >
            {duoAdded
              ? t("pdp.duoAdded")
              : `${t("pdp.addDuo")} · ${formatINR(duoPrice)}`}
          </button>
        </section>

        <section aria-labelledby="pdp-reviews-heading" className="mt-14">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <h2
              id="pdp-reviews-heading"
              className="font-serif text-2xl font-semibold text-ink"
            >
              {t("pdp.customerReviews")} ({product.reviewCount})
            </h2>
            <div className="flex items-center gap-4 text-xs font-semibold">
              <Link
                href="#pdp-reviews-heading"
                className="text-primary underline-offset-4 hover:underline"
              >
                {t("pdp.writeReview")}
              </Link>
              <Link
                href="/about#ingredients"
                className="text-ink underline-offset-4 hover:text-primary hover:underline"
              >
                {t("pdp.viewAllReviews")}
              </Link>
            </div>
          </div>
          {product.reviews.length > 0 ? (
            <>
              {/* Average rating summary & star distribution */}
              <div className="mt-4 flex flex-col gap-4 rounded-[20px] border border-border bg-card p-5 shadow-xs sm:flex-row sm:items-center sm:gap-8">
                <div className="flex items-baseline gap-2">
                  <span className="font-serif text-4xl font-semibold text-ink">
                    {product.rating.toFixed(1)}
                  </span>
                  <Star className="h-5 w-5 fill-clay text-clay" aria-hidden="true" />
                  <span className="text-xs text-muted">
                    ({product.reviewCount} {t("pdp.reviewsCountSuffix")})
                  </span>
                </div>
                <div className="grid flex-1 grid-cols-1 gap-1.5 sm:max-w-sm">
                  {[
                    { star: 5, pct: 84 },
                    { star: 4, pct: 12 },
                    { star: 3, pct: 3 },
                    { star: 2, pct: 1 },
                    { star: 1, pct: 0 },
                  ].map((row) => (
                    <div key={row.star} className="flex items-center gap-2 text-[11px]">
                      <span className="w-5 font-medium text-muted">{row.star}★</span>
                      <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-blush/60">
                        <div
                          className="h-full rounded-full bg-clay"
                          style={{ width: `${row.pct}%` }}
                        />
                      </div>
                      <span className="w-7 text-right text-muted">{row.pct}%</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-3">
                {product.reviews.map((review) => (
                  <ReviewCard key={review.id} review={review} />
                ))}
              </div>
            </>
          ) : (
            <p className="mt-4 text-sm text-muted">{t("pdp.noReviews")}</p>
          )}
        </section>

        <section aria-labelledby="related-heading" className="mt-14">
          <div className="flex items-end justify-between gap-3">
            <h2
              id="related-heading"
              className="font-serif text-2xl font-semibold text-ink"
            >
              {t("pdp.youMayAlsoLike")}
            </h2>
            <Link
              href="/shop"
              className="text-sm font-semibold text-primary underline-offset-4 hover:underline"
            >
              {t("pdp.viewAllScents")}
            </Link>
          </div>
          <div className="mt-5 grid grid-cols-2 gap-3.5 sm:gap-5 md:grid-cols-3 lg:grid-cols-4">
            {relatedList.map((item, idx) => (
              <div
                key={item.slug}
                className={idx === 3 ? "md:hidden lg:block" : undefined}
              >
                <ProductCard product={item} compact showSizeChips />
              </div>
            ))}
          </div>
        </section>

        {renderScentFamilyStrip()}
        {renderDiscoveryBanner()}
      </div>

      <NotifyMeSheet
        open={notifyOpen}
        productName={product.name}
        onClose={() => setNotifyOpen(false)}
      />
    </>
  );
}
