import React from "react";
import type { Metadata } from "next";
import { BRAND_NAME } from "@/lib/constants";
import { AnnouncementBar } from "@/components/AnnouncementBar";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { QuizClient } from "@/components/quiz/QuizClient";
import { WhatsAppButton } from "@/components/WhatsAppButton";

export const metadata: Metadata = {
  title: `Scent Finder Quiz | ${BRAND_NAME}`,
  description:
    "Answer 5 quick questions to discover your ideal Indian botanical perfume or alcohol-free attar.",
};

export default function QuizPage() {
  return (
    <div className="flex min-h-screen flex-col bg-ivory">
      <div className="hidden md:block">
        <AnnouncementBar />
        <Header />
      </div>
      <main id="main-content" className="flex-1">
        <QuizClient />
      </main>
      <div className="hidden md:block">
        <Footer />
      </div>
      <WhatsAppButton />
    </div>
  );
}
