# SALEZ Mock Data Models

These mock files are structured to map cleanly to future Supabase tables.

## Lookup Tables

### `categories` (`categories.js`)
| Field | Type | Notes |
|---|---|---|
| `id` | string (PK/slug) | `men`, `women`, `kids`, `shoes` |
| `slug` | string | URL/filter friendly |
| `nameEn` | string | English label |
| `nameAr` | string | Arabic label |
| `icon` | string | UI icon key |
| `sortOrder` | number | Display order |
| `isActive` | boolean | Visibility flag |

### `locations` (`categories.js`)
| Field | Type | Notes |
|---|---|---|
| `id` | string (PK/slug) | e.g. `karnak` |
| `slug` | string | |
| `nameEn` / `nameAr` | string | Localized names |
| `cityEn` / `cityAr` | string | City context |
| `isActive` | boolean | |

### `dealTypes` (`categories.js`)
| Field | Type | Notes |
|---|---|---|
| `id` | string (PK/slug) | `discount`, `bundle`, `bogo`, `seasonal` |
| `slug` | string | |
| `nameEn` / `nameAr` | string | Localized labels |
| `sortOrder` | number | |
| `isActive` | boolean | |

## Core Tables

### `stores` (`stores.js`)
| Field | Type | Notes |
|---|---|---|
| `id` | string (PK) | Stable store id/slug |
| `slug` | string | Route-friendly identifier |
| `nameEn` / `nameAr` | string | Bilingual store name |
| `categoryId` | FK -> `categories.id` | Primary store category |
| `locationId` | FK -> `locations.id` | Area/location |
| `addressEn` / `addressAr` | string | Localized address |
| `phone` | string | E.164-friendly display value |
| `whatsapp` | string | WhatsApp number, no `+` |
| `lat` / `lng` | number | Map coordinates |
| `image` | asset/string | Store card image |
| `coverImage` | asset/string | Hero/cover image |
| `descriptionEn` / `descriptionAr` | string | Store description |
| `isFeatured` | boolean | Featured flag |
| `isActive` | boolean | Visibility flag |

Legacy aliases kept during migration: `name`, `category`, `location`, `address`, `cover`, `description`, `featured`, `activeDeals`.

### `deals` (`deals.js`)
| Field | Type | Notes |
|---|---|---|
| `id` | string (PK) | Deal id |
| `storeId` | FK -> `stores.id` | Owner store |
| `categoryId` | FK -> `categories.id` | Category filter |
| `locationId` | FK -> `locations.id` | Location filter / denormalized for query |
| `dealTypeId` | FK -> `dealTypes.id` | Deal type |
| `titleEn` / `titleAr` | string | Localized title |
| `image` | asset/string | Deal image |
| `price` | number | Current price |
| `originalPrice` | number | Before discount |
| `discountPercent` | number | Discount percent |
| `currency` | string | `EGP` |
| `gender` | enum/string | `men`, `women`, `kids` |
| `isFeatured` | boolean | Featured flag |
| `isEndingSoon` | boolean | Urgency flag |
| `isActive` | boolean | Visibility flag |
| `createdAt` | ISO date string | Sort/filter |

Legacy aliases kept during migration: `title`, `category`, `location`, `dealType`, `oldPrice`, `discount`, `featured`, `endingSoon`.

### `promotions` (`deals.js`)
| Field | Type | Notes |
|---|---|---|
| `id` | string (PK) | Promotion id |
| `storeId` | FK -> `stores.id` | Linked store |
| `badgeEn` / `badgeAr` | string | Promo badge |
| `titleEn` / `titleAr` | string | Headline |
| `descriptionEn` / `descriptionAr` | string | Supporting text |
| `image` | asset/string | Banner image |
| `isActive` | boolean | Visibility flag |

## Supabase Migration Notes

- Replace string ids with UUIDs in Supabase; keep `slug` for routes/filter URLs.
- Move `image`/`coverImage` to Supabase Storage paths or public URLs.
- `activeDeals` should be a computed count/view, not stored on `stores`.
- `locationId` on deals is denormalized for fast filtering; it can be derived from `stores.locationId` via join/view.
- Add indexes for `deals.store_id`, `deals.category_id`, `deals.location_id`, `deals.deal_type_id`, `deals.is_active`, `deals.created_at`.
- Add RLS policies before exposing tables publicly.