"use client";

import React, { useState } from "react";
import Image, { ImageProps } from "next/image";
import { BottleImage } from "@/components/BottleImage";

interface SafeImageProps extends Omit<ImageProps, "onError"> {
  fallbackTone?: "blush" | "lavender";
  scentFamily?: string;
}

const PLACEHOLDER_SRC = "/images/products/placeholder.jpg";

export function SafeImage({
  src,
  alt,
  className = "",
  fallbackTone = "blush",
  scentFamily,
  ...rest
}: SafeImageProps) {
  const [failedPrimary, setFailedPrimary] = useState(false);
  const [failedPlaceholder, setFailedPlaceholder] = useState(false);

  if (failedPlaceholder || !src) {
    return (
      <BottleImage
        alt={alt}
        scentFamily={scentFamily ?? (fallbackTone === "lavender" ? "Rose & Oud" : "Floral")}
        className={className}
      />
    );
  }

  return (
    <Image
      src={failedPrimary ? PLACEHOLDER_SRC : src}
      alt={alt}
      className={className}
      onError={() => {
        if (!failedPrimary) {
          setFailedPrimary(true);
        } else {
          setFailedPlaceholder(true);
        }
      }}
      {...rest}
    />
  );
}
