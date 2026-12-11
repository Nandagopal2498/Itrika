import React from "react";
import Link from "next/link";
import { AnnouncementBar } from "@/components/AnnouncementBar";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { WhatsAppButton } from "@/components/WhatsAppButton";

interface ComingSoonPageProps {
  title: string;
  description?: string;
}

export function ComingSoonPage({
  title,
  description = "This section of Itrika is currently being crafted. Return to our Home page to explore our signature fragrances and discovery set.",
}: ComingSoonPageProps) {
  return (
    <div className="flex min-h-screen flex-col bg-ivory">
      <AnnouncementBar />
      <Header />
      <main id="main-content" className="flex flex-1 items-center justify-center px-4 py-20">
        <div className="max-w-md rounded-3xl border border-border bg-card p-8 text-center shadow-sm">
          <span className="inline-block rounded-full bg-blush px-3.5 py-1 text-xs font-medium text-ink">
            Coming soon
          </span>
          <h1 className="mt-4 font-serif text-3xl font-semibold text-ink">{title}</h1>
          <p className="mt-3 text-sm leading-relaxed text-muted">{description}</p>
          <Link
            href="/"
            className="mt-6 inline-flex h-11 items-center justify-center rounded-full bg-primary px-6 text-sm font-medium text-white transition-colors hover:bg-primary-hover"
          >
            Back to Home
          </Link>
        </div>
      </main>
      <Footer />
      <WhatsAppButton />
    </div>
  );
}
