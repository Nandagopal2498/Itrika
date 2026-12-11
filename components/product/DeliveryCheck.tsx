"use client";

import React, { useEffect, useState } from "react";
import { Loader2, Truck } from "lucide-react";
import { isValidPincode, usePincode } from "@/context/PincodeContext";
import { useLanguage } from "@/context/LanguageContext";
import {
  getEstimatedDeliveryDate,
  isCodBlockedPincode,
  lookupPincode,
} from "@/lib/pincode";

export function DeliveryCheck() {
  const { pincode: sharedPincode, setPincode: saveSharedPincode } = usePincode();
  const { t, locale } = useLanguage();
  const [pincode, setPincode] = useState(sharedPincode);
  const [error, setError] = useState<string | null>(null);
  const [isChecking, setIsChecking] = useState(false);
  const [estimated, setEstimated] = useState<string>(() =>
    getEstimatedDeliveryDate(sharedPincode, locale)
  );

  useEffect(() => {
    setPincode(sharedPincode);
    setEstimated(getEstimatedDeliveryDate(sharedPincode, locale));
  }, [sharedPincode, locale]);

  const handleCheck = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = pincode.trim();
    if (!isValidPincode(cleaned)) {
      setError(t("pdp.invalidPin"));
      return;
    }
    if (cleaned.startsWith("00") || cleaned.startsWith("99")) {
      setError(t("pdp.deliveryUnavailable"));
      return;
    }
    setError(null);
    setIsChecking(true);
    window.setTimeout(() => {
      saveSharedPincode(cleaned);
      setEstimated(getEstimatedDeliveryDate(cleaned, locale));
      setIsChecking(false);
    }, 250);
  };

  const knownLocation = lookupPincode(pincode);
  const codBlocked = isCodBlockedPincode(pincode);

  return (
    <div className="rounded-2xl border border-border bg-card p-4">
      <div className="text-xs font-semibold text-ink">
        {t("pdp.deliveryCheckTitle")}
      </div>

      <form onSubmit={handleCheck} className="mt-2.5 flex gap-2">
        <label htmlFor="pincode-input" className="sr-only">
          {t("pdp.deliveryCheckTitle")}
        </label>
        <input
          id="pincode-input"
          type="text"
          inputMode="numeric"
          maxLength={6}
          value={pincode}
          onChange={(e) => {
            setPincode(e.target.value.replace(/\D/g, "").slice(0, 6));
            if (error) setError(null);
          }}
          placeholder="400001"
          aria-invalid={Boolean(error)}
          className="h-11 flex-1 rounded-full border border-border bg-ivory px-4 text-sm text-ink placeholder:text-muted"
        />
        <button
          type="submit"
          disabled={isChecking}
          className="inline-flex h-11 shrink-0 items-center gap-1.5 rounded-full border border-border bg-card px-5 text-xs font-semibold text-ink transition-colors hover:border-primary/40 hover:bg-blush/40 disabled:opacity-60"
        >
          {isChecking && <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />}
          <span>{isChecking ? t("pdp.checking") : t("pdp.check")}</span>
        </button>
      </form>

      <div aria-live="polite" aria-atomic="true" className="mt-2.5">
        {error ? (
          <p role="alert" className="text-xs font-medium text-error">
            {error}
          </p>
        ) : (
          <p className="flex items-center gap-1.5 text-xs text-muted">
            <Truck className="h-3.5 w-3.5 shrink-0 text-sage" aria-hidden="true" />
            <span>
              {t("pdp.estimatedToPrefix")}
              {knownLocation ? ` ${t("pdp.toCity")} ${knownLocation.city}` : ""}{" "}
              {t("pdp.byDate")}{" "}
              <strong className="font-semibold text-ink">{estimated}</strong> ·{" "}
              {codBlocked ? t("pdp.codUnavailable") : t("pdp.freeAndCod")}
            </span>
          </p>
        )}
      </div>
    </div>
  );
}
