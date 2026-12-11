import { Product } from "@/data/products";

export interface QuizAnswers {
  family?: string;
  strength?: string;
  occasion?: string;
  budget?: string;
  format?: string;
}

export interface QuizMatch {
  product: Product;
  score: number;
  reason: string;
}

export const SAMPLE_QUIZ_ANSWERS: QuizAnswers = {
  family: "floral-fresh",
  strength: "balanced",
  occasion: "mornings",
  budget: "1000-1800",
  format: "spray",
};

export function mapFamilyAnswerToCategories(family?: string): string[] {
  switch (family) {
    case "floral-fresh":
      return ["Floral", "Fresh"];
    case "woody-earthy":
      return ["Woody"];
    case "spicy-warm":
      return ["Spicy", "Rose & Oud"];
    case "sweet-gourmand":
      return ["Gourmand"];
    default:
      return [];
  }
}

function getOccasionCategories(occasion?: string): string[] {
  switch (occasion) {
    case "mornings":
      return ["Floral", "Fresh"];
    case "evenings":
      return ["Rose & Oud", "Spicy", "Woody"];
    case "festive":
      return ["Spicy", "Gourmand", "Woody"];
    default:
      return [];
  }
}

function matchesStrength(hours: number, strength?: string): boolean {
  switch (strength) {
    case "soft":
      return hours >= 3 && hours <= 5;
    case "balanced":
      return hours >= 6 && hours <= 8;
    case "bold":
      return hours >= 9;
    default:
      return false;
  }
}

function matchesBudget(price: number, budget?: string): boolean {
  switch (budget) {
    case "under-1000":
      return price < 1000;
    case "1000-1800":
      return price >= 1000 && price <= 1800;
    case "1800-2500":
      return price >= 1800 && price <= 2500;
    case "no-limit":
    default:
      return false;
  }
}

function buildReason(product: Product, answers: QuizAnswers): string {
  const parts: string[] = [];
  const q1Cats = mapFamilyAnswerToCategories(answers.family);
  if (q1Cats.includes(product.category) || q1Cats.includes(product.scentFamily)) {
    parts.push(`${product.category} notes`);
  }
  if (matchesStrength(product.longevityHours, answers.strength)) {
    parts.push(`${product.longevityHours}h wear`);
  }
  if (answers.format === "attar" && product.isAttar) {
    parts.push("alcohol-free attar");
  } else if (answers.format === "spray" && !product.isAttar) {
    parts.push("Eau de Parfum spray");
  }
  if (parts.length === 0) {
    return `Loved for ${product.notesSummary.slice(0, 2).join(" & ").toLowerCase()}.`;
  }
  return `Matches your preference for ${parts.join(", ")}.`;
}

export function scoreProducts(
  answers: QuizAnswers,
  products: Product[]
): QuizMatch[] {
  const eligible = products.filter((p) => !p.isSampler);
  const pool = eligible.length >= 3 ? eligible : products;

  const q1Cats = mapFamilyAnswerToCategories(answers.family);
  const q3Cats = getOccasionCategories(answers.occasion);

  const scored = pool.map((product) => {
    let score = 0;

    if (
      q1Cats.includes(product.category) ||
      q1Cats.includes(product.scentFamily)
    ) {
      score += 3;
    }

    if (matchesStrength(product.longevityHours, answers.strength)) {
      score += 2;
    }

    if (
      q3Cats.includes(product.category) ||
      q3Cats.includes(product.scentFamily)
    ) {
      score += 2;
    }

    const defaultPrice =
      product.isAttar || product.isSampler
        ? product.price
        : product.sizes.find((s) => s.ml === 50)?.price ?? product.price;
    if (matchesBudget(defaultPrice, answers.budget)) {
      score += 2;
    }

    if (answers.format === "spray" && !product.isAttar) {
      score += 2;
    } else if (answers.format === "attar" && product.isAttar) {
      score += 2;
    }

    return {
      product,
      score,
      reason: buildReason(product, answers),
    };
  });

  scored.sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score;
    if (b.product.rating !== a.product.rating) {
      return b.product.rating - a.product.rating;
    }
    return Number(b.product.bestseller) - Number(a.product.bestseller);
  });

  return scored.slice(0, 3);
}
