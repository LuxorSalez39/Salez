import { supabase } from './supabaseClient'
import { unwrapResult, unwrapPagedResult, getPaginationRange } from './queryHelpers'
import { clearCatalogCache } from './catalogService'

function db() {
  if (!supabase) throw new Error('Supabase is not configured. Set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY.')
  return supabase
}
function done(data) { clearCatalogCache(); return data }

export const adminService = {
  // ---------- DASHBOARD ----------
  async getOverviewStats() {
    const [stores, deals, activeDeals, featuredDeals, categories, promotions] = await Promise.all([
      db().from('stores').select('id', { count: 'exact', head: true }),
      db().from('deals').select('id', { count: 'exact', head: true }),
      db().from('deals').select('id', { count: 'exact', head: true }).eq('is_active', true),
      db().from('deals').select('id', { count: 'exact', head: true }).eq('is_featured', true),
      db().from('categories').select('id', { count: 'exact', head: true }),
      db().from('promotions').select('id', { count: 'exact', head: true }),
    ])
    return {
      stores: stores.count ?? 0,
      deals: deals.count ?? 0,
      activeDeals: activeDeals.count ?? 0,
      featuredDeals: featuredDeals.count ?? 0,
      categories: categories.count ?? 0,
      promotions: promotions.count ?? 0,
    }
  },

  // ---------- STORES ----------
  async listStores({ page = 1, pageSize = 50, search = '' } = {}) {
    const { from, to, page: p, pageSize: s } = getPaginationRange(page, pageSize)
    let q = db().from('stores').select('id,name_ar,name_en,slug,description_ar,description_en,logo_url,cover_url,phone,whatsapp,address_ar,address_en,location_id,latitude,longitude,status,is_featured,is_verified,created_at,location:locations(id,name_ar,name_en),store_categories(category:categories(id,name_ar,name_en,slug))', { count: 'exact' }).order('created_at', { ascending: false }).range(from, to)
    if (search?.trim()) {
      const term = `%${search.trim().replace(/[%_,]/g, ' ')}%`
      q = q.or(`name_en.ilike.${term},name_ar.ilike.${term},slug.ilike.${term}`)
    }
    return unwrapPagedResult(await q, p, s, 'Failed to load stores')
  },
  async createStore(payload) { return done(unwrapResult(await db().from('stores').insert(payload).select().single(), 'Failed to create store')) },
  async updateStore(id, payload) { return done(unwrapResult(await db().from('stores').update(payload).eq('id', id).select().single(), 'Failed to update store')) },
  async deleteStore(id) { await db().from('store_categories').delete().eq('store_id', id); return done(unwrapResult(await db().from('stores').delete().eq('id', id).select('id').single(), 'Failed to delete store')) },
  async setStoreCategories(storeId, categoryIds = []) {
    await db().from('store_categories').delete().eq('store_id', storeId)
    if (categoryIds.length) {
      const rows = categoryIds.map((category_id) => ({ store_id: storeId, category_id }))
      unwrapResult(await db().from('store_categories').insert(rows).select('store_id'), 'Failed to set store categories')
    }
    return done(true)
  },

  // ---------- CATEGORIES ----------
  async listCategories() {
    return unwrapResult(await db().from('categories').select('id,name_ar,name_en,slug,image_url,display_order,is_active').order('display_order', { ascending: true }).order('name_en'), 'Failed to load categories')
  },
  async createCategory(payload) { return done(unwrapResult(await db().from('categories').insert(payload).select().single(), 'Failed to create category')) },
  async updateCategory(id, payload) { return done(unwrapResult(await db().from('categories').update(payload).eq('id', id).select().single(), 'Failed to update category')) },
  async deleteCategory(id) { return done(unwrapResult(await db().from('categories').delete().eq('id', id).select('id').single(), 'Failed to delete category')) },

  // ---------- LOCATIONS ----------
  async listLocations() {
    return unwrapResult(await db().from('locations').select('id,name_ar,name_en,latitude,longitude').order('name_en'), 'Failed to load locations')
  },

  // ---------- DEALS ----------
  async listDeals({ page = 1, pageSize = 50, search = '', status = 'all' } = {}) {
    const { from, to, page: p, pageSize: s } = getPaginationRange(page, pageSize)
    let q = db().from('deals').select('id,title_ar,title_en,description_ar,description_en,image_url,original_price,sale_price,discount_percent,deal_type,gender,starts_at,ends_at,is_active,is_featured,created_at,store_id,category_id,location_id,store:stores(id,name_ar,name_en),category:categories(id,name_ar,name_en)', { count: 'exact' }).order('created_at', { ascending: false }).range(from, to)
    if (status === 'active') q = q.eq('is_active', true)
    if (status === 'inactive') q = q.eq('is_active', false)
    if (status === 'featured') q = q.eq('is_featured', true)
    if (search?.trim()) { const term = `%${search.trim().replace(/[%_,]/g, ' ')}%`; q = q.or(`title_en.ilike.${term},title_ar.ilike.${term}`) }
    return unwrapPagedResult(await q, p, s, 'Failed to load deals')
  },
  async createDeal(payload) { return done(unwrapResult(await db().from('deals').insert(payload).select().single(), 'Failed to create deal')) },
  async updateDeal(id, payload) { return done(unwrapResult(await db().from('deals').update(payload).eq('id', id).select().single(), 'Failed to update deal')) },
  async deleteDeal(id) { return done(unwrapResult(await db().from('deals').delete().eq('id', id).select('id').single(), 'Failed to delete deal')) },

  // ---------- PROMOTIONS ----------
  async listPromotions() {
    return unwrapResult(await db().from('promotions').select('id,title_ar,title_en,description_ar,description_en,badge_ar,badge_en,image_url,store_id,is_active,display_order,created_at,store:stores(id,name_ar,name_en)').order('display_order', { ascending: true }).order('created_at', { ascending: false }), 'Failed to load promotions')
  },
  async createPromotion(payload) { return done(unwrapResult(await db().from('promotions').insert(payload).select().single(), 'Failed to create promotion')) },
  async updatePromotion(id, payload) { return done(unwrapResult(await db().from('promotions').update(payload).eq('id', id).select().single(), 'Failed to update promotion')) },
  async deletePromotion(id) { return done(unwrapResult(await db().from('promotions').delete().eq('id', id).select('id').single(), 'Failed to delete promotion')) },

  // ---------- PRODUCTS (schema extension) ----------
  async listProducts({ page = 1, pageSize = 50, search = '' } = {}) {
    const { from, to, page: p, pageSize: s } = getPaginationRange(page, pageSize)
    let q = db().from('products').select('id,name_ar,name_en,description_ar,description_en,price,store_id,category_id,is_active,created_at,store:stores(id,name_ar,name_en),category:categories(id,name_ar,name_en),product_images(id,image_url,display_order)', { count: 'exact' }).order('created_at', { ascending: false }).range(from, to)
    if (search?.trim()) { const term = `%${search.trim().replace(/[%_,]/g, ' ')}%`; q = q.or(`name_en.ilike.${term},name_ar.ilike.${term}`) }
    const result = await q
    if (result.error) {
      // table may not exist yet; return empty
      if (/relation .*products.* does not exist|schema cache/i.test(result.error.message || '')) return { items: [], isEmpty: true, page: p, pageSize: s, totalCount: 0, totalPages: 1, hasNextPage: false, hasPrevPage: false }
      throw new Error(result.error.message)
    }
    return unwrapPagedResult(result, p, s, 'Failed to load products')
  },
  async createProduct(payload, imageUrls = []) {
    const product = unwrapResult(await db().from('products').insert(payload).select().single(), 'Failed to create product')
    if (imageUrls.length) {
      const rows = imageUrls.filter(Boolean).map((image_url, i) => ({ product_id: product.id, image_url, display_order: i }))
      unwrapResult(await db().from('product_images').insert(rows).select('id'), 'Failed to add product images')
    }
    return done(product)
  },
  async updateProduct(id, payload, imageUrls = null) {
    const product = unwrapResult(await db().from('products').update(payload).eq('id', id).select().single(), 'Failed to update product')
    if (Array.isArray(imageUrls)) {
      await db().from('product_images').delete().eq('product_id', id)
      if (imageUrls.filter(Boolean).length) {
        const rows = imageUrls.filter(Boolean).map((image_url, i) => ({ product_id: id, image_url, display_order: i }))
        unwrapResult(await db().from('product_images').insert(rows).select('id'), 'Failed to update product images')
      }
    }
    return done(product)
  },
  async deleteProduct(id) {
    await db().from('product_images').delete().eq('product_id', id)
    return done(unwrapResult(await db().from('products').delete().eq('id', id).select('id').single(), 'Failed to delete product'))
  },

  // ---------- USERS / PROFILES ----------
  async listProfiles({ page = 1, pageSize = 50, search = '' } = {}) {
    const { from, to, page: p, pageSize: s } = getPaginationRange(page, pageSize)
    let q = db().from('profiles').select('id,full_name,role,created_at,updated_at', { count: 'exact' }).order('created_at', { ascending: false }).range(from, to)
    if (search?.trim()) {
      const term = `%${search.trim().replace(/[%_,]/g, ' ')}%`
      q = q.or(`full_name.ilike.${term},role.ilike.${term},id.eq.${search.trim()}`)
    }
    return unwrapPagedResult(await q, p, s, 'Failed to load users')
  },
  async updateProfileRole(id, role) {
    return done(unwrapResult(await db().from('profiles').update({ role, updated_at: new Date().toISOString() }).eq('id', id).select('id,full_name,role,created_at,updated_at').single(), 'Failed to update user role'))
  },
}
