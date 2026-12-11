// Sample community reviews for storefront display (replace with live moderated reviews when available)
export interface Review {
  id: string;
  quote: string;
  author: string;
  city: string;
  product: string;
  rating: number;
}

export const REVIEWS: Review[] = [
  {
    id: "rev-1",
    quote:
      "Mogra Mist smells exactly like fresh jasmine garlands from morning temple visits—airy, authentic, and never cloying on warm afternoons.",
    author: "Ananya R.",
    city: "Mumbai",
    product: "Mogra Mist",
    rating: 5,
  },
  {
    id: "rev-2",
    quote:
      "Chandan Noon is calm and grounding. My partner and I both wear it—creamy Mysore sandalwood that settles effortlessly in humid weather.",
    author: "Rohan K.",
    city: "Bengaluru",
    product: "Chandan Noon",
    rating: 5,
  },
  {
    id: "rev-3",
    quote:
      "Ordered The Discovery Set for a family celebration and ended up keeping Khus Rain for myself. The linen wrapping feels so thoughtful.",
    author: "Meera S.",
    city: "Delhi",
    product: "Discovery Set",
    rating: 5,
  },
  {
    id: "rev-4",
    quote:
      "Oud Sultanate has remarkable depth without feeling heavy. Two sprays last through a full evening.",
    author: "Kabir A.",
    city: "Chandigarh",
    product: "Oud Sultanate",
    rating: 5,
  },
  {
    id: "rev-5",
    quote:
      "Mogra Pure Attar is gentle on my sensitive skin and lasts all day in Hyderabad’s heat.",
    author: "Karthik V.",
    city: "Hyderabad",
    product: "Mogra Pure Attar",
    rating: 5,
  },
  {
    id: "rev-6",
    quote:
      "Kesar Kulfi is warm, nostalgic, and balanced—creamy saffron and cardamom without being overly sweet.",
    author: "Divya S.",
    city: "Chennai",
    product: "Kesar Kulfi",
    rating: 5,
  },
];
