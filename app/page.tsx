import React from "react";
import { AnnouncementBar } from "@/components/AnnouncementBar";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { WhatsAppButton } from "@/components/WhatsAppButton";
import { HeroSection } from "@/components/home/HeroSection";
import { MobileHomeFeed } from "@/components/home/MobileHomeFeed";
import { FirstVisitRedirect } from "@/components/home/FirstVisitRedirect";
import { PickedForYouSection } from "@/components/home/PickedForYouSection";
import { ScentFamiliesSection } from "@/components/home/ScentFamiliesSection";
import { QuizAndDiscoverySection } from "@/components/home/QuizAndDiscoverySection";
import { GiftingBannerSection } from "@/components/home/GiftingBannerSection";
import { IngredientsStorySection } from "@/components/home/IngredientsStorySection";
import { ReviewsSection } from "@/components/home/ReviewsSection";
import { QuizCtaBandSection } from "@/components/home/QuizCtaBandSection";
import { HomeFaqSection } from "@/components/home/HomeFaqSection";
import { TrustAndNewsletterSection } from "@/components/home/TrustAndNewsletterSection";

export default function HomePage() {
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
        <FirstVisitRedirect />
        <MobileHomeFeed />
        <div className="hidden md:block">
          <HeroSection />
          <PickedForYouSection />
          <ScentFamiliesSection />
          <QuizAndDiscoverySection />
          <GiftingBannerSection />
          <IngredientsStorySection />
          <ReviewsSection />
          <QuizCtaBandSection />
          <HomeFaqSection />
          <TrustAndNewsletterSection />
        </div>
      </main>
      <Footer />
      <WhatsAppButton />
    </div>
  );
}
