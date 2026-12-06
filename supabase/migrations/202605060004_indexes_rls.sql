-- Indexes + RLS policies (idempotent where possible)

create index if not exists idx_deals_active_created_at on public.deals (is_active, created_at desc);
create index if not exists idx_deals_active_featured on public.deals (is_active, is_featured, created_at desc);
create index if not exists idx_deals_store_id on public.deals (store_id);
create index if not exists idx_deals_category_id on public.deals (category_id);
create index if not exists idx_deals_location_id on public.deals (location_id);
create index if not exists idx_deals_deal_type on public.deals (deal_type);
create index if not exists idx_deals_discount_percent on public.deals (discount_percent desc);
create index if not exists idx_deals_sale_price on public.deals (sale_price);
create index if not exists idx_deals_ends_at on public.deals (ends_at);
create index if not exists idx_stores_status_created_at on public.stores (status, created_at desc);
create index if not exists idx_stores_location_id on public.stores (location_id);
create index if not exists idx_stores_slug on public.stores (slug);
create index if not exists idx_store_categories_store_id on public.store_categories (store_id);
create index if not exists idx_store_categories_category_id on public.store_categories (category_id);
create index if not exists idx_categories_active_order on public.categories (is_active, display_order);
create index if not exists idx_locations_name_en on public.locations (name_en);
create index if not exists idx_promotions_active_order on public.promotions (is_active, display_order);
create index if not exists idx_products_store on public.products(store_id);
create index if not exists idx_products_category on public.products(category_id);
create index if not exists idx_product_images_product on public.product_images(product_id, display_order);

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

create or replace function public.is_admin()
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin');
$$;
