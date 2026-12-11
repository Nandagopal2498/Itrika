"use client";

import React from "react";

export interface OnboardingOption {
  id: string;
  label: string;
  subtitle?: string;
  icon?: React.ReactNode;
}

interface OnboardingStepProps {
  stepNumber: number;
  totalSteps: number;
  eyebrow: string;
  title: string;
  subtitle: string;
  options: OnboardingOption[];
  selected: string[];
  multi?: boolean;
  onToggle: (id: string) => void;
}

export function OnboardingStep({
  stepNumber,
  totalSteps,
  eyebrow,
  title,
  subtitle,
  options,
  selected,
  multi = true,
  onToggle,
}: OnboardingStepProps) {
  return (
    <div>
      <div className="text-xs font-medium text-primary">
        Step {stepNumber} of {totalSteps} · {eyebrow}
      </div>
      <h1 className="mt-2 font-serif text-[32px] font-semibold leading-[1.15] tracking-tight text-ink sm:text-4xl">
        {title}
      </h1>
      <p className="mt-2.5 text-sm leading-relaxed text-muted">{subtitle}</p>

      <div
        role={multi ? "group" : "radiogroup"}
        aria-label={title}
        className="mt-7 grid grid-cols-2 gap-3"
      >
        {options.map((opt) => {
          const isSelected = selected.includes(opt.id);
          return (
            <button
              key={opt.id}
              type="button"
              role={multi ? undefined : "radio"}
              aria-pressed={multi ? isSelected : undefined}
              aria-checked={multi ? undefined : isSelected}
              onClick={() => onToggle(opt.id)}
              className={`flex min-h-[56px] items-center gap-2.5 rounded-full border px-4 py-3 text-left text-sm font-medium transition-colors ${
                isSelected
                  ? "border-primary bg-blush/85 font-semibold text-ink"
                  : "border-border bg-card text-ink hover:border-primary/40 hover:bg-blush/25"
              }`}
            >
              {opt.icon && <span className="shrink-0">{opt.icon}</span>}
              <span className="min-w-0">
                <span className="block truncate">{opt.label}</span>
                {opt.subtitle && (
                  <span className="block text-[11px] font-normal text-muted">
                    {opt.subtitle}
                  </span>
                )}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
