import React from "react";
import type { Metadata } from "next";
import { BRAND_NAME } from "@/lib/constants";
import { AnnouncementBar } from "@/components/AnnouncementBar";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { WhatsAppButton } from "@/components/WhatsAppButton";
import { GiftingBuilderClient } from "@/components/gifting/GiftingBuilderClient";

export const metadata: Metadata = {
  title: `Festive Gifting | ${BRAND_NAME}`,
  description:
    "Curate a custom two-bottle botanical gift box in a Blush Linen or Lavender Mist keepsake box with a handwritten note.",
};

export default function GiftingPage() {
  return (
    <div className="flex min-h-screen flex-col bg-ivory">
      <AnnouncementBar />
      <Header />
      <main id="main-content" className="flex-1">
        <GiftingBuilderClient />
      </main>
      <Footer />
      <WhatsAppButton />
    </div>
  );
}
