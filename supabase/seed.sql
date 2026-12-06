-- SALEZ seed data: women's wear, cosmetics and kids (Luxor)
-- Re-runnable: uses ON CONFLICT so it can be applied over the previous seed.
-- It REUSES the same ids as the old fashion/footwear seed, so the old sample
-- rows are overwritten in place instead of left behind.
--
-- NOTES
-- 1) Assumes tables/columns match the frontend Supabase services:
--    locations, categories, stores, store_categories, deals, promotions.
-- 2) Image URLs are NULL. Upload images, then set image_url/logo_url/cover_url.
-- 3) Deal dates are set for December 2026 onward so the deals are active.
-- 4) Run after schema creation.

begin;

-- ---------------------------------------------------------------------------
-- Locations (unchanged)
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
-- Categories: Women, Cosmetics, Kids
-- (id ...201 was Men and becomes Cosmetics; id ...204 was Shoes and is retired)
-- ---------------------------------------------------------------------------
insert into public.categories (id, name_en, name_ar, slug, image_url, display_order, is_active)
values
  ('22222222-2222-4222-8222-222222222202', 'Women',     'حريمي',           'women',     null, 1, true),
  ('22222222-2222-4222-8222-222222222201', 'Cosmetics', 'مستحضرات تجميل',  'cosmetics', null, 2, true),
  ('22222222-2222-4222-8222-222222222203', 'Kids',      'أطفال',           'kids',      null, 3, true)
on conflict (id) do update set
  name_en = excluded.name_en,
  name_ar = excluded.name_ar,
  slug = excluded.slug,
  display_order = excluded.display_order,
  is_active = excluded.is_active;

-- Retire Shoes. Deactivated rather than deleted so any rows of your own that
-- still point at it do not break. Delete it by hand once nothing uses it.
update public.categories
set is_active = false
where id = '22222222-2222-4222-8222-222222222204';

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
    'active', true, '2026-12-01T10:00:00Z'
  ),
  (
    '33333333-3333-4333-8333-333333333302',
    'Rose Beauty', 'روز بيوتي', 'rose-beauty',
    'Skincare, makeup and fragrance from trusted brands at friendly prices.',
    'عناية بالبشرة ومكياج وعطور من ماركات موثوقة بأسعار مناسبة.',
    null, null, '+20 100 555 0102', '201005550102',
    'Nile Corniche, Luxor', 'كورنيش النيل، الأقصر',
    '11111111-1111-4111-8111-111111111102', 25.6969, 32.6396,
    'active', true, '2026-12-01T10:00:00Z'
  ),
  (
    '33333333-3333-4333-8333-333333333303',
    'Glow Luxor', 'جلو الأقصر', 'glow-luxor',
    'Everyday beauty essentials, perfumes and gift sets.',
    'أساسيات الجمال اليومية والعطور وأطقم الهدايا.',
    null, null, '+20 100 555 0103', '201005550103',
    'TV Street, Downtown, Luxor', 'شارع التليفزيون، وسط البلد، الأقصر',
    '11111111-1111-4111-8111-111111111105', 25.6872, 32.6396,
    'active', false, '2026-12-01T10:00:00Z'
  ),
  (
    '33333333-3333-4333-8333-333333333304',
    'Little Nile', 'ليتل نايل', 'little-nile',
    'Comfortable, practical kids'' clothing with lovable designs.',
    'ملابس أطفال مريحة وعملية بتصاميم محببة.',
    null, null, '+20 100 555 0104', '201005550104',
    'Khaled Ibn El Walid St, East Bank, Luxor', 'شارع خالد بن الوليد، البر الشرقي، الأقصر',
    '11111111-1111-4111-8111-111111111103', 25.7006, 32.6421,
    'active', true, '2026-12-01T10:00:00Z'
  ),
  (
    '33333333-3333-4333-8333-333333333305',
    'Mini Bloom', 'ميني بلوم', 'mini-bloom',
    'Dresses, sets and everyday wear for girls and boys.',
    'فساتين وأطقم وملابس يومية للبنات والأولاد.',
    null, null, '+20 100 555 0105', '201005550105',
    'West Bank, Luxor', 'البر الغربي، الأقصر',
    '11111111-1111-4111-8111-111111111104', 25.7000, 32.6200,
    'active', false, '2026-12-01T10:00:00Z'
  ),
  (
    '33333333-3333-4333-8333-333333333306',
    'Souk Chic', 'سوق شيك', 'souk-chic',
    'Elegant pieces inspired by local character with a modern touch.',
    'قطع أنيقة مستوحاة من الطابع المحلي بلمسة عصرية.',
    null, null, '+20 100 555 0106', '201005550106',
    'Luxor Souk, Downtown', 'سوق الأقصر، وسط البلد',
    '11111111-1111-4111-8111-111111111105', 25.6985, 32.6425,
    'active', false, '2026-12-01T10:00:00Z'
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
-- The old links are removed first, because "on conflict do nothing" would
-- otherwise keep the old Men/Shoes links next to the new ones.
-- ---------------------------------------------------------------------------
delete from public.store_categories
where store_id in (
  '33333333-3333-4333-8333-333333333301',
  '33333333-3333-4333-8333-333333333302',
  '33333333-3333-4333-8333-333333333303',
  '33333333-3333-4333-8333-333333333304',
  '33333333-3333-4333-8333-333333333305',
  '33333333-3333-4333-8333-333333333306'
);

insert into public.store_categories (store_id, category_id)
values
  ('33333333-3333-4333-8333-333333333301', '22222222-2222-4222-8222-222222222202'), -- Nile Fashion House -> Women
  ('33333333-3333-4333-8333-333333333302', '22222222-2222-4222-8222-222222222201'), -- Rose Beauty -> Cosmetics
  ('33333333-3333-4333-8333-333333333303', '22222222-2222-4222-8222-222222222201'), -- Glow Luxor -> Cosmetics
  ('33333333-3333-4333-8333-333333333304', '22222222-2222-4222-8222-222222222203'), -- Little Nile -> Kids
  ('33333333-3333-4333-8333-333333333305', '22222222-2222-4222-8222-222222222203'), -- Mini Bloom -> Kids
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
  -- Cosmetics
  ('44444444-4444-4444-8444-444444444401', '33333333-3333-4333-8333-333333333302', '22222222-2222-4222-8222-222222222201', '11111111-1111-4111-8111-111111111102', 'discount', 'women',
   'Hydrating Face Serum', 'سيروم ترطيب للوجه', 'Lightweight serum for all-day hydration and a fresh glow.', 'سيروم خفيف يرطب البشرة طوال اليوم ويمنحها نضارة.',
   null, 1299, 849, 35, '2026-12-01T00:00:00Z', null, true, true, '2026-12-01T00:00:00Z'),

  ('44444444-4444-4444-8444-444444444402', '33333333-3333-4333-8333-333333333302', '22222222-2222-4222-8222-222222222201', '11111111-1111-4111-8111-111111111102', 'bundle', 'women',
   'Matte Lipstick Trio', 'طقم ثلاثة أحمر شفاه مات', 'Three long-wear matte shades in one set.', 'ثلاثة ألوان مات تدوم طويلًا في طقم واحد.',
   null, 899, 579, 36, '2026-12-01T00:00:00Z', null, true, true, '2026-12-02T00:00:00Z'),

  ('44444444-4444-4444-8444-444444444403', '33333333-3333-4333-8333-333333333303', '22222222-2222-4222-8222-222222222201', '11111111-1111-4111-8111-111111111105', 'bundle', 'women',
   'Skincare Starter Set', 'طقم عناية بالبشرة للبداية', 'Cleanser, toner and moisturizer for a simple daily routine.', 'غسول وتونر ومرطب لروتين يومي بسيط.',
   null, 1599, 999, 38, '2026-12-01T00:00:00Z', null, true, true, '2026-12-03T00:00:00Z'),

  ('44444444-4444-4444-8444-444444444407', '33333333-3333-4333-8333-333333333303', '22222222-2222-4222-8222-222222222201', '11111111-1111-4111-8111-111111111105', 'seasonal', 'women',
   'Eau de Parfum 50 ml', 'عطر أو دو بارفان 50 مل', 'A warm floral fragrance, a gift worth giving.', 'عطر زهري دافئ، هدية تستحق.',
   null, 2499, 1699, 32, '2026-12-01T00:00:00Z', '2027-01-15T23:59:59Z', true, false, '2026-12-04T00:00:00Z'),

  ('44444444-4444-4444-8444-444444444408', '33333333-3333-4333-8333-333333333302', '22222222-2222-4222-8222-222222222201', '11111111-1111-4111-8111-111111111102', 'discount', 'women',
   'Makeup Brush Set', 'طقم فرش مكياج', 'Soft, easy-to-clean brushes for face and eyes.', 'فرش ناعمة وسهلة التنظيف للوجه والعيون.',
   null, 1199, 749, 38, '2026-12-02T00:00:00Z', null, true, false, '2026-12-02T00:00:00Z'),

  -- Women
  ('44444444-4444-4444-8444-444444444404', '33333333-3333-4333-8333-333333333301', '22222222-2222-4222-8222-222222222202', '11111111-1111-4111-8111-111111111101', 'seasonal', 'women',
   'Elegant Evening Dress', 'فستان سهرة أنيق', 'Elegant dress for winter evenings and occasions.', 'فستان أنيق لسهرات الشتاء والمناسبات.',
   null, 1999, 1199, 40, '2026-12-01T00:00:00Z', '2027-01-31T23:59:59Z', true, true, '2026-12-01T00:00:00Z'),

  ('44444444-4444-4444-8444-444444444405', '33333333-3333-4333-8333-333333333306', '22222222-2222-4222-8222-222222222202', '11111111-1111-4111-8111-111111111105', 'discount', 'women',
   'Embroidered Blouse', 'بلوزة مطرزة', 'Soft embroidered blouse with refined details.', 'بلوزة مطرزة ناعمة بتفاصيل أنيقة.',
   null, 999, 649, 35, '2026-12-03T00:00:00Z', null, true, false, '2026-12-03T00:00:00Z'),

  ('44444444-4444-4444-8444-444444444409', '33333333-3333-4333-8333-333333333301', '22222222-2222-4222-8222-222222222202', '11111111-1111-4111-8111-111111111101', 'bogo', 'women',
   'Wide-Leg Pants', 'بنطلون واسع', 'Comfortable wide-leg pants that work with everything.', 'بنطلون واسع ومريح يناسب كل الإطلالات.',
   null, 1399, 899, 36, '2026-12-05T00:00:00Z', null, true, false, '2026-12-05T00:00:00Z'),

  ('44444444-4444-4444-8444-444444444412', '33333333-3333-4333-8333-333333333306', '22222222-2222-4222-8222-222222222202', '11111111-1111-4111-8111-111111111105', 'seasonal', 'women',
   'Modern Abaya Collection', 'عباية عصرية', 'Modern abaya with elegant details.', 'عباية عصرية بتفاصيل أنيقة.',
   null, 2499, 1599, 36, '2026-12-01T00:00:00Z', null, true, true, '2026-12-01T00:00:00Z'),

  -- Kids
  ('44444444-4444-4444-8444-444444444406', '33333333-3333-4333-8333-333333333304', '22222222-2222-4222-8222-222222222203', '11111111-1111-4111-8111-111111111103', 'bundle', 'kids',
   'Kids Cotton Set', 'طقم أطفال قطني', 'Comfortable cotton set for kids.', 'طقم قطني مريح للأطفال.',
   null, 799, 499, 38, '2026-12-04T00:00:00Z', null, true, false, '2026-12-04T00:00:00Z'),

  ('44444444-4444-4444-8444-444444444410', '33333333-3333-4333-8333-333333333305', '22222222-2222-4222-8222-222222222203', '11111111-1111-4111-8111-111111111104', 'seasonal', 'kids',
   'Girls Party Dress', 'فستان بنات للمناسبات', 'A soft, twirl-ready dress for parties and family gatherings.', 'فستان ناعم وواسع للحفلات والتجمعات العائلية.',
   null, 1099, 699, 36, '2026-12-01T00:00:00Z', '2027-01-15T23:59:59Z', true, false, '2026-12-05T00:00:00Z'),

  ('44444444-4444-4444-8444-444444444411', '33333333-3333-4333-8333-333333333304', '22222222-2222-4222-8222-222222222203', '11111111-1111-4111-8111-111111111103', 'discount', 'kids',
   'Kids Winter Hoodie', 'هودي شتوي للأطفال', 'Warm, soft hoodie for school and play.', 'هودي دافئ وناعم للمدرسة واللعب.',
   null, 649, 429, 34, '2026-12-01T00:00:00Z', null, true, false, '2026-12-06T00:00:00Z')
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
-- Promotions (homepage carousel)
-- ---------------------------------------------------------------------------
insert into public.promotions (
  id, store_id, title_en, title_ar, description_en, description_ar,
  badge_en, badge_ar, image_url, is_active, display_order, created_at
)
values
  (
    '55555555-5555-4555-8555-555555555501',
    '33333333-3333-4333-8333-333333333301',
    'Winter savings on selected women''s styles',
    'تخفيضات الشتاء على تشكيلة حريمي مختارة',
    'Elegant pieces from Nile Fashion House at can''t-miss prices.',
    'قطع أنيقة من نايل فاشون هاوس بأسعار لا تُفوّت.',
    'Up to 50% off', 'خصم حتى 50%',
    null, true, 1, '2026-12-01T00:00:00Z'
  ),
  (
    '55555555-5555-4555-8555-555555555502',
    '33333333-3333-4333-8333-333333333302',
    'Glow up for less',
    'جمال أكتر بسعر أحلى',
    'Skincare and makeup picks from Rose Beauty.',
    'اختيارات عناية بالبشرة ومكياج من روز بيوتي.',
    'Bundle deals', 'عروض الأطقم',
    null, true, 2, '2026-12-01T00:00:00Z'
  ),
  (
    '55555555-5555-4555-8555-555555555503',
    '33333333-3333-4333-8333-333333333304',
    'Cozy picks for little ones',
    'اختيارات دافئة للصغار',
    'Selected winter sets and hoodies from Little Nile.',
    'أطقم وهوديز شتوية مختارة من ليتل نايل.',
    'Kids sale', 'تخفيضات الأطفال',
    null, true, 3, '2026-12-01T00:00:00Z'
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