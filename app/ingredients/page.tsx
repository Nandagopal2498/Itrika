import React from "react";
import type { Metadata } from "next";
import { BRAND_NAME } from "@/lib/constants";
import { AnnouncementBar } from "@/components/AnnouncementBar";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { WhatsAppButton } from "@/components/WhatsAppButton";
import { IngredientsClient } from "@/components/ingredients/IngredientsClient";

export const metadata: Metadata = {
  title: `Our Ingredients | ${BRAND_NAME}`,
  description:
    "Explore the Indian botanicals behind Itrika: Kannauj mogra, Mysore chandan, Pushkar gulab, wild khus, Pampore saffron, and Malabar cardamom.",
};

export default function IngredientsPage() {
  return (
    <div className="flex min-h-screen flex-col bg-ivory">
      <AnnouncementBar />
      <Header />
      <main id="main-content" className="flex-1">
        <IngredientsClient />
      </main>
      <Footer />
      <WhatsAppButton />
    </div>
  );
}
