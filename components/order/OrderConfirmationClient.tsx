"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Check, CheckCircle2, FileText } from "lucide-react";
import { BRAND_NAME } from "@/lib/constants";
import { downloadGstInvoice } from "@/lib/invoice";
import {
  findOrderById,
  getOrderTimelineState,
  OrderRecord,
} from "@/lib/orders";
import { getEstimatedDeliveryDate } from "@/lib/pincode";
import { NotFoundView } from "@/components/NotFoundView";

export function OrderConfirmationClient({ orderId }: { orderId: string }) {
  const [order, setOrder] = useState<OrderRecord | null>(null);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setOrder(findOrderById(orderId));
    setMounted(true);
  }, [orderId]);

  if (!mounted) {
    return (
      <div className="min-h-screen bg-ivory">
        <header className="border-b border-border bg-ivory">
          <div className="mx-auto flex h-16 max-w-[1160px] items-center justify-between px-4 sm:px-6 lg:px-8">
            <Link href="/" className="font-serif text-xl font-semibold text-ink">
              {BRAND_NAME}
            </Link>
          </div>
        </header>
        <div className="mx-auto max-w-3xl px-4 py-12">
          <div className="h-44 animate-pulse rounded-3xl bg-blush/50" />
        </div>
      </div>
    );
  }

  if (!order) {
    return <NotFoundView />;
  }

  const firstName = order.customer.name.trim().split(/\s+/)[0] || "Guest";
  const city = order.city ?? order.customer.city ?? "India";
  const pincode = order.customer.pincode;
  const estDate = order.estimatedDelivery ?? getEstimatedDeliveryDate(pincode);
  const timeline = getOrderTimelineState(order.createdAt);

  const placedTime = new Date(order.createdAt).toLocaleTimeString("en-IN", {
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  });

  const steps = [
    {
      num: 1,
      title: "Order Placed",
      subtitle: `Today, ${placedTime}`,
    },
    {
      num: 2,
      title: "Hand-Packed",
      subtitle: timeline.completedStepIndex >= 1 ? "Completed" : "In progress",
    },
    {
      num: 3,
      title: "Shipped",
      subtitle: timeline.completedStepIndex >= 2 ? "In transit" : "Tomorrow",
    },
    {
      num: 4,
      title: "Delivered",
      subtitle: estDate,
    },
  ];

  return (
    <div className="min-h-screen bg-ivory">
      {/* Header: Itrika left, Track Order pill right (no Order Confirmation pill) */}
      <header className="border-b border-border bg-ivory">
        <div className="mx-auto flex h-16 max-w-[1160px] items-center justify-between px-4 sm:px-6 lg:px-8">
          <Link href="/" className="font-serif text-xl font-semibold text-ink">
            {BRAND_NAME}
          </Link>
          <Link
            href={`/track?id=${encodeURIComponent(order.id)}`}
            className="inline-flex h-10 items-center rounded-full border border-border bg-card px-4 text-xs font-medium text-ink transition-colors hover:border-primary/40 hover:bg-blush/40"
          >
            Track Order
          </Link>
        </div>
      </header>

      <main id="main-content" className="mx-auto max-w-3xl px-4 py-8 sm:px-6 lg:py-12">
        {/* Rose confirmation card */}
        <section className="rounded-3xl bg-blush/85 p-6 shadow-xs sm:p-8">
          <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-center">
            <div className="max-w-lg">
              <div className="inline-flex items-center gap-1.5 text-xs font-medium text-primary">
                <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                <span>Order Confirmed · {order.id}</span>
              </div>
              <h1 className="mt-2 font-serif text-2xl font-semibold leading-tight text-ink sm:text-3xl">
                Thank you, {firstName}. Your scents are being bottled with care.
              </h1>
              <p className="mt-2.5 text-xs text-muted sm:text-sm">
                Estimated delivery to {city} ({pincode}) by {estDate}.
              </p>
            </div>

            <button
              type="button"
              onClick={() => downloadGstInvoice(order)}
              className="inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-full border border-border bg-card px-5 text-xs font-semibold text-ink shadow-xs transition-colors hover:border-primary/40 hover:bg-ivory"
            >
              <FileText className="h-4 w-4 text-primary" aria-hidden="true" />
              <span>Download GST Invoice</span>
            </button>
          </div>
        </section>

        {/* Delivery Timeline card */}
        <section
          aria-labelledby="delivery-timeline-heading"
          className="mt-6 rounded-3xl border border-border bg-card p-6 shadow-xs"
        >
          <h2
            id="delivery-timeline-heading"
            className="font-serif text-lg font-semibold text-ink"
          >
            Delivery Timeline
          </h2>

          <ol className="mt-5 flex flex-col gap-5 sm:grid sm:grid-cols-4 sm:gap-4">
            {steps.map((step, idx) => {
              const isCompleted = idx <= timeline.completedStepIndex;
              const isInProgress = idx === timeline.inProgressStepIndex;

              return (
                <li key={step.title} className="flex items-start gap-3 sm:flex-col">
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
                      <Check className="h-4 w-4" aria-hidden="true" />
                    ) : (
                      step.num
                    )}
                  </div>
                  <div>
                    <div className="text-sm font-semibold text-ink">
                      {step.title}
                    </div>
                    <div className="text-xs text-muted">{step.subtitle}</div>
                  </div>
                </li>
              );
            })}
          </ol>
        </section>

        <div className="mt-8 text-center">
          <Link
            href="/shop"
            className="inline-flex h-11 items-center justify-center rounded-full border border-border bg-card px-6 text-sm font-medium text-ink transition-colors hover:border-primary/40 hover:bg-blush/30"
          >
            Continue shopping
          </Link>
        </div>
      </main>
    </div>
  );
}
