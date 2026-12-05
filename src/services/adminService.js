import { supabase } from './supabaseClient'
import { unwrapResult, unwrapPagedResult, getPaginationRange, sanitizeIlike } from './queryHelpers'
import { clearCatalogCache } from './catalogService'

function done(data) {
  clearCatalogCache()
  return data
}

function isMissingTableError(err) {
  const msg = err?.message || ''
  return err?.code === '42P01' || err?.code === 'PGRST205' || /does not exist|schema cache/i.test(msg)
}

function buildIlikePattern(search) {
  const cleaned = sanitizeIlike(search)
  return cleaned ? `%${cleaned}%` : null
}

async function deleteById(table, id, label) {
  if (!id) throw new Error(`${label} ID is required`)

  const { error, count } = await supabase
    .from(table)
    .delete({ count: 'exact' })
    .eq('id', id)

  unwrapResult({ data: null, error }, `Failed to delete ${label}`)

  if (count === 0) {
    throw new Error(
      `No ${label} was deleted. Verify your account has admin role in profiles and the record exists.`
    )
  }

  return done({ id, deleted: true })
}

export const adminService = {
  // ---------- DASHBOARD ----------
  async getOverviewStats() {
    const [storesRes, dealsRes, activeDealsRes, featuredDealsRes, categoriesRes, promotionsRes] =
      await Promise.all([
        supabase.from('stores').select('id', { count: 'exact', head: true }),
        supabase.from('deals').select('id', { count: 'exact', head: true }),
        supabase.from('deals').select('id', { count: 'exact', head: true }).eq('status', 'active'),
        supabase.from('deals').select('id', { count: 'exact', head: true }).eq('is_featured', true),
        supabase.from('categories').select('id', { count: 'exact', head: true }),
        supabase.from('promotions').select('id', { count: 'exact', head: true }),
      ])

    for (const [res, label] of [
      [storesRes, 'stores'],
      [dealsRes, 'deals'],
      [activeDealsRes, 'active deals'],
      [featuredDealsRes, 'featured deals'],
      [categoriesRes, 'categories'],
    ]) {
      unwrapResult(res, `Failed to load ${label} count`)
    }

    if (promotionsRes.error && !isMissingTableError(promotionsRes.error)) {
      unwrapResult(promotionsRes, 'Failed to load promotions count')
    }

    return {
      stores: storesRes.count ?? 0,
      deals: dealsRes.count ?? 0,
      activeDeals: activeDealsRes.count ?? 0,
      featuredDeals: featuredDealsRes.count ?? 0,
      categories: categoriesRes.count ?? 0,
      promotions: promotionsRes.error ? 0 : (promotionsRes.count ?? 0),
    }
  },

  // ---------- STORES ----------
  async listStores({ page = 1, pageSize = 50, search = '' } = {}) {
    const { from, to, page: p, pageSize: s } = getPaginationRange(page, pageSize)
    let q = supabase
      .from('stores')
      .select(
        'id,name_ar,name_en,slug,description_ar,description_en,logo_url,cover_url,phone,whatsapp,address_ar,address_en,location_id,latitude,longitude,status,is_featured,is_verified,created_at,location:locations(id,name_ar,name_en),store_categories(category:categories(id,name_ar,name_en,slug))',
        { count: 'exact' }
      )
      .order('created_at', { ascending: false })
      .range(from, to)

    const pattern = buildIlikePattern(search)
    if (pattern) {
      q = q.or(`name_en.ilike.${pattern},name_ar.ilike.${pattern},slug.ilike.${pattern}`)
    }

    return unwrapPagedResult(await q, p, s, 'Failed to load stores')
  },

  async createStore(payload) {
    return done(
      unwrapResult(
        await supabase.from('stores').insert(payload).select().single(),
        'Failed to create store'
      )
    )
  },

  async updateStore(id, payload) {
    if (!id) throw new Error('Store ID is required')
    return done(
      unwrapResult(
        await supabase.from('stores').update(payload).eq('id', id).select().single(),
        'Failed to update store'
      )
    )
  },

  async deleteStore(id) {
    if (!id) throw new Error('Store ID is required')
    const { error: relErr } = await supabase.from('store_categories').delete().eq('store_id', id)
    unwrapResult({ data: null, error: relErr }, 'Failed to clear store categories')
    return deleteById('stores', id, 'store')
  },

  async setStoreCategories(storeId, categoryIds = []) {
    if (!storeId) throw new Error('Store ID is required')
    const { error: delErr } = await supabase.from('store_categories').delete().eq('store_id', storeId)
    unwrapResult({ data: null, error: delErr }, 'Failed to reset store categories')

    const uniqueIds = [...new Set((categoryIds || []).filter(Boolean))]
    if (uniqueIds.length) {
      const rows = uniqueIds.map((category_id) => ({ store_id: storeId, category_id }))
      unwrapResult(
        await supabase.from('store_categories').insert(rows).select('store_id'),
        'Failed to set store categories'
      )
    }
    return done(true)
  },

  // ---------- CATEGORIES ----------
  async listCategories() {
    return unwrapResult(
      await supabase
        .from('categories')
        .select('id,name_ar,name_en,slug,image_url,display_order,is_active')
        .order('display_order', { ascending: true })
        .order('name_en'),
      'Failed to load categories'
    )
  },

  async createCategory(payload) {
    return done(
      unwrapResult(
        await supabase.from('categories').insert(payload).select().single(),
        'Failed to create category'
      )
    )
  },

  async updateCategory(id, payload) {
    if (!id) throw new Error('Category ID is required')
    return done(
      unwrapResult(
        await supabase.from('categories').update(payload).eq('id', id).select().single(),
        'Failed to update category'
      )
    )
  },

  async deleteCategory(id) {
    return deleteById('categories', id, 'category')
  },

  // ---------- LOCATIONS ----------
  async listLocations() {
    return unwrapResult(
      await supabase.from('locations').select('id,name_ar,name_en,latitude,longitude').order('name_en'),
      'Failed to load locations'
    )
  },

  // ---------- DEALS ----------
  // ---------- DEALS ----------
  async listDeals({ page = 1, pageSize = 50, search = '', status = 'all' } = {}) {
    const { from, to, page: p, pageSize: s } = getPaginationRange(page, pageSize)
    let q = supabase
      .from('deals')
      .select(
        'id,title_ar,title_en,description_ar,description_en,image_url,original_price,sale_price,discount_percent,discount_percentage,deal_type,gender,starts_at,ends_at,is_active,is_featured,created_at,store_id,category_id,location_id,store:stores(id,name_ar,name_en),category:categories(id,name_ar,name_en)',
        { count: 'exact' }
      )
      .order('created_at', { ascending: false })
      .range(from, to)

    if (status === 'active') q = q.eq('is_active', true)
    if (status === 'inactive') q = q.eq('is_active', false)
    if (status === 'featured') q = q.eq('is_featured', true)

    const pattern = buildIlikePattern(search)
    if (pattern) {
      q = q.or(`title_en.ilike.${pattern},title_ar.ilike.${pattern}`)
    }

    return unwrapPagedResult(await q, p, s, 'Failed to load deals')
  },

  async createDeal(payload) {
    return done(
      unwrapResult(
        await supabase.from('deals').insert(payload).select().single(),
        'Failed to create deal'
      )
    )
  },

  async updateDeal(id, payload) {
    if (!id) throw new Error('Deal ID is required')
    return done(
      unwrapResult(
        await supabase.from('deals').update(payload).eq('id', id).select().single(),
        'Failed to update deal'
      )
    )
  },

  async deleteDeal(id) {
    return deleteById('deals', id, 'deal')
  },

  // ---------- PROMOTIONS (optional extension table) ----------
  async listPromotions() {
    const res = await supabase
      .from('promotions')
      .select(
        'id,title_ar,title_en,description_ar,description_en,badge_ar,badge_en,image_url,store_id,is_active,display_order,created_at,store:stores(id,name_ar,name_en)'
      )
      .order('display_order', { ascending: true })
      .order('created_at', { ascending: false })

    if (res.error && isMissingTableError(res.error)) return []
    return unwrapResult(res, 'Failed to load promotions')
  },

  async createPromotion(payload) {
    return done(
      unwrapResult(
        await supabase.from('promotions').insert(payload).select().single(),
        'Failed to create promotion'
      )
    )
  },

  async updatePromotion(id, payload) {
    if (!id) throw new Error('Promotion ID is required')
    return done(
      unwrapResult(
        await supabase.from('promotions').update(payload).eq('id', id).select().single(),
        'Failed to update promotion'
      )
    )
  },

  async deletePromotion(id) {
    return deleteById('promotions', id, 'promotion')
  },

  // ---------- PRODUCTS (optional extension table) ----------
  async listProducts({ page = 1, pageSize = 50, search = '' } = {}) {
    const { from, to, page: p, pageSize: s } = getPaginationRange(page, pageSize)
    let q = supabase
      .from('products')
      .select(
        'id,name_ar,name_en,description_ar,description_en,price,store_id,category_id,is_active,created_at,store:stores(id,name_ar,name_en),category:categories(id,name_ar,name_en),product_images(id,image_url,display_order)',
        { count: 'exact' }
      )
      .order('created_at', { ascending: false })
      .range(from, to)

    const pattern = buildIlikePattern(search)
    if (pattern) {
      q = q.or(`name_en.ilike.${pattern},name_ar.ilike.${pattern}`)
    }

    const result = await q
    if (result.error && isMissingTableError(result.error)) {
      return {
        items: [],
        isEmpty: true,
        page: p,
        pageSize: s,
        totalCount: 0,
        totalPages: 1,
        hasNextPage: false,
        hasPrevPage: false,
      }
    }
    return unwrapPagedResult(result, p, s, 'Failed to load products')
  },

  async createProduct(payload, imageUrls = []) {
    const product = unwrapResult(
      await supabase.from('products').insert(payload).select().single(),
      'Failed to create product'
    )
    const cleanUrls = (imageUrls || []).filter(Boolean)
    if (cleanUrls.length) {
      const rows = cleanUrls.map((image_url, i) => ({
        product_id: product.id,
        image_url,
        display_order: i,
      }))
      unwrapResult(
        await supabase.from('product_images').insert(rows).select('id'),
        'Failed to add product images'
      )
    }
    return done(product)
  },

  async updateProduct(id, payload, imageUrls = null) {
    if (!id) throw new Error('Product ID is required')
    const product = unwrapResult(
      await supabase.from('products').update(payload).eq('id', id).select().single(),
      'Failed to update product'
    )
    if (Array.isArray(imageUrls)) {
      const { error: delErr } = await supabase.from('product_images').delete().eq('product_id', id)
      unwrapResult({ data: null, error: delErr }, 'Failed to clear product images')

      const cleanUrls = imageUrls.filter(Boolean)
      if (cleanUrls.length) {
        const rows = cleanUrls.map((image_url, i) => ({
          product_id: id,
          image_url,
          display_order: i,
        }))
        unwrapResult(
          await supabase.from('product_images').insert(rows).select('id'),
          'Failed to update product images'
        )
      }
    }
    return done(product)
  },

  async deleteProduct(id) {
    if (!id) throw new Error('Product ID is required')
    const { error: imgErr } = await supabase.from('product_images').delete().eq('product_id', id)
    unwrapResult({ data: null, error: imgErr }, 'Failed to clear product images')
    return deleteById('products', id, 'product')
  },
}