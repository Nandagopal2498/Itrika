export interface PincodeLocation {
  city: string;
  state: string;
  daysOffset: number;
}

export const PINCODE_MAP: Record<string, PincodeLocation> = {
  "400001": { city: "Mumbai", state: "Maharashtra", daysOffset: 2 },
  "560001": { city: "Bengaluru", state: "Karnataka", daysOffset: 2 },
  "110001": { city: "New Delhi", state: "Delhi", daysOffset: 2 },
  "500001": { city: "Hyderabad", state: "Telangana", daysOffset: 3 },
  "600001": { city: "Chennai", state: "Tamil Nadu", daysOffset: 3 },
  "700001": { city: "Kolkata", state: "West Bengal", daysOffset: 3 },
};

export function lookupPincode(pincode: string): PincodeLocation | null {
  const cleaned = pincode.trim();
  return PINCODE_MAP[cleaned] ?? null;
}

export function isCodBlockedPincode(pincode: string): boolean {
  const cleaned = pincode.trim();
  return cleaned.startsWith("79") || cleaned.startsWith("80");
}

export function getEstimatedDeliveryDate(
  pincode?: string,
  locale: "en" | "hi" = "en"
): string {
  const known = pincode ? lookupPincode(pincode) : null;
  const daysToAdd = known
    ? known.daysOffset
    : pincode && (pincode.startsWith("4") || pincode.startsWith("1"))
      ? 2
      : 3;

  const date = new Date();
  let added = 0;
  while (added < daysToAdd) {
    date.setDate(date.getDate() + 1);
    if (date.getDay() !== 0) {
      added += 1;
    }
  }
  return date.toLocaleDateString(locale === "hi" ? "hi-IN" : "en-IN", {
    weekday: "short",
    day: "numeric",
    month: "short",
  });
}
