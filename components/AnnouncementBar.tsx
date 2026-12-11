"use client";

import React from "react";
import { useLanguage } from "@/context/LanguageContext";
import { FREE_SHIPPING_THRESHOLD } from "@/lib/constants";
import { formatINR } from "@/lib/format";

export function AnnouncementBar() {
  const { t } = useLanguage();

  return (
    <div className="bg-blush px-4 py-2.5 text-center text-xs font-medium leading-snug text-ink sm:text-[13px]">
      <span className="hidden lg:inline">{t.announcementDesktop}</span>
      <span className="hidden md:inline lg:hidden">
        Free shipping above {formatINR(FREE_SHIPPING_THRESHOLD)} · Cash on Delivery available
      </span>
      <span className="md:hidden">{t.announcementMobile}</span>
    </div>
  );
}
