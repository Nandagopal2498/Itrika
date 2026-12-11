import React, { Suspense } from "react";
import type { Metadata } from "next";
import { AnnouncementBar } from "@/components/AnnouncementBar";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { WhatsAppButton } from "@/components/WhatsAppButton";
import { ShopClient } from "@/components/shop/ShopClient";
import { BRAND_NAME } from "@/lib/constants";

export async function generateMetadata({
  searchParams,
}: {
  searchParams: Promise<{ page?: string }>;
}): Promise<Metadata> {
  const sp = await searchParams;
  const pageNum = Number(sp.page ?? "1");
  const hasPage = Number.isFinite(pageNum) && pageNum > 1;

  return {
    title: hasPage
      ? `All Fragrances & Attars — Page ${pageNum} | ${BRAND_NAME}`
      : `All Fragrances & Attars | ${BRAND_NAME}`,
    description:
      "Browse 28 small-batch Indian botanical Eau de Parfum, alcohol-free Kannauj attars, and The Discovery Set.",
    alternates: {
      canonical: hasPage ? `/shop?page=${pageNum}` : "/shop",
    },
  };
}

export default function ShopPage() {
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
              <div className="h-8 w-56 animate-pulse rounded-full bg-blush/60" />
              <div className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
                {Array.from({ length: 4 }).map((_, i) => (
                  <div
                    key={i}
                    className="aspect-[3/4] animate-pulse rounded-2xl bg-blush/40"
                  />
                ))}
              </div>
            </div>
          }
        >
          <ShopClient />
        </Suspense>
      </main>
      <Footer />
      <WhatsAppButton />
    </div>
  );
}
