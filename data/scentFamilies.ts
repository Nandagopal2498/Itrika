import { ATTAR_MIN_PRICE } from "@/lib/constants";
import { formatINR } from "@/lib/format";

export interface ScentFamily {
  id: string;
  name: string;
  subtitle: string;
  tintClass: string;
  href: string;
  iconName: "flower" | "trees" | "droplets" | "flame" | "sparkles" | "flask";
}

export const SCENT_FAMILIES: ScentFamily[] = [
  {
    id: "floral",
    name: "Floral",
    subtitle: "Mogra & Gulab",
    tintClass: "bg-blush",
    href: "/shop?category=Floral",
    iconName: "flower",
  },
  {
    id: "woody",
    name: "Woody",
    subtitle: "Chandan & Oud",
    tintClass: "bg-lavender",
    href: "/shop?category=Woody",
    iconName: "trees",
  },
  {
    id: "fresh",
    name: "Fresh",
    subtitle: "Khus & Mint",
    tintClass: "bg-card border border-border",
    href: "/shop?category=Fresh",
    iconName: "droplets",
  },
  {
    id: "spicy",
    name: "Spicy",
    subtitle: "Kesar, Elaichi",
    tintClass: "bg-blush",
    href: "/shop?category=Spicy",
    iconName: "flame",
  },
  {
    id: "gourmand",
    name: "Gourmand",
    subtitle: "Elaichi Chai",
    tintClass: "bg-lavender",
    href: "/shop?category=Gourmand",
    iconName: "sparkles",
  },
  {
    id: "attar",
    name: "Pure Attar",
    subtitle: `From ${formatINR(ATTAR_MIN_PRICE)}`,
    tintClass: "bg-card border border-border",
    href: "/shop?category=Attar",
    iconName: "flask",
  },
];
