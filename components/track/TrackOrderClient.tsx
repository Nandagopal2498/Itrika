"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Check, CheckCircle2, FileText, Package, Truck, X } from "lucide-react";
import { formatINR } from "@/lib/format";
import { downloadGstInvoice } from "@/lib/invoice";
import {
  getOrderTimelineState,
  loadOrders,
  OrderRecord,
  TimelineStatus,
} from "@/lib/orders";
import { getEstimatedDeliveryDate } from "@/lib/pincode";
import { useLanguage } from "@/context/LanguageContext";
import { usePrefs } from "@/context/PrefsContext";

const TIMELINE_STEPS: TimelineStatus[] = [
  "Order Placed",
  "Hand-Packed",
  "Shipped",
  "Delivered",
];

export function TrackOrderClient() {
  const searchParams = useSearchParams();
  const queryId = searchParams.get("id");
  const { locale, setLocale } = useLanguage();
  const { prefs, savePrefs } = usePrefs();

  const [orderId, setOrderId] = useState("");
  const [phone, setPhone] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [matchedOrder, setMatchedOrder] = useState<OrderRecord | null>(null);
  const [recentOrders, setRecentOrders] = useState<OrderRecord[]>([]);
  const [regionSheetOpen, setRegionSheetOpen] = useState(false);

  useEffect(() => {
    const existing = loadOrders();
    setRecentOrders(existing);
    if (queryId) {
      setOrderId(queryId);
      const byQuery = existing.find(
        (o) => o.id.toLowerCase() === queryId.trim().toLowerCase()
      );
      if (byQuery) {
        setMatchedOrder(byQuery);
      }
      return;
    }
    if (existing.length === 1) {
      setOrderId(existing[0].id);
      setMatchedOrder(existing[0]);
    } else if (existing.length > 0) {
      setMatchedOrder(existing[0]);
    }
  }, [queryId]);

  useEffect(() => {
    if (!regionSheetOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setRegionSheetOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [regionSheetOpen]);

  const handleTrack = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanedId = orderId.trim().toLowerCase();
    const cleanedPhone = phone.trim();

    if (!cleanedId || !cleanedPhone) {
      setError("Both Order ID and phone number are required.");
      setMatchedOrder(null);
      return;
    }

    const orders = loadOrders();
    const found = orders.find(
      (o) =>
        o.id.toLowerCase() === cleanedId &&
        o.customer.phone === cleanedPhone
    );

    if (!found) {
      setError("Order not found. Check your order ID and phone number.");
      setMatchedOrder(null);
      return;
    }

    setError(null);
    setMatchedOrder(found);
  };

  const timeline = matchedOrder
    ? getOrderTimelineState(matchedOrder.createdAt)
    : null;

  const alertsEnabled = prefs.alerts ?? true;

  return (
    <>
      {/* MOBILE (< 768px) Track & Settings */}
      <div className="space-y-5 px-4 pb-10 pt-5 md:hidden">
        {/* Header */}
        <div className="flex items-center justify-between">
          <h1 className="font-serif text-2xl font-semibold text-ink">
            Track &amp; Settings
          </h1>
          <span className="text-xs font-medium text-muted">Guest Mode</span>
        </div>

        {/* Order Tracking Card */}
        {matchedOrder && timeline ? (
          <section className="rounded-3xl border border-border bg-card p-5 shadow-xs">
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="text-xs font-semibold text-primary">
                  {timeline.currentStatus}
                </div>
                <div className="mt-0.5 font-serif text-lg font-semibold text-ink">
                  {matchedOrder.id}
                </div>
              </div>
              <button
                type="button"
                onClick={() => downloadGstInvoice(matchedOrder)}
                className="inline-flex h-9 items-center gap-1.5 rounded-full border border-border bg-ivory px-3.5 text-xs font-semibold text-ink"
              >
                <FileText className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
                <span>GST Invoice</span>
              </button>
            </div>

            {/* Vertical timeline with rose left rule */}
            <div className="mt-4 space-y-3 border-l-2 border-primary/40 pl-4">
              <div>
                <div className="text-sm font-semibold text-ink">
                  {timeline.completedStepIndex >= 1
                    ? `Hand-Packed in ${matchedOrder.city ?? "Mumbai"}`
                    : "Hand-Packed in Mumbai"}
                </div>
                <div className="text-xs text-muted">
                  Arriving{" "}
                  {matchedOrder.estimatedDelivery ??
                    getEstimatedDeliveryDate(matchedOrder.customer.pincode)}
                </div>
              </div>
              <div>
                <div className="text-xs font-medium text-muted">
                  Order Placed ·{" "}
                  {new Date(matchedOrder.createdAt).toLocaleTimeString("en-IN", {
                    hour: "numeric",
                    minute: "2-digit",
                    hour12: true,
                  })}
                </div>
              </div>
            </div>
          </section>
        ) : (
          <form
            onSubmit={handleTrack}
            noValidate
            className="rounded-3xl border border-border bg-card p-5 shadow-xs"
          >
            <h2 className="font-serif text-lg font-semibold text-ink">
              Track an Order
            </h2>
            <p className="mt-1 text-xs text-muted">
              Enter order ID + phone to view live status.
            </p>
            <div className="mt-3 space-y-2.5">
              <label htmlFor="m-track-id" className="sr-only">
                Order ID
              </label>
              <input
                id="m-track-id"
                type="text"
                value={orderId}
                onChange={(e) => {
                  setOrderId(e.target.value);
                  if (error) setError(null);
                }}
                placeholder="Order ID (e.g. ITR-2026-4819)"
                className="h-11 w-full rounded-2xl border border-border bg-ivory px-4 text-sm text-ink"
              />
              <label htmlFor="m-track-phone" className="sr-only">
                Mobile Number
              </label>
              <input
                id="m-track-phone"
                type="tel"
                inputMode="numeric"
                maxLength={10}
                value={phone}
                onChange={(e) => {
                  setPhone(e.target.value.replace(/\D/g, "").slice(0, 10));
                  if (error) setError(null);
                }}
                placeholder="10-digit mobile number"
                className="h-11 w-full rounded-2xl border border-border bg-ivory px-4 text-sm text-ink"
              />
            </div>
            <button
              type="submit"
              className="mt-3 h-11 w-full rounded-full bg-primary text-xs font-semibold text-white"
            >
              Track
            </button>
            {error && (
              <p role="alert" className="mt-2 text-xs text-error">
                {error}
              </p>
            )}
          </form>
        )}

        {/* Saved recent orders list */}
        {recentOrders.length > 1 && (
          <section className="rounded-2xl border border-border bg-card p-4 shadow-xs">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-muted">
              Recent Guest Orders
            </h2>
            <div className="mt-2.5 space-y-2">
              {recentOrders.slice(0, 4).map((o) => (
                <button
                  key={o.id}
                  type="button"
                  onClick={() => setMatchedOrder(o)}
                  className={`flex w-full items-center justify-between rounded-xl border px-3 py-2.5 text-left text-xs ${
                    matchedOrder?.id === o.id
                      ? "border-primary bg-blush/50 font-semibold text-ink"
                      : "border-border bg-ivory/60 text-ink"
                  }`}
                >
                  <span>{o.id}</span>
                  <span className="text-muted">{formatINR(o.total)}</span>
                </button>
              ))}
            </div>
          </section>
        )}

        {/* App Preferences card */}
        <section className="rounded-3xl border border-border bg-card p-5 shadow-xs">
          <h2 className="font-serif text-lg font-semibold text-ink">
            App Preferences
          </h2>

          <div className="mt-3 divide-y divide-border">
            <button
              type="button"
              onClick={() => setRegionSheetOpen(true)}
              className="flex min-h-[56px] w-full items-center justify-between py-2 text-left"
            >
              <div>
                <div className="text-sm font-medium text-ink">
                  Region &amp; Currency
                </div>
                <div className="text-xs text-muted">
                  {locale === "hi"
                    ? "हिन्दी (India · ₹ INR)"
                    : "English (India · ₹ INR)"}
                </div>
              </div>
              <span className="rounded-full bg-ivory px-3 py-1 text-xs font-semibold text-ink">
                {locale === "hi" ? "हिं · ₹" : "EN · ₹"}
              </span>
            </button>

            <div className="flex min-h-[56px] items-center justify-between py-2">
              <div>
                <div className="text-sm font-medium text-ink">
                  Order &amp; Restock Alerts
                </div>
                <div className="text-xs text-muted">
                  WhatsApp &amp; push updates
                </div>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={alertsEnabled}
                aria-label="Toggle order and restock alerts"
                onClick={() =>
                  savePrefs({ ...prefs, alerts: !alertsEnabled })
                }
                className={`flex h-7 w-7 items-center justify-center rounded-full border transition-colors ${
                  alertsEnabled
                    ? "border-primary bg-primary text-white"
                    : "border-border bg-ivory text-transparent"
                }`}
              >
                <Check className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        </section>

        {/* Region & Currency Bottom Sheet */}
        {regionSheetOpen && (
          <div
            className="fixed inset-0 z-50 flex items-end justify-center"
            role="dialog"
            aria-modal="true"
            aria-label="Region and Language"
          >
            <div
              className="fixed inset-0 bg-ink/40 backdrop-blur-[2px]"
              onClick={() => setRegionSheetOpen(false)}
              aria-hidden="true"
            />
            <div className="relative w-full rounded-t-3xl border-t border-border bg-ivory p-5 pb-7 shadow-2xl">
              <div className="flex items-center justify-between pb-3">
                <h2 className="font-serif text-lg font-semibold text-ink">
                  Region &amp; Currency
                </h2>
                <button
                  type="button"
                  aria-label="Close"
                  onClick={() => setRegionSheetOpen(false)}
                  className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-card text-ink"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <div className="mt-2 space-y-2">
                {(
                  [
                    { code: "en", label: "English (India · ₹ INR)" },
                    { code: "hi", label: "हिन्दी (India · ₹ INR)" },
                  ] as const
                ).map((opt) => (
                  <button
                    key={opt.code}
                    type="button"
                    onClick={() => {
                      setLocale(opt.code);
                      setRegionSheetOpen(false);
                    }}
                    className={`flex h-12 w-full items-center justify-between rounded-2xl border px-4 text-sm font-medium ${
                      locale === opt.code
                        ? "border-primary bg-blush/80 text-primary"
                        : "border-border bg-card text-ink"
                    }`}
                  >
                    <span>{opt.label}</span>
                    {locale === opt.code && (
                      <Check className="h-4 w-4" aria-hidden="true" />
                    )}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* TABLET & DESKTOP (768px+) — Unchanged */}
      <div className="mx-auto hidden max-w-2xl px-4 py-8 sm:px-6 md:block lg:py-12">
        <nav aria-label="Breadcrumb" className="text-xs text-muted">
          <ol className="flex items-center gap-1.5">
            <li>
              <Link href="/" className="hover:text-primary">
                Home
              </Link>
            </li>
            <li aria-hidden="true">/</li>
            <li aria-current="page" className="font-medium text-ink">
              Track Order
            </li>
          </ol>
        </nav>

        <div className="mt-4 flex items-center gap-2.5">
          <Truck className="h-6 w-6 text-primary" strokeWidth={1.75} aria-hidden="true" />
          <h1 className="font-serif text-3xl font-semibold text-ink">
            Track Your Order
          </h1>
        </div>
        <p className="mt-2 text-sm text-muted">
          Enter your Order ID (e.g. ITR-2026-4819) and the 10-digit mobile number used at guest checkout.
        </p>

        <form
          onSubmit={handleTrack}
          noValidate
          className="mt-6 rounded-3xl border border-border bg-card p-6 shadow-xs"
        >
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="track-order-id" className="block text-xs font-semibold text-ink">
                Order ID
              </label>
              <input
                id="track-order-id"
                type="text"
                value={orderId}
                onChange={(e) => {
                  setOrderId(e.target.value);
                  if (error) setError(null);
                }}
                placeholder="e.g. ITR-2026-4819"
                className="mt-1.5 h-11 w-full rounded-2xl border border-border bg-ivory px-4 text-sm text-ink placeholder:text-muted"
              />
            </div>

            <div>
              <label htmlFor="track-phone" className="block text-xs font-semibold text-ink">
                Mobile Number
              </label>
              <input
                id="track-phone"
                type="tel"
                inputMode="numeric"
                maxLength={10}
                value={phone}
                onChange={(e) => {
                  setPhone(e.target.value.replace(/\D/g, "").slice(0, 10));
                  if (error) setError(null);
                }}
                placeholder="10-digit mobile number"
                className="mt-1.5 h-11 w-full rounded-2xl border border-border bg-ivory px-4 text-sm text-ink placeholder:text-muted"
              />
            </div>
          </div>

          <button
            type="submit"
            className="mt-5 h-11 w-full rounded-full bg-primary text-sm font-medium text-white transition-colors hover:bg-primary-hover sm:w-auto sm:px-8"
          >
            Track Order
          </button>

          <div aria-live="polite" aria-atomic="true">
            {error && (
              <p role="alert" className="mt-3 text-xs font-medium text-error">
                {error}
              </p>
            )}
          </div>
        </form>

        {matchedOrder && timeline && (
          <section
            aria-labelledby="order-status-heading"
            className="mt-6 rounded-3xl border border-border bg-card p-6 shadow-xs"
          >
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border pb-4">
              <div>
                <div className="text-xs font-medium text-muted">
                  Order {matchedOrder.id}
                </div>
                <h2
                  id="order-status-heading"
                  className="font-serif text-xl font-semibold text-ink"
                >
                  Status: {timeline.currentStatus}
                </h2>
              </div>
              <div className="text-right text-xs text-muted">
                <div className="font-semibold text-ink">
                  {formatINR(matchedOrder.total)}
                </div>
                <div>{matchedOrder.paymentMethod ?? matchedOrder.payment}</div>
              </div>
            </div>

            <ol className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-4 sm:gap-2">
              {TIMELINE_STEPS.map((step, idx) => {
                const isCompleted = idx <= timeline.completedStepIndex;
                const isInProgress = idx === timeline.inProgressStepIndex;
                return (
                  <li
                    key={step}
                    className="flex items-center gap-3 sm:flex-col sm:text-center"
                  >
                    <div
                      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full border text-xs font-semibold ${
                        isCompleted
                          ? "border-sage bg-sage text-white"
                          : isInProgress
                            ? "border-primary bg-blush text-primary"
                            : "border-border bg-ivory text-muted"
                      }`}
                    >
                      {isCompleted ? (
                        <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                      ) : (
                        <Package className="h-4 w-4" aria-hidden="true" />
                      )}
                    </div>
                    <div className="sm:mt-1.5">
                      <div
                        className={`text-xs font-medium ${
                          isCompleted || isInProgress ? "text-ink" : "text-muted"
                        }`}
                      >
                        {step}
                      </div>
                      {isInProgress && (
                        <div className="text-[11px] text-primary">In progress</div>
                      )}
                    </div>
                  </li>
                );
              })}
            </ol>

            <div className="mt-6 border-t border-border pt-4">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-muted">
                Items ({matchedOrder.items.reduce((s, i) => s + i.qty, 0)})
              </h3>
              <ul className="mt-2.5 space-y-1.5 text-sm text-ink">
                {matchedOrder.items.map((item) => (
                  <li
                    key={`${item.slug}-${item.size}`}
                    className="flex justify-between"
                  >
                    <span>
                      {item.name} ({item.size}) × {item.qty}
                    </span>
                    <span className="font-medium">
                      {formatINR(item.price * item.qty)}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </section>
        )}
      </div>
    </>
  );
}
