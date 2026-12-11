import { ATTAR_MIN_PRICE, DISCOVERY_SET_PRICE } from "@/lib/constants";

export interface ProductSize {
  label: string;
  ml: number;
  price: number;
  stock?: number;
}

export interface ProductReview {
  id: string;
  author: string;
  city: string;
  rating: number;
  quote: string;
}

export type ScentFamilyName =
  | "Floral"
  | "Woody"
  | "Fresh"
  | "Spicy"
  | "Gourmand"
  | "Rose & Oud"
  | "Attar";

export interface ProductImageMeta {
  src: string;
  alt: string;
  alt_hi: string;
}

export interface Product {
  id: string;
  sku: string;
  slug: string;
  name: string;
  name_hi: string;
  category: string;
  family_hi: string;
  scentFamily: ScentFamilyName;
  description: string;
  description_hi: string;
  notes: {
    top: string[];
    heart: string[];
    base: string[];
  };
  notesSummary: string[];
  notes_hi: string[];
  longevity: number;
  longevityHours: number;
  longevity_hi: string;
  sillage: "Intimate" | "Soft & Airy" | "Moderate" | "Strong";
  sillageLevel: "Soft" | "Moderate" | "Strong";
  sillage_hi: string;
  rating: number;
  reviewCount: number;
  bestseller: boolean;
  isNew: boolean;
  badge?: string;
  perfectFor: string[];
  perfectFor_hi: string[];
  tags: string[];
  gender: "Unisex";
  createdAt: string;
  relatedSlugs: [string, string, string];
  ingredients: string;
  image: string;
  images: [string, string, string];
  imageMeta: [ProductImageMeta, ProductImageMeta, ProductImageMeta];
  useBottleSvg?: boolean;
  alt: string;
  price: number;
  size: string;
  sizes: ProductSize[];
  isAttar: boolean;
  isSampler: boolean;
  genderTag: "Unisex" | "Warm & Spicy" | "Airy & Floral";
  inStock: boolean;
  stock: number;
  lowStockThreshold: number;
  fallbackTone: "blush" | "lavender";
  reviews: [ProductReview, ProductReview, ProductReview];
}

function makeStandardSizes(base50Price: number, soldOut100 = false): ProductSize[] {
  return [
    { label: "10 ml Roll-on (Attar)", ml: 10, price: Math.max(699, Math.round(base50Price * 0.5)), stock: 12 },
    { label: "30 ml", ml: 30, price: Math.round(base50Price * 0.72), stock: 10 },
    { label: "50 ml", ml: 50, price: base50Price, stock: 15 },
    { label: "100 ml", ml: 100, price: Math.round(base50Price * 1.65), stock: soldOut100 ? 0 : 8 },
  ];
}

function makeDefaultReviews(name: string): [ProductReview, ProductReview, ProductReview] {
  return [
    {
      id: `${name}-1`,
      author: "Ananya R.",
      city: "Mumbai",
      rating: 5,
      quote: `${name} feels effortless in warm weather—natural botanicals with zero synthetic sharpness.`,
    },
    {
      id: `${name}-2`,
      author: "Rohan K.",
      city: "Bengaluru",
      rating: 5,
      quote: `Ordered ${name} after trying the Discovery Set. Lasts comfortably through the workday.`,
    },
    {
      id: `${name}-3`,
      author: "Meera S.",
      city: "Delhi",
      rating: 4,
      quote: `Balanced, unisex, and thoughtfully bottled. ${name} has become a staple on my shelf.`,
    },
  ];
}

interface NewProductSeed {
  slug: string;
  name: string;
  scentFamily: ScentFamilyName;
  description: string;
  top: string[];
  heart: string[];
  base: string[];
  price: number;
  rating: number;
  reviewCount: number;
  longevityHours: number;
  sillage?: Product["sillage"];
  bestseller?: boolean;
  isNew?: boolean;
  isAttar?: boolean;
  genderTag?: Product["genderTag"];
  inStock?: boolean;
  stock?: number;
  soldOut100?: boolean;
  fallbackTone?: "blush" | "lavender";
  useBottleSvg?: boolean;
}

function buildProduct(seed: NewProductSeed): RawProduct {
  const isAttar = Boolean(seed.isAttar);
  const inStock = seed.inStock ?? true;
  const stock = inStock ? (seed.stock ?? 14) : 0;

  return {
    slug: seed.slug,
    name: seed.name,
    category: isAttar ? "Attar · Alcohol-Free" : seed.scentFamily,
    scentFamily: seed.scentFamily,
    description: seed.description,
    notes: {
      top: seed.top,
      heart: seed.heart,
      base: seed.base,
    },
    notesSummary: [seed.heart[0], seed.top[0], seed.base[0]],
    longevityHours: seed.longevityHours,
    sillage: seed.sillage ?? (isAttar ? "Intimate" : "Moderate"),
    rating: seed.rating,
    reviewCount: seed.reviewCount,
    bestseller: Boolean(seed.bestseller),
    badge: seed.bestseller ? "Bestseller" : undefined,
    perfectFor: isAttar
      ? ["Sensitive Skin", "Close-Skin Wear", "Daily Ritual"]
      : ["Daily Wear", "Evenings", "Gifting"],
    ingredients: isAttar
      ? "Pure copper-deg hydro-distilled botanicals in aged Mysore sandalwood oil. Zero alcohol."
      : "Small-batch Indian botanical extracts in organic sugarcane alcohol. IFRA-compliant and cruelty-free.",
    image: `/products/${seed.slug}.jpg`,
    images: [
      `/products/${seed.slug}.jpg`,
      "/images/kannauj-ingredients.jpg",
      "/images/hero-bottles.jpg",
    ],
    useBottleSvg: Boolean(seed.useBottleSvg),
    alt: `${seed.name} perfume bottle`,
    price: seed.price,
    size: isAttar ? "10 ml" : "50 ml",
    sizes: isAttar
      ? [{ label: "10 ml", ml: 10, price: seed.price, stock }]
      : makeStandardSizes(seed.price, seed.soldOut100),
    isAttar,
    isSampler: false,
    genderTag: seed.genderTag ?? "Unisex",
    inStock,
    stock,
    lowStockThreshold: 5,
    fallbackTone: seed.fallbackTone ?? "blush",
    reviews: makeDefaultReviews(seed.name),
  };
}

type RawProduct = Omit<
  Product,
  | "id"
  | "sku"
  | "name_hi"
  | "notes_hi"
  | "family_hi"
  | "description_hi"
  | "longevity"
  | "longevity_hi"
  | "sillageLevel"
  | "sillage_hi"
  | "perfectFor_hi"
  | "tags"
  | "gender"
  | "createdAt"
  | "relatedSlugs"
  | "isNew"
  | "imageMeta"
>;

const RAW_PRODUCTS: RawProduct[] = [
  // --- Existing 8 Products ---
  {
    slug: "mogra-mist",
    name: "Mogra Mist",
    category: "Floral",
    scentFamily: "Floral",
    description:
      "Dewy Kannauj night jasmine softened with white tea and Mysore sandalwood. Light, airy, and never cloying.",
    notes: {
      top: ["White tea", "Green mandarin"],
      heart: ["Kannauj mogra", "Tuberose"],
      base: ["Mysore sandalwood", "Musk"],
    },
    notesSummary: ["Night jasmine", "White tea", "Sandalwood"],
    longevityHours: 8,
    sillage: "Soft & Airy",
    rating: 4.9,
    reviewCount: 142,
    bestseller: true,
    badge: "Bestseller",
    perfectFor: ["Daily Wear", "Monsoon Evenings", "Daytime Weddings"],
    ingredients:
      "Steam-distilled Kannauj mogra absolute, organic sugarcane alcohol, IFRA-compliant botanicals. Phthalate-free and cruelty-free.",
    image: "/images/mogra-mist.jpg",
    images: [
      "/images/mogra-mist.jpg",
      "/images/gallery-floral.webp",
      "/images/gallery-extract.jpg",
    ],
    alt: "Mogra Mist 50 ml glass perfume bottle resting on a blush stone block with white jasmine blossoms",
    price: 1499,
    size: "50 ml",
    sizes: [
      { label: "10 ml Roll-on (Attar)", ml: 10, price: 799, stock: 14 },
      { label: "30 ml", ml: 30, price: 1099, stock: 12 },
      { label: "50 ml", ml: 50, price: 1499, stock: 18 },
      { label: "100 ml", ml: 100, price: 2499, stock: 9 },
    ],
    isAttar: false,
    isSampler: false,
    genderTag: "Airy & Floral",
    inStock: true,
    stock: 18,
    lowStockThreshold: 5,
    fallbackTone: "blush",
    reviews: [
      {
        id: "mm-1",
        author: "Priya N.",
        city: "Pune",
        rating: 5,
        quote: "Feels like stepping onto a terrace in Pune with fresh mogra blooming.",
      },
      {
        id: "mm-2",
        author: "Karthik V.",
        city: "Hyderabad",
        rating: 5,
        quote: "The 10 ml roll-on fits right in my pocket and lasts all day in Hyderabad.",
      },
      {
        id: "mm-3",
        author: "Ananya R.",
        city: "Mumbai",
        rating: 5,
        quote: "Soft sandalwood dry-down makes it completely unisex. My favorite daily scent.",
      },
    ],
  },
  {
    slug: "gulab-dusk",
    name: "Gulab Dusk",
    category: "Rose & Oud",
    scentFamily: "Rose & Oud",
    description:
      "Velvety Kannauj Damask rose layered over smoky Assam oud and crushed pink pepper for cool evenings.",
    notes: {
      top: ["Pink pepper", "Blood orange"],
      heart: ["Damask rose", "Geranium"],
      base: ["Assam oud", "Labdanum"],
    },
    notesSummary: ["Damask rose", "Assam oud", "Pink pepper"],
    longevityHours: 10,
    sillage: "Strong",
    rating: 4.8,
    reviewCount: 96,
    bestseller: false,
    perfectFor: ["Evening Wear", "Festive Gatherings", "Winter Nights"],
    ingredients:
      "Hydro-distilled Damask rose otto, aged Assam agarwood accord, organic sugarcane alcohol.",
    image: "/images/gulab-dusk.jpg",
    images: [
      "/images/gulab-dusk.jpg",
      "/images/gallery-perfume.png",
      "/images/gallery-extract.jpg",
    ],
    alt: "Gulab Dusk 50 ml amber-rose glass perfume bottle on a lavender stone plinth with dried rose petals",
    price: 2299,
    size: "50 ml",
    sizes: [
      { label: "30 ml", ml: 30, price: 1599, stock: 10 },
      { label: "50 ml", ml: 50, price: 2299, stock: 12 },
      { label: "100 ml", ml: 100, price: 3699, stock: 7 },
    ],
    isAttar: false,
    isSampler: false,
    genderTag: "Unisex",
    inStock: true,
    stock: 12,
    lowStockThreshold: 5,
    fallbackTone: "lavender",
    reviews: [
      {
        id: "gd-1",
        author: "Zoya M.",
        city: "Lucknow",
        rating: 5,
        quote: "Rich rose without turning syrupy—the Assam oud grounds it beautifully.",
      },
      {
        id: "gd-2",
        author: "Siddharth P.",
        city: "Delhi",
        rating: 5,
        quote: "Wore this to a winter sangeet and still caught whiffs on my sherwani the next day.",
      },
      {
        id: "gd-3",
        author: "Neha T.",
        city: "Jaipur",
        rating: 4,
        quote: "Warm, poetic, and balanced. Two sprays are plenty.",
      },
    ],
  },
  {
    slug: "chandan-noon",
    name: "Chandan Noon",
    category: "Woody",
    scentFamily: "Woody",
    description:
      "Creamy Mysore sandalwood warmed with green cardamom and powdery iris—meditative, dry, and enduring.",
    notes: {
      top: ["Green cardamom", "Bergamot"],
      heart: ["Orris butter", "White cedar"],
      base: ["Mysore sandalwood", "Vetiver"],
    },
    notesSummary: ["Mysore sandalwood", "Cardamom", "Iris"],
    longevityHours: 9,
    sillage: "Moderate",
    rating: 4.9,
    reviewCount: 118,
    bestseller: true,
    badge: "Bestseller",
    perfectFor: ["Workdays", "Humid Weather", "All-Season"],
    ingredients:
      "Ethically sourced Mysore sandalwood heartwood oil, Malabar cardamom extract, organic sugarcane alcohol.",
    image: "/images/chandan-noon.jpg",
    images: [
      "/images/chandan-noon.jpg",
      "/images/woody-mood.webp",
      "/images/gallery-perfume.png",
    ],
    alt: "Chandan Noon 50 ml warm golden glass perfume bottle on a sage stone block with sandalwood shavings",
    price: 1899,
    size: "50 ml",
    sizes: [
      { label: "30 ml", ml: 30, price: 1349, stock: 11 },
      { label: "50 ml", ml: 50, price: 1899, stock: 16 },
      { label: "100 ml", ml: 100, price: 3199, stock: 8 },
    ],
    isAttar: false,
    isSampler: false,
    genderTag: "Unisex",
    inStock: true,
    stock: 16,
    lowStockThreshold: 5,
    fallbackTone: "blush",
    reviews: [
      {
        id: "cn-1",
        author: "Rohan K.",
        city: "Bengaluru",
        rating: 5,
        quote: "Calm and grounding. Creamy Mysore sandalwood that settles effortlessly in humidity.",
      },
      {
        id: "cn-2",
        author: "Divya S.",
        city: "Chennai",
        rating: 5,
        quote: "Clean sandalwood with a crisp cardamom opening. Never feels heavy.",
      },
      {
        id: "cn-3",
        author: "Arjun B.",
        city: "Mumbai",
        rating: 5,
        quote: "My go-to office fragrance—subtle projection and lasts a full 9-hour workday.",
      },
    ],
  },
  {
    slug: "khus-rain",
    name: "Khus Rain",
    category: "Fresh",
    scentFamily: "Fresh",
    description:
      "First monsoon rain on sun-baked earth—cool North Indian vetiver roots, crisp bergamot, and clean petrichor.",
    notes: {
      top: ["Calabrian bergamot", "Crushed mint"],
      heart: ["Monsoon petrichor", "Green violet leaf"],
      base: ["Wild khus vetiver", "Cedarwood"],
    },
    notesSummary: ["Petrichor", "Wild vetiver", "Bergamot"],
    longevityHours: 7,
    sillage: "Soft & Airy",
    rating: 4.7,
    reviewCount: 84,
    bestseller: false,
    perfectFor: ["Peak Summer", "Post-Shower", "Outdoor Days"],
    ingredients:
      "Copper-distilled wild khus root oil, cold-pressed bergamot peel, organic sugarcane alcohol.",
    image: "/images/khus-rain.jpg",
    images: [
      "/images/khus-rain.jpg",
      "/images/gallery-fresh.webp",
      "/images/kannauj-ingredients.jpg",
    ],
    alt: "Khus Rain 50 ml pale green glass perfume bottle on natural stone with fresh vetiver roots",
    price: 1299,
    size: "50 ml",
    sizes: [
      { label: "30 ml", ml: 30, price: 949, stock: 9 },
      { label: "50 ml", ml: 50, price: 1299, stock: 14 },
      { label: "100 ml", ml: 100, price: 2199, stock: 7 },
    ],
    isAttar: false,
    isSampler: false,
    genderTag: "Unisex",
    inStock: true,
    stock: 14,
    lowStockThreshold: 5,
    fallbackTone: "lavender",
    reviews: [
      {
        id: "kr-1",
        author: "Meera S.",
        city: "Delhi",
        rating: 5,
        quote: "Instant relief in 42°C Delhi heat. Smells like cool clay and wet vetiver screens.",
      },
      {
        id: "kr-2",
        author: "Vikram D.",
        city: "Ahmedabad",
        rating: 5,
        quote: "Crisp, natural, and zero synthetic sharpness.",
      },
      {
        id: "kr-3",
        author: "Tanvi G.",
        city: "Kochi",
        rating: 4,
        quote: "Refreshing right after a morning shower—light and effortless.",
      },
    ],
  },
  {
    slug: "kesar-nights",
    name: "Kesar Nights",
    category: "Spicy",
    scentFamily: "Spicy",
    description:
      "Luminous Pampore saffron threads steeped in golden amber, grated nutmeg, and toasted tonka bean.",
    notes: {
      top: ["Kashmiri saffron", "Grated nutmeg"],
      heart: ["Warm amber", "Cinnamon bark"],
      base: ["Tonka bean", "Benzoin resin"],
    },
    notesSummary: ["Kashmir saffron", "Warm amber", "Nutmeg"],
    longevityHours: 10,
    sillage: "Strong",
    rating: 4.9,
    reviewCount: 73,
    bestseller: false,
    perfectFor: ["Date Nights", "Winter Celebrations", "Evening Events"],
    ingredients:
      "Pampore saffron tincture, natural benzoin resinoid, organic sugarcane alcohol.",
    image: "/images/kesar-nights.jpg",
    images: ["/images/kesar-nights.jpg", "/images/kannauj-ingredients.jpg", "/images/hero-bottles.jpg"],
    useBottleSvg: false,
    alt: "Kesar Nights 50 ml glass perfume bottle",
    price: 2499,
    size: "50 ml",
    sizes: makeStandardSizes(2499),
    isAttar: false,
    isSampler: false,
    genderTag: "Warm & Spicy",
    inStock: true,
    stock: 3, // Low stock
    lowStockThreshold: 5,
    fallbackTone: "blush",
    reviews: makeDefaultReviews("Kesar Nights"),
  },
  {
    slug: "elaichi-chai",
    name: "Elaichi Chai",
    category: "Gourmand",
    scentFamily: "Gourmand",
    description:
      "Crushed green Malabar cardamom simmered with black Assam tea, steamed milk accord, and warm vanilla.",
    notes: {
      top: ["Green cardamom", "Ginger zest"],
      heart: ["Assam black tea", "Steamed milk"],
      base: ["Madagascar vanilla", "Roasted cedar"],
    },
    notesSummary: ["Green cardamom", "Steamed milk", "Vanilla"],
    longevityHours: 8,
    sillage: "Moderate",
    rating: 4.8,
    reviewCount: 65,
    bestseller: false,
    perfectFor: ["Cozy Mornings", "Rainy Afternoons", "Layering"],
    ingredients:
      "Malabar green cardamom oil, black tea leaf absolute, Madagascar vanilla bean extract.",
    image: "/images/elaichi-chai.jpg",
    images: ["/images/elaichi-chai.jpg", "/images/kannauj-ingredients.jpg", "/images/hero-bottles.jpg"],
    useBottleSvg: false,
    alt: "Elaichi Chai 50 ml glass perfume bottle",
    price: 1699,
    size: "50 ml",
    sizes: makeStandardSizes(1699),
    isAttar: false,
    isSampler: false,
    genderTag: "Warm & Spicy",
    inStock: true,
    stock: 11,
    lowStockThreshold: 5,
    fallbackTone: "lavender",
    reviews: makeDefaultReviews("Elaichi Chai"),
  },
  {
    slug: "discovery-set",
    name: "Discovery Set",
    category: "Sampler",
    scentFamily: "Floral",
    description:
      "Explore all six signature Eau de Parfum blends at home in 5 ml travel atomizers before choosing your full bottle.",
    notes: {
      top: ["Mogra Mist", "Khus Rain"],
      heart: ["Gulab Dusk", "Elaichi Chai"],
      base: ["Chandan Noon", "Kesar Nights"],
    },
    notesSummary: ["6 × 5 ml vials", "All signature scents"],
    longevityHours: 8,
    sillage: "Moderate",
    rating: 4.9,
    reviewCount: 156,
    bestseller: false,
    perfectFor: ["First-Time Explorers", "Travel", "Gifting"],
    ingredients:
      "Includes six 5 ml glass atomizers of our core botanical Eau de Parfum collection in a reusable linen box.",
    image: "/images/discovery-set.jpg",
    images: [
      "/images/discovery-set.jpg",
      "/images/hero-bottles.jpg",
      "/images/kannauj-ingredients.jpg",
    ],
    alt: "Discovery Set wooden and linen box with six 5 ml glass fragrance vials",
    price: DISCOVERY_SET_PRICE,
    size: "6 × 5 ml",
    sizes: [{ label: "6 × 5 ml", ml: 30, price: DISCOVERY_SET_PRICE, stock: 25 }],
    isAttar: false,
    isSampler: true,
    genderTag: "Unisex",
    inStock: true,
    stock: 25,
    lowStockThreshold: 5,
    fallbackTone: "blush",
    reviews: makeDefaultReviews("Discovery Set"),
  },
  {
    slug: "mogra-pure-attar",
    name: "Mogra Pure Attar",
    category: "Attar · Alcohol-Free",
    scentFamily: "Attar",
    description:
      "Traditional Kannauj hydro-distilled night jasmine captured directly into aged Mysore sandalwood oil. Zero alcohol.",
    notes: {
      top: ["Fresh mogra bud"],
      heart: ["Night-blooming jasmine"],
      base: ["Aged Mysore sandalwood oil"],
    },
    notesSummary: ["Kannauj jasmine in sandalwood oil"],
    longevityHours: 12,
    sillage: "Intimate",
    rating: 4.9,
    reviewCount: 89,
    bestseller: false,
    perfectFor: ["Sensitive Skin", "Prayer & Ritual", "Close-Skin Wear"],
    ingredients:
      "100% pure copper-deg hydro-distilled Jasminum sambac into Santalum album base oil. Zero alcohol, zero synthetics.",
    image: "/images/mogra-pure-attar.jpg",
    images: ["/images/mogra-pure-attar.jpg", "/images/kannauj-ingredients.jpg", "/images/hero-bottles.jpg"],
    useBottleSvg: false,
    alt: "Mogra Pure Attar 10 ml alcohol-free roll-on vial",
    price: ATTAR_MIN_PRICE,
    size: "10 ml",
    sizes: [{ label: "10 ml", ml: 10, price: ATTAR_MIN_PRICE, stock: 15 }],
    isAttar: true,
    isSampler: false,
    genderTag: "Unisex",
    inStock: true,
    stock: 15,
    lowStockThreshold: 5,
    fallbackTone: "lavender",
    reviews: makeDefaultReviews("Mogra Pure Attar"),
  },

  // --- 20 New Products ---
  // Floral (3)
  buildProduct({
    slug: "gulab-jaan",
    name: "Gulab Jaan",
    isNew: true,
    scentFamily: "Floral",
    description: "Sun-warmed Pushkar rose petals layered with lychee dew and soft white musk.",
    top: ["Lychee dew", "Pink grapefruit"],
    heart: ["Pushkar rose", "Peony"],
    base: ["White musk", "Cedarwood"],
    price: 1599,
    rating: 4.7,
    reviewCount: 54,
    longevityHours: 7,
    genderTag: "Airy & Floral",
    soldOut100: true, // 1 product with one sold-out size
    useBottleSvg: false,
  }),
  buildProduct({
    slug: "kewda-bloom",
    name: "Kewda Bloom",
    scentFamily: "Floral",
    description: "Coastal Odisha screwpine blossom balanced with cool vetiver and green neroli.",
    top: ["Green neroli", "Petitgrain"],
    heart: ["Odisha kewda", "Water lily"],
    base: ["Cool vetiver", "Ambrette"],
    price: 1799,
    rating: 4.6,
    reviewCount: 41,
    longevityHours: 8,
    genderTag: "Airy & Floral",
    useBottleSvg: false,
  }),
  buildProduct({
    slug: "chameli-evening",
    name: "Chameli Evening",
    scentFamily: "Floral",
    description: "Dusk-picked wild chameli blossoms resting on creamy tonka and sandalwood.",
    top: ["Bitter orange", "Cardamom leaf"],
    heart: ["Wild chameli", "Ylang-ylang"],
    base: ["Sandalwood", "Tonka bean"],
    price: 1999,
    rating: 4.8,
    reviewCount: 62,
    longevityHours: 9,
    genderTag: "Airy & Floral",
    useBottleSvg: false,
  }),

  // Woody (3)
  buildProduct({
    slug: "oud-sultanate",
    name: "Oud Sultanate",
    scentFamily: "Woody",
    description: "Resinous aged agarwood softened with smoked cedar, labdanum, and warm saffron.",
    top: ["Saffron", "Black pepper"],
    heart: ["Smoked cedar", "Cypriol"],
    base: ["Assam oud", "Labdanum"],
    price: 2999,
    rating: 5.0,
    reviewCount: 91,
    longevityHours: 12,
    sillage: "Strong",
    bestseller: true, // New bestseller #3
  }),
  buildProduct({
    slug: "deodar-dawn",
    name: "Deodar Dawn",
    scentFamily: "Woody",
    description: "Crisp Himalayan deodar cedarwood with juniper berry and cool mountain moss.",
    top: ["Juniper berry", "Pine needle"],
    heart: ["Deodar cedar", "Cypress"],
    base: ["Oakmoss", "Vetiver"],
    price: 1749,
    rating: 4.6,
    reviewCount: 38,
    longevityHours: 8,
  }),
  buildProduct({
    slug: "sandal-silk",
    name: "Sandal Silk",
    scentFamily: "Woody",
    description: "Silky sandalwood milk accord lifted by iris root and sheer skin musk.",
    top: ["Coriander seed", "Bergamot"],
    heart: ["Iris root", "Cashmere wood"],
    base: ["Mysore sandalwood", "Skin musk"],
    price: 2199,
    rating: 4.8,
    reviewCount: 49,
    longevityHours: 9,
  }),

  // Fresh (3)
  buildProduct({
    slug: "neem-breeze",
    name: "Neem Breeze",
    isNew: true,
    scentFamily: "Fresh",
    description: "Breezy green neem leaf, crushed basil, and rain-washed vetiver for humid afternoons.",
    top: ["Crushed basil", "Green lemon"],
    heart: ["Neem leaf", "Clary sage"],
    base: ["Clean vetiver", "Driftwood"],
    price: 1199,
    rating: 4.4,
    reviewCount: 29,
    longevityHours: 6,
    sillage: "Soft & Airy",
  }),
  buildProduct({
    slug: "pudina-mist",
    name: "Pudina Mist",
    scentFamily: "Fresh",
    description: "Garden spearmint, chilled cucumber water, and white cedar for instant summer clarity.",
    top: ["Garden pudina", "Lime zest"],
    heart: ["Green tea", "Neroli"],
    base: ["White cedar", "Clean musk"],
    price: 1099,
    rating: 4.5,
    reviewCount: 37,
    longevityHours: 6,
    sillage: "Soft & Airy",
    useBottleSvg: false,
  }),
  buildProduct({
    slug: "nimbu-grove",
    name: "Nimbu Grove",
    scentFamily: "Fresh",
    description: "Zesty Gondhoraj lime peel, crushed curry leaf, and sun-warmed driftwood.",
    top: ["Gondhoraj lime", "Mandarin"],
    heart: ["Curry leaf", "Petitgrain"],
    base: ["Driftwood", "Ambroxan"],
    price: 1349,
    rating: 4.7,
    reviewCount: 45,
    longevityHours: 7,
    sillage: "Soft & Airy",
    useBottleSvg: false,
  }),

  // Spicy (3)
  buildProduct({
    slug: "laung-ember",
    name: "Laung Ember",
    scentFamily: "Spicy",
    description: "Toasted clove bud, cinnamon bark, and smoky benzoin resin for crisp winter nights.",
    top: ["Clove bud", "Blood orange"],
    heart: ["Cinnamon bark", "Nutmeg"],
    base: ["Benzoin resin", "Guaiac wood"],
    price: 2099,
    rating: 4.7,
    reviewCount: 44,
    longevityHours: 10,
    sillage: "Strong",
    genderTag: "Warm & Spicy",
  }),
  buildProduct({
    slug: "kali-mirch-noir",
    name: "Kali Mirch Noir",
    scentFamily: "Spicy",
    description: "Cracked Malabar black pepper over dry vetiver, incense smoke, and dark patchouli.",
    top: ["Malabar black pepper", "Elemi"],
    heart: ["Frankincense", "Geranium"],
    base: ["Dark patchouli", "Vetiver"],
    price: 2399,
    rating: 4.8,
    reviewCount: 51,
    longevityHours: 11,
    sillage: "Strong",
    genderTag: "Warm & Spicy",
  }),
  buildProduct({
    slug: "jaiphal-night",
    name: "Jaiphal Night",
    scentFamily: "Spicy",
    description: "Warm nutmeg, roasted cumin seed, and velvety sandalwood amber.",
    top: ["Grated nutmeg", "Cardamom"],
    heart: ["Roasted cumin", "Labdanum"],
    base: ["Amber", "Sandalwood"],
    price: 2249,
    rating: 4.5,
    reviewCount: 33,
    longevityHours: 9,
    genderTag: "Warm & Spicy",
    useBottleSvg: false,
  }),

  // Gourmand (3)
  buildProduct({
    slug: "kesar-kulfi",
    name: "Kesar Kulfi",
    scentFamily: "Gourmand",
    description: "Creamy pistachio, Pampore saffron, and caramelized cardamom—nostalgic yet airy.",
    top: ["Crushed pistachio", "Cardamom"],
    heart: ["Saffron cream", "Almond blossom"],
    base: ["Vanilla bean", "Sandalwood"],
    price: 1849,
    rating: 4.9,
    reviewCount: 88,
    longevityHours: 9,
    bestseller: true, // New bestseller #4
    genderTag: "Warm & Spicy",
    useBottleSvg: false,
  }),
  buildProduct({
    slug: "badam-halwa",
    name: "Badam Halwa",
    scentFamily: "Gourmand",
    description: "Toasted almond, warm ghee accord, and golden tonka bean wrapped in soft musk.",
    top: ["Toasted almond", "Nutmeg"],
    heart: ["Warm milk", "Saffron"],
    base: ["Tonka bean", "Benzoin"],
    price: 1799,
    rating: 4.6,
    reviewCount: 40,
    longevityHours: 8,
    genderTag: "Warm & Spicy",
    useBottleSvg: false,
  }),
  buildProduct({
    slug: "gulkand-cream",
    name: "Gulkand Cream",
    scentFamily: "Gourmand",
    description: "Sun-cooked rose petal preserve swirled with vanilla pod and soft sandalwood.",
    top: ["Candied rose", "Bergamot"],
    heart: ["Gulkand", "Fennel seed"],
    base: ["Vanilla pod", "Sandalwood"],
    price: 1649,
    rating: 4.7,
    reviewCount: 53,
    longevityHours: 8,
    genderTag: "Airy & Floral",
    useBottleSvg: false,
  }),

  // Rose & Oud (2)
  buildProduct({
    slug: "rose-majlis",
    name: "Rose Majlis",
    scentFamily: "Rose & Oud",
    description: "Ceremonial Taif and Kannauj roses over velvet oud, ambergris accord, and saffron.",
    top: ["Saffron", "Pink pepper"],
    heart: ["Taif rose", "Kannauj gulab"],
    base: ["Velvet oud", "Amber"],
    price: 3199,
    rating: 4.9,
    reviewCount: 67,
    longevityHours: 11,
    sillage: "Strong",
    stock: 3, // Low stock #2
  }),
  buildProduct({
    slug: "oud-ruh",
    name: "Oud Ruh",
    scentFamily: "Rose & Oud",
    description: "Deep, aged Assam oud distilled with smoked rosewood and dark Damask rose.",
    top: ["Smoked rosewood", "Cardamom"],
    heart: ["Dark Damask rose", "Incense"],
    base: ["Aged Assam oud", "Myrrh"],
    price: 3499,
    rating: 4.9,
    reviewCount: 72,
    longevityHours: 12,
    sillage: "Strong",
    inStock: false, // 1 product fully sold out
    stock: 0,
  }),

  // Attars 10 ml (3)
  buildProduct({
    slug: "gulab-attar",
    name: "Gulab Attar",
    scentFamily: "Attar",
    description: "Pure Kannauj Damask rose otto co-distilled into aged Mysore sandalwood oil.",
    top: ["Fresh rose dew"],
    heart: ["Kannauj Damask rose"],
    base: ["Mysore sandalwood oil"],
    price: 899,
    rating: 4.8,
    reviewCount: 61,
    longevityHours: 11,
    isAttar: true,
    fallbackTone: "blush",
  }),
  buildProduct({
    slug: "khus-attar",
    name: "Khus Attar",
    scentFamily: "Attar",
    description: "Emerald-green wild vetiver root oil—cooling, earthy, and completely alcohol-free.",
    top: ["Crushed vetiver leaf"],
    heart: ["Wild khus root"],
    base: ["Aged sandalwood oil"],
    price: 749,
    rating: 4.7,
    reviewCount: 48,
    longevityHours: 10,
    isAttar: true,
    fallbackTone: "lavender",
  }),
  buildProduct({
    slug: "mitti-attar",
    name: "Mitti Attar",
    isNew: true,
    scentFamily: "Attar",
    description: "Baked monsoon clay disks hydro-distilled into pure sandalwood oil—first rain in a vial.",
    top: ["Monsoon mist"],
    heart: ["Baked Kannauj clay"],
    base: ["Mysore sandalwood oil"],
    price: 699,
    rating: 4.9,
    reviewCount: 95,
    longevityHours: 10,
    isAttar: true,
    fallbackTone: "blush",
    useBottleSvg: false,
  }),
  // --- 20 New Products (Total 48) ---
  // Floral (4)
  buildProduct({
    slug: "parijat-dawn",
    name: "Parijat Dawn",
    scentFamily: "Floral",
    description: "Coral jasmine blossoms gathered at daybreak over soft white cedar and morning mist.",
    top: ["Morning dew", "Sweet orange", "White tea"],
    heart: ["Parijat blossom", "Night jasmine", "Osmanthus"],
    base: ["White cedar", "Sheer musk", "Ambrette seed"],
    price: 1649,
    rating: 4.8,
    reviewCount: 112,
    longevityHours: 8,
    sillage: "Soft & Airy",
    stock: 4,
    fallbackTone: "blush",
  }),
  buildProduct({
    slug: "champa-noon",
    name: "Champa Noon",
    scentFamily: "Floral",
    description: "Sun-warmed golden champa petals balanced with green neroli and creamy sandalwood.",
    top: ["Green neroli", "Bergamot zest", "Crushed petitgrain"],
    heart: ["Golden champa", "Ylang-ylang", "Magnolia leaf"],
    base: ["Mysore sandalwood", "Benzoin tears", "Soft amber"],
    price: 1799,
    rating: 4.6,
    reviewCount: 74,
    longevityHours: 8,
    sillage: "Moderate",
    fallbackTone: "blush",
  }),
  buildProduct({
    slug: "rajnigandha-mist",
    name: "Rajnigandha Mist",
    scentFamily: "Floral",
    description: "Velvety evening tuberose softened with pear blossom and clean cashmere woods.",
    top: ["Pear blossom", "Pink pepper", "Green stem"],
    heart: ["Indian tuberose", "Jasmine sambac", "Lily petal"],
    base: ["Cashmere wood", "White musk", "Sandalwood"],
    price: 1899,
    rating: 4.7,
    reviewCount: 98,
    longevityHours: 9,
    sillage: "Moderate",
    fallbackTone: "lavender",
  }),
  buildProduct({
    slug: "nargis-breeze",
    name: "Nargis Breeze",
    scentFamily: "Floral",
    description: "Crisp Himalayan narcissus and violet leaf resting on pale iris and clean vetiver.",
    top: ["Violet leaf", "Crushed coriander", "Mandarin peel"],
    heart: ["Himalayan nargis", "Iris petal", "Mimosa"],
    base: ["Clean vetiver", "Orris butter", "White cedar"],
    price: 1699,
    rating: 4.5,
    reviewCount: 53,
    longevityHours: 7,
    sillage: "Soft & Airy",
    fallbackTone: "blush",
  }),
  // Woody (4)
  buildProduct({
    slug: "devadaru-dusk",
    name: "Devadaru Dusk",
    scentFamily: "Woody",
    description: "Resinous Himalayan cedarwood and smoked cardamom settling into warm labdanum.",
    top: ["Black cardamom", "Juniper berry", "Nutmeg"],
    heart: ["Devadaru cedar", "Dry cypress", "Guaiac wood"],
    base: ["Labdanum resin", "Aged patchouli", "Ambergris"],
    price: 1999,
    rating: 4.7,
    reviewCount: 105,
    longevityHours: 10,
    sillage: "Moderate",
    fallbackTone: "blush",
  }),
  buildProduct({
    slug: "shisham-shade",
    name: "Shisham Shade",
    scentFamily: "Woody",
    description: "Polished Indian rosewood paired with roasted sesame and earthy vetiver root.",
    top: ["Roasted sesame", "Bitter almond", "Elemi"],
    heart: ["Indian rosewood", "Papyrus reed", "Cacao husk"],
    base: ["Earthy vetiver", "Oakmoss", "Sandalwood"],
    price: 1849,
    rating: 4.5,
    reviewCount: 49,
    longevityHours: 9,
    sillage: "Moderate",
    fallbackTone: "lavender",
  }),
  buildProduct({
    slug: "loban-ember",
    name: "Loban Ember",
    scentFamily: "Woody",
    description: "Temple frankincense and warm benzoin resin glowing over dry teakwood and myrrh.",
    top: ["Sacred loban", "White pepper", "Saffron mist"],
    heart: ["Indian frankincense", "Myrrh resin", "Dry teak"],
    base: ["Warm benzoin", "Sandalwood", "Smoked amber"],
    price: 2099,
    rating: 4.8,
    reviewCount: 126,
    longevityHours: 11,
    sillage: "Strong",
    fallbackTone: "blush",
  }),
  buildProduct({
    slug: "agarwood-trail",
    name: "Agarwood Trail",
    scentFamily: "Woody",
    description: "Silky Assam agarwood balanced with saffron thread and dark sandalwood heart.",
    top: ["Saffron thread", "Pink pepper", "Cardamom husk"],
    heart: ["Assam agarwood", "Smoked birch", "Leatherwood"],
    base: ["Dark sandalwood", "Amberwood", "Musk"],
    price: 2249,
    rating: 4.6,
    reviewCount: 68,
    longevityHours: 11,
    sillage: "Strong",
    fallbackTone: "lavender",
  }),
  // Spicy (3)
  buildProduct({
    slug: "tejpatta-warmth",
    name: "Tejpatta Warmth",
    scentFamily: "Spicy",
    description: "Aromatic Indian bay leaf and crushed clove warmed by golden amber and cedar.",
    top: ["Indian bay leaf", "Crushed ginger", "Bergamot"],
    heart: ["Clove bud", "Cinnamon leaf", "Black tea"],
    base: ["Golden amber", "Dry cedar", "Tonka bean"],
    price: 1749,
    rating: 4.5,
    reviewCount: 46,
    longevityHours: 8,
    sillage: "Moderate",
    fallbackTone: "blush",
  }),
  buildProduct({
    slug: "dalchini-dusk",
    name: "Dalchini Dusk",
    scentFamily: "Spicy",
    description: "Ceylon cinnamon bark and star anise folded into smoked vanilla and sandalwood.",
    top: ["Star anise", "Mandarin zest", "Allspice"],
    heart: ["Dalchini bark", "Roasted nutmeg", "Nutmeg mace"],
    base: ["Smoked vanilla", "Sandalwood", "Peru balsam"],
    price: 1899,
    rating: 4.6,
    reviewCount: 62,
    longevityHours: 9,
    sillage: "Moderate",
    fallbackTone: "blush",
  }),
  buildProduct({
    slug: "saffron-velvet",
    name: "Saffron Velvet",
    scentFamily: "Spicy",
    description: "Pampore crimson saffron and pink peppercorn draped over suede and warm resin.",
    top: ["Pink peppercorn", "Bitter orange", "Cardamom"],
    heart: ["Pampore saffron", "Nutmeg flower", "Dry rose"],
    base: ["Soft suede", "Warm resin", "Amber"],
    price: 2199,
    rating: 4.8,
    reviewCount: 118,
    longevityHours: 10,
    sillage: "Strong",
    fallbackTone: "lavender",
  }),
  // Fresh (3)
  buildProduct({
    slug: "tulsi-dew",
    name: "Tulsi Dew",
    scentFamily: "Fresh",
    description: "Sacred green basil leaves and cool cucumber mist over crisp cedar and vetiver.",
    top: ["Green tulsi", "Cucumber mist", "Lime leaf"],
    heart: ["Crushed basil", "White tea", "Mint sprig"],
    base: ["Crisp cedar", "Clean vetiver", "White musk"],
    price: 1499,
    rating: 4.4,
    reviewCount: 38,
    longevityHours: 6,
    sillage: "Soft & Airy",
    fallbackTone: "blush",
  }),
  buildProduct({
    slug: "gondhoraj-bloom",
    name: "Gondhoraj Bloom",
    scentFamily: "Fresh",
    description: "Zesty Bengal lime peel and bitter orange blossom over sunlit driftwood.",
    top: ["Gondhoraj lime", "Kaffir peel", "Green mandarin"],
    heart: ["Orange blossom", "Lemongrass", "Ginger lily"],
    base: ["Driftwood", "Ambrette", "Clean musk"],
    price: 1549,
    rating: 4.6,
    reviewCount: 71,
    longevityHours: 6,
    sillage: "Soft & Airy",
    fallbackTone: "blush",
  }),
  buildProduct({
    slug: "khasra-rain",
    name: "Khasra Rain",
    scentFamily: "Fresh",
    description: "Monsoon-soaked vetiver grass and cool river stone with a whisper of green mint.",
    top: ["Rainwater accord", "Green mint", "Lime zest"],
    heart: ["Wild khasra", "Bamboo leaf", "Lotus stem"],
    base: ["River stone", "Clean moss", "Cedarwood"],
    price: 1599,
    rating: 4.7,
    reviewCount: 84,
    longevityHours: 7,
    sillage: "Soft & Airy",
    fallbackTone: "lavender",
  }),
  // Rose & Oud (2)
  buildProduct({
    slug: "noor-mahal",
    name: "Noor Mahal",
    scentFamily: "Rose & Oud",
    description: "Velvet Damascus rose and saffron threads layered over smooth aged oud wood.",
    top: ["Saffron mist", "Pink pepper", "Lychee peel"],
    heart: ["Damascus rose", "Aged oud", "Geranium leaf"],
    base: ["Sandalwood", "Ambergris", "Warm musk"],
    price: 2249,
    rating: 4.8,
    reviewCount: 132,
    longevityHours: 11,
    sillage: "Strong",
    fallbackTone: "lavender",
  }),
  buildProduct({
    slug: "mehfil-oud",
    name: "Mehfil Oud",
    scentFamily: "Rose & Oud",
    description: "Evening rosewater and cardamom resting on smoky Assamese oud and benzoin.",
    top: ["Green cardamom", "Rosewater", "Bergamot"],
    heart: ["Pushkar rose", "Smoky oud", "Clove petal"],
    base: ["Benzoin", "Patchouli", "Cedarwood"],
    price: 2299,
    rating: 4.7,
    reviewCount: 91,
    longevityHours: 12,
    sillage: "Strong",
    fallbackTone: "lavender",
  }),
  // Pure Attar (2)
  buildProduct({
    slug: "kewda-attar",
    name: "Kewda Attar",
    scentFamily: "Attar",
    description: "Coastal Odisha kewda blossoms hydro-distilled into pure aged sandalwood oil.",
    top: ["Dewy kewda", "Green leaf", "Sweet water"],
    heart: ["Kewda flower", "White jasmine", "Honeyed pollen"],
    base: ["Mysore sandalwood oil", "Amber", "Soft musk"],
    price: 949,
    rating: 4.7,
    reviewCount: 79,
    longevityHours: 10,
    isAttar: true,
    fallbackTone: "blush",
  }),
  buildProduct({
    slug: "hina-attar",
    name: "Hina Attar",
    scentFamily: "Attar",
    description: "Traditional Kannauj henna blossom, saffron, and spice aged in sandalwood oil.",
    top: ["Henna leaf", "Saffron mist", "Clove"],
    heart: ["Hina blossom", "Damask rose", "Nutmeg"],
    base: ["Mysore sandalwood oil", "Vetiver", "Benzoin"],
    price: 1099,
    rating: 4.8,
    reviewCount: 104,
    longevityHours: 11,
    isAttar: true,
    fallbackTone: "lavender",
  }),
  // Gourmand / Sweet (2)
  buildProduct({
    slug: "pista-rabri",
    name: "Pista Rabri",
    scentFamily: "Gourmand",
    description: "Toasted pistachio and saffron milk simmered with green cardamom and vanilla bean.",
    top: ["Green cardamom", "Almond milk", "Nutmeg"],
    heart: ["Toasted pistachio", "Saffron cream", "Rosewater"],
    base: ["Vanilla bean", "Sandalwood", "White musk"],
    price: 1799,
    rating: 4.6,
    reviewCount: 64,
    longevityHours: 8,
    sillage: "Moderate",
    fallbackTone: "blush",
  }),
  buildProduct({
    slug: "jaggery-amber",
    name: "Jaggery Amber",
    scentFamily: "Gourmand",
    description: "Warm palm jaggery and roasted sesame folded into golden labdanum and tonka.",
    top: ["Roasted sesame", "Orange peel", "Ginger"],
    heart: ["Palm jaggery", "Caramelized fig", "Cinnamon"],
    base: ["Golden labdanum", "Tonka bean", "Cedarwood"],
    price: 1849,
    rating: 4.5,
    reviewCount: 51,
    longevityHours: 9,
    sillage: "Moderate",
    fallbackTone: "blush",
  }),
];

const FAMILY_HI_MAP: Record<string, string> = {
  Floral: "फ्लोरल",
  Woody: "वुडी",
  Fresh: "फ़्रेश",
  Spicy: "मसालेदार",
  Gourmand: "गोरमैंड",
  "Rose & Oud": "रोज़ और ऊद",
  "Attar · Alcohol-Free": "अत्तर · अल्कोहल-मुक्त",
  Sampler: "सैम्पलर",
};

const HINDI_PRODUCT_COPY: Record<
  string,
  { name_hi: string; notes_hi: string[]; description_hi: string }
> = {
  "mogra-mist": {
    name_hi: "मोगरा मिस्ट",
    notes_hi: ["कन्नौज मोगरा", "सफ़ेद चाय", "मैसूर चंदन"],
    description_hi: "सफ़ेद चाय और मैसूर चंदन के साथ ताज़ा कन्नौज मोगरा—हल्का, सुकून भरा और हर मौसम के लिए।",
  },
  "gulab-dusk": {
    name_hi: "गुलाब डस्क",
    notes_hi: ["दमिश्क गुलाब", "असम ऊद", "पिंक पेपर"],
    description_hi: "शाम के दमिश्क गुलाब और कोमल असम ऊद का संतुलित संगम।",
  },
  "chandan-noon": {
    name_hi: "चंदन नून",
    notes_hi: ["मैसूर चंदन", "हरी इलायची", "कोमल कस्तूरी"],
    description_hi: "हरी इलायची की हल्की ताज़गी के साथ मलाईदार मैसूर चंदन की गर्माहट।",
  },
  "khus-rain": {
    name_hi: "खस रेन",
    notes_hi: ["ताज़ा खस", "भीगी मिट्टी", "पुदीना पत्ता"],
    description_hi: "पहली बारिश के बाद भीगी धरती और ठंडी वेटिवर जड़ों की सोंधी महक।",
  },
  "kesar-nights": {
    name_hi: "केसर नाइट्स",
    notes_hi: ["कश्मीरी केसर", "गर्म अंबर", "जायफल"],
    description_hi: "कश्मीरी केसर और सुनहरे अंबर की शाही, उत्सव-सी गर्माहट।",
  },
  "elaichi-chai": {
    name_hi: "इलायची चाय",
    notes_hi: ["हरी इलायची", "गर्म दूध", "वनीला"],
    description_hi: "ताज़ी कुटी हरी इलायची, गर्मागर्म दूध और कोमल वनीला की सुकून भरी खुशबू।",
  },
  "discovery-set": {
    name_hi: "द डिस्कवरी सेट",
    notes_hi: ["मोगरा", "गुलाब", "चंदन", "खस", "केसर", "इलायची"],
    description_hi: "पूरी बोतल लेने से पहले घर पर हमारी छहों सिग्नेचर सुगंध आज़माएं।",
  },
  "mogra-pure-attar": {
    name_hi: "मोगरा प्योर अत्तर",
    notes_hi: ["चंदन तेल में कन्नौज चमेली"],
    description_hi: "शुद्ध मैसूर चंदन तेल में तैयार 100% अल्कोहल-मुक्त कन्नौज मोगरा अत्तर।",
  },
  "gulab-jaan": {
    name_hi: "गुलाब जान",
    notes_hi: ["पुष्कर गुलाब", "लीची", "सफ़ेद कस्तूरी"],
    description_hi: "पुष्कर के ताज़ा गुलाब और कोमल लीची की खिलती हुई खुशबू।",
  },
  "kewda-bloom": {
    name_hi: "केवड़ा ब्लूम",
    notes_hi: ["गंजाम केवड़ा", "मोगरा कली", "चंदन"],
    description_hi: "ओडिशा के ताज़ा केवड़ा फूल और हरित नेरोली की सुगंधित बयार।",
  },
  "chameli-evening": {
    name_hi: "चमेली ईवनिंग",
    notes_hi: ["जंगली चमेली", "कड़वा संतरा", "चंदन"],
    description_hi: "शाम को खिलने वाली जंगली चमेली और संतरे के छिलके की गहराई।",
  },
  "oud-sultanate": {
    name_hi: "ऊद सल्तनत",
    notes_hi: ["असम ऊद", "लोबान", "सीडरवुड"],
    description_hi: "असम के गहरे ऊद और लोबान की गरिमामय और लंबे समय तक टिकने वाली खुशबू।",
  },
  "deodar-dawn": {
    name_hi: "देवदार डॉन",
    notes_hi: ["हिमालयी देवदार", "सफ़ेद चाय", "साफ वेटिवर"],
    description_hi: "सुबह की धुंध में लिपटे हिमालयी देवदार और सफ़ेद चाय की ताज़गी।",
  },
  "sandal-silk": {
    name_hi: "सैंडल सिल्क",
    notes_hi: ["आइरिस जड़", "धनिया बीज", "मैसूर चंदन"],
    description_hi: "रेशमी आइरिस जड़ और मैसूर चंदन का मुलायम, शांत स्पर्श।",
  },
  "neem-breeze": {
    name_hi: "नीम ब्रीज़",
    notes_hi: ["नीम पत्ता", "तुलसी", "साफ वेटिवर"],
    description_hi: "ताज़ी नीम पत्तियों, तुलसी और वेटिवर की स्वच्छ, हल्की महक।",
  },
  "pudina-mist": {
    name_hi: "पुदीना मिस्ट",
    notes_hi: ["हरी चाय", "बगान पुदीना", "सफ़ेद देवदार"],
    description_hi: "बगीचे के ताज़ा पुदीने और हरी चाय की शीतल ताज़गी।",
  },
  "nimbu-grove": {
    name_hi: "निम्बू ग्रोव",
    notes_hi: ["करी पत्ता", "गोंधोराज नींबू", "ड्रिफ्टवुड"],
    description_hi: "बंगाल के गोंधोराज नींबू और करी पत्ते की खिली-खिली ताज़गी।",
  },
  "laung-ember": {
    name_hi: "लौंग एम्बर",
    notes_hi: ["दालचीनी छाल", "लौंग कली", "बेंज़ोइन रेज़िन"],
    description_hi: "भुनी लौंग, दालचीनी और गर्म रेज़िन की संध्याकालीन गर्माहट।",
  },
  "kali-mirch-noir": {
    name_hi: "काली मिर्च नॉयर",
    notes_hi: ["लोबान", "मालाबार काली मिर्च", "डार्क पचौली"],
    description_hi: "मालाबार काली मिर्च और डार्क पचौली का तीखा, आत्मविश्वास भरा रूप।",
  },
  "jaiphal-night": {
    name_hi: "जायफल नाइट",
    notes_hi: ["भुना जायफल", "केसर के रेशे", "ताज़ा खस"],
    description_hi: "भुने जायफल और केसर की रेशमी, संध्याकालीन खुशबू।",
  },
  "kesar-kulfi": {
    name_hi: "केसर कुल्फी",
    notes_hi: ["मलाईदार कस्टर्ड", "कश्मीरी केसर", "भुना पिस्ता"],
    description_hi: "केसर, भुने पिस्ते और मलाई की मीठी, दिल को छूने वाली सुगंध।",
  },
  "badam-halwa": {
    name_hi: "बादाम हलवा",
    notes_hi: ["गर्म दूध", "भुना बादाम", "टोंका बीन"],
    description_hi: "भुने बादाम, गर्म दूध और टोंका बीन की उत्सवी मिठास।",
  },
  "gulkand-cream": {
    name_hi: "गुलकंद क्रीम",
    notes_hi: ["गुलाब गुलकंद", "इलायची पॉड", "सफ़ेद अंबर"],
    description_hi: "धूप में पके गुलाब गुलकंद और इलायची की कोमल मिठास।",
  },
  "rose-majlis": {
    name_hi: "रोज़ मजलिस",
    notes_hi: ["तुर्की गुलाब", "धुएँदार ऊद", "जली हुई लौंग"],
    description_hi: "शाही गुलाब और धुएँदार ऊद का भव्य संध्याकालीन मेल।",
  },
  "oud-ruh": {
    name_hi: "ऊद रूह",
    notes_hi: ["कश्मीरी गुलाब", "सिल्हट ऊद", "ताज़ा केसर"],
    description_hi: "सिल्हट ऊद और कश्मीरी गुलाब की गहरी, रूहानी खुशबू।",
  },
  "gulab-attar": {
    name_hi: "गुलाब अत्तर",
    notes_hi: ["कन्नौज दमिश्क गुलाब", "गुलाब ओस", "मैसूर चंदन तेल"],
    description_hi: "तांबे के बर्तन में चंदन तेल के साथ पकाया शुद्ध कन्नौज गुलाब अत्तर।",
  },
  "khus-attar": {
    name_hi: "खस अत्तर",
    notes_hi: ["जंगली खस जड़", "वेटिवर पत्ता", "पुराना चंदन तेल"],
    description_hi: "मानसून की ठंडी खस जड़ों से बना अल्कोहल-मुक्त पारंपरिक अत्तर।",
  },
  "mitti-attar": {
    name_hi: "मिट्टी अत्तर",
    notes_hi: ["कन्नौज की पकी मिट्टी", "मानसून धुंध", "मैसूर चंदन तेल"],
    description_hi: "धूप में तपी कन्नौज की मिट्टी पर पहली बारिश की बूंदों का एहसास।",
  },
  "parijat-dawn": {
    name_hi: "पारिजात डॉन",
    notes_hi: ["पारिजात फूल", "सुबह की ओस", "सफ़ेद देवदार"],
    description_hi: "भोर में चुनकर लाए पारिजात के फूलों और सफ़ेद देवदार की कोमल महक।",
  },
  "champa-noon": {
    name_hi: "चंपा नून",
    notes_hi: ["सुनहरा चंपा", "नेरोली", "मैसूर चंदन"],
    description_hi: "धूप में खिले सुनहरे चंपा और मलाईदार चंदन का उजला संतुलन।",
  },
  "rajnigandha-mist": {
    name_hi: "रजनीगंधा मिस्ट",
    notes_hi: ["भारतीय रजनीगंधा", "नाशपाती फूल", "कश्मीरी लकड़ी"],
    description_hi: "शाम की मखमली रजनीगंधा और साफ लकड़ी की मनमोहक खुशबू।",
  },
  "nargis-breeze": {
    name_hi: "नरगिस ब्रीज़",
    notes_hi: ["हिमालयी नरगिस", "वायलेट पत्ता", "साफ वेटिवर"],
    description_hi: "हिमालयी नरगिस और हरी पत्तियों की ताज़गी से भरी बयार।",
  },
  "devadaru-dusk": {
    name_hi: "देवदारु डस्क",
    notes_hi: ["देवदारु लकड़ी", "काली इलायची", "लैबडनम रेज़िन"],
    description_hi: "हिमालयी देवदारु और काली इलायची की गहरी, शांत संध्या।",
  },
  "shisham-shade": {
    name_hi: "शीशम शेड",
    notes_hi: ["भारतीय शीशम", "भुना तिल", "खस जड़"],
    description_hi: "शीशम की लकड़ी और मिट्टी के खस का सौम्य, सधा हुआ मेल।",
  },
  "loban-ember": {
    name_hi: "लोबान एम्बर",
    notes_hi: ["पवित्र लोबान", "लोहबान रेज़िन", "सागौन लकड़ी"],
    description_hi: "मंदिर के पवित्र लोबान और गर्म बेंज़ोइन की शांत गर्माहट।",
  },
  "agarwood-trail": {
    name_hi: "अगरवुड ट्रेल",
    notes_hi: ["असम अगरवुड", "केसर रेशा", "गहरा चंदन"],
    description_hi: "असम के अगरवुड और केसर की सधी हुई, समृद्ध खुशबू।",
  },
  "tejpatta-warmth": {
    name_hi: "तेजपत्ता वॉर्मथ",
    notes_hi: ["भारतीय तेजपत्ता", "लौंग कली", "सुनहरा अंबर"],
    description_hi: "तेजपत्ते और कुटी लौंग की गर्म, मसालेदार पहचान।",
  },
  "dalchini-dusk": {
    name_hi: "दालचीनी डस्क",
    notes_hi: ["दालचीनी छाल", "चक्रफूल", "स्मोक्ड वनीला"],
    description_hi: "दालचीनी और चक्रफूल के साथ घुली हुई कोमल वनीला की महक।",
  },
  "saffron-velvet": {
    name_hi: "सैफ्रॉन वेल्वेट",
    notes_hi: ["पाम्पोर केसर", "गुलाबी मिर्च", "कोमल साबर"],
    description_hi: "पाम्पोर केसर और गुलाबी मिर्च की मखमली, गर्म प्रस्तुति।",
  },
  "tulsi-dew": {
    name_hi: "तुलसी ड्यू",
    notes_hi: ["हरी तुलसी", "खीरा मिस्ट", "ताज़ा देवदार"],
    description_hi: "आँगन की हरी तुलसी और सुबह की ओस जैसी शीतल खुशबू।",
  },
  "gondhoraj-bloom": {
    name_hi: "गोंधोराज ब्लूम",
    notes_hi: ["गोंधोराज नींबू", "संतरा फूल", "ड्रिफ्टवुड"],
    description_hi: "सुगंधित गोंधोराज नींबू और संतरे के फूलों की ताज़ी चमक।",
  },
  "khasra-rain": {
    name_hi: "खसरा रेन",
    notes_hi: ["जंगली खसरा", "वर्षा बूंद", "नदी पत्थर"],
    description_hi: "बारिश में भीगी घास और ठंडे नदी किनारे की प्राकृतिक सुगंध।",
  },
  "noor-mahal": {
    name_hi: "नूर महल",
    notes_hi: ["दमिश्क गुलाब", "पुराना ऊद", "केसर धुंध"],
    description_hi: "मखमली गुलाब और पुराने ऊद की गरिमामय जुगलबंदी।",
  },
  "mehfil-oud": {
    name_hi: "महफिल ऊद",
    notes_hi: ["पुष्कर गुलाब", "असम ऊद", "हरी इलायची"],
    description_hi: "संध्या की महफिल के लिए गुलाब जल, इलायची और ऊद का गहरा मेल।",
  },
  "kewda-attar": {
    name_hi: "केवड़ा अत्तर",
    notes_hi: ["केवड़ा फूल", "सफ़ेद चमेली", "चंदन तेल"],
    description_hi: "तटीय ओडिशा के केवड़ा फूलों से चंदन तेल में तैयार शुद्ध अत्तर।",
  },
  "hina-attar": {
    name_hi: "हिना अत्तर",
    notes_hi: ["हिना फूल", "दमिश्क गुलाब", "चंदन तेल"],
    description_hi: "मेहंदी के फूलों, केसर और मसालों से बना कन्नौज का पारंपरिक हिना अत्तर।",
  },
  "pista-rabri": {
    name_hi: "पिस्ता रबड़ी",
    notes_hi: ["भुना पिस्ता", "केसर मलाई", "हरी इलायची"],
    description_hi: "भुने पिस्ते, केसरिया दूध और इलायची की मीठी, उत्सवी खुशबू।",
  },
  "jaggery-amber": {
    name_hi: "जैगरी एम्बर",
    notes_hi: ["ताड़ का गुड़", "भुना तिल", "सुनहरा अंबर"],
    description_hi: "गर्म गुड़, भुने तिल और सुनहरे अंबर की देसी, मीठी गर्माहट।",
  },
};

const PERFECT_FOR_FIXED = [
  "Daily Wear",
  "Office",
  "Monsoon Evenings",
  "Daytime Weddings",
  "Date Night",
  "Festive",
  "Summer",
  "Travel",
] as const;

const PERFECT_FOR_HI_MAP: Record<string, string> = {
  "Daily Wear": "दैनिक उपयोग",
  Office: "ऑफिस",
  "Monsoon Evenings": "मानसून की शामें",
  "Daytime Weddings": "दिन के विवाह समारोह",
  "Date Night": "डेट नाइट",
  Festive: "त्योहार",
  Summer: "गर्मियों के लिए",
  Travel: "यात्रा",
};

const SILLAGE_LEVEL_MAP: Record<
  Product["sillage"],
  { level: "Soft" | "Moderate" | "Strong"; hi: string }
> = {
  Intimate: { level: "Soft", hi: "कोमल" },
  "Soft & Airy": { level: "Soft", hi: "कोमल" },
  Moderate: { level: "Moderate", hi: "संतुलित" },
  Strong: { level: "Strong", hi: "तीव्र" },
};

const FAMILY_SKU_CODE: Record<string, string> = {
  Floral: "FLR",
  Woody: "WDY",
  Fresh: "FRS",
  Spicy: "SPC",
  Gourmand: "GRM",
  "Rose & Oud": "ROS",
  Attar: "ATT",
  Sampler: "SMP",
};

const BESTSELLER_SLUGS = new Set(["mogra-mist", "chandan-noon", "oud-sultanate"]);
const NEW_SLUGS = new Set(["gulab-jaan", "neem-breeze", "mitti-attar", "parijat-dawn"]);
const LOW_STOCK_MAP: Record<string, number> = {
  "kesar-nights": 3,
  "gulab-dusk": 4,
  "deodar-dawn": 5,
  "laung-ember": 2,
  "parijat-dawn": 4,
};
const OUT_OF_STOCK_SLUG = "oud-ruh";

const EXTRA_NOTES_POOL = [
  "Bergamot peel",
  "White tea",
  "Orris root",
  "Cardamom husk",
  "Vetiver root",
  "Amberwood",
  "Cedar leaf",
  "Clean musk",
  "Sandalwood",
];

function padThree(arr: string[], offset: number): [string, string, string] {
  const out = [...arr];
  let i = 0;
  while (out.length < 3) {
    const candidate = EXTRA_NOTES_POOL[(offset + i) % EXTRA_NOTES_POOL.length];
    if (!out.includes(candidate)) out.push(candidate);
    i += 1;
  }
  return [out[0], out[1], out[2]];
}

const familySkuCounters: Record<string, number> = {};

export const PRODUCTS: Product[] = RAW_PRODUCTS.map((product, index) => {
  const hi = HINDI_PRODUCT_COPY[product.slug];
  const famKey = product.isSampler ? "Sampler" : product.scentFamily;
  const famCode = FAMILY_SKU_CODE[famKey] ?? "GEN";
  familySkuCounters[famCode] = (familySkuCounters[famCode] ?? 0) + 1;
  const sku = `ITR-${famCode}-${String(familySkuCounters[famCode]).padStart(3, "0")}`;

  // Normalize sizes & prices strictly by type and bands
  let normalizedSizes: ProductSize[];
  let defaultSizeLabel: string;
  let defaultPrice: number;

  if (product.isSampler) {
    normalizedSizes = [{ label: "6 × 5 ml", ml: 30, price: DISCOVERY_SET_PRICE, stock: 50 }];
    defaultSizeLabel = "6 × 5 ml";
    defaultPrice = DISCOVERY_SET_PRICE;
  } else if (product.isAttar) {
    const attarPrice = Math.min(1499, Math.max(799, product.price));
    normalizedSizes = [
      { label: "10 ml Roll-on (Attar)", ml: 10, price: attarPrice, stock: 30 },
    ];
    defaultSizeLabel = "10 ml Roll-on (Attar)";
    defaultPrice = attarPrice;
  } else {
    const p50 = Math.min(2299, Math.max(1499, product.price));
    const p30 = Math.min(1599, Math.max(999, Math.round((p50 * 0.68) / 50) * 50 - 1));
    const p100 = Math.min(2999, Math.max(2299, Math.round((p50 * 1.48) / 50) * 50 - 1));
    normalizedSizes = [
      { label: "30 ml", ml: 30, price: p30, stock: 24 },
      { label: "50 ml", ml: 50, price: p50, stock: 30 },
      { label: "100 ml", ml: 100, price: p100, stock: 18 },
    ];
    defaultSizeLabel = "50 ml";
    defaultPrice = p50;
  }

  // Ensure 3 top, 3 heart, 3 base notes
  const top = padThree(product.notes.top, index);
  const heart = padThree(product.notes.heart, index + 3);
  const base = padThree(product.notes.base, index + 6);

  // Badges: 3 Bestseller, 4 New, rest none
  const isBestseller = BESTSELLER_SLUGS.has(product.slug);
  const isNew = NEW_SLUGS.has(product.slug);
  const badge = isBestseller ? "Bestseller" : isNew ? "New" : undefined;

  // Rating >= 4.7 for bestsellers, 4.3-4.9 overall
  const rating = isBestseller
    ? Math.max(4.7, Math.min(4.9, product.rating))
    : Math.max(4.3, Math.min(4.9, product.rating));
  const reviewCount = Math.min(220, Math.max(12, product.reviewCount));

  // Stock: 1 out of stock, 5 low stock, rest 24-160
  const isOut = product.slug === OUT_OF_STOCK_SLUG;
  const lowStock = LOW_STOCK_MAP[product.slug];
  const stock = isOut ? 0 : lowStock ?? 25 + ((index * 11) % 135);
  const inStock = stock > 0;

  // Normalize perfectFor to fixed list
  const mappedPerfectFor = product.perfectFor
    .filter((tag): tag is (typeof PERFECT_FOR_FIXED)[number] =>
      (PERFECT_FOR_FIXED as readonly string[]).includes(tag)
    );
  const perfectFor =
    mappedPerfectFor.length > 0
      ? mappedPerfectFor
      : [
          PERFECT_FOR_FIXED[index % PERFECT_FOR_FIXED.length],
          PERFECT_FOR_FIXED[(index + 2) % PERFECT_FOR_FIXED.length],
          PERFECT_FOR_FIXED[(index + 4) % PERFECT_FOR_FIXED.length],
        ];
  const perfectFor_hi = perfectFor.map((tag) => PERFECT_FOR_HI_MAP[tag] ?? tag);

  // 3 related slugs excluding self
  const relatedSlugs: [string, string, string] = [
    RAW_PRODUCTS[(index + 1) % RAW_PRODUCTS.length].slug,
    RAW_PRODUCTS[(index + 2) % RAW_PRODUCTS.length].slug,
    RAW_PRODUCTS[(index + 3) % RAW_PRODUCTS.length].slug,
  ];

  const sillageMeta = SILLAGE_LEVEL_MAP[product.sillage];
  const img1 = `/images/products/${product.slug}-1.jpg`;
  const img2 = `/images/products/${product.slug}-2.jpg`;
  const img3 = `/images/products/${product.slug}-3.jpg`;
  const nameHi = hi?.name_hi ?? product.name;

  return {
    ...product,
    id: `itr-${String(index + 1).padStart(2, "0")}`,
    sku,
    name_hi: nameHi,
    description_hi: hi?.description_hi ?? product.description,
    notes: { top, heart, base },
    notesSummary: [heart[0], top[0], base[0]],
    notes_hi: hi?.notes_hi ?? [heart[0], top[0], base[0]],
    family_hi:
      FAMILY_HI_MAP[product.category] ??
      FAMILY_HI_MAP[product.scentFamily] ??
      product.category,
    longevity: product.longevityHours,
    longevity_hi: `${product.longevityHours}–${product.longevityHours + 2} घंटे`,
    sillageLevel: sillageMeta.level,
    sillage_hi: sillageMeta.hi,
    bestseller: isBestseller,
    isNew,
    badge,
    rating,
    reviewCount,
    perfectFor,
    perfectFor_hi,
    tags: [
      "unisex",
      product.scentFamily.toLowerCase().replace(/\s*&\s*/g, "-"),
      product.isAttar ? "alcohol-free" : "edp",
    ],
    gender: "Unisex",
    createdAt: isNew ? "2026-12-01T10:00:00.000Z" : "2026-08-15T10:00:00.000Z",
    relatedSlugs,
    price: defaultPrice,
    size: defaultSizeLabel,
    sizes: normalizedSizes,
    inStock,
    stock,
    useBottleSvg: false,
    image: img1,
    images: [img1, img2, img3],
    imageMeta: [
      {
        src: img1,
        alt: `${product.name} ${defaultSizeLabel} bottle on a cream stone block`,
        alt_hi: `क्रीम पत्थर पर रखी ${nameHi} ${defaultSizeLabel} बोतल`,
      },
      {
        src: img2,
        alt: `${product.name} botanical ingredients and fragrance notes`,
        alt_hi: `${nameHi} की वनस्पति सामग्री और सुगंध नोट्स`,
      },
      {
        src: img3,
        alt: `${product.name} with hand-loomed linen gift sleeve`,
        alt_hi: `हस्तनिर्मित लिनेन पैकेजिंग के साथ ${nameHi}`,
      },
    ],
  };
});

export function validateProducts(products: Product[]): void {
  const seenIds = new Set<string>();
  const seenSlugs = new Set<string>();
  const seenSkus = new Set<string>();
  const seenNames = new Set<string>();
  const seenHearts = new Set<string>();

  for (const p of products) {
    if (!p.id || !p.slug || !p.sku || !p.name || !p.scentFamily) {
      throw new Error(`Invalid product missing required fields: ${p.slug || p.name}`);
    }
    if (seenIds.has(p.id)) throw new Error(`Duplicate id: ${p.id}`);
    if (seenSlugs.has(p.slug)) throw new Error(`Duplicate slug: ${p.slug}`);
    if (seenSkus.has(p.sku)) throw new Error(`Duplicate sku: ${p.sku}`);
    if (seenNames.has(p.name.toLowerCase())) throw new Error(`Duplicate name: ${p.name}`);
    seenIds.add(p.id);
    seenSlugs.add(p.slug);
    seenSkus.add(p.sku);
    seenNames.add(p.name.toLowerCase());

    const heartKey = [...p.notes.heart].map((n) => n.toLowerCase()).sort().join("|");
    if (seenHearts.has(heartKey)) {
      throw new Error(`Duplicate heart notes set on ${p.slug}: ${heartKey}`);
    }
    seenHearts.add(heartKey);

    if (p.isAttar && (p.sizes.length !== 1 || p.sizes[0].ml !== 10)) {
      throw new Error(`Attar ${p.slug} must have 10 ml size only`);
    }
    if (!p.image || p.images.length !== 3) {
      throw new Error(`Product ${p.slug} must have 3 images.`);
    }
    if (/^https?:\/\//i.test(p.image) || p.images.some((img) => /^https?:\/\//i.test(img))) {
      throw new Error(`Product ${p.slug} contains a forbidden external http(s) image URL.`);
    }
  }
}

if (process.env.NODE_ENV === "development") {
  validateProducts(PRODUCTS);
}

export const BEST_SELLERS = PRODUCTS.filter((p) => p.bestseller);
export const DISCOVERY_SET = PRODUCTS.find((p) => p.slug === "discovery-set")!;
