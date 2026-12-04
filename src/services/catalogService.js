import { isSupabaseConfigured } from './supabaseClient'
import { markCatalogUpdated } from '../pwa/pwa'
import { dealsService } from './dealsService'
import { storesService } from './storesService'
import { categoriesService } from './categoriesService'
import { locationsService } from './locationsService'
import { deals as mockDeals, promotions as mockPromotions } from '../data/deals'
import { stores as mockStores } from '../data/stores'
import { categories as mockCategories, locations as mockLocations, dealTypes as mockDealTypes } from '../data/categories'

const cache = new Map()
const TTL = 60_000

async function cached(key, fn) {
  const hit = cache.get(key)
  if (hit && hit.expires > Date.now()) return hit.value
  if (hit?.promise) return hit.promise
  const promise = fn().then((value) => {
    cache.set(key, { value, expires: Date.now() + TTL })
    return value
  }).catch((err) => {
    cache.delete(key)
    throw err
  })
  cache.set(key, { promise, expires: Date.now() + TTL })
  return promise
}

export function clearCatalogCache() { cache.clear() }

function mapDeal(row) {
  const store = row.store || {}
  const loc = row.location || store.location || {}
  return {
    id: row.id,
    storeId: row.store_id || store.id,
    categoryId: row.category_id || row.category?.id || null,
    locationId: row.location_id || loc.id || store.location_id || null,
    dealTypeId: row.deal_type || 'discount',
    gender: row.gender || 'all',
    titleEn: row.title_en || '',
    titleAr: row.title_ar || '',
    descriptionEn: row.description_en || '',
    descriptionAr: row.description_ar || '',
    image: row.image_url || '',
    originalPrice: Number(row.original_price || 0),
    price: Number(row.sale_price || 0),
    discountPercent: Number(row.discount_percent || 0),
    isFeatured: Boolean(row.is_featured),
    isActive: row.is_active !== false,
    endsAt: row.ends_at || null,
    createdAt: row.created_at || null,
    title: row.title_en || '',
    oldPrice: Number(row.original_price || 0),
    discount: Number(row.discount_percent || 0),
    featured: Boolean(row.is_featured),
    category: row.category_id || row.category?.slug || null,
    location: row.location_id || loc.id || null,
    dealType: row.deal_type || 'discount',
  }
}

function mapStore(row) {
  const loc = row.location || {}
  const cats = Array.isArray(row.store_categories) ? row.store_categories : []
  const firstCat = cats[0]?.category || null
  return {
    id: row.id,
    nameEn: row.name_en || '',
    nameAr: row.name_ar || '',
    slug: row.slug || row.id,
    descriptionEn: row.description_en || '',
    descriptionAr: row.description_ar || '',
    image: row.logo_url || row.cover_url || '',
    coverImage: row.cover_url || row.logo_url || '',
    phone: row.phone || '',
    whatsapp: row.whatsapp || '',
    addressEn: row.address_en || '',
    addressAr: row.address_ar || '',
    locationId: row.location_id || loc.id || null,
    lat: row.latitude ?? loc.latitude ?? null,
    lng: row.longitude ?? loc.longitude ?? null,
    categoryId: firstCat?.id || row.category_id || null,
    isFeatured: Boolean(row.is_featured),
    isActive: row.status ? row.status === 'active' : true,
    createdAt: row.created_at || null,
    name: row.name_en || '',
    description: row.description_en || '',
    address: row.address_ar || row.address_en || '',
    cover: row.cover_url || row.logo_url || '',
    location: row.location_id || loc.id || null,
    category: firstCat?.id || row.category_id || null,
    featured: Boolean(row.is_featured),
  }
}

function mapPromotion(row) {
  return {
    id: row.id,
    titleEn: row.title_en || '',
    titleAr: row.title_ar || '',
    descriptionEn: row.description_en || '',
    descriptionAr: row.description_ar || '',
    badgeEn: row.badge_en || '',
    badgeAr: row.badge_ar || '',
    image: row.image_url || '',
    storeId: row.store_id || row.store?.id || null,
    isActive: row.is_active !== false,
  }
}

function mapCategory(row) {
  return {
    id: row.id, slug: row.slug || row.id, nameEn: row.name_en || '', nameAr: row.name_ar || '',
    icon: row.slug || 'tag', sortOrder: row.display_order ?? 0, isActive: row.is_active !== false,
  }
}

function mapLocation(row) {
  return { id: row.id, slug: row.id, nameEn: row.name_en || '', nameAr: row.name_ar || '', latitude: row.latitude ?? null, longitude: row.longitude ?? null, isActive: true }
}

async function safe(fn, fallback) {
  if (!isSupabaseConfigured) return fallback
  try {
    const value = await fn()
    markCatalogUpdated()
    try { window.dispatchEvent(new Event('salez:catalog-updated')) } catch { /* ignore */ }
    return value
  } catch (err) {
    console.warn('[SALEZ] Supabase fetch failed, using mock data:', err?.message || err)
    return fallback
  }
}

export const catalogService = {
  async getDeals() {
    const data = await cached('deals', () => safe(async () => {
      const res = await dealsService.getActiveDeals({ pageSize: 100 })
      const items = Array.isArray(res?.items) ? res.items.map(mapDeal) : []
      return items.length ? items : mockDeals
    }, mockDeals))
    return Array.isArray(data) ? data : mockDeals
  },

  async getFeaturedDeals() {
    const data = await cached('featured-deals', () => safe(async () => {
      const rows = await dealsService.getFeaturedDeals(8)
      const items = Array.isArray(rows) ? rows.map(mapDeal) : []
      return items.length ? items : mockDeals.filter((d) => d.isFeatured ?? d.featured).slice(0, 8)
    }, mockDeals.filter((d) => d.isFeatured ?? d.featured).slice(0, 8)))
    return Array.isArray(data) ? data : []
  },

  async getPromotions() {
    const data = await cached('promotions', () => safe(async () => {
      const rows = await dealsService.getPromotions(8)
      const items = Array.isArray(rows) ? rows.map(mapPromotion) : []
      return items.length ? items : mockPromotions
    }, mockPromotions))
    return Array.isArray(data) ? data : mockPromotions
  },

  async getStores() {
    const data = await cached('stores', () => safe(async () => {
      const res = await storesService.getActiveStores({ pageSize: 100 })
      const items = Array.isArray(res?.items) ? res.items.map(mapStore) : []
      return items.length ? items : mockStores
    }, mockStores))
    return Array.isArray(data) ? data : mockStores
  },

  async getStoreById(id) {
    return cached(`store:${id}`, () => safe(async () => {
      const row = await storesService.getStoreById(id)
      if (row) return mapStore(row)
      const bySlug = await storesService.getStoreBySlug(id)
      return bySlug ? mapStore(bySlug) : mockStores.find((s) => s.id === id || s.slug === id) || null
    }, mockStores.find((s) => s.id === id || s.slug === id) || null))
  },

  async getDealsByStore(storeId) {
    const fallback = mockDeals.filter((d) => d.storeId === storeId)
    const data = await cached(`store-deals:${storeId}`, () => safe(async () => {
      const res = await dealsService.getActiveDeals({ storeId, pageSize: 100 })
      const items = Array.isArray(res?.items) ? res.items.map(mapDeal) : []
      return items.length ? items : fallback
    }, fallback))
    return Array.isArray(data) ? data : fallback
  },

  async getCategories() {
    const data = await cached('categories', () => safe(async () => {
      const rows = await categoriesService.getCategories()
      const items = Array.isArray(rows) ? rows.map(mapCategory) : []
      return items.length ? items : mockCategories
    }, mockCategories))
    return Array.isArray(data) ? data : mockCategories
  },

  async getLocations() {
    const data = await cached('locations', () => safe(async () => {
      const rows = await locationsService.getLocations()
      const items = Array.isArray(rows) ? rows.map(mapLocation) : []
      return items.length ? items : mockLocations
    }, mockLocations))
    return Array.isArray(data) ? data : mockLocations
  },

  getDealTypes() {
    return mockDealTypes
  },
}
