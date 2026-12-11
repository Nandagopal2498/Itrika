"use client";

import React, { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { MessageCircle } from "lucide-react";
import { BRAND_NAME, WHATSAPP_NUMBER } from "@/lib/constants";
import { useLanguage } from "@/context/LanguageContext";

export function WhatsAppButton() {
  const pathname = usePathname();
  const { t } = useLanguage();
  const [hiddenByFooter, setHiddenByFooter] = useState(false);

  useEffect(() => {
    setHiddenByFooter(false);
    const footer = document.querySelector("footer");
    if (!footer || typeof IntersectionObserver === "undefined") return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        setHiddenByFooter(entry.isIntersecting);
      },
      { threshold: 0.05 }
    );

    observer.observe(footer);
    return () => observer.disconnect();
  }, [pathname]);

  const isProductPage = pathname.startsWith("/product/");
  const href = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
    `Hello ${BRAND_NAME}, I would like help choosing a fragrance.`
  )}`;

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={`Chat with ${BRAND_NAME} on WhatsApp`}
      aria-hidden={hiddenByFooter}
      tabIndex={hiddenByFooter ? -1 : undefined}
      className={`fixed right-4 z-30 inline-flex h-12 items-center gap-2 rounded-full bg-sage px-4 text-sm font-medium text-white shadow-lg transition-all hover:scale-[1.02] md:bottom-6 md:right-6 ${
        isProductPage ? "bottom-32" : "bottom-16"
      } ${
        hiddenByFooter ? "pointer-events-none opacity-0" : "opacity-100"
      }`}
    >
      <MessageCircle className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" />
      <span className="hidden sm:inline">{t("whatsappUs")}</span>
    </a>
  );
}
