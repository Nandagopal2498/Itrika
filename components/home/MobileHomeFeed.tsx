"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Check, Plus, Search } from "lucide-react";
import { DISCOVERY_SET, PRODUCTS } from "@/data/products";
import { FREE_SHIPPING_THRESHOLD } from "@/lib/constants";
import { formatINR } from "@/lib/format";
import { ImageWithFallback } from "@/components/ImageWithFallback";
import { useBag } from "@/context/BagContext";
import { usePrefs } from "@/context/PrefsContext";

const MOBILE_FAMILIES = [
  "All",
  "Floral",
  "Woody",
  "Fresh",
  "Spicy",
  "Gourmand",
  "Pure Attar",
] as const;

export function MobileHomeFeed() {
  const router = useRouter();
  const { addItem } = useBag();
  const { sortByPrefs, mounted: prefsMounted } = usePrefs();

  const [searchQuery, setSearchQuery] = useState("");
  const [selectedFamily, setSelectedFamily] = useState<string>("All");
  const [addedSlug, setAddedSlug] = useState<string | null>(null);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = searchQuery.trim();
    router.push(trimmed ? `/shop?q=${encodeURIComponent(trimmed)}` : "/shop");
  };

  const popularBottles = useMemo(() => {
    const base = PRODUCTS.filter((p) => !p.isSampler);
    const filtered =
      selectedFamily === "All"
        ? base
        : selectedFamily === "Pure Attar"
          ? base.filter((p) => p.isAttar)
          : base.filter(
              (p) => p.scentFamily.toLowerCase() === selectedFamily.toLowerCase()
            );

    const byBestSeller = [...filtered].sort(
      (a, b) => Number(b.bestseller) - Number(a.bestseller)
    );
    return (prefsMounted ? sortByPrefs(byBestSeller) : byBestSeller).slice(0, 4);
  }, [prefsMounted, selectedFamily, sortByPrefs]);

  const handleQuickAdd = (product: (typeof PRODUCTS)[number]) => {
    addItem(
      {
        slug: product.slug,
        name: product.name,
        price: product.price,
        size: product.size,
        image: product.image,
      },
      false
    );
    setAddedSlug(product.slug);
    window.setTimeout(() => {
      setAddedSlug((curr) => (curr === product.slug ? null : curr));
    }, 1500);
  };

  return (
    <div className="space-y-6 px-4 pb-8 pt-4 md:hidden">
      {/* Rounded search bar */}
      <form onSubmit={handleSearch}>
        <label htmlFor="mobile-home-search" className="sr-only">
          Search mogra, chandan, attar
        </label>
        <div className="relative">
          <Search
            className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted"
            aria-hidden="true"
          />
          <input
            id="mobile-home-search"
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search mogra, chandan, attar…"
            className="h-11 w-full rounded-full border border-border bg-card pl-10 pr-4 text-sm text-ink placeholder:text-muted shadow-xs"
          />
        </div>
      </form>

      {/* Hero card */}
      <section className="overflow-hidden rounded-3xl border border-border bg-blush/60 shadow-xs">
        <div className="relative aspect-[16/10] w-full overflow-hidden bg-blush">
          <ImageWithFallback
            src="/images/hero-bottles.jpg"
            alt="Itrika glass perfume bottles on blush stone plinths with white mogra flowers"
            fill
            priority
            sizes="100vw"
            className="object-cover"
            fallbackTone="blush"
          />
        </div>
        <div className="flex items-center justify-between gap-3 px-4 py-3.5">
          <div>
            <h1 className="font-serif text-xl font-semibold text-ink">
              Scents of India
            </h1>
            <p className="text-xs text-muted">
              Free shipping above {formatINR(FREE_SHIPPING_THRESHOLD)}
            </p>
          </div>
          <Link
            href="/shop"
            className="inline-flex h-10 shrink-0 items-center justify-center rounded-full bg-primary px-4 text-xs font-medium text-white hover:bg-primary-hover"
          >
            Shop Now
          </Link>
        </div>
      </section>

      {/* Scent Families horizontal scroll chips */}
      <section aria-labelledby="mobile-families-heading">
        <h2
          id="mobile-families-heading"
          className="font-serif text-lg font-semibold text-ink"
        >
          Scent Families
        </h2>
        <div className="mt-2.5 flex gap-2 overflow-x-auto pb-1">
          {MOBILE_FAMILIES.map((family) => {
            const active = selectedFamily === family;
            return (
              <button
                key={family}
                type="button"
                aria-pressed={active}
                onClick={() => setSelectedFamily(family)}
                className={`inline-flex h-9 shrink-0 items-center rounded-full border px-4 text-xs font-medium transition-colors ${
                  active
                    ? "border-primary bg-blush font-semibold text-primary"
                    : "border-border bg-card text-ink"
                }`}
              >
                {family}
              </button>
            );
          })}
        </div>
      </section>

      {/* Popular Bottles */}
      <section aria-labelledby="mobile-popular-heading">
        <div className="flex items-center justify-between">
          <h2
            id="mobile-popular-heading"
            className="font-serif text-lg font-semibold text-ink"
          >
            Popular Bottles
          </h2>
          <Link
            href="/shop"
            className="text-xs font-medium text-primary underline-offset-4 hover:underline"
          >
            See all
          </Link>
        </div>

        <div className="mt-3 grid grid-cols-2 gap-3">
          {popularBottles.map((product) => {
            const isAdded = addedSlug === product.slug;
            return (
              <article
                key={product.slug}
                className="relative flex flex-col overflow-hidden rounded-2xl border border-border bg-card p-2.5 shadow-xs"
              >
                <div className="relative aspect-square w-full overflow-hidden rounded-xl bg-blush">
                  <ImageWithFallback
                    src={product.image}
                    alt={product.alt}
                    fill
                    sizes="50vw"
                    className="object-cover"
                    fallbackTone={product.fallbackTone}
                  />
                  {product.bestseller && (
                    <span className="absolute left-2 top-2 rounded-full bg-clay px-2 py-0.5 text-[10px] font-medium text-white">
                      Bestseller
                    </span>
                  )}
                </div>

                <h3 className="mt-2.5 font-serif text-sm font-semibold text-ink">
                  <Link
                    href={`/product/${product.slug}`}
                    className="after:absolute after:inset-0 after:content-['']"
                  >
                    {product.name}
                  </Link>
                </h3>
                <div className="text-[11px] text-muted">
                  {product.category} · {product.longevityHours}h wear
                </div>

                <div className="mt-auto flex items-center justify-between pt-2.5">
                  <span className="text-sm font-semibold text-ink">
                    {formatINR(product.price)}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleQuickAdd(product)}
                    aria-label={`Add ${product.name} to bag`}
                    className={`relative z-10 inline-flex h-9 items-center justify-center rounded-full text-xs font-medium text-white transition-colors ${
                      isAdded
                        ? "bg-sage px-2.5"
                        : "w-9 bg-primary hover:bg-primary-hover"
                    }`}
                  >
                    {isAdded ? (
                      <span className="inline-flex items-center gap-0.5 text-[10px]">
                        <Check className="h-3 w-3" aria-hidden="true" />
                        Added
                      </span>
                    ) : (
                      <Plus className="h-4 w-4" aria-hidden="true" />
                    )}
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* Lavender Discovery Set strip */}
      <section className="flex items-center justify-between gap-3 rounded-2xl bg-lavender p-4">
        <div>
          <div className="text-[11px] font-medium text-muted">
            {DISCOVERY_SET.size} · {formatINR(DISCOVERY_SET.price)}
          </div>
          <div className="font-serif text-base font-semibold text-ink">
            Try the Discovery Set
          </div>
        </div>
        <Link
          href="/product/discovery-set"
          className="inline-flex h-10 shrink-0 items-center justify-center rounded-full bg-card px-4 text-xs font-semibold text-ink shadow-xs hover:bg-blush/40"
        >
          Explore
        </Link>
      </section>
    </div>
  );
}
