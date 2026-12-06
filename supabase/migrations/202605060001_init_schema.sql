-- Base SALEZ schema (idempotent)
-- Use Supabase CLI migrations or run manually in SQL Editor.

create extension if not exists pgcrypto with schema extensions;

create table if not exists public.locations (
  id uuid primary key default gen_random_uuid(),
  name_en text not null,
  name_ar text not null,
  latitude numeric,
  longitude numeric,
  created_at timestamptz not null default now()
);

create table if not exists public.categories (
  id uuid primary key default gen_random_uuid(),
  name_en text not null,
  name_ar text not null,
  slug text not null unique,
  image_url text,
  display_order int not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.stores (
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
  status text not null default 'active',
  is_featured boolean not null default false,
  is_verified boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.store_categories (
  store_id uuid not null references public.stores(id) on delete cascade,
  category_id uuid not null references public.categories(id) on delete cascade,
  primary key (store_id, category_id)
);

create table if not exists public.deals (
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

create table if not exists public.promotions (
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
