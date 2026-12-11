"use client";

import React, { useEffect, useRef, useState } from "react";
import { Bell, CheckCircle2, X } from "lucide-react";

interface NotifyMeSheetProps {
  open: boolean;
  productName: string;
  onClose: () => void;
}

export function NotifyMeSheet({
  open,
  productName,
  onClose,
}: NotifyMeSheetProps) {
  const [contact, setContact] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!open) return;
    setError(null);
    setSubmitted(false);
    inputRef.current?.focus();

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = contact.trim();
    const isEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleaned);
    const isPhone = /^[6-9][0-9]{9}$/.test(cleaned);
    if (!isEmail && !isPhone) {
      setError("Enter a valid email or 10-digit Indian mobile number.");
      return;
    }
    setError(null);
    setSubmitted(true);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label={`Notify me when ${productName} is back in stock`}
    >
      <div
        className="fixed inset-0 bg-ink/40 backdrop-blur-[2px]"
        onClick={onClose}
        aria-hidden="true"
      />
      <div className="relative w-full max-w-md rounded-t-3xl border border-border bg-ivory p-6 shadow-2xl sm:rounded-3xl">
        <div className="flex items-center justify-between pb-3">
          <div className="flex items-center gap-2">
            <Bell className="h-4 w-4 text-sage" aria-hidden="true" />
            <h2 className="font-serif text-xl font-semibold text-ink">
              Notify Me
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-card text-ink"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {submitted ? (
          <div className="py-4 text-center">
            <CheckCircle2 className="mx-auto h-8 w-8 text-sage" aria-hidden="true" />
            <p className="mt-2.5 text-sm font-medium text-ink">
              We’ll notify you as soon as <strong>{productName}</strong> is back in stock.
            </p>
            <button
              type="button"
              onClick={onClose}
              className="mt-4 h-10 rounded-full bg-primary px-6 text-xs font-medium text-white"
            >
              Done
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-2 space-y-3">
            <p className="text-xs leading-relaxed text-muted">
              Enter your email or WhatsApp number and we’ll send a one-time alert when{" "}
              <strong className="text-ink">{productName}</strong> is freshly bottled.
            </p>
            <label htmlFor="notify-contact-input" className="sr-only">
              Email or 10-digit mobile number
            </label>
            <input
              ref={inputRef}
              id="notify-contact-input"
              type="text"
              value={contact}
              onChange={(e) => {
                setContact(e.target.value);
                if (error) setError(null);
              }}
              placeholder="you@example.in or 9820000000"
              className="h-11 w-full rounded-full border border-border bg-card px-4 text-sm text-ink"
            />
            {error && (
              <p role="alert" className="text-xs text-error">
                {error}
              </p>
            )}
            <button
              type="submit"
              className="h-11 w-full rounded-full bg-sage text-sm font-medium text-white hover:opacity-90"
            >
              Notify Me
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
