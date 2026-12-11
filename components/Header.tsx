"use client";

import React, { Suspense, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Heart, MapPin, Menu, Search, ShoppingBag, SlidersHorizontal, X } from "lucide-react";
import { BRAND_NAME, BRAND_NAME_HI } from "@/lib/constants";
import { useBag } from "@/context/BagContext";
import { useWishlist } from "@/context/WishlistContext";
import { usePincode } from "@/context/PincodeContext";
import { useLanguage } from "@/context/LanguageContext";
import { SearchOverlay } from "@/components/SearchOverlay";

function HeaderInner() {
  const { totalCount, mounted, openDrawer } = useBag();
  const { slugs: wishlistSlugs, mounted: wishlistMounted } = useWishlist();
  const { pincode, mounted: pincodeMounted, setPincode } = usePincode();
  const { locale, t, toggleLocale } = useLanguage();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const router = useRouter();

  const [drawerOpen, setDrawerOpen] = useState(false);
  const [searchOverlayOpen, setSearchOverlayOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [editingPin, setEditingPin] = useState(false);
  const [pinDraft, setPinDraft] = useState("");
  const [pinError, setPinError] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [bagPop, setBagPop] = useState(false);
  const [wishPop, setWishPop] = useState(false);

  const prevBagCount = useRef(0);
  const prevWishCount = useRef(0);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!mounted) return;
    if (totalCount > prevBagCount.current) {
      setBagPop(true);
      const timer = window.setTimeout(() => setBagPop(false), 320);
      prevBagCount.current = totalCount;
      return () => window.clearTimeout(timer);
    }
    prevBagCount.current = totalCount;
  }, [mounted, totalCount]);

  useEffect(() => {
    if (!wishlistMounted) return;
    if (wishlistSlugs.length > prevWishCount.current) {
      setWishPop(true);
      const timer = window.setTimeout(() => setWishPop(false), 320);
      prevWishCount.current = wishlistSlugs.length;
      return () => window.clearTimeout(timer);
    }
    prevWishCount.current = wishlistSlugs.length;
  }, [wishlistMounted, wishlistSlugs.length]);

  const drawerRef = useRef<HTMLDivElement>(null);
  const menuButtonRef = useRef<HTMLButtonElement>(null);

  const categoryParam = (
    searchParams.get("category") ??
    searchParams.get("family") ??
    ""
  ).toLowerCase();

  const isAttarsActive =
    pathname === "/attars" ||
    (pathname === "/shop" && categoryParam === "attar");

  const navItems = [
    {
      label: t.nav.shop,
      href: "/shop",
      active: pathname === "/shop" && !isAttarsActive,
    },
    {
      label: t.nav.attars,
      href: "/shop?category=attar",
      active: isAttarsActive,
    },
    {
      label: t.nav.discoverySet,
      href: "/product/discovery-set",
      active:
        pathname === "/product/discovery-set" ||
        pathname === "/discovery-set",
    },
    {
      label: t.nav.quiz,
      href: "/quiz",
      active: pathname === "/quiz",
    },
    {
      label: t.nav.gifting,
      href: "/gifting",
      active: pathname === "/gifting",
    },
    {
      label: t.nav.ingredients,
      href: "/ingredients",
      active: pathname === "/ingredients",
    },
  ];

  // Close drawer on route change
  useEffect(() => {
    setDrawerOpen(false);
    setSearchOverlayOpen(false);
  }, [pathname]);

  // Body scroll lock & Esc handler + focus trap for mobile drawer
  useEffect(() => {
    if (!drawerOpen) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const drawerEl = drawerRef.current;
    const focusable = drawerEl?.querySelectorAll<HTMLElement>(
      'a[href], button:not([disabled]), input:not([disabled]), [tabindex]:not([tabindex="-1"])'
    );
    const firstEl = focusable?.[0];
    const lastEl = focusable?.[focusable.length - 1];
    firstEl?.focus();

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setDrawerOpen(false);
        menuButtonRef.current?.focus();
        return;
      }
      if (e.key === "Tab" && firstEl && lastEl) {
        if (e.shiftKey && document.activeElement === firstEl) {
          e.preventDefault();
          lastEl.focus();
        } else if (!e.shiftKey && document.activeElement === lastEl) {
          e.preventDefault();
          firstEl.focus();
        }
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [drawerOpen]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = searchQuery.trim();
    setDrawerOpen(false);
    setSearchOverlayOpen(false);
    router.push(trimmed ? `/shop?q=${encodeURIComponent(trimmed)}` : "/shop");
  };

  const handlePinSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (setPincode(pinDraft)) {
      setEditingPin(false);
      setPinError(false);
    } else {
      setPinError(true);
    }
  };

  return (
    <>
      <header
        className={`sticky top-0 z-40 border-b border-border transition-all duration-200 ${
          scrolled
            ? "bg-ivory/95 shadow-sm backdrop-blur-md"
            : "bg-ivory/90 backdrop-blur-xs"
        }`}
      >
        <div className="mx-auto flex h-16 max-w-[1280px] items-center justify-between gap-2 px-4 sm:px-6 lg:px-8">
          {/* Left: Hamburger (tablet 768-1023px) + Logo */}
          <div className="flex items-center gap-1.5">
            <button
              ref={menuButtonRef}
              type="button"
              aria-label="Open menu"
              aria-expanded={drawerOpen}
              aria-controls="mobile-nav-drawer"
              onClick={() => setDrawerOpen(true)}
              className="hidden md:inline-flex lg:hidden h-11 w-11 items-center justify-center rounded-full text-ink transition-colors hover:bg-blush/60"
            >
              <Menu className="h-5 w-5" strokeWidth={1.75} />
            </button>

            <Link
              href="/"
              className="flex items-center gap-2 rounded-lg py-1 pr-1 text-ink"
            >
              {/* Jasmine botanical mark */}
              <svg
                width="22"
                height="22"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.6"
                className="text-primary shrink-0"
                aria-hidden="true"
              >
                <path d="M12 2v4M12 18v4M2 12h4M18 12h4" />
                <circle cx="12" cy="12" r="2.5" fill="currentColor" />
                <path d="M5.5 5.5l2.8 2.8M15.7 15.7l2.8 2.8M18.5 5.5l-2.8 2.8M8.3 15.7l-2.8 2.8" />
              </svg>
              <span className="font-serif text-xl font-semibold tracking-tight text-ink">
                {BRAND_NAME}
              </span>
              <span className="hidden font-devanagari text-sm font-medium text-muted sm:ml-0.5 sm:inline sm:text-base">
                {BRAND_NAME_HI}
              </span>
            </Link>
          </div>

          {/* Center: Desktop Navigation (1024px+) */}
          <nav aria-label="Primary" className="hidden lg:flex lg:items-center lg:gap-8">
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                aria-current={item.active ? "page" : undefined}
                className={`inline-flex min-h-[44px] items-center whitespace-nowrap text-sm font-medium underline-offset-8 decoration-2 decoration-primary transition-colors duration-150 hover:text-primary hover:underline ${
                  item.active ? "font-semibold text-primary underline" : "text-ink/90"
                }`}
              >
                {item.label}
              </Link>
            ))}
          </nav>

          {/* Right: Mobile (Pincode, Heart, Filter) + Desktop (Lang, Search, Heart, Bag) */}
          <div className="flex items-center gap-1 sm:gap-2">
            {/* Mobile inline pincode chip */}
            <div className="md:hidden">
              {editingPin ? (
                <form onSubmit={handlePinSave} className="flex items-center gap-1">
                  <label htmlFor="mobile-pin-input" className="sr-only">
                    6-digit pincode
                  </label>
                  <input
                    id="mobile-pin-input"
                    type="text"
                    inputMode="numeric"
                    maxLength={6}
                    value={pinDraft}
                    onChange={(e) => {
                      setPinDraft(e.target.value.replace(/\D/g, "").slice(0, 6));
                      if (pinError) setPinError(false);
                    }}
                    autoFocus
                    placeholder="560001"
                    className={`h-9 w-24 rounded-full border bg-card px-2.5 text-xs font-medium text-ink ${
                      pinError ? "border-error" : "border-primary"
                    }`}
                  />
                  <button
                    type="submit"
                    className="h-9 rounded-full bg-primary px-2.5 text-[11px] font-medium text-white"
                  >
                    Save
                  </button>
                </form>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    setPinDraft(pincode);
                    setPinError(false);
                    setEditingPin(true);
                  }}
                  aria-label={`Delivery pincode ${pincodeMounted ? pincode : "560001"}. Tap to change`}
                  className="inline-flex h-10 items-center gap-1 rounded-full bg-blush/80 px-3 text-xs font-medium text-ink"
                >
                  <MapPin className="h-3.5 w-3.5 text-primary" strokeWidth={1.75} aria-hidden="true" />
                  <span>{pincodeMounted ? pincode : "560001"}</span>
                </button>
              )}
            </div>

            {/* Desktop language toggle */}
            <button
              type="button"
              onClick={toggleLocale}
              aria-label={locale === "en" ? "Switch language to Hindi" : "Switch language to English"}
              className="hidden h-11 items-center gap-1 rounded-full border border-border bg-card px-3 text-xs font-semibold text-ink transition-colors hover:border-primary/40 hover:bg-blush/40 lg:inline-flex"
            >
              <span className={locale === "en" ? "text-primary" : "text-muted"}>EN</span>
              <span className="text-border">/</span>
              <span className={`font-devanagari ${locale === "hi" ? "text-primary" : "text-muted"}`}>
                हिं
              </span>
            </button>

            <button
              type="button"
              title="Search fragrances"
              aria-label="Search fragrances"
              aria-expanded={searchOverlayOpen}
              onClick={() => setSearchOverlayOpen(true)}
              className="hidden h-11 w-11 items-center justify-center rounded-full text-ink transition-colors hover:bg-blush/60 lg:inline-flex"
            >
              <Search className="h-[18px] w-[18px]" strokeWidth={1.75} />
            </button>

            <Link
              href="/wishlist"
              title="Wishlist"
              aria-label={`Wishlist${wishlistMounted ? `, ${wishlistSlugs.length} saved items` : ""}`}
              className="relative inline-flex h-11 w-11 items-center justify-center rounded-full text-ink transition-colors hover:bg-blush/60 md:hidden lg:inline-flex"
            >
              <Heart className="h-[18px] w-[18px]" strokeWidth={1.75} />
              {wishlistMounted && (
                <span
                  aria-live="polite"
                  className={`absolute right-1 top-1 flex h-4 min-w-[16px] items-center justify-center rounded-full px-1 text-[10px] font-semibold transition-transform duration-300 ${
                    wishPop ? "scale-125" : "scale-100"
                  } ${
                    wishlistSlugs.length > 0
                      ? "bg-blush text-primary"
                      : "bg-border/80 text-muted"
                  }`}
                >
                  {wishlistSlugs.length}
                </span>
              )}
            </Link>

            {/* Mobile filter icon -> /shop */}
            <Link
              href="/shop"
              aria-label="Filter and browse shop"
              className="inline-flex h-11 w-11 items-center justify-center rounded-full text-ink transition-colors hover:bg-blush/60 md:hidden"
            >
              <SlidersHorizontal className="h-[18px] w-[18px]" strokeWidth={1.75} />
            </Link>

            {/* Tablet Bag Pill with count (768px-1023px) */}
            <button
              type="button"
              onClick={openDrawer}
              aria-label={`Shopping bag${mounted && totalCount > 0 ? `, ${totalCount} items` : ""}`}
              className="hidden h-10 items-center gap-1.5 rounded-full border border-border bg-card px-3.5 text-xs font-semibold text-ink transition-colors hover:border-primary/40 hover:bg-blush/40 md:inline-flex lg:hidden"
            >
              <ShoppingBag className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
              <span aria-live="polite">{mounted ? totalCount : 0}</span>
            </button>

            {/* Desktop Bag button (1024px+) */}
            <button
              type="button"
              onClick={openDrawer}
              title="Shopping bag"
              aria-label={`Shopping bag${mounted ? `, ${totalCount} items` : ""}`}
              className="relative hidden h-11 w-11 items-center justify-center rounded-full text-ink transition-colors hover:bg-blush/60 lg:inline-flex"
            >
              <ShoppingBag className="h-[18px] w-[18px]" strokeWidth={1.75} />
              {mounted && (
                <span
                  aria-live="polite"
                  className={`absolute right-1 top-1 flex h-4 min-w-[16px] items-center justify-center rounded-full px-1 text-[10px] font-semibold transition-transform duration-300 ${
                    bagPop ? "scale-125" : "scale-100"
                  } ${
                    totalCount > 0
                      ? "bg-primary text-white"
                      : "bg-border/80 text-muted"
                  }`}
                >
                  {totalCount}
                </span>
              )}
            </button>
          </div>
        </div>

      </header>

      <SearchOverlay
        open={searchOverlayOpen}
        onClose={() => setSearchOverlayOpen(false)}
      />

      {/* Tablet/Mobile full-height drawer */}
      {drawerOpen && (
        <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label="Navigation menu">
          <div
            className="fixed inset-0 bg-ink/40 backdrop-blur-[2px]"
            onClick={() => {
              setDrawerOpen(false);
              menuButtonRef.current?.focus();
            }}
            aria-hidden="true"
          />
          <div
            id="mobile-nav-drawer"
            ref={drawerRef}
            className="relative flex h-full w-[85%] max-w-sm flex-col bg-ivory p-5 shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-border pb-4">
              <div className="flex items-center gap-2">
                <span className="font-serif text-xl font-semibold text-ink">{BRAND_NAME}</span>
                <span className="font-devanagari text-xs text-muted">{BRAND_NAME_HI}</span>
              </div>
              <button
                type="button"
                aria-label="Close menu"
                onClick={() => {
                  setDrawerOpen(false);
                  menuButtonRef.current?.focus();
                }}
                className="inline-flex h-11 w-11 items-center justify-center rounded-full text-ink hover:bg-blush/60"
              >
                <X className="h-5 w-5" strokeWidth={1.75} />
              </button>
            </div>

            <form onSubmit={handleSearchSubmit} className="mt-4">
              <label htmlFor="mobile-drawer-search" className="sr-only">
                {t.searchPlaceholder}
              </label>
              <div className="relative">
                <input
                  id="mobile-drawer-search"
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={t.searchPlaceholder}
                  className="h-11 w-full rounded-full border border-border bg-card pl-4 pr-11 text-sm text-ink placeholder:text-muted"
                />
                <button
                  type="submit"
                  aria-label="Submit search"
                  className="absolute right-1 top-1/2 inline-flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full text-primary"
                >
                  <Search className="h-4 w-4" />
                </button>
              </div>
            </form>

            <nav aria-label="Mobile navigation" className="mt-6 flex flex-1 flex-col gap-1">
              {navItems.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setDrawerOpen(false)}
                  className="flex min-h-[44px] items-center rounded-xl px-3 text-base font-medium text-ink transition-colors hover:bg-blush/60"
                >
                  {item.label}
                </Link>
              ))}
            </nav>

            <div className="border-t border-border pt-4 text-xs text-muted">
              {t.announcementMobile}
            </div>
          </div>
        </div>
      )}
    </>
  );
}

export function Header() {
  return (
    <Suspense fallback={<div className="h-16 border-b border-border bg-ivory" />}>
      <HeaderInner />
    </Suspense>
  );
}
