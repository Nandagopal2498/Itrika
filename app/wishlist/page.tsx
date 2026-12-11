import React from "react";
import type { Metadata } from "next";
import { AnnouncementBar } from "@/components/AnnouncementBar";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { WhatsAppButton } from "@/components/WhatsAppButton";
import { WishlistClient } from "@/components/wishlist/WishlistClient";
import { BRAND_NAME } from "@/lib/constants";

export const metadata: Metadata = {
  title: `Wishlist | ${BRAND_NAME}`,
  description: "Your saved Itrika fragrances and alcohol-free attars.",
};

export default function WishlistPage() {
  return (
    <div className="flex min-h-screen flex-col bg-ivory">
      <AnnouncementBar />
      <Header />
      <main id="main-content" className="flex-1">
        <WishlistClient />
      </main>
      <Footer />
      <WhatsAppButton />
    </div>
  );
}
