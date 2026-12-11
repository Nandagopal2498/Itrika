import type { MetadataRoute } from "next";
import { PRODUCTS } from "@/data/products";

const BASE_URL = "https://itrika.in";

export default function sitemap(): MetadataRoute.Sitemap {
  const staticRoutes = [
    "",
    "/shop",
    "/quiz",
    "/about",
    "/bag",
    "/track",
    "/wishlist",
    "/welcome",
  ].map((route) => ({
    url: `${BASE_URL}${route}`,
    lastModified: new Date(),
  }));

  const productRoutes = PRODUCTS.map((product) => ({
    url: `${BASE_URL}/product/${product.slug}`,
    lastModified: new Date(),
  }));

  return [...staticRoutes, ...productRoutes];
}
