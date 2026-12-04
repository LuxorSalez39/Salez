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

begin;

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

commit;
