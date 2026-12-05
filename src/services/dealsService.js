import { supabase } from './supabaseClient'
import { getPaginationRange, sanitizeIlike, unwrapPagedResult, unwrapResult } from './queryHelpers'

const DEAL_SELECT = `
  id, title_ar, title_en, description_ar, description_en, image_url,
  original_price, sale_price, discount_percent, deal_type, gender,
  starts_at, ends_at, is_active, is_featured, created_at,
  store_id, category_id, location_id,
  store:stores (id, name_ar, name_en, slug, logo_url, cover_url, address_ar, address_en, phone, whatsapp, latitude, longitude, location_id, status),
  category:categories (id, name_ar, name_en, slug)
`
const DEAL_SELECT_FALLBACK = '*'

function hasNumber(val) {
  return val !== null && val !== undefined && val !== '' && Number.isFinite(Number(val))
}

function isSchemaMismatch(err) {
  const msg = err?.message || ''
  return (
    err?.code === '42703' ||
    err?.code === 'PGRST200' ||
    err?.code === 'PGRST204' ||
    /column .* does not exist|could not find a relationship|schema cache/i.test(msg)
  )
}

function isMissingTable(err) {
  const msg = err?.message || ''
  return err?.code === '42P01' || err?.code === 'PGRST205' || /does not exist|schema cache/i.test(msg)
}

function applyDealFilters(
  query,
  { categoryId, locationId, storeId, dealType, minDiscount, minPrice, maxPrice, search }
) {
  if (categoryId) query = query.eq('category_id', categoryId)
  if (locationId) query = query.eq('location_id', locationId)
  if (storeId) query = query.eq('store_id', storeId)
  if (dealType) query = query.eq('deal_type', dealType)
  if (hasNumber(minDiscount)) query = query.gte('discount_percent', Number(minDiscount))
  if (hasNumber(minPrice)) query = query.gte('sale_price', Number(minPrice))
  if (hasNumber(maxPrice)) query = query.lte('sale_price', Number(maxPrice))

  const cleanSearch = sanitizeIlike(search)
  if (cleanSearch) {
    query = query.or(
      `title_en.ilike.%${cleanSearch}%,title_ar.ilike.%${cleanSearch}%,description_en.ilike.%${cleanSearch}%,description_ar.ilike.%${cleanSearch}%`
    )
  }
  return query
}

export const dealsService = {
  async getActiveDeals({
    search = '',
    categoryId = null,
    locationId = null,
    storeId = null,
    dealType = null,
    minDiscount = null,
    minPrice = null,
    maxPrice = null,
    sortBy = 'newest',
    page = 1,
    pageSize = 100,
  } = {}) {
    const { from, to, page: safePage, pageSize: safeSize } = getPaginationRange(page, pageSize)
    const sortMap = {
      newest: ['created_at', false],
      discount: ['discount_percent', false],
      'price-low': ['sale_price', true],
      'price-high': ['sale_price', false],
      ending: ['ends_at', true],
    }
    const [col, asc] = sortMap[sortBy] || sortMap.newest

    let query = supabase
      .from('deals')
      .select(DEAL_SELECT, { count: 'exact' })
      .eq('is_active', true)

    query = applyDealFilters(query, {
      categoryId,
      locationId,
      storeId,
      dealType,
      minDiscount,
      minPrice,
      maxPrice,
      search,
    })

    query = query.order(col, { ascending: asc, nullsFirst: false }).range(from, to)
    let result = await query

    if (result.error && isSchemaMismatch(result.error)) {
      let q2 = supabase
        .from('deals')
        .select(DEAL_SELECT_FALLBACK, { count: 'exact' })
        .order('created_at', { ascending: false, nullsFirst: false })
        .range(from, to)
      result = await q2

      if (result.error) {
        const q3 = await supabase.from('deals').select(DEAL_SELECT_FALLBACK).limit(safeSize)
        if (q3.error) return unwrapPagedResult(q3, safePage, safeSize, 'Failed to fetch deals')
        const items = q3.data || []
        return {
          items,
          isEmpty: items.length === 0,
          page: 1,
          pageSize: safeSize,
          totalCount: items.length,
          totalPages: 1,
          hasNextPage: false,
          hasPrevPage: false,
        }
      }
    }

    return unwrapPagedResult(result, safePage, safeSize, 'Failed to fetch deals')
  },

  async getDealById(id) {
    if (!id) return null
    const r = await supabase.from('deals').select(DEAL_SELECT).eq('id', id).maybeSingle()
    if (r.error && isSchemaMismatch(r.error)) {
      const r2 = await supabase.from('deals').select(DEAL_SELECT_FALLBACK).eq('id', id).maybeSingle()
      return unwrapResult(r2, 'Failed to fetch deal')
    }
    return unwrapResult(r, 'Failed to fetch deal')
  },

  async getFeaturedDeals(limit = 8) {
    const r = await supabase
      .from('deals')
      .select(DEAL_SELECT)
      .eq('is_active', true)
      .eq('is_featured', true)
      .order('created_at', { ascending: false })
      .limit(limit)

    if (r.error && isSchemaMismatch(r.error)) {
      const r2 = await supabase.from('deals').select(DEAL_SELECT_FALLBACK).limit(limit)
      return r2.data || []
    }
    return unwrapResult(r, 'Failed to fetch featured deals')
  },

  async getPromotions(limit = 6) {
    const result = await supabase
      .from('promotions')
      .select(
        'id, title_ar, title_en, description_ar, description_en, badge_ar, badge_en, image_url, store_id, is_active, display_order, created_at, store:stores (id, name_ar, name_en, slug)'
      )
      .eq('is_active', true)
      .order('display_order', { ascending: true })
      .limit(limit)

    if (result.error) {
      if (isMissingTable(result.error)) return []
      const r2 = await supabase.from('promotions').select('*').limit(limit)
      if (r2.error && isMissingTable(r2.error)) return []
      return unwrapResult(r2, 'Failed to fetch promotions')
    }
    return result.data || []
  },
}