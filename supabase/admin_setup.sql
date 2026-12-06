-- SALEZ Phase 6 admin schema additions / policies
-- Run in Supabase SQL Editor. Review before applying in production.

-- Stores: verified flag (used by admin "Mark as verified")
alter table public.stores add column if not exists is_verified boolean not null default false;

-- Products (supports "Add products with multiple images")
create table if not exists public.products (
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

create table if not exists public.product_images (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products(id) on delete cascade,
  image_url text not null,
  display_order int not null default 0,
  created_at timestamptz not null default now()
);

create index if not exists idx_products_store on public.products(store_id);
create index if not exists idx_products_category on public.products(category_id);
create index if not exists idx_product_images_product on public.product_images(product_id, display_order);

-- Basic RLS (adjust to your auth model)
-- Enable RLS if not already enabled.
alter table public.stores enable row level security;
alter table public.deals enable row level security;
alter table public.categories enable row level security;
alter table public.locations enable row level security;
alter table public.promotions enable row level security;
alter table public.store_categories enable row level security;
alter table public.products enable row level security;
alter table public.product_images enable row level security;
alter table public.profiles enable row level security;

-- Public read policies (catalog)
DO $$ BEGIN
  if not exists (select 1 from pg_policies where tablename='stores' and policyname='Public read active stores') then
    create policy "Public read active stores" on public.stores for select using (status = 'active' or auth.role() = 'authenticated');
  end if;
  if not exists (select 1 from pg_policies where tablename='deals' and policyname='Public read deals') then
    create policy "Public read deals" on public.deals for select using (true);
  end if;
  if not exists (select 1 from pg_policies where tablename='categories' and policyname='Public read categories') then
    create policy "Public read categories" on public.categories for select using (true);
  end if;
  if not exists (select 1 from pg_policies where tablename='locations' and policyname='Public read locations') then
    create policy "Public read locations" on public.locations for select using (true);
  end if;
  if not exists (select 1 from pg_policies where tablename='promotions' and policyname='Public read promotions') then
    create policy "Public read promotions" on public.promotions for select using (true);
  end if;
  if not exists (select 1 from pg_policies where tablename='store_categories' and policyname='Public read store_categories') then
    create policy "Public read store_categories" on public.store_categories for select using (true);
  end if;
  if not exists (select 1 from pg_policies where tablename='products' and policyname='Public read products') then
    create policy "Public read products" on public.products for select using (is_active = true or auth.role() = 'authenticated');
  end if;
  if not exists (select 1 from pg_policies where tablename='product_images' and policyname='Public read product_images') then
    create policy "Public read product_images" on public.product_images for select using (true);
  end if;
  if not exists (select 1 from pg_policies where tablename='profiles' and policyname='Users read own profile') then
    create policy "Users read own profile" on public.profiles for select using (auth.uid() = id);
  end if;
END $$;

-- Admin write policies (profiles.role = 'admin')
-- Helper: check admin
create or replace function public.is_admin()
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin');
$$;

DO $$ BEGIN
  -- stores
  if not exists (select 1 from pg_policies where tablename='stores' and policyname='Admins manage stores') then
    create policy "Admins manage stores" on public.stores for all using (public.is_admin()) with check (public.is_admin());
  end if;
  -- deals
  if not exists (select 1 from pg_policies where tablename='deals' and policyname='Admins manage deals') then
    create policy "Admins manage deals" on public.deals for all using (public.is_admin()) with check (public.is_admin());
  end if;
  -- categories
  if not exists (select 1 from pg_policies where tablename='categories' and policyname='Admins manage categories') then
    create policy "Admins manage categories" on public.categories for all using (public.is_admin()) with check (public.is_admin());
  end if;
  -- locations
  if not exists (select 1 from pg_policies where tablename='locations' and policyname='Admins manage locations') then
    create policy "Admins manage locations" on public.locations for all using (public.is_admin()) with check (public.is_admin());
  end if;
  -- promotions
  if not exists (select 1 from pg_policies where tablename='promotions' and policyname='Admins manage promotions') then
    create policy "Admins manage promotions" on public.promotions for all using (public.is_admin()) with check (public.is_admin());
  end if;
  -- store_categories
  if not exists (select 1 from pg_policies where tablename='store_categories' and policyname='Admins manage store_categories') then
    create policy "Admins manage store_categories" on public.store_categories for all using (public.is_admin()) with check (public.is_admin());
  end if;
  -- products
  if not exists (select 1 from pg_policies where tablename='products' and policyname='Admins manage products') then
    create policy "Admins manage products" on public.products for all using (public.is_admin()) with check (public.is_admin());
  end if;
  -- product_images
  if not exists (select 1 from pg_policies where tablename='product_images' and policyname='Admins manage product_images') then
    create policy "Admins manage product_images" on public.product_images for all using (public.is_admin()) with check (public.is_admin());
  end if;
END $$;


-- Profiles: allow admins to list/update roles (needed for admin user management UI)
drop policy if exists "Admins read profiles" on public.profiles;
create policy "Admins read profiles" on public.profiles
  for select using (public.is_admin() or auth.uid() = id);

drop policy if exists "Admins update profiles" on public.profiles;
create policy "Admins update profiles" on public.profiles
  for update using (public.is_admin()) with check (public.is_admin());

-- Push subscriptions (for web push backend)
create table if not exists public.push_subscriptions (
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

alter table public.push_subscriptions enable row level security;
drop policy if exists "Public insert push subscriptions" on public.push_subscriptions;
create policy "Public insert push subscriptions" on public.push_subscriptions
  for insert with check (true);
drop policy if exists "Public update own push subscription" on public.push_subscriptions;
create policy "Public update own push subscription" on public.push_subscriptions
  for update using (true) with check (true);
drop policy if exists "Admins read push subscriptions" on public.push_subscriptions;
create policy "Admins read push subscriptions" on public.push_subscriptions
  for select using (public.is_admin());
