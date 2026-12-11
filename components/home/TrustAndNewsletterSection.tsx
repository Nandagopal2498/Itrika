"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Banknote, Loader2, RotateCcw, ShieldCheck, Truck } from "lucide-react";
import { COUPON_CODE_ITRIKA10, NEWSLETTER_STORAGE_KEY } from "@/lib/constants";
import { useLanguage } from "@/context/LanguageContext";

const TRUST_ITEMS = [
  { label: "Free shipping ₹999+", Icon: Truck },
  { label: "Cash on Delivery", Icon: Banknote },
  { label: "7-day returns", Icon: RotateCcw },
  { label: "Secure payments", Icon: ShieldCheck },
] as const;

export function TrustAndNewsletterSection() {
  const { t } = useLanguage();
  const [email, setEmail] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submittedMessage, setSubmittedMessage] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = email.trim();
    if (!trimmed) {
      setError(t.newsletter.emptyError);
      setSubmittedMessage(null);
      return;
    }
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailPattern.test(trimmed)) {
      setError(t.newsletter.invalidError);
      setSubmittedMessage(null);
      return;
    }

    setError(null);
    setIsSubmitting(true);
    window.setTimeout(() => {
      try {
        const existingRaw = window.localStorage.getItem(NEWSLETTER_STORAGE_KEY);
        const existing = existingRaw ? (JSON.parse(existingRaw) as string[]) : [];
        if (Array.isArray(existing) && !existing.includes(trimmed)) {
          window.localStorage.setItem(
            NEWSLETTER_STORAGE_KEY,
            JSON.stringify([...existing, trimmed])
          );
        }
      } catch {
        // Ignore storage errors
      }
      setIsSubmitting(false);
      setSubmittedMessage(
        `Check your inbox, code sent (${COUPON_CODE_ITRIKA10}).`
      );
      setEmail("");
    }, 250);
  };

  return (
    <section
      aria-label="Trust commitments and newsletter"
      className="border-t border-border bg-card/70"
    >
      <div className="mx-auto max-w-[1280px] space-y-8 px-4 py-10 sm:px-6 lg:px-8">
        {/* Own row: 4 equal trust columns */}
        <ul className="grid grid-cols-2 gap-4 md:grid-cols-4">
          {TRUST_ITEMS.map(({ label, Icon }) => (
            <li
              key={label}
              className="flex h-full items-center gap-3 rounded-2xl border border-border bg-ivory/70 p-4"
            >
              <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-blush">
                <Icon className="h-6 w-6 text-primary" strokeWidth={1.75} aria-hidden="true" />
              </span>
              <span className="text-xs font-semibold text-ink sm:text-sm">
                {label}
              </span>
            </li>
          ))}
        </ul>

        {/* Newsletter row */}
        <div className="mx-auto max-w-xl text-center">
          <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-2 sm:flex-row">
            <label htmlFor="newsletter-email" className="sr-only">
              Email address
            </label>
            <input
              id="newsletter-email"
              type="email"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                if (error) setError(null);
              }}
              placeholder={t.newsletter.placeholder}
              aria-invalid={Boolean(error)}
              aria-describedby={error ? "newsletter-error" : "newsletter-consent"}
              className="h-11 flex-1 rounded-full border border-border bg-ivory px-4 text-sm text-ink placeholder:text-muted"
            />
            <button
              type="submit"
              disabled={isSubmitting}
              className="inline-flex h-11 shrink-0 items-center justify-center gap-1.5 rounded-full bg-primary px-6 text-sm font-medium text-white transition-colors hover:bg-primary-hover disabled:opacity-60"
            >
              {isSubmitting && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
              <span>{isSubmitting ? "Subscribing…" : "Get 10% off"}</span>
            </button>
          </form>

          <p id="newsletter-consent" className="mt-2.5 text-[11px] text-muted">
            By subscribing you agree to our{" "}
            <Link href="/privacy" className="underline underline-offset-2 hover:text-primary">
              Privacy Policy
            </Link>
            . Unsubscribe anytime.
          </p>

          {error && (
            <p id="newsletter-error" role="alert" className="mt-1.5 text-xs font-medium text-error">
              {error}
            </p>
          )}

          <div aria-live="polite" aria-atomic="true">
            {submittedMessage && (
              <p className="mt-1.5 text-xs font-semibold text-sage">
                {submittedMessage}
              </p>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
