import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { BRAND_NAME } from "@/lib/constants";
import { AnnouncementBar } from "@/components/AnnouncementBar";
import { Header } from "@/components/Header";
import { ImageWithFallback } from "@/components/ImageWithFallback";
import { FaqSection } from "@/components/faq/FaqSection";
import { Footer } from "@/components/Footer";
import { WhatsAppButton } from "@/components/WhatsAppButton";

export const metadata: Metadata = {
  title: `Our Story & FAQ | ${BRAND_NAME}`,
  description:
    "Quiet Indian perfumery distilled in small batches across Kannauj, Mysore, and Pampore. Read about our ingredients, complimentary gifting, and FAQs.",
};

export default function AboutPage() {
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
              Our Story
            </li>
          </ol>
        </nav>

        {/* Hero: two columns, stacked on mobile */}
        <section className="grid grid-cols-1 items-center gap-8 md:grid-cols-12 lg:gap-12">
          <div className="md:col-span-6">
            <span className="inline-block text-sm font-semibold uppercase tracking-wider text-primary">
              Our Story
            </span>
            <h1 className="mt-2 font-serif text-3xl font-semibold leading-[1.15] tracking-tight text-ink sm:text-[40px]">
              Quiet Indian perfumery, distilled in small batches.
            </h1>
            <p className="mt-4 text-sm leading-relaxed text-muted sm:text-base">
              Itrika partners with farming families across Kannauj, Mysore, and Pampore to bottle
              honest, skin-safe fragrances and alcohol-free attars.
            </p>
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <Link
                href="/shop"
                className="inline-flex h-11 items-center justify-center rounded-full bg-primary px-6 text-sm font-medium text-white transition-colors hover:bg-primary-hover"
              >
                Shop the collection
              </Link>
              <Link
                href="/quiz"
                className="inline-flex h-11 items-center justify-center rounded-full border border-border bg-card px-5 text-sm font-medium text-ink transition-colors hover:border-primary/40 hover:bg-blush/30"
              >
                Take Scent Quiz
              </Link>
            </div>
          </div>

          <div className="md:col-span-6">
            <div className="relative aspect-[16/10] w-full overflow-hidden rounded-3xl border border-border bg-blush shadow-xs">
              <ImageWithFallback
                src="/images/kannauj-ingredients.jpg"
                alt="Fresh white jasmine, pink rose petals, green cardamom, saffron threads, sandalwood bark, and vetiver roots on natural linen"
                fill
                priority
                sizes="(max-width: 768px) 100vw, 50vw"
                className="object-cover"
                fallbackTone="blush"
              />
            </div>
          </div>
        </section>

        {/* Founder & Farmer Story + How It's Made */}
        <section className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-2">
          <article className="overflow-hidden rounded-3xl border border-border bg-card shadow-xs">
            <div className="relative aspect-[16/10] w-full bg-blush">
              <ImageWithFallback
                src="/images/founder-farmer.jpg"
                alt="Third-generation Kannauj distiller inspecting fresh white mogra jasmine blossoms beside copper vessels"
                fill
                sizes="(max-width: 768px) 100vw, 50vw"
                className="object-cover"
                fallbackTone="blush"
              />
            </div>
            <div className="p-6">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-primary">
                Our Growers &amp; Distillers
              </span>
              <h2 className="mt-1.5 font-serif text-xl font-semibold text-ink">
                Direct from Kannauj &amp; Madurai families
              </h2>
              <p className="mt-2.5 text-sm leading-relaxed text-muted">
                Itrika began with a simple promise: skip synthetic shortcuts and work directly with
                the farming and distilling families who harvest dawn-picked mogra in Madurai and
                distill pure attars in Kannauj.
              </p>
            </div>
          </article>

          <article className="overflow-hidden rounded-3xl border border-border bg-card shadow-xs">
            <div className="relative aspect-[16/10] w-full bg-lavender">
              <ImageWithFallback
                src="/images/how-its-made.jpg"
                alt="Traditional Kannauj copper deg-bhapka hydro-distillation stills and glass attar vials"
                fill
                sizes="(max-width: 768px) 100vw, 50vw"
                className="object-cover"
                fallbackTone="lavender"
              />
            </div>
            <div className="p-6">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-primary">
                How It’s Made
              </span>
              <h2 className="mt-1.5 font-serif text-xl font-semibold text-ink">
                Slow copper deg-bhapka distillation
              </h2>
              <p className="mt-2.5 text-sm leading-relaxed text-muted">
                Fresh petals and roots are gently hydro-distilled over wood-fired copper stills,
                condensed through bamboo into aged Mysore sandalwood oil, and rested for 60 days
                before hand-bottling.
              </p>
            </div>
          </article>
        </section>

        {/* Anchored short sections: #ingredients and #gifting */}
        <section className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2">
          <div
            id="ingredients"
            className="scroll-mt-20 overflow-hidden rounded-3xl border border-border bg-card shadow-xs"
          >
            <div className="relative aspect-[16/9] w-full bg-blush">
              <ImageWithFallback
                src="/images/kannauj-ingredients.jpg"
                alt="Botanical ingredients: jasmine, rose petals, cardamom, saffron, sandalwood, and vetiver"
                fill
                sizes="(max-width: 768px) 100vw, 50vw"
                className="object-cover"
                fallbackTone="blush"
              />
            </div>
            <div className="p-6">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-primary">
                Our Ingredients
              </span>
              <h2 className="mt-1.5 font-serif text-xl font-semibold text-ink">
                Rooted in Indian botanicals
              </h2>
              <ul className="mt-3 space-y-2 text-sm leading-relaxed text-muted">
                <li>
                  <strong className="font-medium text-ink">Kannauj Mogra:</strong> Night-blooming
                  jasmine hydro-distilled in copper deg stills at dawn.
                </li>
                <li>
                  <strong className="font-medium text-ink">Mysore Sandalwood:</strong> Creamy,
                  ethically sourced heartwood oil that anchors our Eau de Parfum and attars.
                </li>
                <li>
                  <strong className="font-medium text-ink">Kashmiri Saffron:</strong> Hand-harvested
                  Pampore crimson threads bringing warm, luminous spice.
                </li>
              </ul>
              <Link
                href="/ingredients"
                className="mt-4 inline-flex items-center text-xs font-semibold text-primary underline-offset-4 hover:underline"
              >
                View all ingredients →
              </Link>
            </div>
          </div>

          <div
            id="gifting"
            className="scroll-mt-20 overflow-hidden rounded-3xl border border-border bg-blush/55 shadow-xs"
          >
            <div className="relative aspect-[16/9] w-full bg-blush">
              <ImageWithFallback
                src="/images/linen-gifting.jpg"
                alt="Itrika perfume bottle wrapped in a hand-loomed cream linen pouch with a handwritten note card"
                fill
                sizes="(max-width: 768px) 100vw, 50vw"
                className="object-cover"
                fallbackTone="blush"
              />
            </div>
            <div className="p-6">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-primary">
                Gifting
              </span>
              <h2 className="mt-1.5 font-serif text-xl font-semibold text-ink">
                Linen gift wrap &amp; handwritten notes
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-muted">
                Every order includes complimentary hand-loomed linen gift wrap and a handwritten
                note card—simply tick the gift wrap option on any fragrance page before adding to your
                bag.
              </p>
              <Link
                href="/shop"
                className="mt-4 inline-flex h-10 items-center rounded-full bg-primary px-5 text-xs font-medium text-white transition-colors hover:bg-primary-hover"
              >
                Explore Giftable Scents
              </Link>
            </div>
          </div>
        </section>

        {/* Frequently Asked Questions + Need help choosing? */}
        <div className="mt-14">
          <FaqSection />
        </div>
      </main>

      <Footer />
      <WhatsAppButton />
    </div>
  );
}
