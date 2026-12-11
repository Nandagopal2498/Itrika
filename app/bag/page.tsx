import React, { Suspense } from "react";
import type { Metadata } from "next";
import { AnnouncementBar } from "@/components/AnnouncementBar";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { WhatsAppButton } from "@/components/WhatsAppButton";
import { BagPageClient } from "@/components/bag/BagPageClient";
import { BRAND_NAME } from "@/lib/constants";

export const metadata: Metadata = {
  title: `Your Shopping Bag | ${BRAND_NAME}`,
  description: "Review your selected Itrika fragrances and proceed to guest checkout.",
};

export default function BagPage() {
  return (
    <div className="flex min-h-screen flex-col bg-ivory">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-full focus:bg-primary focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-white"
      >
        Skip to main content
      </a>
      <AnnouncementBar />
      <Header />
      <main id="main-content" className="flex-1">
        <Suspense
          fallback={
            <div className="mx-auto max-w-[1280px] px-4 py-12 sm:px-6 lg:px-8">
              <div className="h-9 w-56 animate-pulse rounded-full bg-blush/60" />
            </div>
          }
        >
          <BagPageClient />
        </Suspense>
      </main>
      <Footer />
      <WhatsAppButton />
    </div>
  );
}
