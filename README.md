# Itrika (इत्रिका) — Artisanal Indian Perfumes & Attars

Editorial storefront Home page for **Itrika**, a small-batch Indian botanical perfumery and alcohol-free attar brand. Built with **Next.js (App Router)**, **TypeScript**, and **Tailwind CSS**.

## Key Features
- **Guest-First Experience**: No accounts, login, sign-up, OTP, or sessions. Shopping bag and language preference persist in `localStorage`.
- **Editorial Design System**: Ivory (`#FBF7F2`), blush (`#F3E3E1`), lavender (`#E9E4F0`), deep rose (`#A8485C`), sage (`#5E7561`), and clay (`#C4694A`) tokens with `Fraunces`, `DM Sans`, and `Noto Sans Devanagari` via `next/font`.
- **Bilingual UI (`EN / हिं`)**: Instant English & Hindi interface toggle persisted in `localStorage` (`itrika-lang`).
- **Shopping Bag Store**: `localStorage`-backed (`itrika-bag`) client store with live header badge, `"Added ✓"` button state, and `aria-live` toast notifications.
- **Responsive & Accessible**: Mobile-first `320px–1440px+`, keyboard-navigable mobile drawer with focus trap & scroll lock, `next/image` with branded SVG fallback, and WCAG AA contrast.

## Getting Started

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Scripts
- `npm run dev` — Start development server
- `npm run build` — Create production build
- `npm run lint` — Run ESLint
