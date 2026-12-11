import type { Metadata } from "next";
import { Fraunces, DM_Sans, Noto_Sans_Devanagari } from "next/font/google";
import "./globals.css";
import { BRAND_NAME, SUPPORT_EMAIL } from "@/lib/constants";
import { Providers } from "@/components/Providers";

const fraunces = Fraunces({
  subsets: ["latin"],
  weight: ["500", "600"],
  variable: "--font-fraunces",
  display: "swap",
});

const dmSans = DM_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-dm-sans",
  display: "swap",
});

const notoDevanagari = Noto_Sans_Devanagari({
  subsets: ["devanagari"],
  weight: ["400", "500", "600"],
  variable: "--font-noto-devanagari",
  display: "swap",
});

export const metadata: Metadata = {
  title: `${BRAND_NAME} | Indian Perfumes & Attars`,
  description:
    "Small-batch Indian botanical perfumes and alcohol-free attars rooted in mogra, gulab, chandan, and khus. Guest checkout always — no account needed.",
  openGraph: {
    title: `${BRAND_NAME} | Indian Perfumes & Attars`,
    description:
      "Scents of India, bottled with care. Explore artisanal Eau de Parfum, Kannauj attars, and The Discovery Set.",
    type: "website",
    locale: "en_IN",
    siteName: BRAND_NAME,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const organizationJsonLd = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: BRAND_NAME,
    description:
      "Indian botanical perfumery crafting small-batch Eau de Parfum and alcohol-free attars.",
    email: SUPPORT_EMAIL,
  };

  const websiteJsonLd = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: BRAND_NAME,
    inLanguage: ["en-IN", "hi-IN"],
  };

  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${fraunces.variable} ${dmSans.variable} ${notoDevanagari.variable}`}
    >
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `try{var l=localStorage.getItem("itrika-lang");if(l==="hi"||l==="en"){document.documentElement.lang=l;}}catch(e){}`,
          }}
        />
      </head>
      <body className="min-h-screen bg-ivory text-ink font-sans antialiased">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationJsonLd) }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteJsonLd) }}
        />
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
