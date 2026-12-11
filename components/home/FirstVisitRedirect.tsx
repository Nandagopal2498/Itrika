"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { usePrefs } from "@/context/PrefsContext";

export function FirstVisitRedirect() {
  const { onboarded, mounted } = usePrefs();
  const router = useRouter();

  useEffect(() => {
    if (mounted && !onboarded) {
      router.replace("/welcome");
    }
  }, [mounted, onboarded, router]);

  return null;
}
