"use client";

import React, { useEffect, useRef } from "react";
import Link from "next/link";
import { Minus, Plus, ShoppingBag, Trash2, X } from "lucide-react";
import { useBag } from "@/context/BagContext";
import { FREE_SHIPPING_THRESHOLD, MAX_ITEM_QTY } from "@/lib/constants";
import { formatINR } from "@/lib/format";
import { ImageWithFallback } from "@/components/ImageWithFallback";

export function BagDrawer() {
  const {
    items,
    totalCount,
    subtotal,
    coupon,
    discount,
    shippingFee,
    total,
    mounted,
    drawerOpen,
    closeDrawer,
    updateQty,
    removeItem,
  } = useBag();

  const drawerRef = useRef<HTMLDivElement>(null);
  const closeBtnRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!drawerOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const container = drawerRef.current;
    const focusables = container?.querySelectorAll<HTMLElement>(
      'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])'
    );
    const first = focusables?.[0];
    const last = focusables?.[focusables.length - 1];
    closeBtnRef.current?.focus();

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        closeDrawer();
        return;
      }
      if (e.key === "Tab" && first && last) {
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [drawerOpen, closeDrawer]);

  if (!drawerOpen) return null;

  const remainingForFreeShipping = Math.max(0, FREE_SHIPPING_THRESHOLD - subtotal);
  const progressPct = Math.min(100, (subtotal / FREE_SHIPPING_THRESHOLD) * 100);

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-label="Shopping Bag"
    >
      <div
        className="fixed inset-0 bg-ink/40 backdrop-blur-[2px]"
        onClick={closeDrawer}
        aria-hidden="true"
      />

      <div
        ref={drawerRef}
        className="relative flex h-full w-full max-w-md translate-x-0 flex-col bg-ivory shadow-2xl transition-transform duration-200 ease-out"
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-border px-5 py-4">
          <div className="flex items-center gap-2">
            <ShoppingBag className="h-5 w-5 text-primary" strokeWidth={1.75} aria-hidden="true" />
            <h2 className="font-serif text-xl font-semibold text-ink">
              Your Bag{" "}
              <span aria-live="polite" className="font-sans text-sm font-normal text-muted">
                ({mounted ? totalCount : 0})
              </span>
            </h2>
          </div>

          <button
            ref={closeBtnRef}
            type="button"
            onClick={closeDrawer}
            aria-label="Close bag"
            className="inline-flex h-10 w-10 items-center justify-center rounded-full text-ink hover:bg-blush/60"
          >
            <X className="h-5 w-5" strokeWidth={1.75} />
          </button>
        </div>

        {/* Free shipping progress bar */}
        <div className="border-b border-border bg-blush/40 px-5 py-3">
          <p className="text-xs font-medium text-ink">
            {subtotal >= FREE_SHIPPING_THRESHOLD
              ? "You've unlocked free shipping across India!"
              : `Add ${formatINR(remainingForFreeShipping)} more for free shipping`}
          </p>
          <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-border">
            <div
              className="h-full rounded-full bg-sage transition-all duration-300"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>

        {/* Items or Skeleton or Empty State */}
        <div className="flex-1 overflow-y-auto px-5 py-4">
          {!mounted ? (
            <div className="space-y-4" aria-label="Loading bag">
              {Array.from({ length: 3 }).map((_, idx) => (
                <div
                  key={idx}
                  className="flex gap-3.5 rounded-2xl border border-border bg-card p-3"
                >
                  <div className="h-20 w-20 shrink-0 animate-pulse rounded-xl bg-blush/60" />
                  <div className="flex-1 space-y-2 py-1">
                    <div className="h-4 w-32 animate-pulse rounded-full bg-blush/60" />
                    <div className="h-3 w-20 animate-pulse rounded-full bg-blush/40" />
                    <div className="h-6 w-24 animate-pulse rounded-full bg-blush/40" />
                  </div>
                </div>
              ))}
            </div>
          ) : items.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center py-12 text-center">
              <div className="flex h-14 w-14 items-center justify-center rounded-full bg-blush text-primary">
                <ShoppingBag className="h-6 w-6" strokeWidth={1.5} aria-hidden="true" />
              </div>
              <h3 className="mt-4 font-serif text-xl font-semibold text-ink">
                Your bag is empty
              </h3>
              <p className="mt-1.5 max-w-xs text-sm text-muted">
                Explore our small-batch botanical fragrances and alcohol-free Kannauj attars.
              </p>
              <Link
                href="/shop"
                onClick={closeDrawer}
                className="mt-5 inline-flex h-11 items-center justify-center rounded-full bg-primary px-6 text-sm font-medium text-white hover:bg-primary-hover"
              >
                Shop now
              </Link>
            </div>
          ) : (
            <ul className="space-y-4">
              {items.map((item) => (
                <li
                  key={`${item.slug}-${item.size}`}
                  className="flex gap-3.5 rounded-2xl border border-border bg-card p-3"
                >
                  <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-xl bg-blush">
                    <ImageWithFallback
                      src={item.image}
                      alt={item.name}
                      fill
                      sizes="80px"
                      className="object-cover"
                      fallbackTone="blush"
                    />
                  </div>

                  <div className="flex flex-1 flex-col justify-between">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <Link
                          href={`/product/${item.slug}`}
                          onClick={closeDrawer}
                          className="font-serif text-base font-semibold text-ink hover:text-primary"
                        >
                          {item.name}
                        </Link>
                        <div className="text-xs text-muted">{item.size}</div>
                        {item.giftWrap && (
                          <div className="mt-1 text-[11px] font-medium text-primary">
                            Linen gift wrap (Free)
                            {item.giftNote ? ` · “${item.giftNote}”` : ""}
                          </div>
                        )}
                      </div>

                      <button
                        type="button"
                        onClick={() => removeItem(item.slug, item.size)}
                        aria-label={`Remove ${item.name} (${item.size})`}
                        className="inline-flex h-8 w-8 items-center justify-center rounded-full text-muted hover:bg-blush/50 hover:text-error"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>

                    <div className="mt-2 flex items-center justify-between">
                      <div className="inline-flex items-center rounded-full border border-border bg-ivory">
                        <button
                          type="button"
                          onClick={() => updateQty(item.slug, item.size, -1)}
                          aria-label={`Decrease quantity of ${item.name}`}
                          className="inline-flex h-8 w-8 items-center justify-center rounded-full text-ink hover:bg-blush/60"
                        >
                          <Minus className="h-3.5 w-3.5" />
                        </button>
                        <span className="min-w-[24px] text-center text-xs font-semibold text-ink">
                          {item.qty}
                        </span>
                        <button
                          type="button"
                          disabled={item.qty >= MAX_ITEM_QTY}
                          onClick={() => updateQty(item.slug, item.size, 1)}
                          aria-label={`Increase quantity of ${item.name}`}
                          className="inline-flex h-8 w-8 items-center justify-center rounded-full text-ink hover:bg-blush/60 disabled:opacity-40"
                        >
                          <Plus className="h-3.5 w-3.5" />
                        </button>
                      </div>

                      <span className="text-sm font-semibold text-ink">
                        {formatINR(item.price * item.qty)}
                      </span>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Footer totals */}
        {items.length > 0 && (
          <div className="border-t border-border bg-card px-5 py-4">
            <div className="space-y-1.5 text-sm">
              <div className="flex justify-between text-muted">
                <span>Subtotal</span>
                <span>{formatINR(subtotal)}</span>
              </div>
              {coupon && discount > 0 && (
                <div className="flex justify-between text-sage">
                  <span>Coupon {coupon}</span>
                  <span>−{formatINR(discount)}</span>
                </div>
              )}
              <div className="flex justify-between text-muted">
                <span>Shipping</span>
                <span>{shippingFee === 0 ? "Free" : formatINR(shippingFee)}</span>
              </div>
              <div className="flex justify-between border-t border-border pt-2 text-base font-semibold text-ink">
                <span>Total (incl. all taxes)</span>
                <span>{formatINR(total)}</span>
              </div>
            </div>

            <p className="mt-2 text-[11px] text-muted">
              No account needed · UPI, Cards &amp; COD accepted
            </p>

            <div className="mt-4 flex flex-col gap-2">
              <Link
                href="/checkout"
                onClick={closeDrawer}
                className="inline-flex h-11 w-full items-center justify-center rounded-full bg-primary text-sm font-medium text-white transition-colors hover:bg-primary-hover"
              >
                Proceed to Guest Checkout
              </Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
