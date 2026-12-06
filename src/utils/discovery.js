export const DEAL_SORT_OPTIONS = ['newest', 'discount', 'price-low', 'price-high', 'ending']
export const STORE_SORT_OPTIONS = ['active-deals', 'name']

export function normalizeText(value = '') {
  return String(value)
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[\u064B-\u065F\u0670]/g, '')
    .replace(/[إأآا]/g, 'ا')
    .replace(/ى/g, 'ي')
    .replace(/ة/g, 'ه')
    .replace(/ؤ/g, 'و')
    .replace(/ئ/g, 'ي')
    .replace(/ء/g, '')
    .replace(/\s+/g, ' ')
    .trim()
}

/** Finds a category by its id (UUID) or its slug (women, cosmetics, kids). */
export function findCategory(cats = [], idOrSlug) {
  if (!idOrSlug) return null
  return cats.find((c) => c.id === idOrSlug || c.slug === idOrSlug) || null
}

/**
 * True when a deal/store category matches the wanted filter value.
 * `wanted` may be a UUID, a slug, 'clothing' (women + kids) or 'all'.
 */
export function categoryMatches(itemCategoryId, wanted, cats = []) {
  if (!wanted || wanted === 'all') return true
  if (wanted === 'clothing') {
    const slug = findCategory(cats, itemCategoryId)?.slug || itemCategoryId
    return ['women', 'kids'].includes(slug)
  }
  const target = findCategory(cats, wanted)
  if (target) return itemCategoryId === target.id || itemCategoryId === target.slug
  return itemCategoryId === wanted
}

function includesQuery(haystack, query) {
  if (!query) return true
  return normalizeText(haystack).includes(query)
}

function getCategoryName(id, locale, cats = []) {
  const category = findCategory(cats, id)
  if (!category) return ''
  return locale === 'ar' ? category.nameAr : category.nameEn
}

function getDealTypeName(id, locale, types = []) {
  const type = types.find((item) => item.id === id)
  if (!type) return ''
  return locale === 'ar' ? type.nameAr : type.nameEn
}

function getLocationName(id, locale, locs = []) {
  const location = locs.find((item) => item.id === id)
  if (!location) return ''
  return locale === 'ar' ? location.nameAr : location.nameEn
}

export function getStoreActiveDealsCount(storeId, allDeals = []) {
  return allDeals.filter((deal) => deal.storeId === storeId && deal.isActive !== false).length
}

export function enrichDeal(deal, locale = 'en', allStores = []) {
  const store = allStores.find((s) => s.id === deal.storeId)
  const originalPrice = deal.originalPrice ?? deal.oldPrice ?? 0
  const discountPercent = deal.discountPercent ?? deal.discount ?? 0
  return {
    ...deal,
    title: locale === 'ar' ? deal.titleAr : deal.titleEn || deal.title,
    titleEn: deal.titleEn || deal.title || '',
    titleAr: deal.titleAr || '',
    storeName: locale === 'ar' ? (store?.nameAr || '') : (store?.nameEn || store?.name || ''),
    storeNameEn: store?.nameEn || store?.name || '',
    storeNameAr: store?.nameAr || '',
    brand: deal.brand || store?.brand || '',
    categoryId: deal.categoryId || deal.category,
    locationId: deal.locationId || deal.location || store?.locationId || store?.location,
    dealTypeId: deal.dealTypeId || deal.dealType,
    originalPrice,
    discountPercent,
    isFeatured: deal.isFeatured ?? deal.featured ?? false,
    isEndingSoon: deal.isEndingSoon ?? deal.endingSoon ?? false,
    isActive: deal.isActive !== false,
    createdAt: deal.createdAt || '1970-01-01',
    endsAt: deal.endsAt || null,
  }
}

export function parseDealFilters(params) {
  const get = (key, fallback = 'all') => params.get(key) || fallback
  const minPrice = params.get('minPrice') ?? params.get('min') ?? ''
  const maxPrice = params.get('maxPrice') ?? params.get('max') ?? ''
  const minDiscount = params.get('minDiscount') ?? params.get('discount') ?? 'all'
  return {
    q: (params.get('search') || params.get('q') || '').trim(),
    category: get('category'),
    gender: get('gender'),
    minPrice,
    maxPrice,
    minDiscount,
    dealType: get('dealType', get('type')),
    store: get('store'),
    location: get('location'),
    sort: get('sort', 'newest'),
  }
}

export function countActiveDealFilters(filters) {
  let count = 0
  if (filters.q) count += 1
  if (filters.category !== 'all') count += 1
  if (filters.gender !== 'all') count += 1
  if (filters.minPrice) count += 1
  if (filters.maxPrice) count += 1
  if (filters.minDiscount !== 'all') count += 1
  if (filters.dealType !== 'all') count += 1
  if (filters.store !== 'all') count += 1
  if (filters.location !== 'all') count += 1
  return count
}

function matchesCategory(deal, category, cats = []) {
  return categoryMatches(deal.categoryId, category, cats)
}

function matchesMinDiscount(deal, minDiscount) {
  if (!minDiscount || minDiscount === 'all') return true
  return Number(deal.discountPercent || 0) >= Number(minDiscount)
}

export function filterDeals(allDeals = [], filters, locale = 'en', allStores = [], lookups = {}) {
  const q = normalizeText(filters.q)
  const cats = lookups.categories || []
  const types = lookups.dealTypes || []
  return allDeals
    .filter((deal) => deal.isActive !== false)
    .map((deal) => enrichDeal(deal, locale, allStores))
    .filter((deal) => {
      if (q) {
        const haystacks = [
          deal.titleEn, deal.titleAr, deal.storeNameEn, deal.storeNameAr, deal.brand,
          getCategoryName(deal.categoryId, 'en', cats), getCategoryName(deal.categoryId, 'ar', cats),
          getDealTypeName(deal.dealTypeId, 'en', types), getDealTypeName(deal.dealTypeId, 'ar', types),
        ]
        if (!haystacks.some((value) => includesQuery(value, q))) return false
      }
      if (!matchesCategory(deal, filters.category, cats)) return false
      if (filters.gender && filters.gender !== 'all' && deal.gender !== filters.gender) return false
      if (filters.minPrice && Number(deal.price) < Number(filters.minPrice)) return false
      if (filters.maxPrice && Number(deal.price) > Number(filters.maxPrice)) return false
      if (!matchesMinDiscount(deal, filters.minDiscount)) return false
      if (filters.dealType && filters.dealType !== 'all' && deal.dealTypeId !== filters.dealType) return false
      if (filters.store && filters.store !== 'all' && deal.storeId !== filters.store) return false
      if (filters.location && filters.location !== 'all' && deal.locationId !== filters.location) return false
      return true
    })
}

export function sortDeals(items, sort = 'newest') {
  const list = [...items]
  if (sort === 'discount') return list.sort((a, b) => (b.discountPercent || 0) - (a.discountPercent || 0))
  if (sort === 'price-low') return list.sort((a, b) => (a.price || 0) - (b.price || 0))
  if (sort === 'price-high') return list.sort((a, b) => (b.price || 0) - (a.price || 0))
  if (sort === 'ending') {
    return list.sort((a, b) => {
      const aEnd = a.endsAt ? new Date(a.endsAt).getTime() : (a.isEndingSoon ? 1 : Number.MAX_SAFE_INTEGER)
      const bEnd = b.endsAt ? new Date(b.endsAt).getTime() : (b.isEndingSoon ? 1 : Number.MAX_SAFE_INTEGER)
      if (aEnd !== bEnd) return aEnd - bEnd
      return new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime()
    })
  }
  return list.sort((a, b) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime())
}

export function parseStoreFilters(params) {
  return {
    q: (params.get('search') || params.get('q') || '').trim(),
    category: params.get('category') || 'all',
    location: params.get('location') || 'all',
    sort: params.get('sort') || 'active-deals',
  }
}

export function countActiveStoreFilters(filters) {
  let count = 0
  if (filters.q) count += 1
  if (filters.category !== 'all') count += 1
  if (filters.location !== 'all') count += 1
  return count
}

export function filterStores(allStores = [], filters, locale = 'en', allDeals = [], lookups = {}) {
  const q = normalizeText(filters.q)
  const cats = lookups.categories || []
  const locs = lookups.locations || []
  return allStores
    .filter((store) => store.isActive !== false)
    .map((store) => ({
      ...store,
      name: locale === 'ar' ? store.nameAr : store.nameEn || store.name,
      nameEn: store.nameEn || store.name || '',
      nameAr: store.nameAr || '',
      categoryId: store.categoryId || store.category,
      locationId: store.locationId || store.location,
      address: locale === 'ar' ? (store.addressAr || store.address) : store.addressEn,
      addressEn: store.addressEn || '',
      addressAr: store.addressAr || store.address || '',
      activeDealsCount: getStoreActiveDealsCount(store.id, allDeals),
      isFeatured: store.isFeatured ?? store.featured ?? false,
    }))
    .filter((store) => {
      if (q) {
        const haystacks = [
          store.nameEn, store.nameAr, store.brand || '',
          getCategoryName(store.categoryId, 'en', cats), getCategoryName(store.categoryId, 'ar', cats),
          getLocationName(store.locationId, 'en', locs), getLocationName(store.locationId, 'ar', locs),
        ]
        if (!haystacks.some((value) => includesQuery(value, q))) return false
      }
      if (!categoryMatches(store.categoryId, filters.category, cats)) return false
      if (filters.location && filters.location !== 'all' && store.locationId !== filters.location) return false
      return true
    })
}

export function sortStores(items, sort = 'active-deals') {
  const list = [...items]
  if (sort === 'name') return list.sort((a, b) => (a.nameEn || '').localeCompare(b.nameEn || ''))
  return list.sort((a, b) => (b.activeDealsCount || 0) - (a.activeDealsCount || 0) || (a.nameEn || '').localeCompare(b.nameEn || ''))
}

export function writeDealFiltersToParams(currentParams, filters) {
  const next = new URLSearchParams(currentParams)
  const setOrDelete = (key, value, fallback = 'all') => {
    if (value === undefined || value === null || value === '' || value === fallback) next.delete(key)
    else next.set(key, value)
  }
  setOrDelete('search', filters.q?.trim(), '')
  next.delete('q')
  setOrDelete('category', filters.category)
  setOrDelete('gender', filters.gender)
  setOrDelete('minPrice', filters.minPrice, '')
  setOrDelete('maxPrice', filters.maxPrice, '')
  next.delete('min'); next.delete('max')
  setOrDelete('minDiscount', filters.minDiscount)
  next.delete('discount')
  setOrDelete('dealType', filters.dealType)
  next.delete('type')
  setOrDelete('store', filters.store)
  setOrDelete('location', filters.location)
  setOrDelete('sort', filters.sort, 'newest')
  return next
}

export function writeStoreFiltersToParams(currentParams, filters) {
  const next = new URLSearchParams(currentParams)
  const setOrDelete = (key, value, fallback = 'all') => {
    if (value === undefined || value === null || value === '' || value === fallback) next.delete(key)
    else next.set(key, value)
  }
  setOrDelete('search', filters.q?.trim(), '')
  next.delete('q')
  setOrDelete('category', filters.category)
  setOrDelete('location', filters.location)
  setOrDelete('sort', filters.sort, 'active-deals')
  return next
}