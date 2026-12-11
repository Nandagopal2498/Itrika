import React, { Suspense } from "react";
import type { Metadata } from "next";
import { AnnouncementBar } from "@/components/AnnouncementBar";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { WhatsAppButton } from "@/components/WhatsAppButton";
import { TrackOrderClient } from "@/components/track/TrackOrderClient";
import { BRAND_NAME } from "@/lib/constants";

export const metadata: Metadata = {
  title: `Track Order | ${BRAND_NAME}`,
  description: "Track your Itrika guest order using your Order ID and mobile number.",
};

export default function TrackPage() {
  return (
    <div className="flex min-h-screen flex-col bg-ivory">
      <AnnouncementBar />
      <Header />
      <main id="main-content" className="flex-1">
        <Suspense
          fallback={
            <div className="mx-auto max-w-2xl px-4 py-12">
              <div className="h-9 w-48 animate-pulse rounded-full bg-blush/60" />
            </div>
          }
        >
          <TrackOrderClient />
        </Suspense>
      </main>
      <Footer />
      <WhatsAppButton />
    </div>
  );
}
