# SALEZ

> Find it. Love it. Save on it.

SALEZ is a premium local deals discovery platform for fashion and footwear stores,
starting in Luxor, Egypt. Shoppers can discover offers, explore local stores,
compare deals, and contact stores directly — SALEZ is a discovery platform, not
an ecommerce checkout.

**Current status:** Phase 3 — Customer-Facing UI (frontend prototype with mock data).

## Stack

- React 19 + Vite (JSX)
- React Router
- Pure CSS with BEM naming and CSS custom properties
- Lucide React icons
- Motion (Framer Motion) for meaningful animations
- No Tailwind, Bootstrap, or CSS-in-JS

## Getting started

```bash
npm install
npm run dev      # local development server
npm run build    # production build to dist/
npm run preview  # preview the production build
npm run lint     # ESLint
```

## App routes

| Route | Page | Description |
|---|---|---|
| `/` | Home | Hero, promo carousel, search, categories, featured deals, popular stores |
| `/explore` | Explore | Search, category/filter/sort, URL-synced deal discovery |
| `/stores` | Stores | Store search, category filters, store cards |
| `/stores/:storeId` | Store details | Store profile, contact actions, active promotions |
| `/map` | Map | Interactive demo map, markers, store preview, category filters |

## Key features

- **Bilingual:** Arabic (default, RTL) and English (LTR), with `salez-locale` persistence.
- **Themes:** Light (default) and dark, with `salez-theme` persistence and system fallback.
- **Mobile-first:** Fixed bottom nav on mobile, desktop header nav at 1024px+, safe-area support.
- **Discovery:** Client-side mock search, combined filters, sorting, and URL query params on Explore.
- **Store contact:** WhatsApp, `tel:` phone, and Google Maps directions links.
- **Map:** Interactive demo map with Luxor-bounded markers and store preview (real map integration planned for later phase).

## Project structure

```text
src/
  assets/                 Logo, wordmark variants, demo images
  components/
    common/               SectionHeading, EmptyState, LoadingSkeleton
    deals/                DealCard, DealGrid
    layout/               AppLayout, Navigation
    stores/               StoreCard
    ui/                   Button, Badge, Input, FilterChip, ThemeToggle
  context/                LocaleContext, ThemeContext
  data/                   categories.js, deals.js, stores.js (mock data)
  hooks/                  useTheme.js, useDirection.js
  i18n/                   translations.js
  pages/                  HomePage, ExplorePage, StoresPage, MapPage
  styles/                 tokens, themes, reset, typography, animations, global
  App.jsx                 Router + providers
  main.jsx                Bootstrap
```

## Design system

Phase 2 foundations remain in place: Warm Luxury palette, Instrument Sans / Manrope / Alexandria typography, semantic CSS variables, BEM components, logical properties for RTL, accessible focus states, and reduced-motion support.

## Scope / next phases

This phase is a frontend prototype. It intentionally does **not** include customer authentication, cart/checkout, payments, real database/Supabase integration, admin dashboard, real map SDK integration, or PWA features. Those belong to later roadmap phases.