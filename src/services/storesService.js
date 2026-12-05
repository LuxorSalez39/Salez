import { supabase } from './supabaseClient';
import { getPaginationRange, sanitizeIlike, unwrapPagedResult, unwrapResult } from './queryHelpers';

const STORE_SORT_MAP = {
  newest: { column: 'created_at', ascending: false },
  oldest: { column: 'created_at', ascending: true },
  name_en: { column: 'name_en', ascending: true },
  name_ar: { column: 'name_ar', ascending: true },
};

const STORE_SELECT_BASE = `
  id,
  name_ar,
  name_en,
  slug,
  description_ar,
  description_en,
  logo_url,
  cover_url,
  phone,
  whatsapp,
  address_ar,
  address_en,
  location_id,
  latitude,
  longitude,
  status,
  is_featured,
  is_verified,
  created_at,
  updated_at,
  location:locations (
    id,
    name_ar,
    name_en,
    latitude,
    longitude
  ),
  store_categories (
    category:categories (
      id,
      name_ar,
      name_en,
      slug,
      image_url,
      display_order,
      is_active
    )
  )
`;

export const storesService = {
  async getActiveStores({
    search = '',
    locationId = null,
    categoryId = null,
    sortBy = 'newest',
    page = 1,
    pageSize = 12,
  } = {}) {
    const { from, to, page: safePage, pageSize: safeSize } = getPaginationRange(page, pageSize);
    const sortConfig = STORE_SORT_MAP[sortBy] || STORE_SORT_MAP.newest;

    const selectClause = categoryId
      ? `${STORE_SELECT_BASE}, store_categories!inner(category_id)`
      : STORE_SELECT_BASE;

    let query = supabase
      .from('stores')
      .select(selectClause, { count: 'exact' })
      .eq('status', 'active');

    if (locationId) {
      query = query.eq('location_id', locationId);
    }

    if (categoryId) {
      query = query.eq('store_categories.category_id', categoryId);
    }

    const cleanSearch = sanitizeIlike(search);
    if (cleanSearch) {
      query = query.or(
        `name_en.ilike.%${cleanSearch}%,name_ar.ilike.%${cleanSearch}%,address_en.ilike.%${cleanSearch}%,address_ar.ilike.%${cleanSearch}%`
      );
    }

    query = query.order(sortConfig.column, { ascending: sortConfig.ascending }).range(from, to);

    const result = await query;
    return unwrapPagedResult(result, safePage, safeSize, 'Failed to fetch active stores');
  },

  async searchStores(queryText, options = {}) {
    return this.getActiveStores({ ...options, search: queryText });
  },

  async getStoreById(id) {
    if (!id) return null;
    const result = await supabase
      .from('stores')
      .select(STORE_SELECT_BASE)
      .eq('id', id)
      .eq('status', 'active')
      .maybeSingle();

    return unwrapResult(result, 'Failed to fetch store details');
  },

  async getStoreBySlug(slug) {
    if (!slug) return null;
    const result = await supabase
      .from('stores')
      .select(STORE_SELECT_BASE)
      .eq('slug', slug)
      .eq('status', 'active')
      .maybeSingle();

    return unwrapResult(result, 'Failed to fetch store by slug');
  },
};