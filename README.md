# SALEZ

> Find it. Love it. Save on it.

SALEZ is a premium local deals discovery platform for fashion and footwear in Luxor, Egypt. Shoppers can discover offers, explore local stores, compare deals, view store locations, and contact stores directly. SALEZ is a discovery platform, not an ecommerce checkout.

## Status

Frontend application (React + Vite) with:
- Customer-facing discovery UI (home, explore, stores, store details, map)
- Supabase-backed catalog/auth/admin data services
- Protected admin dashboard (stores, deals, products, categories, promotions)
- PWA support (manifest, service worker, offline fallback, install prompt)
- GitHub Pages workflow + Vercel SPA rewrite

## Tech Stack

- **React 19** + **Vite 8** (JSX, JavaScript only)
- **React Router 7** for routing
- **Supabase JS** for data/auth (`@supabase/supabase-js`)
- **Pure CSS** with BEM naming and CSS custom properties (no Tailwind/Bootstrap/CSS-in-JS)
- **Lucide React** for icons
- **Motion** (`motion` package) for meaningful animations only
- **Cloudinary packages** are installed (available for image handling integrations)

## Scripts

```bash
npm install
npm run dev      # local development server
npm run build    # production build (dist/)
npm run preview  # preview production build
npm run lint     # ESLint
```

## Routes

### Public

| Route | Page | Purpose |
|---|---|---|
| `/` | Home | Hero/search/filter entry, promo carousel, featured deals, popular stores |
| `/explore` | Explore | URL-synced deal discovery (search/filter/sort) |
| `/stores` | Stores | Store listing with search/category/location filters |
| `/stores/:storeId` | Store details | Store profile, contact actions, location/map, active deals |
| `/map` | Map | Interactive store/deal map preview (no external map SDK) |

### Admin (protected)

| Route | Page | Purpose |
|---|---|---|
| `/admin/login` | Admin login | Supabase Auth sign-in for admin users |
| `/admin` | Dashboard | Overview stats |
| `/admin/stores` | Stores admin | Store CRUD, verification, categories, contact/location fields |
| `/admin/deals` | Deals admin | Deal CRUD, active/featured/publish controls |
| `/admin/products` | Products admin | Product CRUD with multiple image URLs |
| `/admin/categories` | Categories admin | Category CRUD/order/active state |
| `/admin/promotions` | Promotions admin | Promotion CRUD/order/active state |

## Project Structure

```text
.
├── .github/workflows/deploy.yml      # GitHub Pages build/deploy (VITE_BASE=/Salez/)
├── public/
│   ├── 404.html                      # SPA redirect helper for GitHub Pages
│   ├── .nojekyll
│   ├── favicon.png
│   ├── manifest.webmanifest          # PWA manifest
│   ├── offline.html                  # Offline fallback page
│   ├── sw.js                         # Service worker (cache/offline/push handlers)
│   └── icons/                        # PWA/app icons (192/512/maskable/apple-touch)
├── src/
│   ├── assets/                       # Logo/wordmarks and local demo images
│   ├── components/
│   │   ├── admin/                    # Admin shell + admin UI (layout/modal/toast)
│   │   ├── auth/                     # ProtectedRoute
│   │   ├── common/                   # Shared UI (Logo, EmptyState, Skeleton, PWA prompt, etc.)
│   │   ├── deals/                    # DealCard, DealGrid
│   │   ├── layout/                   # AppLayout, Header, Navigation, BottomNav, Footer
│   │   ├── stores/                   # StoreCard
│   │   └── ui/                       # Reusable primitives (Button, Badge, Input, SelectMenu, etc.)
│   ├── context/                      # Locale, Theme, Auth context/providers
│   ├── data/                         # Legacy mock data files (kept for reference/assets)
│   ├── hooks/                        # useAuth, useTheme, useDirection, usePreferences
│   ├── i18n/                         # translations.js (Arabic/English UI strings)
│   ├── lib/                          # Supabase client helper(s)
│   ├── pages/
│   │   ├── HomePage/
│   │   ├── ExplorePage/
│   │   ├── StoresPage/               # Stores list + StoreDetailsPage
│   │   ├── MapPage/
│   │   ├── AdminLoginPage/
│   │   ├── admin/                    # Admin CRUD/dashboard pages + admin.css
│   │   └── design-system/            # Design system showcase
│   ├── pwa/                          # SW registration + PWA helpers
│   ├── services/                     # Supabase/catalog/admin/auth service layer
│   ├── styles/                       # Global design system CSS (tokens/themes/base)
│   ├── utils/                        # Discovery/filter/sort helpers
│   ├── App.jsx                       # Route tree + providers
│   └── main.jsx                      # App bootstrap + global CSS + SW registration
├── supabase/
│   ├── reset_and_seed.sql            # Destructive full public-schema reset + seed
│   ├── seed.sql                      # Seed data (mock content migration)
│   ├── indexes.sql                   # Performance indexes
│   └── admin_setup.sql               # Admin/products schema additions + RLS helpers/policies
├── SUPABASE_SETUP.md                 # Supabase setup notes
├── vercel.json                       # SPA rewrite for Vercel
├── vite.config.js                    # Vite config (BASE_URL-aware for GitHub Pages)
└── package.json
```

## Styling (Design System)

The UI uses **pure CSS** with **CSS custom properties** and **BEM-style class naming**. Styles are split between global design-system files and component/page-scoped CSS files imported by their JSX components.

### Styling Architecture

- **Global entry:** `src/styles/main.css` imports the design system in order:
  1. `abstracts/_variables.css` (tokens)
  2. `abstracts/_typography.css` (type rules/helpers)
  3. `abstracts/_animations.css` (keyframes/utilities)
  4. `themes/_themes.css` (light/dark semantic theme tokens)
  5. `base/_reset.css` (reset + reduced-motion defaults)
  6. `base/_global.css` (base elements, layout primitives, utilities)
- **Component styles:** colocated per component (e.g. `components/ui/Button/Button.css`)
- **Page styles:** colocated per page (e.g. `pages/HomePage/HomePage.css`)
- **Admin styles:** shared admin screen styles in `src/pages/admin/admin.css` plus admin component CSS
- **No runtime CSS-in-JS**; theme switching is done via CSS variables + `data-theme`

### Design Direction / Palette (Warm Luxury)

Core brand colors (tokens):
- Espresso `#171614`
- Ivory `#f8f6f1`
- Sand `#e9e1d5`
- Gold `#b89562`
- Burgundy `#963f43`

Neutrals and semantic base colors are also tokenized (`--color-gray-*`, success/warning/error).

### Tokens (`src/styles/abstracts/_variables.css`)

- **Spacing scale:** `--space-1` ... `--space-20` (4px-based rem scale)
- **Radii:** `--radius-sm/md/lg/xl/full` (`4px`, `10px`, `16px`, `24px`, pill)
- **Layout:** `--container-width` (1280px), `--container-width-wide` (1440px), nav heights
- **Z-index scale:** `--z-below` to `--z-toast`
- **Motion:** `--ease-elegant`, `--ease-out`, `--ease-spring`, transition duration tokens
- **Focus:** `--focus-ring-width`, `--focus-ring-offset`
- **Typography tokens:** font families, fluid type sizes (`clamp(...)`), line-heights, tracking

### Theming (`src/styles/themes/_themes.css`)

- **Default theme:** light (`:root`, `[data-theme='light']`)
- **Dark theme:** `[data-theme='dark']`
- **System fallback:** `prefers-color-scheme: dark` applies dark tokens when no explicit `data-theme` is set
- **Theme persistence:** `localStorage` key `salez-theme` (handled in app/context/bootstrap script)
- **Pre-paint bootstrap:** `index.html` applies stored/system theme and locale before React mounts to reduce flash/mismatch
- **Semantic theme variables** (used by components):  
  `--bg`, `--surface`, `--surface-2`, `--surface-3`, `--text-primary/secondary/muted`, `--border`, `--action`, `--accent`, `--sale`, `--success/warning/error`, `--overlay`, `--shadow-*`, `--focus-ring-color`, etc.
- **Color scheme:** `color-scheme: light/dark` is set per theme for native form controls/scrollbars

### Typography (`src/styles/abstracts/_typography.css`)

- **English/Latin UI:** `Instrument Sans` (headings/display) + `Manrope` (body/UI)
- **Arabic UI/content:** `Alexandria` (RTL and `:lang(ar)`), with Latin fallback handling inside Arabic pages
- **Fluid type:** responsive `clamp()` sizes for hero/page/section/card text
- **Text helpers:** `.text-hero`, `.text-page`, `.text-section`, `.text-card`, `.text-secondary`, `.text-label`, `.eyebrow`
- **Readability defaults:** balanced headings (`text-wrap: balance`), pretty paragraphs, font smoothing, optimized rendering

### Layout & Responsive Behavior (`src/styles/base/_global.css`)

- **Mobile-first CSS**
- **Primary breakpoints:** `768px`, `1024px`, `1440px` (with component-specific breakpoints where needed)
- **Container:** `.container` with responsive inline widths/gutters
- **Main content spacing:** `.main-content` with mobile bottom-nav safe spacing
- **Mobile bottom navigation support:** accounts for fixed nav + `env(safe-area-inset-bottom)`
- **Deal grid:** responsive grid (`2 -> 3 -> 4 -> 5` columns across breakpoints)
- **Section primitives:** `.section`, `.section__header`, `.section__title`, `.section__lead`

### Global Utilities / Shared Patterns

- `.visually-hidden` for accessible hidden labels/text
- `.skip-link` for keyboard navigation
- `.icon` and `.icon--directional` (directional icons mirrored in RTL only)
- `.chip` shared chip styling (used alongside FilterChip component styles)
- `.theme-transition` opt-in class for smooth theme changes after initial paint
- Focus-visible ring styling for interactive elements (`a`, `button`, inputs, etc.)

### Motion & Accessibility

- **Motion tokens/utilities:** `fade-in`, `fade-up`, `fade-in-scale` (`_animations.css`)
- **Reduced motion:** global `prefers-reduced-motion: reduce` reset disables animations/transitions (`_reset.css`)
- **Accessible focus:** visible `:focus-visible` outlines using theme-aware focus color
- **RTL/LTR support:** logical CSS properties (`inline-size`, `margin-inline`, etc.) and `dir/lang` switching
- **Keyboard/semantics:** skip link, semantic sections/headings, button/link usage in components

### BEM / Naming Conventions

- Component classes follow BEM-style naming (`block`, `block__element`, `block--modifier`)
- Examples: `.deal-card__media`, `.store-card--featured`, `.bottom-nav__link--active`
- State classes/modifiers are used consistently for active/disabled/loading variants

### Icons & Visual Assets

- **Icons:** Lucide React components (SVG, theme-aware via CSS/currentColor)
- **Images:** local assets in `src/assets` plus remote URLs (Supabase data / configured sources)
- **Brand assets:** SALEZ logo and wordmark variants for light/dark surfaces

## Localization / Direction

- Arabic is the default (`lang="ar"`, `dir="rtl"`)
- English supported (`ltr`)
- Locale persisted in `localStorage` (`salez-locale`)
- `LocaleContext` updates document `lang`/`dir` and provides translations

## Data & Services (Current Implementation)

- Public catalog pages read through `src/services/catalogService.js`
- `catalogService` uses Supabase services when configured (`VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`)
- Admin CRUD uses `src/services/adminService.js`
- Auth uses Supabase Auth + `profiles.role='admin'` for admin access
- Legacy mock files remain in `src/data/` but are no longer used by the catalog service fallback

## PWA / Deployment Notes

- PWA manifest: `public/manifest.webmanifest`
- Service worker: `public/sw.js` (registered in production)
- Offline fallback: `public/offline.html`
- GitHub Pages SPA support: `public/404.html` + `index.html` redirect restore + `vite.config.js` base handling
- Vercel SPA rewrite: `vercel.json`

## Supabase

See `SUPABASE_SETUP.md` and the SQL files in `supabase/`:
- `reset_and_seed.sql` (destructive full reset + seed)
- `seed.sql`
- `indexes.sql`
- `admin_setup.sql`

> After running a destructive reset, recreate an admin profile row in `public.profiles` for your Supabase Auth user (`role='admin'`), then sign in again.
