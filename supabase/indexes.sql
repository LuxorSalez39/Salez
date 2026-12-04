-- SALEZ performance indexes
-- Run in Supabase SQL editor (adjust names if your schema differs).

-- Deals: primary listing/filtering paths
create index if not exists idx_deals_active_created_at on public.deals (is_active, created_at desc);
create index if not exists idx_deals_active_featured on public.deals (is_active, is_featured, created_at desc);
create index if not exists idx_deals_store_id on public.deals (store_id);
create index if not exists idx_deals_category_id on public.deals (category_id);
create index if not exists idx_deals_location_id on public.deals (location_id);
create index if not exists idx_deals_deal_type on public.deals (deal_type);
create index if not exists idx_deals_discount_percent on public.deals (discount_percent desc);
create index if not exists idx_deals_sale_price on public.deals (sale_price);
create index if not exists idx_deals_ends_at on public.deals (ends_at);

-- Stores
create index if not exists idx_stores_status_created_at on public.stores (status, created_at desc);
create index if not exists idx_stores_location_id on public.stores (location_id);
create index if not exists idx_stores_slug on public.stores (slug);

-- Store/category relation
create index if not exists idx_store_categories_store_id on public.store_categories (store_id);
create index if not exists idx_store_categories_category_id on public.store_categories (category_id);

-- Lookups
create index if not exists idx_categories_active_order on public.categories (is_active, display_order);
create index if not exists idx_locations_name_en on public.locations (name_en);

-- Promotions (optional table)
create index if not exists idx_promotions_active_order on public.promotions (is_active, display_order);

-- Text search support (optional, for ILIKE/pg_trgm; enable extension first)
-- create extension if not exists pg_trgm;
-- create index if not exists idx_deals_title_en_trgm on public.deals using gin (title_en gin_trgm_ops);
-- create index if not exists idx_deals_title_ar_trgm on public.deals using gin (title_ar gin_trgm_ops);
-- create index if not exists idx_stores_name_en_trgm on public.stores using gin (name_en gin_trgm_ops);
-- create index if not exists idx_stores_name_ar_trgm on public.stores using gin (name_ar gin_trgm_ops);
