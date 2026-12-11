import React from "react";
import { AnnouncementBar } from "@/components/AnnouncementBar";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { ProductCardSkeleton } from "@/components/home/ProductCard";

export default function ShopLoading() {
  return (
    <div className="flex min-h-screen flex-col bg-ivory">
      <AnnouncementBar />
      <Header />
      <main className="mx-auto w-full max-w-[1280px] flex-1 px-4 py-8 sm:px-6 lg:px-8">
        <div className="h-4 w-40 animate-pulse rounded-md bg-blush/60" />
        <div className="mt-4 h-9 w-64 animate-pulse rounded-lg bg-blush/60" />
        <div className="mt-6 h-24 w-full animate-pulse rounded-[22px] border border-border bg-card" />
        <div className="mt-7 grid grid-cols-2 gap-3.5 sm:gap-5 lg:grid-cols-4">
          {Array.from({ length: 8 }).map((_, idx) => (
            <ProductCardSkeleton key={idx} compact />
          ))}
        </div>
      </main>
      <Footer />
    </div>
  );
}
