import React from "react";
import Link from "next/link";
import { BRAND_NAME } from "@/lib/constants";

export function NotFoundView() {
  return (
    <div className="flex min-h-screen flex-col bg-ivory">
      <header className="border-b border-border bg-ivory">
        <div className="mx-auto flex h-16 max-w-[1160px] items-center justify-between px-4 sm:px-6 lg:px-8">
          <Link href="/" className="font-serif text-xl font-semibold text-ink">
            {BRAND_NAME}
          </Link>
          <Link
            href="/shop"
            className="inline-flex h-10 items-center rounded-full border border-border bg-card px-5 text-xs font-medium text-ink transition-colors hover:border-primary/40 hover:bg-blush/40"
          >
            Shop
          </Link>
        </div>
      </header>

      <main
        id="main-content"
        className="flex flex-1 items-center justify-center px-4 py-20"
      >
        <div className="max-w-md rounded-3xl border border-border bg-card p-8 text-center shadow-xs">
          <span className="inline-block rounded-full bg-lavender px-3.5 py-1 text-xs font-medium text-ink">
            404
          </span>
          <h1 className="mt-4 font-serif text-3xl font-semibold text-ink">
            This scent has wandered off.
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-muted">
            We couldn’t find the page or bottle you were looking for—let’s guide you back to our
            collection.
          </p>
          <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
            <Link
              href="/shop"
              className="inline-flex h-11 items-center justify-center rounded-full bg-primary px-6 text-sm font-medium text-white transition-colors hover:bg-primary-hover"
            >
              Shop all fragrances
            </Link>
            <Link
              href="/"
              className="inline-flex h-11 items-center justify-center rounded-full border border-border bg-ivory px-6 text-sm font-medium text-ink transition-colors hover:border-primary/40"
            >
              Back home
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}
