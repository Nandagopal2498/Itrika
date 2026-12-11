import React from "react";

interface BottleImageProps {
  alt: string;
  scentFamily: string;
  isAttar?: boolean;
  className?: string;
}

const FAMILY_TINTS: Record<string, { bg: string; glass: string; accent: string }> = {
  Floral: { bg: "#F3E1DF", glass: "#FFFFFF", accent: "#A8485A" },
  Woody: { bg: "#ECE6DF", glass: "#FBF7F2", accent: "#7A5C43" },
  Fresh: { bg: "#E3ECE4", glass: "#F7FBF8", accent: "#5E7561" },
  Spicy: { bg: "#F4E5DC", glass: "#FDF9F5", accent: "#C4694A" },
  Gourmand: { bg: "#F2E9DF", glass: "#FCF8F2", accent: "#9A6B4C" },
  "Rose & Oud": { bg: "#E8E1EE", glass: "#FAF7FC", accent: "#8E3A4A" },
  Attar: { bg: "#EFE8DC", glass: "#FBF7F2", accent: "#8C6D46" },
};

export function BottleImage({
  alt,
  scentFamily,
  isAttar = false,
  className = "",
}: BottleImageProps) {
  const tint = FAMILY_TINTS[scentFamily] ?? FAMILY_TINTS.Floral;

  return (
    <div
      role="img"
      aria-label={alt}
      style={{ backgroundColor: tint.bg }}
      className={`flex aspect-square h-full w-full items-center justify-center ${className}`}
    >
      {isAttar ? (
        /* Slim 10 ml roll-on attar vial */
        <svg
          viewBox="0 0 120 120"
          className="h-3/4 w-3/4"
          fill="none"
          aria-hidden="true"
        >
          <rect x="48" y="18" width="24" height="16" rx="4" fill={tint.accent} />
          <rect
            x="45"
            y="36"
            width="30"
            height="64"
            rx="10"
            fill={tint.glass}
            stroke={tint.accent}
            strokeWidth="2"
          />
          <rect
            x="49"
            y="52"
            width="22"
            height="34"
            rx="4"
            fill={tint.bg}
            opacity="0.85"
          />
          <circle cx="60" cy="69" r="3.5" fill={tint.accent} opacity="0.6" />
        </svg>
      ) : (
        /* Minimalist artisanal flacon */
        <svg
          viewBox="0 0 120 120"
          className="h-3/4 w-3/4"
          fill="none"
          aria-hidden="true"
        >
          <rect x="47" y="16" width="26" height="16" rx="4" fill={tint.accent} />
          <rect x="53" y="32" width="14" height="7" fill={tint.accent} opacity="0.7" />
          <rect
            x="34"
            y="39"
            width="52"
            height="62"
            rx="12"
            fill={tint.glass}
            stroke={tint.accent}
            strokeWidth="2"
          />
          <rect
            x="42"
            y="54"
            width="36"
            height="32"
            rx="6"
            fill={tint.bg}
            opacity="0.75"
          />
          <circle cx="60" cy="70" r="5" fill={tint.accent} opacity="0.45" />
        </svg>
      )}
    </div>
  );
}
