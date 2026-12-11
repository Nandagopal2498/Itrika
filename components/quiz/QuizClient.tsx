"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  ArrowLeft,
  CheckCircle2,
  ChevronRight,
  Clock,
  Flame,
  Flower2,
  RotateCcw,
  ShoppingBag,
  Sparkles,
  Trees,
} from "lucide-react";
import { PRODUCTS } from "@/data/products";
import { QUIZ_STORAGE_KEY } from "@/lib/constants";
import {
  mapFamilyAnswerToCategories,
  QuizAnswers,
  QuizMatch,
  SAMPLE_QUIZ_ANSWERS,
  scoreProducts,
} from "@/lib/quiz";
import { usePrefs } from "@/context/PrefsContext";
import { useBag } from "@/context/BagContext";
import { ProductCard } from "@/components/home/ProductCard";

interface QuizOption {
  id: string;
  title: string;
  subtitle?: string;
  icon?: "floral" | "woody" | "spicy" | "gourmand";
  tintClass?: string;
}

interface QuizQuestion {
  key: keyof QuizAnswers;
  question: string;
  helper: string;
  options: QuizOption[];
}

const QUESTIONS: QuizQuestion[] = [
  {
    key: "family",
    question: "Which scent families do you love?",
    helper: "Pick the aromatic direction that feels most like you.",
    options: [
      { id: "floral-fresh", title: "Floral & Fresh", icon: "floral", tintClass: "bg-blush text-primary" },
      { id: "woody-earthy", title: "Woody & Earthy", icon: "woody", tintClass: "bg-sage/15 text-sage" },
      { id: "spicy-warm", title: "Spicy & Warm", icon: "spicy", tintClass: "bg-clay/15 text-clay" },
      { id: "sweet-gourmand", title: "Sweet & Gourmand", icon: "gourmand", tintClass: "bg-lavender text-ink" },
    ],
  },
  {
    key: "strength",
    question: "How strong should it be?",
    helper: "Tell us how long you want your fragrance to stay noticeable.",
    options: [
      { id: "soft", title: "Skin-close & Soft (3–5 h)" },
      { id: "balanced", title: "Balanced (6–8 h)" },
      { id: "bold", title: "Bold & Long-lasting (9 h+)" },
    ],
  },
  {
    key: "occasion",
    question: "When will you wear this scent most?",
    helper: "Choose the mood that fits your day—we adjust concentration and base notes accordingly.",
    options: [
      {
        id: "mornings",
        title: "Bright Mornings & Workdays",
        subtitle: "Airy florals, crisp vetiver, soft tea",
      },
      {
        id: "evenings",
        title: "Warm Evenings & Dinners",
        subtitle: "Damask rose, saffron, soft oud",
      },
      {
        id: "festive",
        title: "Festive Celebrations",
        subtitle: "Cardamom, sandalwood, warm amber",
      },
    ],
  },
  {
    key: "budget",
    question: "What's your budget?",
    helper: "We’ll prioritize bottles and attars within your preferred range.",
    options: [
      { id: "under-1000", title: "Under ₹1,000" },
      { id: "1000-1800", title: "₹1,000–₹1,800" },
      { id: "1800-2500", title: "₹1,800–₹2,500" },
      { id: "no-limit", title: "No limit" },
    ],
  },
  {
    key: "format",
    question: "Spray or alcohol-free attar?",
    helper: "Choose between airy Eau de Parfum sprays or pure oil-based attars.",
    options: [
      { id: "spray", title: "Eau de Parfum spray" },
      { id: "attar", title: "Alcohol-free attar" },
      { id: "surprise", title: "Surprise me" },
    ],
  },
];

export function QuizClient() {
  const { savePrefs, prefs } = usePrefs();
  const { addItem, openDrawer } = useBag();

  const [stepIndex, setStepIndex] = useState(0);
  const [answers, setAnswers] = useState<QuizAnswers>({});
  const [results, setResults] = useState<QuizMatch[] | null>(null);
  const [isSampleView, setIsSampleView] = useState(false);

  const advancingRef = useRef(false);
  const timerRef = useRef<number | null>(null);

  // Resume from itrika_quiz in localStorage
  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(QUIZ_STORAGE_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw) as {
        stepIndex?: number;
        answers?: QuizAnswers;
        completed?: boolean;
      };
      if (parsed.answers && typeof parsed.answers === "object") {
        setAnswers(parsed.answers);
        if (parsed.completed) {
          setResults(scoreProducts(parsed.answers, PRODUCTS));
          setIsSampleView(false);
        }
      }
      if (
        typeof parsed.stepIndex === "number" &&
        parsed.stepIndex >= 0 &&
        parsed.stepIndex < QUESTIONS.length
      ) {
        setStepIndex(parsed.stepIndex);
      }
    } catch {
      // Ignore malformed storage
    }
  }, []);

  useEffect(() => {
    return () => {
      if (timerRef.current) window.clearTimeout(timerRef.current);
    };
  }, []);

  const persistProgress = (
    nextStep: number,
    nextAnswers: QuizAnswers,
    completed = false
  ) => {
    try {
      window.localStorage.setItem(
        QUIZ_STORAGE_KEY,
        JSON.stringify({ stepIndex: nextStep, answers: nextAnswers, completed })
      );
    } catch {
      // Ignore storage errors
    }
  };

  const handleSelectOption = (optionId: string) => {
    if (advancingRef.current) return;
    advancingRef.current = true;

    const currentQ = QUESTIONS[stepIndex];
    const nextAnswers: QuizAnswers = {
      ...answers,
      [currentQ.key]: optionId,
    };
    setAnswers(nextAnswers);
    persistProgress(stepIndex, nextAnswers, false);

    timerRef.current = window.setTimeout(() => {
      advancingRef.current = false;
      if (stepIndex < QUESTIONS.length - 1) {
        const nextStep = stepIndex + 1;
        setStepIndex(nextStep);
        persistProgress(nextStep, nextAnswers, false);
      } else {
        const matched = scoreProducts(nextAnswers, PRODUCTS);
        setResults(matched);
        setIsSampleView(false);
        persistProgress(0, nextAnswers, true);
        savePrefs({
          ...prefs,
          families: mapFamilyAnswerToCategories(nextAnswers.family),
          budget: nextAnswers.budget,
          occasion: nextAnswers.occasion,
          strength: nextAnswers.strength,
          format: nextAnswers.format,
          topPicks: matched.map((m) => m.product.slug),
        });
      }
    }, 300);
  };

  const handleSeeSampleResults = () => {
    const sampleMatches = scoreProducts(SAMPLE_QUIZ_ANSWERS, PRODUCTS);
    setResults(sampleMatches);
    setIsSampleView(true);
  };

  const handleRetake = () => {
    setResults(null);
    setIsSampleView(false);
    setStepIndex(0);
    setAnswers({});
    persistProgress(0, {});
  };

  const handleAddAllToBag = () => {
    if (!results) return;
    const inStockMatches = results.filter((m) => m.product.inStock);
    inStockMatches.forEach((match, idx) => {
      addItem(
        {
          slug: match.product.slug,
          name: match.product.name,
          price: match.product.price,
          size: match.product.size,
          image: match.product.image,
        },
        idx === inStockMatches.length - 1
      );
    });
    openDrawer();
  };

  const handleSkipQuestion = () => {
    if (advancingRef.current) return;
    if (stepIndex < QUESTIONS.length - 1) {
      const nextStep = stepIndex + 1;
      setStepIndex(nextStep);
      persistProgress(nextStep, answers, false);
    } else {
      const matched = scoreProducts(answers, PRODUCTS);
      setResults(matched);
      setIsSampleView(false);
      persistProgress(0, answers, true);
      savePrefs({
        ...prefs,
        families: mapFamilyAnswerToCategories(answers.family),
        budget: answers.budget,
        occasion: answers.occasion,
        strength: answers.strength,
        format: answers.format,
        topPicks: matched.map((m) => m.product.slug),
      });
    }
  };

  const currentQuestion = QUESTIONS[stepIndex];
  const answeredCount = QUESTIONS.reduce(
    (acc, q) => (answers[q.key] ? acc + 1 : acc),
    0
  );
  const percent = Math.round((answeredCount / QUESTIONS.length) * 100);

  return (
    <div className="mx-auto w-full max-w-md px-4 py-6 sm:py-10">
      {/* Quiz Top Bar */}
      <div className="flex items-center justify-between gap-2">
        <div>
          <div className="flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-primary" strokeWidth={1.75} aria-hidden="true" />
            <span className="font-serif text-xl font-semibold text-ink">
              Scent Finder
            </span>
          </div>
          {!results && (
            <p className="mt-1 inline-flex items-center gap-1 text-[11px] font-medium text-muted">
              <Clock className="h-3 w-3" aria-hidden="true" />
              <span>Takes 30 seconds</span>
            </p>
          )}
        </div>

        {!results && (
          <button
            type="button"
            onClick={handleSeeSampleResults}
            className="inline-flex h-9 items-center rounded-full border border-primary/40 bg-card px-3.5 text-xs font-semibold text-primary transition-colors hover:border-primary hover:bg-blush/40"
          >
            See Sample Results
          </button>
        )}
      </div>

      {results ? (
        <div className="mt-6">
          {isSampleView && (
            <div className="mb-4 rounded-2xl bg-lavender px-4 py-2.5 text-xs text-ink">
              Showing sample recommendations — your preferences were not saved.
            </div>
          )}

          <h1 className="font-serif text-3xl font-semibold text-ink">
            Your Scent Matches
          </h1>
          <p className="mt-1.5 text-sm text-muted">
            Curated from our small-batch Indian botanicals based on your answers.
          </p>

          <div className="mt-6 space-y-5">
            {results.map((match) => (
              <div key={match.product.slug} className="space-y-2">
                <div className="rounded-xl bg-blush/60 px-3.5 py-2 text-xs font-medium text-ink">
                  <span className="text-primary">Why it matches: </span>
                  {match.reason}
                </div>
                <ProductCard product={match.product} />
              </div>
            ))}
          </div>

          <div className="mt-7 flex flex-col gap-3 sm:flex-row">
            <button
              type="button"
              onClick={handleAddAllToBag}
              className="inline-flex h-12 flex-1 items-center justify-center gap-2 rounded-full bg-primary px-6 text-sm font-medium text-white hover:bg-primary-hover"
            >
              <ShoppingBag className="h-4 w-4" aria-hidden="true" />
              <span>Add all to bag</span>
            </button>
            <button
              type="button"
              onClick={handleRetake}
              className="inline-flex h-12 items-center justify-center gap-2 rounded-full border border-border bg-card px-5 text-sm font-medium text-ink hover:bg-blush/30"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              <span>Retake quiz</span>
            </button>
          </div>
        </div>
      ) : (
        <div className="mt-6">
          {/* Progress header */}
          <div className="flex items-center justify-between text-xs font-medium">
            <span className="text-primary">
              Question {stepIndex + 1} of {QUESTIONS.length}
            </span>
            <span className="text-muted">{percent}%</span>
          </div>
          <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-blush">
            <div
              className="h-full rounded-full bg-primary transition-all duration-300"
              style={{ width: `${percent}%` }}
            />
          </div>

          {/* Question */}
          <h1 className="mt-7 font-serif text-[28px] font-semibold leading-[1.18] tracking-tight text-ink text-balance">
            {currentQuestion.question}
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-muted">
            {currentQuestion.helper}
          </p>

          {/* Single-select cards */}
          <div
            role="radiogroup"
            aria-label={currentQuestion.question}
            className="mt-6 space-y-3"
          >
            {currentQuestion.options.map((option) => {
              const selected = answers[currentQuestion.key] === option.id;
              return (
                <button
                  key={option.id}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  onClick={() => handleSelectOption(option.id)}
                  className={`flex min-h-[60px] w-full cursor-pointer select-none items-center justify-between gap-3 rounded-2xl border px-4 py-3.5 text-left transition-all ${
                    selected
                      ? "border-2 border-primary bg-blush/90 text-primary ring-2 ring-primary/20 shadow-xs"
                      : "border-border bg-card text-ink hover:border-primary/40 hover:bg-blush/25"
                  }`}
                >
                  <div className="flex items-center gap-3">
                    {option.icon && (
                      <span
                        className={`inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full ${
                          option.tintClass ?? "bg-blush text-primary"
                        }`}
                        aria-hidden="true"
                      >
                        {option.icon === "floral" && <Flower2 className="h-4 w-4" />}
                        {option.icon === "woody" && <Trees className="h-4 w-4" />}
                        {option.icon === "spicy" && <Flame className="h-4 w-4" />}
                        {option.icon === "gourmand" && <Sparkles className="h-4 w-4" />}
                      </span>
                    )}
                    <div>
                      <div
                        className={`text-sm font-semibold ${
                          selected ? "text-primary" : "text-ink"
                        }`}
                      >
                        {option.title}
                      </div>
                      {option.subtitle && (
                        <div className="mt-0.5 text-xs text-muted">
                          {option.subtitle}
                        </div>
                      )}
                    </div>
                  </div>

                  {selected ? (
                    <CheckCircle2
                      className="h-5 w-5 shrink-0 text-primary"
                      strokeWidth={1.75}
                      aria-hidden="true"
                    />
                  ) : (
                    <ChevronRight
                      className="h-4 w-4 shrink-0 text-muted"
                      strokeWidth={1.75}
                      aria-hidden="true"
                    />
                  )}
                </button>
              );
            })}
          </div>

          {/* Back & Skip controls */}
          <div className="mt-6 flex items-center justify-between gap-3">
            <button
              type="button"
              disabled={stepIndex === 0}
              onClick={() => {
                const prevStep = stepIndex - 1;
                setStepIndex(prevStep);
                persistProgress(prevStep, answers);
              }}
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full border border-border bg-card px-4 text-xs font-medium text-ink transition-colors hover:border-primary/40 hover:bg-blush/30 disabled:cursor-not-allowed disabled:opacity-45"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Back</span>
            </button>

            <button
              type="button"
              onClick={handleSkipQuestion}
              className="inline-flex min-h-[44px] items-center gap-1 rounded-full px-3 text-xs font-medium text-muted transition-colors hover:text-primary"
            >
              <span>{stepIndex === QUESTIONS.length - 1 ? "Skip & see results" : "Skip"}</span>
              <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
