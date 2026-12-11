"use client";

import React from "react";
import { usePathname } from "next/navigation";
import { BagProvider } from "@/context/BagContext";
import { LanguageProvider } from "@/context/LanguageContext";
import { WishlistProvider } from "@/context/WishlistContext";
import { PrefsProvider } from "@/context/PrefsContext";
import { PincodeProvider } from "@/context/PincodeContext";
import { BagDrawer } from "@/components/bag/BagDrawer";
import { BottomNav } from "@/components/BottomNav";
import { TopProgressBar } from "@/components/TopProgressBar";

export function Providers({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isCheckout = pathname.startsWith("/checkout");

  return (
    <LanguageProvider>
      <PincodeProvider>
        <PrefsProvider>
          <WishlistProvider>
            <BagProvider>
              <TopProgressBar />
              <div className={isCheckout ? "" : "pb-16 md:pb-0"}>{children}</div>
              <BagDrawer />
              {!isCheckout && <BottomNav />}
            </BagProvider>
          </WishlistProvider>
        </PrefsProvider>
      </PincodeProvider>
    </LanguageProvider>
  );
}
