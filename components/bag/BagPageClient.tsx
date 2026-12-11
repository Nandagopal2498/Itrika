"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Check, CheckCircle2, FileText, Minus, Plus, ShoppingBag } from "lucide-react";
import { PRODUCTS } from "@/data/products";
import { useBag } from "@/context/BagContext";
import { FREE_SHIPPING_THRESHOLD, MAX_ITEM_QTY } from "@/lib/constants";
import { formatINR } from "@/lib/format";
import { downloadGstInvoice } from "@/lib/invoice";
import { OrderRecord } from "@/lib/orders";
import { ImageWithFallback } from "@/components/ImageWithFallback";
import { CheckoutClient } from "@/components/checkout/CheckoutClient";

type MobileStep = "bag" | "pay" | "done";

export function BagPageClient() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const isDemoMode = searchParams.get("demo") === "1";

  const rawStep = searchParams.get("step");
  const urlStep: MobileStep =
    rawStep === "pay" || rawStep === "done" ? rawStep : "bag";

  const {
    items,
    totalCount,
    subtotal,
    coupon,
    discount,
    shippingFee,
    total,
    mounted,
    updateQty,
    removeItem,
    applyCoupon,
    removeCoupon,
  } = useBag();

  const [previewEmpty, setPreviewEmpty] = useState(false);
  const [couponInput, setCouponInput] = useState("");
  const [couponFeedback, setCouponFeedback] = useState<{
    ok: boolean;
    message: string;
  } | null>(null);

  // Mobile 3-step state
  const [expandedStepperKey, setExpandedStepperKey] = useState<string | null>(null);
  const [completedOrder, setCompletedOrder] = useState<OrderRecord | null>(null);

  const setStep = useCallback(
    (nextStep: MobileStep) => {
      const params = new URLSearchParams(searchParams.toString());
      if (nextStep === "bag") {
        params.delete("step");
      } else {
        params.set("step", nextStep);
      }
      const qs = params.toString();
      router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
    },
    [pathname, router, searchParams]
  );

  // Guard against opening Pay or Done with an empty bag
  useEffect(() => {
    if (!mounted) return;
    if (urlStep === "pay" && items.length === 0) {
      setStep("bag");
    } else if (urlStep === "done" && !completedOrder && items.length === 0) {
      setStep("bag");
    }
  }, [completedOrder, items.length, mounted, setStep, urlStep]);

  if (!mounted) {
    return (
      <div className="mx-auto max-w-[1280px] px-4 py-12 sm:px-6 lg:px-8">
        <div className="h-9 w-56 animate-pulse rounded-full bg-blush/60" />
        <div className="mt-6 h-56 animate-pulse rounded-3xl bg-blush/40" />
      </div>
    );
  }

  const effectiveItems = previewEmpty ? [] : items;
  const remaining = Math.max(0, FREE_SHIPPING_THRESHOLD - subtotal);
  const progressPct = Math.min(100, (subtotal / FREE_SHIPPING_THRESHOLD) * 100);

  const handleCouponSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const res = applyCoupon(couponInput);
    setCouponFeedback(res);
    if (res.ok) setCouponInput("");
  };

  const stepIndex = urlStep === "bag" ? 0 : urlStep === "pay" ? 1 : 2;
  const mobileSteps: { id: MobileStep; label: string }[] = [
    { id: "bag", label: "Bag" },
    { id: "pay", label: "Pay" },
    { id: "done", label: "Done" },
  ];

  return (
    <>
      {/* MOBILE (< 768px) 3-Step Bag & Checkout */}
      <div className="px-4 pb-10 pt-5 md:hidden">
        {/* Header: Bag & Checkout + 3-step pill stepper */}
        <div className="flex items-center justify-between gap-2">
          <h1 className="font-serif text-xl font-semibold text-ink">
            Bag &amp; Checkout
          </h1>

          <div className="flex items-center gap-1" role="tablist" aria-label="Checkout steps">
            {mobileSteps.map((s, idx) => {
              const isActive = idx === stepIndex;
              const isCompleted = idx < stepIndex;
              const canTapBack = isCompleted && urlStep !== "done";
              return (
                <button
                  key={s.id}
                  type="button"
                  disabled={!canTapBack}
                  onClick={() => {
                    if (canTapBack) setStep(s.id);
                  }}
                  aria-current={isActive ? "step" : undefined}
                  className={`inline-flex h-7 items-center rounded-full border px-2.5 text-[11px] font-medium transition-colors ${
                    isActive
                      ? "border-primary bg-blush font-semibold text-primary"
                      : isCompleted
                        ? "border-border bg-card text-ink"
                        : "cursor-default border-border bg-card text-muted"
                  }`}
                >
                  {s.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* STEP 1: BAG */}
        {urlStep === "bag" && (
          <div className="mt-5 space-y-4">
            {effectiveItems.length === 0 ? (
              <div className="rounded-3xl border border-border bg-card p-8 text-center shadow-xs">
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-blush text-primary">
                  <ShoppingBag className="h-5 w-5" aria-hidden="true" />
                </div>
                <h2 className="mt-3 font-serif text-xl font-semibold text-ink">
                  Your bag is empty
                </h2>
                <p className="mt-1.5 text-xs text-muted">
                  Add a botanical fragrance or discovery set to continue.
                </p>
                <Link
                  href="/shop"
                  className="mt-5 inline-flex h-11 items-center justify-center rounded-full bg-primary px-6 text-xs font-medium text-white"
                >
                  Browse Shop
                </Link>
              </div>
            ) : (
              <>
                {/* Item cards */}
                <div className="space-y-3">
                  {effectiveItems.map((item) => {
                    const key = `${item.slug}-${item.size}`;
                    const isStepperOpen = expandedStepperKey === key;
                    return (
                      <article
                        key={key}
                        className="rounded-2xl border border-border bg-card p-3.5 shadow-xs"
                      >
                        <div className="flex items-center justify-between gap-3">
                          <div className="flex items-center gap-3">
                            <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-xl bg-blush">
                              <ImageWithFallback
                                src={item.image}
                                alt={item.name}
                                fill
                                sizes="56px"
                                className="object-cover"
                                fallbackTone="blush"
                              />
                            </div>
                            <div>
                              <div className="text-sm font-semibold text-ink">
                                {item.name} · {item.size}
                              </div>
                              <div className="mt-0.5 text-xs text-muted">
                                {formatINR(item.price)}
                              </div>
                            </div>
                          </div>

                          <button
                            type="button"
                            onClick={() =>
                              setExpandedStepperKey(isStepperOpen ? null : key)
                            }
                            aria-expanded={isStepperOpen}
                            aria-label={`Change quantity for ${item.name}`}
                            className="inline-flex h-9 shrink-0 items-center rounded-full border border-border bg-ivory px-3 text-xs font-semibold text-ink"
                          >
                            × {item.qty}
                          </button>
                        </div>

                        {isStepperOpen && (
                          <div className="mt-3 flex items-center justify-between border-t border-border pt-2.5">
                            <div className="inline-flex items-center rounded-full border border-border bg-ivory">
                              <button
                                type="button"
                                onClick={() => updateQty(item.slug, item.size, -1)}
                                aria-label={`Decrease quantity of ${item.name}`}
                                className="inline-flex h-9 w-9 items-center justify-center rounded-full text-ink"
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
                                className="inline-flex h-9 w-9 items-center justify-center rounded-full text-ink disabled:opacity-40"
                              >
                                <Plus className="h-3.5 w-3.5" />
                              </button>
                            </div>

                            <button
                              type="button"
                              onClick={() => removeItem(item.slug, item.size)}
                              className="text-xs font-medium text-error underline-offset-2 hover:underline"
                            >
                              Remove
                            </button>
                          </div>
                        )}
                      </article>
                    );
                  })}
                </div>

                {/* Summary card */}
                <div className="rounded-2xl border border-border bg-card p-4 shadow-xs">
                  <div aria-live="polite">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-muted">
                        {subtotal >= FREE_SHIPPING_THRESHOLD
                          ? "Free shipping unlocked"
                          : `Add ${formatINR(remaining)} more for free shipping`}
                      </span>
                      <span className="font-semibold text-sage">
                        {shippingFee === 0 ? "₹0" : formatINR(shippingFee)}
                      </span>
                    </div>
                    {subtotal < FREE_SHIPPING_THRESHOLD && (
                      <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-border">
                        <div
                          className="h-full rounded-full bg-sage transition-all"
                          style={{ width: `${progressPct}%` }}
                        />
                      </div>
                    )}
                  </div>

                  {/* Coupon input */}
                  <form onSubmit={handleCouponSubmit} className="mt-3.5 flex gap-2">
                    <label htmlFor="mobile-bag-coupon" className="sr-only">
                      Coupon code
                    </label>
                    <input
                      id="mobile-bag-coupon"
                      type="text"
                      value={couponInput}
                      onChange={(e) => setCouponInput(e.target.value)}
                      placeholder="Coupon (ITRIKA10)"
                      className="h-10 min-w-0 flex-1 rounded-full border border-border bg-ivory px-3.5 text-xs text-ink placeholder:text-muted"
                    />
                    <button
                      type="submit"
                      className="h-10 shrink-0 rounded-full border border-border bg-card px-4 text-xs font-semibold text-ink"
                    >
                      Apply
                    </button>
                  </form>

                  <div aria-live="polite" className="mt-1.5">
                    {couponFeedback && (
                      <p
                        className={`text-xs font-medium ${
                          couponFeedback.ok ? "text-sage" : "text-error"
                        }`}
                      >
                        {couponFeedback.message}
                      </p>
                    )}
                  </div>

                  {coupon && discount > 0 && (
                    <div className="mt-2 flex items-center justify-between text-xs text-sage">
                      <span>
                        Coupon {coupon}{" "}
                        <button
                          type="button"
                          onClick={() => {
                            removeCoupon();
                            setCouponFeedback(null);
                          }}
                          className="ml-1 text-muted underline"
                        >
                          Remove
                        </button>
                      </span>
                      <span>−{formatINR(discount)}</span>
                    </div>
                  )}

                  <div className="mt-3.5 flex items-center justify-between border-t border-border pt-3 text-sm font-bold text-ink">
                    <span>Total (Incl. taxes)</span>
                    <span>{formatINR(total)}</span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setStep("pay")}
                  className="h-12 w-full rounded-full bg-primary text-sm font-medium text-white shadow-sm hover:bg-primary-hover"
                >
                  Guest Checkout
                </button>
              </>
            )}
          </div>
        )}

        {/* STEP 2: PAY (reuses CheckoutClient) */}
        {urlStep === "pay" && (
          <div className="mt-3">
            <CheckoutClient
              embeddedMobile
              onOrderSuccess={(order) => {
                setCompletedOrder(order);
                setStep("done");
              }}
            />
          </div>
        )}

        {/* STEP 3: DONE */}
        {urlStep === "done" && completedOrder && (
          <div className="mt-5 space-y-4">
            <div className="rounded-3xl bg-blush/85 p-5 shadow-xs">
              <div className="inline-flex items-center gap-1.5 text-xs font-medium text-primary">
                <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                <span>Order Confirmed · {completedOrder.id}</span>
              </div>
              <h2 className="mt-2 font-serif text-2xl font-semibold text-ink">
                Thank you, {completedOrder.customer.name.split(" ")[0]}.
              </h2>
              <p className="mt-1.5 text-xs text-muted">
                Estimated delivery to {completedOrder.city ?? "India"} ({completedOrder.customer.pincode}) by{" "}
                {completedOrder.estimatedDelivery ?? "soon"}.
              </p>

              <button
                type="button"
                onClick={() => downloadGstInvoice(completedOrder)}
                className="mt-4 inline-flex h-10 items-center gap-1.5 rounded-full border border-border bg-card px-4 text-xs font-semibold text-ink"
              >
                <FileText className="h-4 w-4 text-primary" aria-hidden="true" />
                <span>Download GST Invoice</span>
              </button>
            </div>

            <div className="rounded-2xl border border-border bg-card p-4 shadow-xs">
              <h3 className="font-serif text-base font-semibold text-ink">
                Delivery Timeline
              </h3>
              <ol className="mt-3 space-y-2.5 text-xs">
                <li className="flex items-center gap-2.5 font-medium text-ink">
                  <span className="flex h-6 w-6 items-center justify-center rounded-full bg-sage text-white">
                    <Check className="h-3.5 w-3.5" aria-hidden="true" />
                  </span>
                  <span>Order Placed · Just now</span>
                </li>
                <li className="flex items-center gap-2.5 text-primary">
                  <span className="flex h-6 w-6 items-center justify-center rounded-full border border-primary bg-blush text-[11px] font-semibold">
                    2
                  </span>
                  <span>Hand-Packed · In progress</span>
                </li>
              </ol>
            </div>

            <Link
              href={`/track?id=${encodeURIComponent(completedOrder.id)}`}
              className="inline-flex h-12 w-full items-center justify-center rounded-full bg-primary text-sm font-medium text-white hover:bg-primary-hover"
            >
              Track Order
            </Link>
          </div>
        )}
      </div>

      {/* TABLET & DESKTOP (768px+) — Unchanged */}
      <div className="mx-auto hidden max-w-[1280px] px-4 py-8 sm:px-6 md:block lg:px-8 lg:py-12">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h1 className="font-serif text-3xl font-semibold text-ink sm:text-[34px]">
            Your Shopping Bag{" "}
            <span aria-live="polite" className="font-serif">
              ({previewEmpty ? 0 : totalCount})
            </span>
          </h1>

          {isDemoMode && (
            <button
              type="button"
              onClick={() => setPreviewEmpty((prev) => !prev)}
              className="inline-flex h-10 items-center rounded-full bg-lavender px-4 text-xs font-medium text-ink hover:bg-blush"
            >
              {previewEmpty ? "Show Bag Items" : "Preview Empty Bag"}
            </button>
          )}
        </div>

        {effectiveItems.length === 0 ? (
          <div className="mt-8 rounded-3xl border border-border bg-card p-12 text-center shadow-xs">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-blush text-primary">
              <ShoppingBag className="h-6 w-6" strokeWidth={1.5} aria-hidden="true" />
            </div>
            <h2 className="mt-4 font-serif text-2xl font-semibold text-ink">
              Your bag is empty
            </h2>
            <p className="mt-2 text-sm text-muted">
              Discover our botanical Eau de Parfum, Kannauj attars, and The Discovery Set.
            </p>
            <Link
              href="/shop"
              className="mt-6 inline-flex h-11 items-center justify-center rounded-full bg-primary px-6 text-sm font-medium text-white hover:bg-primary-hover"
            >
              Shop now
            </Link>
          </div>
        ) : (
          <div className="mt-6 grid grid-cols-1 gap-8 lg:grid-cols-12">
            <div className="space-y-4 lg:col-span-8">
              <div
                aria-live="polite"
                className="rounded-2xl border border-border bg-card p-4 shadow-xs"
              >
                <p className="flex items-center gap-2 text-xs font-medium text-ink">
                  <CheckCircle2
                    className={`h-4 w-4 shrink-0 ${
                      subtotal >= FREE_SHIPPING_THRESHOLD ? "text-sage" : "text-muted"
                    }`}
                    aria-hidden="true"
                  />
                  <span>
                    {subtotal >= FREE_SHIPPING_THRESHOLD
                      ? `You've unlocked free pan-India shipping above ${formatINR(FREE_SHIPPING_THRESHOLD)}!`
                      : `Add ${formatINR(remaining)} more for free pan-India shipping`}
                  </span>
                </p>
                <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-border">
                  <div
                    className="h-full rounded-full bg-sage transition-all duration-300"
                    style={{ width: `${progressPct}%` }}
                  />
                </div>
              </div>

              {effectiveItems.map((item) => {
                const catalogProduct = PRODUCTS.find((p) => p.slug === item.slug);
                const categoryLine = catalogProduct
                  ? catalogProduct.isSampler
                    ? `Sampler · ${catalogProduct.size}`
                    : catalogProduct.isAttar
                      ? "Attar · Alcohol-Free"
                      : `${catalogProduct.category} · Eau de Parfum`
                  : "Botanical Fragrance";

                return (
                  <article
                    key={`${item.slug}-${item.size}`}
                    className="flex flex-col justify-between gap-4 rounded-2xl border border-border bg-card p-4 shadow-xs sm:flex-row sm:items-center"
                  >
                    <div className="flex items-center gap-4">
                      <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-2xl bg-blush">
                        <ImageWithFallback
                          src={item.image}
                          alt={item.name}
                          fill
                          sizes="80px"
                          className="object-cover"
                          fallbackTone={catalogProduct?.fallbackTone ?? "blush"}
                        />
                      </div>

                      <div>
                        <div className="text-[11px] font-medium text-muted">
                          {categoryLine}
                        </div>
                        <h2 className="mt-0.5 font-serif text-lg font-semibold text-ink">
                          <Link href={`/product/${item.slug}`} className="hover:text-primary">
                            {item.name}
                          </Link>
                        </h2>
                        <p className="mt-0.5 text-xs text-muted">
                          {catalogProduct?.isSampler ? (
                            "Includes ₹300 future bottle credit"
                          ) : (
                            <>
                              Size: {item.size}
                              {item.giftWrap ? " · Linen gift wrap included" : ""}
                            </>
                          )}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center justify-between gap-6 sm:justify-end">
                      <div className="flex flex-col items-center">
                        <div className="inline-flex items-center rounded-full border border-border bg-ivory">
                          <button
                            type="button"
                            onClick={() => updateQty(item.slug, item.size, -1)}
                            aria-label={`Decrease quantity of ${item.name}`}
                            className="inline-flex h-10 w-10 items-center justify-center rounded-full text-ink hover:bg-blush/60"
                          >
                            <Minus className="h-3.5 w-3.5" />
                          </button>
                          <span className="min-w-[26px] text-center text-xs font-semibold text-ink">
                            {item.qty}
                          </span>
                          <button
                            type="button"
                            disabled={item.qty >= MAX_ITEM_QTY}
                            onClick={() => updateQty(item.slug, item.size, 1)}
                            aria-label={`Increase quantity of ${item.name}`}
                            className="inline-flex h-10 w-10 items-center justify-center rounded-full text-ink hover:bg-blush/60 disabled:cursor-not-allowed disabled:opacity-40"
                          >
                            <Plus className="h-3.5 w-3.5" />
                          </button>
                        </div>
                        {item.qty >= MAX_ITEM_QTY && (
                          <span className="mt-1 text-[10px] font-medium text-muted">
                            Max 10 per order
                          </span>
                        )}
                      </div>

                      <div className="text-right">
                        <div className="text-base font-semibold text-ink">
                          {formatINR(item.price * item.qty)}
                        </div>
                        <button
                          type="button"
                          onClick={() => removeItem(item.slug, item.size)}
                          className="mt-0.5 text-xs text-muted underline-offset-2 hover:text-error hover:underline"
                        >
                          Remove
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>

            <aside className="lg:col-span-4">
              <div className="rounded-3xl border border-border bg-card p-6 shadow-xs">
                <h2 className="font-serif text-xl font-semibold text-ink">
                  Order Summary
                </h2>

                <form onSubmit={handleCouponSubmit} className="mt-4 flex gap-2">
                  <label htmlFor="bag-coupon-input" className="sr-only">
                    Coupon code
                  </label>
                  <input
                    id="bag-coupon-input"
                    type="text"
                    value={couponInput}
                    onChange={(e) => setCouponInput(e.target.value)}
                    placeholder="Coupon code (e.g. ITRIKA10)"
                    className="h-11 min-w-0 flex-1 rounded-full border border-border bg-ivory px-4 text-xs text-ink placeholder:text-muted"
                  />
                  <button
                    type="submit"
                    className="h-11 shrink-0 rounded-full border border-border bg-card px-5 text-xs font-semibold text-ink transition-colors hover:border-primary/40 hover:bg-blush/40"
                  >
                    Apply
                  </button>
                </form>

                <div aria-live="polite" aria-atomic="true" className="mt-2">
                  {couponFeedback && (
                    <p
                      className={`text-xs font-medium ${
                        couponFeedback.ok ? "text-sage" : "text-error"
                      }`}
                    >
                      {couponFeedback.message}
                    </p>
                  )}
                </div>

                <div className="mt-4 space-y-2.5 text-sm">
                  <div className="flex justify-between text-muted">
                    <span>Subtotal</span>
                    <span className="font-medium text-ink">{formatINR(subtotal)}</span>
                  </div>

                  {coupon && discount > 0 && (
                    <div className="flex items-center justify-between text-sage">
                      <span>
                        Coupon {coupon}{" "}
                        <button
                          type="button"
                          onClick={() => {
                            removeCoupon();
                            setCouponFeedback(null);
                          }}
                          className="ml-1 text-[11px] text-muted underline hover:text-error"
                        >
                          Remove
                        </button>
                      </span>
                      <span className="font-medium">−{formatINR(discount)}</span>
                    </div>
                  )}

                  <div className="flex justify-between text-muted">
                    <span>Shipping</span>
                    <span className="font-medium text-ink">
                      {shippingFee === 0 ? "Free" : formatINR(shippingFee)}
                    </span>
                  </div>

                  <div className="flex items-baseline justify-between border-t border-border pt-3">
                    <span className="text-base font-semibold text-ink">Total</span>
                    <div className="text-right">
                      <div className="text-lg font-semibold text-ink">
                        {formatINR(total)}
                      </div>
                      <div className="text-[11px] text-muted">Inclusive of all taxes</div>
                    </div>
                  </div>
                </div>

                <Link
                  href="/checkout"
                  className="mt-5 inline-flex h-12 w-full items-center justify-center rounded-full bg-primary text-sm font-medium text-white shadow-sm transition-colors hover:bg-primary-hover"
                >
                  Proceed to Guest Checkout
                </Link>

                <p className="mt-3 text-center text-[11px] text-muted">
                  No account needed · UPI, Cards &amp; COD accepted
                </p>
              </div>
            </aside>
          </div>
        )}
      </div>
    </>
  );
}
