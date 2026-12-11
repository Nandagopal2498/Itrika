"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { MessageCircle, Search, X } from "lucide-react";
import { Accordion } from "@/components/product/Accordion";
import {
  BRAND_NAME,
  GRIEVANCE_OFFICER_NAME,
  SUPPORT_EMAIL,
  SUPPORT_PHONE_DISPLAY,
  WHATSAPP_NUMBER,
} from "@/lib/constants";

interface FaqItem {
  id: string;
  topic: "Shipping" | "Returns" | "Payment" | "Products";
  question: string;
  answer: string;
  trackLink?: boolean;
  defaultOpen?: boolean;
}

const FAQ_TOPICS: Array<FaqItem["topic"]> = ["Shipping", "Returns", "Payment", "Products"];

const FAQ_ITEMS: FaqItem[] = [
  {
    id: "shipping-time",
    topic: "Shipping",
    question: "How long does pan-India shipping take?",
    answer:
      "Metros take 2–3 days and the rest of India 4–6 days. Shipping is free above ₹999 and ₹99 below it.",
    defaultOpen: true,
  },
  {
    id: "track-order",
    topic: "Shipping",
    question: "How do I track my order?",
    answer: "Use your order ID and phone number on the Track order page.",
    trackLink: true,
  },
  {
    id: "return-policy",
    topic: "Returns",
    question: "What is your return policy?",
    answer:
      "We offer easy 14-day returns on unopened, sealed products. If you are trying a new scent, we recommend starting with our 6 × 5 ml Discovery Set.",
  },
  {
    id: "exchange-policy",
    topic: "Returns",
    question: "Can I exchange a fragrance if it isn't right for me?",
    answer:
      "Unopened, sealed bottles can be exchanged within 14 days of delivery for another scent of equal value. Reach out to our concierge with your order ID to arrange a pickup.",
  },
  {
    id: "cod-available",
    topic: "Payment",
    question: "Is Cash on Delivery available?",
    answer:
      "Yes, on most pincodes. You'll confirm with a one-time code on your phone at checkout.",
  },
  {
    id: "payment-methods",
    topic: "Payment",
    question: "What payment methods do you accept?",
    answer:
      "We accept UPI (GPay, PhonePe, Paytm), Visa, Mastercard, RuPay cards, Net Banking, digital wallets, and Cash on Delivery—no account required.",
  },
  {
    id: "attars-alcohol-free",
    topic: "Products",
    question: "Are your attars alcohol-free?",
    answer: "Yes. Our attars are blended in a sandalwood base with no alcohol.",
  },
  {
    id: "ingredients-allergies",
    topic: "Products",
    question: "What ingredients do you use, and are they safe for sensitive skin?",
    answer:
      "We blend botanical extracts in grain-derived perfumery alcohol or aged Mysore sandalwood oil, free from phthalates and parabens. Natural essential oils can still trigger sensitivities, so we recommend a small patch test on your inner wrist before first wear.",
  },
  {
    id: "authenticity",
    topic: "Products",
    question: "How do I know my Itrika bottle is authentic?",
    answer:
      "Every Itrika bottle and attar vial is blended, filled, and sealed in small batches in India, carrying a batch code and direct sourcing guarantee from our partner distillers in Kannauj, Mysore, and Pampore.",
  },
  {
    id: "gift-wrap",
    topic: "Products",
    question: "Does my order include gift wrap?",
    answer:
      "Yes. Complimentary hand-loomed linen gift wrap and a handwritten note card (up to 120 characters) are included at no extra cost—simply tick the gift wrap option on any product page before adding to your bag.",
  },
];

export function FaqSection() {
  const [query, setQuery] = useState("");
  const [selectedTopic, setSelectedTopic] = useState<"All" | FaqItem["topic"]>("All");

  const filteredByTopic = useMemo(() => {
    const q = query.trim().toLowerCase();
    const topicsToShow = selectedTopic === "All" ? FAQ_TOPICS : [selectedTopic];

    return topicsToShow
      .map((topic) => ({
        topic,
        items: FAQ_ITEMS.filter((item) => {
          if (item.topic !== topic) return false;
          if (!q) return true;
          return (
            item.question.toLowerCase().includes(q) ||
            item.answer.toLowerCase().includes(q) ||
            item.topic.toLowerCase().includes(q)
          );
        }),
      }))
      .filter((group) => group.items.length > 0);
  }, [query, selectedTopic]);

  return (
    <section className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12">
      <div className="lg:col-span-7">
        <h2 className="font-serif text-2xl font-semibold text-ink sm:text-[28px]">
          Frequently Asked Questions
        </h2>

        {/* Search & topic filter */}
        <div className="mt-4 space-y-3">
          <div className="relative">
            <Search
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted"
              aria-hidden="true"
            />
            <label htmlFor="faq-search-input" className="sr-only">
              Search frequently asked questions
            </label>
            <input
              id="faq-search-input"
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search questions (e.g. shipping, allergies, gift wrap)..."
              className="h-11 w-full rounded-full border border-border bg-card pl-10 pr-10 text-sm text-ink placeholder:text-muted focus:border-primary focus:outline-none"
            />
            {query && (
              <button
                type="button"
                aria-label="Clear FAQ search"
                onClick={() => setQuery("")}
                className="absolute right-3 top-1/2 inline-flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-full text-muted hover:text-ink"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            )}
          </div>

          <div role="group" aria-label="Filter FAQ by topic" className="flex flex-wrap gap-2">
            {(["All", ...FAQ_TOPICS] as const).map((topic) => {
              const active = selectedTopic === topic;
              return (
                <button
                  key={topic}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setSelectedTopic(topic)}
                  className={`inline-flex h-9 items-center rounded-full border px-3.5 text-xs font-medium transition-colors ${
                    active
                      ? "border-primary bg-blush/80 font-semibold text-primary"
                      : "border-border bg-card text-ink hover:border-primary/40 hover:bg-blush/30"
                  }`}
                >
                  {topic}
                </button>
              );
            })}
          </div>
        </div>

        {/* Grouped Accordions */}
        {filteredByTopic.length > 0 ? (
          <div className="mt-6 space-y-6">
            {filteredByTopic.map((group) => (
              <div key={group.topic} className="space-y-3">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-primary">
                  {group.topic}
                </h3>
                {group.items.map((item) => (
                  <Accordion
                    key={item.id}
                    title={item.question}
                    defaultOpen={Boolean(item.defaultOpen) || query.trim().length > 0}
                  >
                    {item.trackLink ? (
                      <>
                        Use your order ID and phone number on the{" "}
                        <Link
                          href="/track"
                          className="font-medium text-primary underline underline-offset-2 hover:text-primary-hover"
                        >
                          Track order
                        </Link>{" "}
                        page.
                      </>
                    ) : (
                      item.answer
                    )}
                  </Accordion>
                ))}
              </div>
            ))}
          </div>
        ) : (
          <div className="mt-6 rounded-3xl border border-border bg-card p-6 text-center">
            <p className="text-sm font-medium text-ink">No matching questions found.</p>
            <p className="mt-1 text-xs text-muted">
              Try a different keyword or reach out to our fragrance concierges.
            </p>
            <button
              type="button"
              onClick={() => {
                setQuery("");
                setSelectedTopic("All");
              }}
              className="mt-4 inline-flex h-9 items-center rounded-full border border-border bg-ivory px-4 text-xs font-medium text-ink hover:border-primary/40"
            >
              Clear search
            </button>
          </div>
        )}
      </div>

      {/* Soft rose help card */}
      <aside className="rounded-3xl border border-border bg-blush/55 p-6 sm:p-7 lg:col-span-5">
        <h2 className="font-serif text-xl font-semibold text-ink">
          Need help choosing?
        </h2>
        <p className="mt-2.5 text-sm leading-relaxed text-muted">
          Write to our fragrance concierges, Monday–Saturday,{" "}
          <span className="whitespace-nowrap">10&nbsp;AM&nbsp;–&nbsp;7&nbsp;PM&nbsp;IST</span>.
        </p>

        <div className="mt-4 space-y-1.5 text-xs text-ink sm:text-sm">
          <div>
            <span className="text-muted">WhatsApp &amp; Phone: </span>
            <a
              href="tel:+912248901234"
              className="inline-flex min-h-[36px] items-center font-medium text-ink underline underline-offset-2 hover:text-primary"
            >
              {SUPPORT_PHONE_DISPLAY}
            </a>
          </div>
          <div>
            <span className="text-muted">Email: </span>
            <a
              href={`mailto:${SUPPORT_EMAIL}`}
              className="inline-flex min-h-[36px] items-center font-medium text-ink underline underline-offset-2 hover:text-primary"
            >
              {SUPPORT_EMAIL}
            </a>
          </div>
          <div className="pt-1 text-xs text-muted">
            Grievance Officer: {GRIEVANCE_OFFICER_NAME} (
            <a
              href="mailto:grievance@itrika.in"
              className="underline underline-offset-2 hover:text-primary"
            >
              grievance@itrika.in
            </a>
            )
          </div>
        </div>

        <a
          href={`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
            `Hello ${BRAND_NAME}, I need help choosing a fragrance.`
          )}`}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-5 inline-flex h-11 w-full items-center justify-center gap-2 rounded-full bg-sage px-5 text-sm font-medium text-white transition-opacity hover:opacity-90 sm:w-auto"
        >
          <MessageCircle className="h-4 w-4" aria-hidden="true" />
          <span>Chat on WhatsApp</span>
        </a>
      </aside>
    </section>
  );
}
