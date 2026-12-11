"use client";

import React from "react";
import Link from "next/link";
import { Heart, ShoppingBag, Trash2 } from "lucide-react";
import { PRODUCTS } from "@/data/products";
import { useWishlist } from "@/context/WishlistContext";
import { useBag } from "@/context/BagContext";
import { formatINR } from "@/lib/format";
import { ImageWithFallback } from "@/components/ImageWithFallback";

export function WishlistClient() {
  const { slugs, mounted, toggleWishlist } = useWishlist();
  const { addItem } = useBag();

  if (!mounted) {
    return (
      <div className="mx-auto max-w-[1280px] px-4 py-12 sm:px-6 lg:px-8">
        <div className="h-9 w-48 animate-pulse rounded-full bg-blush/60" />
        <div className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
          {Array.from({ length: 2 }).map((_, idx) => (
            <div
              key={idx}
              className="aspect-[3/4] animate-pulse rounded-2xl bg-blush/40"
            />
          ))}
        </div>
      </div>
    );
  }

  const savedProducts = PRODUCTS.filter((p) => slugs.includes(p.slug));

  const handleMoveToBag = (product: (typeof PRODUCTS)[number]) => {
    addItem({
      slug: product.slug,
      name: product.name,
      price: product.price,
      size: product.size,
      image: product.image,
    });
    toggleWishlist(product.slug);
  };

  return (
    <div className="mx-auto max-w-[1280px] px-4 py-8 sm:px-6 lg:px-8 lg:py-12">
      <nav aria-label="Breadcrumb" className="text-xs text-muted">
        <ol className="flex items-center gap-1.5">
          <li>
            <Link href="/" className="hover:text-primary">
              Home
            </Link>
          </li>
          <li aria-hidden="true">/</li>
          <li aria-current="page" className="font-medium text-ink">
            Wishlist
          </li>
        </ol>
      </nav>

      <h1 className="mt-4 font-serif text-3xl font-semibold text-ink sm:text-[36px]">
        Saved Scents{" "}
        <span className="font-sans text-lg font-normal text-muted">
          ({savedProducts.length})
        </span>
      </h1>

      {savedProducts.length === 0 ? (
        <div className="mt-8 rounded-3xl border border-border bg-card p-12 text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-blush text-primary">
            <Heart className="h-6 w-6" strokeWidth={1.5} aria-hidden="true" />
          </div>
          <h2 className="mt-4 font-serif text-2xl font-semibold text-ink">
            Your wishlist is empty
          </h2>
          <p className="mt-2 text-sm text-muted">
            Tap the heart on any fragrance to save it here for later—no account needed.
          </p>
          <Link
            href="/shop"
            className="mt-6 inline-flex h-11 items-center justify-center rounded-full bg-primary px-6 text-sm font-medium text-white hover:bg-primary-hover"
          >
            Explore Fragrances
          </Link>
        </div>
      ) : (
        <div className="mt-7 grid grid-cols-2 gap-4 sm:gap-5 lg:grid-cols-4">
          {savedProducts.map((product) => (
            <article
              key={product.slug}
              className="flex flex-col overflow-hidden rounded-[22px] border border-border bg-card p-3.5 shadow-xs"
            >
              <Link
                href={`/product/${product.slug}`}
                className="relative aspect-square w-full overflow-hidden rounded-2xl bg-blush"
              >
                <ImageWithFallback
                  src={product.image}
                  alt={product.alt}
                  fill
                  sizes="(max-width: 640px) 50vw, 25vw"
                  className="object-cover"
                  fallbackTone={product.fallbackTone}
                />
              </Link>

              <div className="mt-3 text-[11px] font-medium uppercase tracking-wider text-primary">
                {product.category}
              </div>
              <h2 className="mt-1 font-serif text-lg font-semibold text-ink">
                <Link href={`/product/${product.slug}`} className="hover:text-primary">
                  {product.name}
                </Link>
              </h2>
              <div className="mt-1 text-sm font-semibold text-ink">
                {formatINR(product.price)}{" "}
                <span className="font-normal text-muted">· {product.size}</span>
              </div>

              <div className="mt-4 flex items-center gap-2">
                <button
                  type="button"
                  disabled={!product.inStock}
                  onClick={() => handleMoveToBag(product)}
                  className="inline-flex h-10 flex-1 items-center justify-center gap-1.5 rounded-full bg-primary px-3 text-xs font-medium text-white hover:bg-primary-hover disabled:cursor-not-allowed disabled:bg-ivory disabled:text-muted"
                >
                  <ShoppingBag className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{product.inStock ? "Move to bag" : "Sold Out"}</span>
                </button>
                <button
                  type="button"
                  onClick={() => toggleWishlist(product.slug)}
                  aria-label={`Remove ${product.name} from wishlist`}
                  className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-border text-muted hover:bg-blush/50 hover:text-error"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
