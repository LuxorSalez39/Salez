-- SALEZ FULL DATABASE RESET (PUBLIC SCHEMA) + SEED
-- WARNING: DESTRUCTIVE. This deletes ALL tables/data in the public schema and recreates them.
-- It does NOT drop the Supabase-managed `auth`, `storage`, or `extensions` schemas.
-- Run in Supabase SQL Editor as a privileged role (postgres/service role context).
--
-- What this does:
--   1) Drops and recreates public schema
--   2) Recreates SALEZ tables (locations, categories, stores, store_categories, deals, promotions, profiles, products, product_images)
--   3) Recreates indexes / helper functions / RLS policies
--   4) Inserts the mock seed data

begin;

-- ---------------------------------------------------------------------------
-- 1) RESET PUBLIC SCHEMA
-- ---------------------------------------------------------------------------
drop schema if exists public cascade;
create schema public;

-- Restore default grants (Supabase defaults)
grant usage on schema public to postgres, anon, authenticated, service_role;
grant all privileges on all tables in schema public to postgres, anon, authenticated, service_role;
grant all privileges on all functions in schema public to postgres, anon, authenticated, service_role;
grant all privileges on all sequences in schema public to postgres, anon, authenticated, service_role;
alter default privileges in schema public grant all on tables to postgres, anon, authenticated, service_role;
alter default privileges in schema public grant all on functions to postgres, anon, authenticated, service_role;
alter default privileges in schema public grant all on sequences to postgres, anon, authenticated, service_role;

-- Needed for gen_random_uuid() on some setups (Supabase usually has it enabled)
create extension if not exists pgcrypto with schema extensions;

-- ---------------------------------------------------------------------------
-- 2) TABLES
-- ---------------------------------------------------------------------------
create table public.locations (
  id uuid primary key default gen_random_uuid(),
  name_en text not null,
  name_ar text not null,
  latitude numeric,
  longitude numeric,
  created_at timestamptz not null default now()
);

create table public.categories (
  id uuid primary key default gen_random_uuid(),
  name_en text not null,
  name_ar text not null,
  slug text not null unique,
  image_url text,
  display_order int not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create table public.stores (
  id uuid primary key default gen_random_uuid(),
  name_en text not null,
  name_ar text not null,
  slug text not null unique,
  description_en text,
  description_ar text,
  logo_url text,
  cover_url text,
  phone text,
  whatsapp text,
  address_en text,
  address_ar text,
  location_id uuid references public.locations(id) on delete set null,
  latitude numeric,
  longitude numeric,
  status text not null default 'active', -- active | inactive
  is_featured boolean not null default false,
  is_verified boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.store_categories (
  store_id uuid not null references public.stores(id) on delete cascade,
  category_id uuid not null references public.categories(id) on delete cascade,
  primary key (store_id, category_id)
);

create table public.deals (
  id uuid primary key default gen_random_uuid(),
  store_id uuid references public.stores(id) on delete cascade,
  category_id uuid references public.categories(id) on delete set null,
  location_id uuid references public.locations(id) on delete set null,
  deal_type text,
  gender text,
  title_en text not null,
  title_ar text not null,
  description_en text,
  description_ar text,
  image_url text,
  original_price numeric,
  sale_price numeric,
  discount_percent numeric,
  discount_percentage numeric(5,2) generated always as (coalesce(discount_percent, 0::numeric)) stored,
  starts_at timestamptz,
  ends_at timestamptz,
  is_active boolean not null default true,
  is_featured boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.promotions (
  id uuid primary key default gen_random_uuid(),
  store_id uuid references public.stores(id) on delete set null,
  title_en text not null,
  title_ar text not null,
  description_en text,
  description_ar text,
  badge_en text,
  badge_ar text,
  image_url text,
  is_active boolean not null default true,
  display_order int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Admin/profile mapping (used by frontend admin auth)
create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  role text not null default 'user', -- 'admin' | 'user'
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Products (Phase 6)
create table public.products (
  id uuid primary key default gen_random_uuid(),
  store_id uuid references public.stores(id) on delete cascade,
  category_id uuid references public.categories(id) on delete set null,
  name_en text not null,
  name_ar text not null,
  description_en text,
  description_ar text,
  price numeric,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.product_images (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products(id) on delete cascade,
  image_url text not null,
  display_order int not null default 0,
  created_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- 3) INDEXES
-- ---------------------------------------------------------------------------
create index idx_deals_active_created_at on public.deals (is_active, created_at desc);
create index idx_deals_active_featured on public.deals (is_active, is_featured, created_at desc);
create index idx_deals_store_id on public.deals (store_id);
create index idx_deals_category_id on public.deals (category_id);
create index idx_deals_location_id on public.deals (location_id);
create index idx_deals_deal_type on public.deals (deal_type);
create index idx_deals_discount_percent on public.deals (discount_percent desc);
create index idx_deals_sale_price on public.deals (sale_price);
create index idx_deals_ends_at on public.deals (ends_at);

create index idx_stores_status_created_at on public.stores (status, created_at desc);
create index idx_stores_location_id on public.stores (location_id);
create index idx_stores_slug on public.stores (slug);

create index idx_store_categories_store_id on public.store_categories (store_id);
create index idx_store_categories_category_id on public.store_categories (category_id);

create index idx_categories_active_order on public.categories (is_active, display_order);
create index idx_locations_name_en on public.locations (name_en);
create index idx_promotions_active_order on public.promotions (is_active, display_order);

create index idx_products_store on public.products(store_id);
create index idx_products_category on public.products(category_id);
create index idx_product_images_product on public.product_images(product_id, display_order);

-- Push subscriptions (web push)
create table public.push_subscriptions (
  id uuid primary key default gen_random_uuid(),
  endpoint text not null unique,
  p256dh text not null,
  auth text not null,
  user_agent text,
  locale text,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- 4) RLS + ADMIN HELPER
-- ---------------------------------------------------------------------------
alter table public.stores enable row level security;
alter table public.deals enable row level security;
alter table public.categories enable row level security;
alter table public.locations enable row level security;
alter table public.promotions enable row level security;
alter table public.store_categories enable row level security;
alter table public.products enable row level security;
alter table public.product_images enable row level security;
alter table public.profiles enable row level security;
alter table public.push_subscriptions enable row level security;

-- Public read policies
create policy "Public read active stores" on public.stores
  for select using (status = 'active' or auth.role() = 'authenticated');

create policy "Public read deals" on public.deals
  for select using (true);

create policy "Public read categories" on public.categories
  for select using (true);

create policy "Public read locations" on public.locations
  for select using (true);

create policy "Public read promotions" on public.promotions
  for select using (true);

create policy "Public read store_categories" on public.store_categories
  for select using (true);

create policy "Public read products" on public.products
  for select using (is_active = true or auth.role() = 'authenticated');

create policy "Public read product_images" on public.product_images
  for select using (true);

create policy "Users read own profile" on public.profiles
  for select using (auth.uid() = id or public.is_admin());

create policy "Admins update profiles" on public.profiles
  for update using (public.is_admin()) with check (public.is_admin());

-- Admin helper
create or replace function public.is_admin()
returns boolean language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from public.profiles p
    where p.id = auth.uid() and p.role = 'admin'
  );
$$;

-- Admin write policies
create policy "Admins manage stores" on public.stores for all using (public.is_admin()) with check (public.is_admin());
create policy "Admins manage deals" on public.deals for all using (public.is_admin()) with check (public.is_admin());
create policy "Admins manage categories" on public.categories for all using (public.is_admin()) with check (public.is_admin());
create policy "Admins manage locations" on public.locations for all using (public.is_admin()) with check (public.is_admin());
create policy "Admins manage promotions" on public.promotions for all using (public.is_admin()) with check (public.is_admin());
create policy "Admins manage store_categories" on public.store_categories for all using (public.is_admin()) with check (public.is_admin());
create policy "Admins manage products" on public.products for all using (public.is_admin()) with check (public.is_admin());
create policy "Admins manage product_images" on public.product_images for all using (public.is_admin()) with check (public.is_admin());
create policy "Public insert push subscriptions" on public.push_subscriptions for insert with check (true);
create policy "Public update own push subscription" on public.push_subscriptions for update using (true) with check (true);
create policy "Admins read push subscriptions" on public.push_subscriptions for select using (public.is_admin());

-- ---------------------------------------------------------------------------
-- 5) SEED DATA (from supabase/seed.sql)
-- ---------------------------------------------------------------------------

-- SALEZ seed data migration (from frontend mock data)
-- Preserves existing sample content and relationships.
-- Safe to re-run: uses ON CONFLICT / WHERE NOT EXISTS to avoid duplicates.
-- Does NOT delete or overwrite unrelated existing data.
--
-- NOTES
-- 1) This assumes tables/columns match the frontend Supabase services:
--    locations, categories, stores, store_categories, deals, promotions.
-- 2) If your IDs are UUIDs, the explicit IDs below are deterministic UUIDs.
-- 3) Image URLs are left NULL here because mock images are local frontend assets.
--    After uploading to storage/CDN, update image_url/logo_url/cover_url.
-- 4) Run after schema creation.

-- begin; (handled by reset script)

-- Ensure required extension for gen_random_uuid() if needed (optional).
-- create extension if not exists pgcrypto;

-- ---------------------------------------------------------------------------
-- Locations
-- ---------------------------------------------------------------------------
insert into public.locations (id, name_en, name_ar, latitude, longitude)
values
  ('11111111-1111-4111-8111-111111111101', 'Karnak',     'الكرنك',       25.7188, 32.6573),
  ('11111111-1111-4111-8111-111111111102', 'Corniche',   'الكورنيش',     25.6969, 32.6396),
  ('11111111-1111-4111-8111-111111111103', 'East Bank',  'البر الشرقي',  25.7006, 32.6421),
  ('11111111-1111-4111-8111-111111111104', 'West Bank',  'البر الغربي',  25.7000, 32.6200),
  ('11111111-1111-4111-8111-111111111105', 'Downtown',   'وسط البلد',    25.6872, 32.6396)
on conflict (id) do update set
  name_en = excluded.name_en,
  name_ar = excluded.name_ar,
  latitude = excluded.latitude,
  longitude = excluded.longitude;

-- ---------------------------------------------------------------------------
-- Categories
-- ---------------------------------------------------------------------------
insert into public.categories (id, name_en, name_ar, slug, image_url, display_order, is_active)
values
  ('22222222-2222-4222-8222-222222222201', 'Men',   'رجالي',  'men',   null, 1, true),
  ('22222222-2222-4222-8222-222222222202', 'Women', 'حريمي',  'women', null, 2, true),
  ('22222222-2222-4222-8222-222222222203', 'Kids',  'أطفال',  'kids',  null, 3, true),
  ('22222222-2222-4222-8222-222222222204', 'Shoes', 'أحذية',  'shoes', null, 4, true)
on conflict (id) do update set
  name_en = excluded.name_en,
  name_ar = excluded.name_ar,
  slug = excluded.slug,
  display_order = excluded.display_order,
  is_active = excluded.is_active;

-- ---------------------------------------------------------------------------
-- Stores
-- ---------------------------------------------------------------------------
insert into public.stores (
  id, name_en, name_ar, slug, description_en, description_ar,
  logo_url, cover_url, phone, whatsapp,
  address_en, address_ar, location_id, latitude, longitude,
  status, is_featured, created_at
)
values
  (
    '33333333-3333-4333-8333-333333333301',
    'Nile Fashion House', 'نايل فاشون هاوس', 'nile-fashion',
    'Modern women''s fashion with seasonal collections and exclusive discounts.',
    'أزياء حريمي عصرية مع تشكيلات موسمية وخصومات حصرية.',
    null, null, '+20 100 555 0101', '201005550101',
    'Karnak Street, Luxor', 'شارع الكرنك، الأقصر',
    '11111111-1111-4111-8111-111111111101', 25.7188, 32.6573,
    'active', true, '2026-04-20T10:00:00Z'
  ),
  (
    '33333333-3333-4333-8333-333333333302',
    'Luxor Kicks', 'الأقصر كيكس', 'luxor-kicks',
    'Athletic and casual footwear from top brands at competitive prices.',
    'أحذية رياضية وكاجوال من أفضل الماركات بأسعار منافسة.',
    null, null, '+20 100 555 0102', '201005550102',
    'Nile Corniche, Luxor', 'كورنيش النيل، الأقصر',
    '11111111-1111-4111-8111-111111111102', 25.6969, 32.6396,
    'active', true, '2026-04-20T10:00:00Z'
  ),
  (
    '33333333-3333-4333-8333-333333333303',
    'Pharaoh Style', 'فرعون ستايل', 'pharaoh-style',
    'Classic and casual menswear with refined details.',
    'ملابس رجالي كلاسيك وكاجوال بتفاصيل أنيقة.',
    null, null, '+20 100 555 0103', '201005550103',
    'TV Street, Downtown, Luxor', 'شارع التليفزيون، وسط البلد، الأقصر',
    '11111111-1111-4111-8111-111111111105', 25.6872, 32.6396,
    'active', false, '2026-04-20T10:00:00Z'
  ),
  (
    '33333333-3333-4333-8333-333333333304',
    'Little Nile', 'ليتل نايل', 'little-nile',
    'Comfortable, practical kids'' clothing with lovable designs.',
    'ملابس أطفال مريحة وعملية بتصاميم محببة.',
    null, null, '+20 100 555 0104', '201005550104',
    'Khaled Ibn El Walid St, East Bank, Luxor', 'شارع خالد بن الوليد، البر الشرقي، الأقصر',
    '11111111-1111-4111-8111-111111111103', 25.7006, 32.6421,
    'active', false, '2026-04-20T10:00:00Z'
  ),
  (
    '33333333-3333-4333-8333-333333333305',
    'Golden Sandal', 'جولدن صندل', 'golden-sandal',
    'Carefully crafted premium leather shoes and sandals.',
    'أحذية وصنادل جلد فاخرة مصنوعة بعناية.',
    null, null, '+20 100 555 0105', '201005550105',
    'West Bank, Luxor', 'البر الغربي، الأقصر',
    '11111111-1111-4111-8111-111111111104', 25.7000, 32.6200,
    'active', true, '2026-04-20T10:00:00Z'
  ),
  (
    '33333333-3333-4333-8333-333333333306',
    'Souk Chic', 'سوق شيك', 'souk-chic',
    'Elegant pieces inspired by local character with a modern touch.',
    'قطع أنيقة مستوحاة من الطابع المحلي بلمسة عصرية.',
    null, null, '+20 100 555 0106', '201005550106',
    'Luxor Souk, Downtown', 'سوق الأقصر، وسط البلد',
    '11111111-1111-4111-8111-111111111105', 25.6985, 32.6425,
    'active', false, '2026-04-20T10:00:00Z'
  )
on conflict (id) do update set
  name_en = excluded.name_en,
  name_ar = excluded.name_ar,
  slug = excluded.slug,
  description_en = excluded.description_en,
  description_ar = excluded.description_ar,
  phone = excluded.phone,
  whatsapp = excluded.whatsapp,
  address_en = excluded.address_en,
  address_ar = excluded.address_ar,
  location_id = excluded.location_id,
  latitude = excluded.latitude,
  longitude = excluded.longitude,
  status = excluded.status,
  is_featured = excluded.is_featured;

-- ---------------------------------------------------------------------------
-- Store categories (many-to-many)
-- ---------------------------------------------------------------------------
insert into public.store_categories (store_id, category_id)
values
  ('33333333-3333-4333-8333-333333333301', '22222222-2222-4222-8222-222222222202'), -- Nile Fashion House -> Women
  ('33333333-3333-4333-8333-333333333302', '22222222-2222-4222-8222-222222222204'), -- Luxor Kicks -> Shoes
  ('33333333-3333-4333-8333-333333333303', '22222222-2222-4222-8222-222222222201'), -- Pharaoh Style -> Men
  ('33333333-3333-4333-8333-333333333304', '22222222-2222-4222-8222-222222222203'), -- Little Nile -> Kids
  ('33333333-3333-4333-8333-333333333305', '22222222-2222-4222-8222-222222222204'), -- Golden Sandal -> Shoes
  ('33333333-3333-4333-8333-333333333306', '22222222-2222-4222-8222-222222222202')  -- Souk Chic -> Women
on conflict do nothing;

-- ---------------------------------------------------------------------------
-- Deals
-- ---------------------------------------------------------------------------
insert into public.deals (
  id, store_id, category_id, location_id, deal_type, gender,
  title_en, title_ar, description_en, description_ar,
  image_url, original_price, sale_price, discount_percent,
  starts_at, ends_at, is_active, is_featured, created_at
)
values
  ('44444444-4444-4444-8444-444444444401', '33333333-3333-4333-8333-333333333302', '22222222-2222-4222-8222-222222222204', '11111111-1111-4111-8111-111111111102', 'discount', 'men',
   'Air Street Sneakers', 'سنيكرز إير ستريت', 'Comfortable street sneakers with a modern look.', 'سنيكرز ستريت مريح بتصميم عصري.',
   null, 2799, 1899, 32, '2026-05-01T00:00:00Z', null, true, true, '2026-05-01T00:00:00Z'),

  ('44444444-4444-4444-8444-444444444402', '33333333-3333-4333-8333-333333333305', '22222222-2222-4222-8222-222222222204', '11111111-1111-4111-8111-111111111104', 'seasonal', 'men',
   'Leather Comfort Loafers', 'لوفر جلد مريح', 'Premium leather loafers for everyday comfort.', 'لوفر جلد فاخر لراحة يومية.',
   null, 2199, 1499, 32, '2026-04-28T00:00:00Z', '2026-05-20T23:59:59Z', true, true, '2026-04-28T00:00:00Z'),

  ('44444444-4444-4444-8444-444444444403', '33333333-3333-4333-8333-333333333303', '22222222-2222-4222-8222-222222222201', '11111111-1111-4111-8111-111111111105', 'discount', 'men',
   'Classic Linen Shirt', 'قميص لينن كلاسيك', 'Light linen shirt with a clean classic fit.', 'قميص لينن خفيف بقصة كلاسيكية أنيقة.',
   null, 1299, 799, 38, '2026-05-02T00:00:00Z', null, true, true, '2026-05-02T00:00:00Z'),

  ('44444444-4444-4444-8444-444444444404', '33333333-3333-4333-8333-333333333301', '22222222-2222-4222-8222-222222222202', '11111111-1111-4111-8111-111111111101', 'seasonal', 'women',
   'Elegant Summer Dress', 'فستان صيفي أنيق', 'Elegant summer dress for warm-weather outings.', 'فستان صيفي أنيق للمشاوير والإطلالات اليومية.',
   null, 1999, 1199, 40, '2026-04-25T00:00:00Z', '2026-05-18T23:59:59Z', true, true, '2026-04-25T00:00:00Z'),

  ('44444444-4444-4444-8444-444444444405', '33333333-3333-4333-8333-333333333306', '22222222-2222-4222-8222-222222222202', '11111111-1111-4111-8111-111111111105', 'discount', 'women',
   'Embroidered Blouse', 'بلوزة مطرزة', 'Soft embroidered blouse with refined details.', 'بلوزة مطرزة ناعمة بتفاصيل أنيقة.',
   null, 999, 649, 35, '2026-05-03T00:00:00Z', null, true, false, '2026-05-03T00:00:00Z'),

  ('44444444-4444-4444-8444-444444444406', '33333333-3333-4333-8333-333333333304', '22222222-2222-4222-8222-222222222203', '11111111-1111-4111-8111-111111111103', 'bundle', 'kids',
   'Kids Cotton Set', 'طقم أطفال قطني', 'Comfortable cotton set for kids.', 'طقم قطني مريح للأطفال.',
   null, 799, 499, 38, '2026-05-04T00:00:00Z', null, true, false, '2026-05-04T00:00:00Z'),

  ('44444444-4444-4444-8444-444444444407', '33333333-3333-4333-8333-333333333302', '22222222-2222-4222-8222-222222222204', '11111111-1111-4111-8111-111111111102', 'discount', 'women',
   'Running Performance Shoes', 'حذاء جري احترافي', 'Lightweight running shoes built for performance.', 'حذاء جري خفيف مصمم للأداء.',
   null, 3299, 2199, 33, '2026-04-30T00:00:00Z', null, true, false, '2026-04-30T00:00:00Z'),

  ('44444444-4444-4444-8444-444444444408', '33333333-3333-4333-8333-333333333303', '22222222-2222-4222-8222-222222222201', '11111111-1111-4111-8111-111111111105', 'seasonal', 'men',
   'Smart Casual Blazer', 'بليزر كاجوال أنيق', 'Smart casual blazer for work and occasions.', 'بليزر كاجوال أنيق للعمل والمناسبات.',
   null, 3999, 2499, 38, '2026-04-20T00:00:00Z', '2026-05-15T23:59:59Z', true, false, '2026-04-20T00:00:00Z'),

  ('44444444-4444-4444-8444-444444444409', '33333333-3333-4333-8333-333333333301', '22222222-2222-4222-8222-222222222202', '11111111-1111-4111-8111-111111111101', 'bogo', 'women',
   'Linen Wide-Leg Pants', 'بنطلون لينن واسع', 'Breathable wide-leg linen pants.', 'بنطلون لينن واسع ومريح.',
   null, 1399, 899, 36, '2026-05-05T00:00:00Z', null, true, false, '2026-05-05T00:00:00Z'),

  ('44444444-4444-4444-8444-444444444410', '33333333-3333-4333-8333-333333333305', '22222222-2222-4222-8222-222222222204', '11111111-1111-4111-8111-111111111104', 'discount', 'women',
   'Handcrafted Leather Sandals', 'صندل جلد مصنوع يدويًا', 'Handcrafted leather sandals with premium finish.', 'صندل جلد مصنوع يدويًا بلمسة فاخرة.',
   null, 1699, 1099, 35, '2026-05-06T00:00:00Z', null, true, false, '2026-05-06T00:00:00Z'),

  ('44444444-4444-4444-8444-444444444411', '33333333-3333-4333-8333-333333333304', '22222222-2222-4222-8222-222222222204', '11111111-1111-4111-8111-111111111103', 'discount', 'kids',
   'Kids Summer Sneakers', 'سنيكرز صيفي للأطفال', 'Light summer sneakers for kids.', 'سنيكرز صيفي خفيف للأطفال.',
   null, 1099, 699, 36, '2026-05-01T00:00:00Z', null, true, false, '2026-05-01T00:00:00Z'),

  ('44444444-4444-4444-8444-444444444412', '33333333-3333-4333-8333-333333333306', '22222222-2222-4222-8222-222222222202', '11111111-1111-4111-8111-111111111105', 'seasonal', 'women',
   'Modern Abaya Collection', 'عباية عصرية', 'Modern abaya with elegant details.', 'عباية عصرية بتفاصيل أنيقة.',
   null, 2499, 1599, 36, '2026-04-29T00:00:00Z', null, true, true, '2026-04-29T00:00:00Z')
on conflict (id) do update set
  store_id = excluded.store_id,
  category_id = excluded.category_id,
  location_id = excluded.location_id,
  deal_type = excluded.deal_type,
  gender = excluded.gender,
  title_en = excluded.title_en,
  title_ar = excluded.title_ar,
  description_en = excluded.description_en,
  description_ar = excluded.description_ar,
  original_price = excluded.original_price,
  sale_price = excluded.sale_price,
  discount_percent = excluded.discount_percent,
  starts_at = excluded.starts_at,
  ends_at = excluded.ends_at,
  is_active = excluded.is_active,
  is_featured = excluded.is_featured;

-- ---------------------------------------------------------------------------
-- Promotions (optional/homepage carousel)
-- ---------------------------------------------------------------------------
insert into public.promotions (
  id, store_id, title_en, title_ar, description_en, description_ar,
  badge_en, badge_ar, image_url, is_active, display_order, created_at
)
values
  (
    '55555555-5555-4555-8555-555555555501',
    '33333333-3333-4333-8333-333333333301',
    'Summer savings on selected women''s styles',
    'تخفيضات الصيف على تشكيلة حريمي مختارة',
    'Elegant pieces from Nile Fashion House at can''t-miss prices.',
    'قطع أنيقة من نايل فاشون هاوس بأسعار لا تُفوّت.',
    'Up to 50% off', 'خصم حتى 50%',
    null, true, 1, '2026-05-01T00:00:00Z'
  ),
  (
    '55555555-5555-4555-8555-555555555502',
    '33333333-3333-4333-8333-333333333302',
    'Deals on the most wanted sneakers',
    'عروض السنيكرز الأكثر طلبًا',
    'Pick your favorite athletic pair from Luxor Kicks.',
    'اختار حذاءك الرياضي المفضل من الأقصر كيكس.',
    'Buy 1 Get 1', 'اشتري 1 واحصل على 1',
    null, true, 2, '2026-05-01T00:00:00Z'
  ),
  (
    '55555555-5555-4555-8555-555555555503',
    '33333333-3333-4333-8333-333333333303',
    'Menswear elegance, better priced',
    'أناقة رجالي بسعر أفضل',
    'Selected shirts and blazers from Pharaoh Style.',
    'قمصان وبليزرات مختارة من فرعون ستايل.',
    'End of season sale', 'تخفيضات نهاية الموسم',
    null, true, 3, '2026-05-01T00:00:00Z'
  )
on conflict (id) do update set
  store_id = excluded.store_id,
  title_en = excluded.title_en,
  title_ar = excluded.title_ar,
  description_en = excluded.description_en,
  description_ar = excluded.description_ar,
  badge_en = excluded.badge_en,
  badge_ar = excluded.badge_ar,
  is_active = excluded.is_active,
  display_order = excluded.display_order;

-- commit; (handled by reset script)

-- Refresh PostgREST schema cache (important after DROP/CREATE SCHEMA)
notify pgrst, 'reload schema';
notify pgrst, 'reload config';

commit;
