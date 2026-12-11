"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Instagram, Loader2, Lock, MessageCircle, RotateCcw, ShieldCheck, Truck, Youtube } from "lucide-react";
import {
  BRAND_NAME,
  BRAND_NAME_HI,
  COUPON_CODE_ITRIKA10,
  GRIEVANCE_OFFICER_NAME,
  NEWSLETTER_STORAGE_KEY,
  SUPPORT_EMAIL,
  SUPPORT_PHONE_DISPLAY,
  WHATSAPP_NUMBER,
} from "@/lib/constants";
import { useLanguage } from "@/context/LanguageContext";
import { BackToTopButton } from "@/components/BackToTopButton";

export function Footer() {
  const { t, locale, toggleLocale } = useLanguage();
  const [email, setEmail] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [success, setSuccess] = useState<string | null>(null);

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;
    const trimmed = email.trim();
    if (!trimmed) {
      setError(t("newsletter.emptyError"));
      setSuccess(null);
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
      setError(t("newsletter.invalidError"));
      setSuccess(null);
      return;
    }
    setError(null);
    setIsSubmitting(true);
    window.setTimeout(() => {
      try {
        const raw = window.localStorage.getItem(NEWSLETTER_STORAGE_KEY);
        const existing = raw ? (JSON.parse(raw) as string[]) : [];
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
      setSuccess(`${t("footer.newsletterSuccess")} (${COUPON_CODE_ITRIKA10})`);
      setEmail("");
    }, 250);
  };

  return (
    <>
      <BackToTopButton />
      <footer className="mt-4 border-t border-border bg-ivory sm:mt-6">
      {/* Trust strip above the footer */}
      <div className="border-b border-border bg-card/50">
        <div className="mx-auto grid max-w-[1280px] grid-cols-2 gap-3 px-4 py-5 sm:px-6 lg:grid-cols-4 lg:gap-4 lg:px-8">
          <div className="flex items-center gap-3 rounded-2xl border border-border/70 bg-ivory/60 px-3.5 py-2.5">
            <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-blush/60 text-primary">
              <ShieldCheck className="h-5 w-5" aria-hidden="true" />
            </span>
            <span className="select-none text-xs font-medium text-ink sm:text-sm">
              {t("footer.trustItems.0")}
            </span>
          </div>
          <div className="flex items-center gap-3 rounded-2xl border border-border/70 bg-ivory/60 px-3.5 py-2.5">
            <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-blush/60 text-primary">
              <Truck className="h-5 w-5" aria-hidden="true" />
            </span>
            <span className="select-none text-xs font-medium text-ink sm:text-sm">
              {t("footer.trustItems.1")}
            </span>
          </div>
          <div className="flex items-center gap-3 rounded-2xl border border-border/70 bg-ivory/60 px-3.5 py-2.5">
            <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-blush/60 text-primary">
              <RotateCcw className="h-5 w-5" aria-hidden="true" />
            </span>
            <span className="select-none text-xs font-medium text-ink sm:text-sm">
              {t("footer.trustItems.2")}
            </span>
          </div>
          <div className="flex items-center gap-3 rounded-2xl border border-border/70 bg-ivory/60 px-3.5 py-2.5">
            <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-blush/60 text-primary">
              <Lock className="h-5 w-5" aria-hidden="true" />
            </span>
            <span className="select-none text-xs font-medium text-ink sm:text-sm">
              {t("footer.trustItems.3")}
            </span>
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-[1280px] px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
          {/* Brand column */}
          <div className="lg:col-span-4">
            <div className="flex select-none items-baseline gap-2.5">
              <span className="font-serif text-[28px] font-semibold leading-none text-ink">
                {BRAND_NAME}
              </span>
              <span className="font-devanagari text-sm font-medium text-muted">
                {BRAND_NAME_HI}
              </span>
            </div>
            <p className="mt-3 max-w-xs select-none text-sm leading-relaxed text-muted">
              {t.footer.blurb}
            </p>
            <p className="mt-3 text-xs text-muted">
              <a
                href="tel:+912248901234"
                className="underline-offset-2 hover:text-primary hover:underline"
              >
                {SUPPORT_PHONE_DISPLAY}
              </a>{" "}
              ·{" "}
              <a
                href={`mailto:${SUPPORT_EMAIL}`}
                className="underline-offset-2 hover:text-primary hover:underline"
              >
                {SUPPORT_EMAIL}
              </a>
            </p>
            {/* Placeholder GSTIN — replace with registered GSTIN before launch */}
            <p className="mt-1.5 select-none text-[11px] text-muted">
              GSTIN: 27AABCI1234F1Z5
            </p>

            {/* Social icon links */}
            <div className="mt-4 flex items-center gap-2.5">
              <a
                href="https://instagram.com"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Itrika on Instagram"
                title="Instagram"
                className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-border bg-card text-ink transition-colors hover:border-primary/40 hover:text-primary"
              >
                <Instagram className="h-4 w-4" aria-hidden="true" />
              </a>
              <a
                href={`https://wa.me/${WHATSAPP_NUMBER}`}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Itrika on WhatsApp"
                title="WhatsApp"
                className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-border bg-card text-ink transition-colors hover:border-primary/40 hover:text-sage"
              >
                <MessageCircle className="h-4 w-4" aria-hidden="true" />
              </a>
              <a
                href="https://youtube.com"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Itrika on YouTube"
                title="YouTube"
                className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-border bg-card text-ink transition-colors hover:border-primary/40 hover:text-primary"
              >
                <Youtube className="h-4 w-4" aria-hidden="true" />
              </a>
            </div>

            {/* Compact footer newsletter signup */}
            <form onSubmit={handleSubscribe} noValidate className="mt-5 max-w-xs">
              <label htmlFor="footer-newsletter-email" className="block text-xs font-semibold text-ink">
                Get 10% off your first order
              </label>
              <div className="mt-2 flex gap-2">
                <input
                  id="footer-newsletter-email"
                  type="email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (error) setError(null);
                  }}
                  placeholder="Email address"
                  className="h-10 min-w-0 flex-1 rounded-full border border-border bg-card px-3.5 text-xs text-ink placeholder:text-muted"
                />
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="inline-flex h-10 shrink-0 items-center gap-1 rounded-full bg-primary px-4 text-xs font-medium text-white hover:bg-primary-hover disabled:opacity-60"
                >
                  {isSubmitting && <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />}
                  <span>{isSubmitting ? "Sending…" : "Join"}</span>
                </button>
              </div>
              <p className="mt-1.5 text-[11px] text-muted">
                No spam, unsubscribe anytime.
              </p>
              {error && (
                <p role="alert" className="mt-1.5 text-[11px] text-error">
                  {error}
                </p>
              )}
              {success && (
                <p aria-live="polite" className="mt-1.5 text-[11px] font-medium text-sage">
                  {success}
                </p>
              )}
            </form>
          </div>

          {/* Links columns — 2 columns on mobile, 3 on desktop */}
          <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 lg:col-span-8">
            <div>
              <h3 className="text-xs font-semibold uppercase tracking-wider text-ink">
                {t.footer.shopTitle}
              </h3>
              <ul className="mt-4 space-y-2.5 text-sm text-muted">
                <li>
                  <Link href="/shop" className="inline-flex min-h-[28px] items-center hover:text-primary">
                    {t.nav.shop}
                  </Link>
                </li>
                <li>
                  <Link href="/shop?category=attar" className="inline-flex min-h-[28px] items-center hover:text-primary">
                    {t.nav.attars}
                  </Link>
                </li>
                <li>
                  <Link href="/product/discovery-set" className="inline-flex min-h-[28px] items-center hover:text-primary">
                    {t.nav.discoverySet}
                  </Link>
                </li>
                <li>
                  <Link href="/gifting" className="inline-flex min-h-[28px] items-center hover:text-primary">
                    {t.nav.gifting}
                  </Link>
                </li>
                <li>
                  <Link href="/quiz" className="inline-flex min-h-[28px] items-center hover:text-primary">
                    {t.nav.quiz}
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="text-xs font-semibold uppercase tracking-wider text-ink">
                Help
              </h3>
              <ul className="mt-4 space-y-2.5 text-sm text-muted">
                <li>
                  <Link href="/track" className="inline-flex min-h-[28px] items-center hover:text-primary">
                    Track Order
                  </Link>
                </li>
                <li>
                  <Link href="/shipping" className="inline-flex min-h-[28px] items-center hover:text-primary">
                    Shipping
                  </Link>
                </li>
                <li>
                  <Link href="/refunds" className="inline-flex min-h-[28px] items-center hover:text-primary">
                    Returns
                  </Link>
                </li>
                <li>
                  <Link href="/faq" className="inline-flex min-h-[28px] items-center hover:text-primary">
                    FAQ
                  </Link>
                </li>
              </ul>
            </div>

            <div className="col-span-2 sm:col-span-1">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-ink">
                Company
              </h3>
              <ul className="mt-4 space-y-2.5 text-sm text-muted">
                <li>
                  <Link href="/about" className="inline-flex min-h-[28px] items-center hover:text-primary">
                    {t("footer.links.ourStory")}
                  </Link>
                </li>
                <li>
                  <Link href="/ingredients" className="inline-flex min-h-[28px] items-center hover:text-primary">
                    {t.nav.ingredients}
                  </Link>
                </li>
                <li>
                  <Link href="/contact" className="inline-flex min-h-[28px] items-center hover:text-primary">
                    Contact
                  </Link>
                </li>
                <li>
                  <Link href="/about" className="inline-flex min-h-[28px] items-center hover:text-primary">
                    Careers
                  </Link>
                </li>
                <li>
                  <Link href="/contact" className="inline-flex min-h-[28px] items-center hover:text-primary">
                    Store Locator
                  </Link>
                </li>
                <li>
                  <Link href="/privacy" className="inline-flex min-h-[28px] items-center hover:text-primary">
                    Privacy Policy
                  </Link>
                </li>
                <li>
                  <Link href="/terms" className="inline-flex min-h-[28px] items-center hover:text-primary">
                    Terms of Service
                  </Link>
                </li>
                <li>
                  <Link href="/refunds" className="inline-flex min-h-[28px] items-center hover:text-primary">
                    Refund Policy
                  </Link>
                </li>
                <li>
                  <a
                    href="mailto:grievance@itrika.in"
                    className="inline-flex min-h-[28px] items-center hover:text-primary"
                  >
                    {t.footer.links.grievance}: {GRIEVANCE_OFFICER_NAME}
                  </a>
                </li>
              </ul>
            </div>
          </div>
        </div>

        <div className="mt-10 flex flex-col justify-between gap-4 border-t border-border pt-6 text-xs text-muted sm:flex-row sm:items-center">
          <div className="flex flex-wrap items-center gap-3">
            <p className="select-none">{BRAND_NAME} · Inclusive of all taxes</p>
            <button
              type="button"
              onClick={toggleLocale}
              aria-label="Toggle language between English and Hindi"
              className="inline-flex h-7 items-center rounded-full border border-border bg-card px-2.5 text-[11px] font-medium text-ink transition-colors hover:border-primary/40"
            >
              <span className={locale === "en" ? "font-semibold text-primary" : "text-muted"}>
                EN
              </span>
              <span className="mx-1 text-border">/</span>
              <span className={locale === "hi" ? "font-devanagari font-semibold text-primary" : "font-devanagari text-muted"}>
                हिं
              </span>
            </button>
            <button
              type="button"
              onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
              className="text-[11px] font-medium text-primary underline-offset-4 hover:underline"
            >
              {t("footer.backToTop")}
            </button>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <span
              role="img"
              aria-label="UPI accepted"
              className="inline-flex h-7 items-center gap-1.5 rounded-md border border-border bg-card px-2.5 text-[11px] font-semibold text-ink shadow-2xs"
            >
              <svg viewBox="0 0 24 14" className="h-3.5 w-5 shrink-0" aria-hidden="true">
                <path d="M5 13L10 1h3L8 13H5z" fill="#097939" />
                <path d="M11 13l5-12h3l-5 12h-3z" fill="#ED752E" />
              </svg>
              <span>UPI</span>
            </span>
            <span
              role="img"
              aria-label="Visa accepted"
              className="inline-flex h-7 items-center rounded-md border border-border bg-card px-2.5 text-[11px] font-bold tracking-tight text-[#1A1F71] shadow-2xs"
            >
              VISA
            </span>
            <span
              role="img"
              aria-label="Mastercard accepted"
              className="inline-flex h-7 items-center gap-1.5 rounded-md border border-border bg-card px-2.5 text-[11px] font-semibold text-ink shadow-2xs"
            >
              <svg viewBox="0 0 24 14" className="h-3.5 w-5 shrink-0" aria-hidden="true">
                <circle cx="9" cy="7" r="5" fill="#EB001B" />
                <circle cx="15" cy="7" r="5" fill="#F79E1B" fillOpacity="0.88" />
              </svg>
              <span>Mastercard</span>
            </span>
            <span
              role="img"
              aria-label="RuPay accepted"
              className="inline-flex h-7 items-center gap-1 rounded-md border border-border bg-card px-2.5 text-[11px] font-bold tracking-tight text-[#094C8C] shadow-2xs"
            >
              <span>RuPay</span>
              <svg viewBox="0 0 10 12" className="h-3 w-2.5 shrink-0" aria-hidden="true">
                <path d="M1 1l4 5-4 5h2.5l4-5-4-5H1z" fill="#F37021" />
                <path d="M4.5 1l4 5-4 5H7l3-5-3-5H4.5z" fill="#097939" />
              </svg>
            </span>
            <span
              role="img"
              aria-label="Cash on Delivery accepted"
              className="inline-flex h-7 items-center gap-1.5 rounded-md border border-border bg-card px-2.5 text-[11px] font-semibold text-ink shadow-2xs"
            >
              <svg viewBox="0 0 24 14" className="h-3.5 w-5 shrink-0" aria-hidden="true">
                <rect x="1" y="2" width="22" height="10" rx="2" fill="#E8F3EA" stroke="#2E6F40" strokeWidth="1.4" />
                <circle cx="12" cy="7" r="2.2" fill="#2E6F40" />
              </svg>
              <span>COD</span>
            </span>
            <span className="ml-2 select-none">
              © {new Date().getFullYear()} {BRAND_NAME}. {t.footer.copyright}
            </span>
          </div>
        </div>
      </div>
    </footer>
    </>
  );
}
