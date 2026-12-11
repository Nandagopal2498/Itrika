"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Coffee,
  Droplets,
  Flame,
  Flower2,
  Sparkles,
  Trees,
} from "lucide-react";
import { BRAND_NAME } from "@/lib/constants";
import { usePrefs } from "@/context/PrefsContext";
import {
  OnboardingOption,
  OnboardingStep,
} from "@/components/onboarding/OnboardingStep";

const FAMILY_OPTIONS: OnboardingOption[] = [
  {
    id: "Floral",
    label: "Floral",
    icon: <Flower2 className="h-4 w-4 text-primary" strokeWidth={1.75} aria-hidden="true" />,
  },
  {
    id: "Woody",
    label: "Woody",
    icon: <Trees className="h-4 w-4 text-primary" strokeWidth={1.75} aria-hidden="true" />,
  },
  {
    id: "Fresh",
    label: "Fresh",
    icon: <Droplets className="h-4 w-4 text-sage" strokeWidth={1.75} aria-hidden="true" />,
  },
  {
    id: "Spicy",
    label: "Spicy",
    icon: <Flame className="h-4 w-4 text-primary" strokeWidth={1.75} aria-hidden="true" />,
  },
  {
    id: "Gourmand",
    label: "Gourmand",
    icon: <Coffee className="h-4 w-4 text-primary" strokeWidth={1.75} aria-hidden="true" />,
  },
  {
    id: "Pure Attar",
    label: "Pure Attar",
    icon: <Sparkles className="h-4 w-4 text-sage" strokeWidth={1.75} aria-hidden="true" />,
  },
];

const BUDGET_OPTIONS: OnboardingOption[] = [
  { id: "under-1500", label: "Under ₹1,500", subtitle: "Attars & discovery" },
  { id: "1500-2200", label: "₹1,500 – ₹2,200", subtitle: "Signature 50 ml" },
  { id: "2200-plus", label: "₹2,200+", subtitle: "Reserve & 100 ml" },
  { id: "open", label: "Open to all", subtitle: "Show everything" },
];

const OCCASION_OPTIONS: OnboardingOption[] = [
  { id: "Daily Wear", label: "Daily Wear" },
  { id: "Workdays", label: "Workdays" },
  { id: "Evening & Festive", label: "Evening & Festive" },
  { id: "Monsoon & Summer", label: "Monsoon & Summer" },
];

export default function WelcomePage() {
  const router = useRouter();
  const { savePrefs, skipOnboarding } = usePrefs();

  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [families, setFamilies] = useState<string[]>(["Floral", "Woody"]);
  const [budget, setBudget] = useState<string>("open");
  const [occasions, setOccasions] = useState<string[]>(["Daily Wear"]);

  const toggleMulti = (
    value: string,
    setter: React.Dispatch<React.SetStateAction<string[]>>
  ) => {
    setter((prev) =>
      prev.includes(value) ? prev.filter((item) => item !== value) : [...prev, value]
    );
  };

  const handleSkip = () => {
    skipOnboarding();
    router.push("/");
  };

  const handleContinue = () => {
    if (step < 3) {
      setStep((prev) => (prev + 1) as 1 | 2 | 3);
      return;
    }
    savePrefs({ families, budget, occasions });
    router.push("/");
  };

  return (
    <div className="flex min-h-screen flex-col bg-ivory">
      {/* Top bar: Logo left, Skip right + segmented progress */}
      <header className="mx-auto w-full max-w-md px-5 pt-5">
        <div className="flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2 text-ink">
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.6"
              className="text-primary"
              aria-hidden="true"
            >
              <path d="M12 2v4M12 18v4M2 12h4M18 12h4" />
              <circle cx="12" cy="12" r="2.5" fill="currentColor" />
              <path d="M5.5 5.5l2.8 2.8M15.7 15.7l2.8 2.8M18.5 5.5l-2.8 2.8M8.3 15.7l-2.8 2.8" />
            </svg>
            <span className="font-serif text-xl font-semibold text-ink">
              {BRAND_NAME}
            </span>
          </Link>

          <button
            type="button"
            onClick={handleSkip}
            className="inline-flex min-h-[40px] items-center rounded-full px-3 text-sm font-medium text-muted hover:text-ink"
          >
            Skip
          </button>
        </div>

        {/* 3-segment progress bar */}
        <div
          className="mt-4 grid grid-cols-3 gap-2"
          aria-label={`Step ${step} of 3`}
        >
          {[1, 2, 3].map((idx) => (
            <div
              key={idx}
              className={`h-1 rounded-full transition-colors ${
                idx <= step ? "bg-primary" : "bg-border"
              }`}
            />
          ))}
        </div>
      </header>

      {/* Step content */}
      <main className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center px-5 py-10">
        {step === 1 && (
          <OnboardingStep
            stepNumber={1}
            totalSteps={3}
            eyebrow="Welcome"
            title="Which scent families draw you in?"
            subtitle="Pick a few to personalize your home shelf. No account required."
            options={FAMILY_OPTIONS}
            selected={families}
            multi
            onToggle={(id) => toggleMulti(id, setFamilies)}
          />
        )}

        {step === 2 && (
          <OnboardingStep
            stepNumber={2}
            totalSteps={3}
            eyebrow="Budget"
            title="What price range feels right?"
            subtitle="We’ll highlight bottles, attars, and discovery sets in your comfort zone."
            options={BUDGET_OPTIONS}
            selected={[budget]}
            multi={false}
            onToggle={(id) => setBudget(id)}
          />
        )}

        {step === 3 && (
          <OnboardingStep
            stepNumber={3}
            totalSteps={3}
            eyebrow="Occasion"
            title="When do you reach for fragrance?"
            subtitle="Choose as many moments as you like—Indian climate-friendly blends await."
            options={OCCASION_OPTIONS}
            selected={occasions}
            multi
            onToggle={(id) => toggleMulti(id, setOccasions)}
          />
        )}
      </main>

      {/* Sticky bottom action bar */}
      <footer className="sticky bottom-0 border-t border-border bg-ivory/95 px-5 py-4 backdrop-blur-sm">
        <div className="mx-auto max-w-md">
          {step > 1 && (
            <button
              type="button"
              onClick={() => setStep((prev) => (prev - 1) as 1 | 2 | 3)}
              className="mb-2.5 inline-flex items-center gap-1.5 text-xs font-medium text-muted hover:text-ink"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Back</span>
            </button>
          )}

          <button
            type="button"
            onClick={handleContinue}
            className="h-12 w-full rounded-full bg-primary text-sm font-medium text-white shadow-sm transition-colors hover:bg-primary-hover"
          >
            {step === 3 ? "See My Matches" : "Continue"}
          </button>

          <p className="mt-2.5 text-center text-xs text-muted">
            Guest experience · No login needed
          </p>
        </div>
      </footer>
    </div>
  );
}
