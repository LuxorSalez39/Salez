import { supabase } from './supabaseClient'
import { getPaginationRange, sanitizeIlike, unwrapPagedResult, unwrapResult } from './queryHelpers'

const PRODUCT_SELECT = `
  id, name_ar, name_en, description_ar, description_en, price, is_active, created_at, store_id, category_id,
  store:stores(id, name_ar, name_en, slug, logo_url),
  category:categories(id, name_ar, name_en, slug),
  product_images(id, image_url, display_order)
`

export const productsService = {
  async getActiveProducts({ page = 1, pageSize = 24, search = '', storeId = null, categoryId = null } = {}) {
    const { from, to, page: safePage, pageSize: safeSize } = getPaginationRange(page, pageSize)
    let q = supabase.from('products').select(PRODUCT_SELECT, { count: 'exact' }).eq('is_active', true).order('created_at', { ascending: false }).range(from, to)
    if (storeId) q = q.eq('store_id', storeId)
    if (categoryId) q = q.eq('category_id', categoryId)
    const clean = sanitizeIlike(search)
    if (clean) q = q.or(`name_en.ilike.%${clean}%,name_ar.ilike.%${clean}%,description_en.ilike.%${clean}%,description_ar.ilike.%${clean}%`)
    const result = await q
    if (result.error) {
      const msg = result.error.message || ''
      if (/relation .*products.* does not exist|schema cache/i.test(msg) || result.error.code === '42P01') {
        return { items: [], isEmpty: true, page: safePage, pageSize: safeSize, totalCount: 0, totalPages: 1, hasNextPage: false, hasPrevPage: false }
      }
    }
    return unwrapPagedResult(result, safePage, safeSize, 'Failed to fetch products')
  },

  async getProductById(id) {
    if (!id) return null
    const result = await supabase.from('products').select(PRODUCT_SELECT).eq('id', id).maybeSingle()
    if (result.error) {
      const msg = result.error.message || ''
      if (/relation .*products.* does not exist|schema cache/i.test(msg) || result.error.code === '42P01') return null
    }
    return unwrapResult(result, 'Failed to fetch product')
  },
}
