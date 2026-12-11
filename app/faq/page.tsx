import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { BRAND_NAME } from "@/lib/constants";
import { AnnouncementBar } from "@/components/AnnouncementBar";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { WhatsAppButton } from "@/components/WhatsAppButton";
import { FaqSection } from "@/components/faq/FaqSection";

export const metadata: Metadata = {
  title: `Frequently Asked Questions | ${BRAND_NAME}`,
  description:
    "Answers about pan-India shipping, 14-day returns and exchanges, UPI and Cash on Delivery, alcohol-free attars, skin safety, and complimentary linen gift wrap.",
};

export default function FaqPage() {
  return (
    <div className="flex min-h-screen flex-col bg-ivory">
      <AnnouncementBar />
      <Header />

      <main id="main-content" className="mx-auto w-full max-w-[1160px] flex-1 px-4 py-8 sm:px-6 lg:px-8 lg:py-12">
        <nav aria-label="Breadcrumb" className="mb-6 text-xs text-muted">
          <ol className="flex items-center gap-1.5">
            <li>
              <Link href="/" className="hover:text-primary">
                Home
              </Link>
            </li>
            <li aria-hidden="true">/</li>
            <li aria-current="page" className="font-medium text-ink">
              FAQ
            </li>
          </ol>
        </nav>

        <div className="mb-8 max-w-2xl">
          <span className="inline-block text-sm font-semibold uppercase tracking-wider text-primary">
            Help &amp; Care
          </span>
          <h1 className="mt-2 font-serif text-3xl font-semibold tracking-tight text-ink sm:text-[38px]">
            Answers to common questions
          </h1>
          <p className="mt-2.5 text-sm leading-relaxed text-muted sm:text-base">
            Everything you need to know about our botanical formulations, pan-India delivery,
            exchanges, and guest checkout.
          </p>
        </div>

        <FaqSection />
      </main>

      <Footer />
      <WhatsAppButton />
    </div>
  );
}
