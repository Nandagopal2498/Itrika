"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Heart, Home, LayoutGrid, ShoppingBag, Sparkles } from "lucide-react";
import { useBag } from "@/context/BagContext";
import { useWishlist } from "@/context/WishlistContext";
import { useLanguage } from "@/context/LanguageContext";

export function BottomNav() {
  const pathname = usePathname();
  const { totalCount, mounted } = useBag();
  const { slugs, mounted: wishMounted } = useWishlist();
  const { t, locale } = useLanguage();

  const bagLabel =
    mounted && totalCount > 0
      ? `${locale === "hi" ? "बैग" : "Bag"} (${totalCount})`
      : locale === "hi"
        ? "बैग"
        : "Bag";

  const wishLabel =
    wishMounted && slugs.length > 0
      ? `${t("nav.wishlist")} (${slugs.length})`
      : t("nav.wishlist");

  const tabs = [
    {
      label: t("pdp.home"),
      href: "/",
      icon: Home,
      match: (p: string) => p === "/",
    },
    {
      label: t("nav.shop"),
      href: "/shop",
      icon: LayoutGrid,
      match: (p: string) => p.startsWith("/shop") || p.startsWith("/product"),
    },
    {
      label: t("nav.quiz"),
      href: "/quiz",
      icon: Sparkles,
      match: (p: string) => p.startsWith("/quiz"),
    },
    {
      label: wishLabel,
      href: "/wishlist",
      icon: Heart,
      match: (p: string) => p.startsWith("/wishlist"),
    },
    {
      label: bagLabel,
      href: "/bag",
      icon: ShoppingBag,
      match: (p: string) => p.startsWith("/bag"),
    },
  ];

  return (
    <nav
      aria-label="Mobile bottom navigation"
      style={{ paddingBottom: "max(0.35rem, env(safe-area-inset-bottom, 0px))" }}
      className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-card md:hidden"
    >
      <div className="grid grid-cols-5">
        {tabs.map((tab) => {
          const active = tab.match(pathname);
          const Icon = tab.icon;
          return (
            <Link
              key={tab.href}
              href={tab.href}
              aria-current={active ? "page" : undefined}
              className={`flex min-h-[52px] flex-col items-center justify-center gap-0.5 px-1 py-1.5 text-[11px] font-medium transition-colors ${
                active ? "text-primary" : "text-muted hover:text-ink"
              }`}
            >
              <Icon className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" />
              <span className="truncate max-w-full">{tab.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
