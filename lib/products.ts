import { PRODUCTS, Product } from "@/data/products";

export type SortOption = "bestsellers" | "price-asc" | "price-desc" | "rating";

export interface GetProductsParams {
  family?: string | string[];
  size?: string;
  gender?: string;
  price?: string;
  attarOnly?: boolean;
  q?: string;
  sort?: SortOption;
  page?: number;
  pageSize?: number;
  preferredSlugs?: string[];
  preferredFamilies?: string[];
}

export interface GetProductsResult {
  items: Product[];
  total: number;
  totalPages: number;
  page: number;
}

export function getProducts({
  family = "all",
  size = "all",
  gender = "all",
  price = "all",
  attarOnly = false,
  q = "",
  sort = "bestsellers",
  page = 1,
  pageSize = 12,
  preferredSlugs = [],
  preferredFamilies = [],
}: GetProductsParams = {}): GetProductsResult {
  // 1. FILTER
  const familyList = Array.isArray(family)
    ? family.map((f) => f.trim().toLowerCase()).filter(Boolean)
    : family && family !== "all"
      ? [family.trim().toLowerCase()]
      : [];

  let filtered = PRODUCTS.filter((product) => {
    if (attarOnly && !product.isAttar) return false;

    if (familyList.length > 0) {
      const matchesFamily = familyList.some((f) => {
        if (f === "attar") return product.isAttar;
        if (f === "sampler") return product.isSampler;
        return product.scentFamily.toLowerCase() === f;
      });
      if (!matchesFamily) return false;
    }

    if (size && size !== "all") {
      if (size === "sampler") {
        if (!product.isSampler) return false;
      } else {
        const targetMl = Number(size);
        if (
          !product.sizes.some((s) => s.ml === targetMl) ||
          product.isSampler
        ) {
          return false;
        }
      }
    }

    if (gender && gender !== "all" && product.genderTag !== gender) {
      return false;
    }

    if (price && price !== "all") {
      if (price === "under-1000" && product.price >= 1000) return false;
      if (price === "1000-1800" && (product.price < 1000 || product.price > 1800)) return false;
      if (price === "1800-2500" && (product.price < 1800 || product.price > 2500)) return false;
      if (price === "2500-plus" && product.price < 2500) return false;
    }

    return true;
  });

  // 2. SEARCH
  const query = q.trim().toLowerCase();
  if (query) {
    filtered = filtered.filter((product) => {
      const haystack = [
        product.name,
        product.category,
        product.scentFamily,
        ...product.notesSummary,
        ...product.notes.top,
        ...product.notes.heart,
        ...product.notes.base,
      ]
        .join(" ")
        .toLowerCase();
      return haystack.includes(query);
    });
  }

  // 3. SORT (ties break by name for stable order)
  const sorted = [...filtered].sort((a, b) => {
    if (sort === "price-asc") {
      return a.price - b.price || a.name.localeCompare(b.name);
    }
    if (sort === "price-desc") {
      return b.price - a.price || a.name.localeCompare(b.name);
    }
    if (sort === "rating") {
      return b.rating - a.rating || b.reviewCount - a.reviewCount || a.name.localeCompare(b.name);
    }
    // Bestsellers (with optional quiz/onboarding preference boost)
    const aTop = preferredSlugs.indexOf(a.slug);
    const bTop = preferredSlugs.indexOf(b.slug);
    if (aTop !== -1 || bTop !== -1) {
      if (aTop === -1) return 1;
      if (bTop === -1) return -1;
      return aTop - bTop;
    }
    const aPref = preferredFamilies.includes(a.scentFamily.toLowerCase()) ? 1 : 0;
    const bPref = preferredFamilies.includes(b.scentFamily.toLowerCase()) ? 1 : 0;
    if (bPref !== aPref) return bPref - aPref;

    return Number(b.bestseller) - Number(a.bestseller) || a.name.localeCompare(b.name);
  });

  // 4. PAGINATE
  const total = sorted.length;
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const safePage = Number.isFinite(page) && page >= 1 ? Math.min(page, totalPages) : 1;
  const start = (safePage - 1) * pageSize;
  const items = sorted.slice(start, start + pageSize);

  return {
    items,
    total,
    totalPages,
    page: safePage,
  };
}
