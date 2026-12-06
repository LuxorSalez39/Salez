import { useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { SlidersHorizontal, X, Search } from 'lucide-react'
import { useLocale } from '../../context/LocaleContext'
import { catalogService } from '../../services/catalogService'
import {
  countActiveDealFilters,
  filterDeals,
  parseDealFilters,
  sortDeals,
  writeDealFiltersToParams,
} from '../../utils/discovery'
import DealGrid from '../../components/deals/DealGrid/DealGrid'
import EmptyState from '../../components/common/EmptyState/EmptyState'
import Button from '../../components/ui/Button/Button'
import SelectMenu from '../../components/ui/SelectMenu/SelectMenu'
import './ExplorePage.css'

const DISCOUNT_OPTIONS = ['10', '20', '30', '50']
const CATEGORY_OPTIONS = ['all', 'clothing', 'cosmetics']

function useDebounce(value, delay = 300) {
  const [v, setV] = useState(value)
  useEffect(() => { const t = setTimeout(() => setV(value), delay); return () => clearTimeout(t) }, [value, delay])
  return v
}

function FiltersPanel({ filters, setFilter, clearAll, activeCount, locale, t, mobile = false, dealTypes = [], allStores = [], locations = [] }) {
  return (
    <div className={`explore-filters${mobile ? ' explore-filters--mobile' : ''}`}>
      <div className="explore-filters__group">
        <label className="explore-filters__label">{t('filters.gender')}</label>
        <div className="explore-filters__chips">
          {['all', 'men', 'women', 'kids'].map((v) => (
            <button key={v} type="button" className={`chip${filters.gender === v ? ' chip--active' : ''}`} onClick={() => setFilter('gender', v)}>
              {v === 'all' ? t('filters.all') : v === 'clothing' ? t('filters.clothing') : t(`categories.${v}`)}
            </button>
          ))}
        </div>
      </div>

      <div className="explore-filters__group">
        <label className="explore-filters__label">{t('filters.category')}</label>
        <div className="explore-filters__chips">
          {CATEGORY_OPTIONS.map((v) => (
            <button key={v} type="button" className={`chip${filters.category === v ? ' chip--active' : ''}`} onClick={() => setFilter('category', v)}>
              {v === 'all' ? t('filters.all') : v === 'clothing' ? t('filters.clothing') : t('categories.shoes')}
            </button>
          ))}
        </div>
      </div>

      <div className="explore-filters__group">
        <label className="explore-filters__label">{t('filters.discount')}</label>
        <div className="explore-filters__chips">
          {['all', ...DISCOUNT_OPTIONS].map((v) => (
            <button key={v} type="button" className={`chip${filters.minDiscount === v ? ' chip--active' : ''}`} onClick={() => setFilter('minDiscount', v)}>
              {v === 'all' ? t('filters.all') : `${v}%+`}
            </button>
          ))}
        </div>
      </div>

      <div className="explore-filters__group">
        <label className="explore-filters__label">{t('filters.price')}</label>
        <div className="explore-filters__price">
          <input className="input" type="number" min="0" placeholder={t('filters.min')} value={filters.minPrice} onChange={(e) => setFilter('minPrice', e.target.value)} aria-label={t('filters.min')} />
          <input className="input" type="number" min="0" placeholder={t('filters.max')} value={filters.maxPrice} onChange={(e) => setFilter('maxPrice', e.target.value)} aria-label={t('filters.max')} />
        </div>
      </div>

      <div className="explore-filters__group">
        <label className="explore-filters__label">{t('filters.dealType')}</label>
        <div className="explore-filters__chips">
          <button type="button" className={`chip${filters.dealType === 'all' ? ' chip--active' : ''}`} onClick={() => setFilter('dealType', 'all')}>{t('filters.all')}</button>
          {dealTypes.filter((dt) => ['discount', 'bundle', 'bogo', 'clearance'].includes(dt.id)).map((dt) => (
            <button key={dt.id} type="button" className={`chip${filters.dealType === dt.id ? ' chip--active' : ''}`} onClick={() => setFilter('dealType', dt.id)}>
              {locale === 'ar' ? dt.nameAr : dt.nameEn}
            </button>
          ))}
        </div>
      </div>

      <div className="explore-filters__group">
        <label className="explore-filters__label" htmlFor={`store-filter-${mobile}`}>{t('filters.store')}</label>
        <select id={`store-filter-${mobile}`} className="input select" value={filters.store} onChange={(e) => setFilter('store', e.target.value)}>
          <option value="all">{t('filters.all')}</option>
          {allStores.map((s) => <option key={s.id} value={s.id}>{locale === 'ar' ? s.nameAr : s.nameEn || s.name}</option>)}
        </select>
      </div>

      <div className="explore-filters__group">
        <label className="explore-filters__label" htmlFor={`loc-filter-${mobile}`}>{t('filters.location')}</label>
        <select id={`loc-filter-${mobile}`} className="input select" value={filters.location} onChange={(e) => setFilter('location', e.target.value)}>
          <option value="all">{t('filters.all')}</option>
          {locations.map((l) => <option key={l.id} value={l.id}>{locale === 'ar' ? l.nameAr : l.nameEn}</option>)}
        </select>
      </div>

      {activeCount > 0 ? <Button variant="text" onClick={clearAll}>{t('explore.clearFilters')}</Button> : null}
    </div>
  )
}

export default function ExplorePage() {
  const { locale, t, formatPrice } = useLocale()
  const [params, setParams] = useSearchParams()
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [allDeals, setAllDeals] = useState([])
  const [allStores, setAllStores] = useState([])
  const [categories, setCategories] = useState([])
  const [locations, setLocations] = useState([])
  const [dealTypes, setDealTypes] = useState([])
  const [visibleCount, setVisibleCount] = useState(12)

  const filters = useMemo(() => parseDealFilters(params), [params])
  const [search, setSearch] = useState(filters.q)
  const [prevQ, setPrevQ] = useState(filters.q)
  const debouncedSearch = useDebounce(search)

  if (filters.q !== prevQ) {
    setPrevQ(filters.q)
    setSearch(filters.q)
  }

  const [reloadToken, setReloadToken] = useState(0)
  const retry = () => { setError(null); setLoading(true); setReloadToken((n) => n + 1) }

  useEffect(() => {
    const aliveRef = { current: true }
      ; (async () => {
        try {
          const [d, s, c, l] = await Promise.all([
            catalogService.getDeals(),
            catalogService.getStores(),
            catalogService.getCategories(),
            catalogService.getLocations(),
          ])
          if (!aliveRef.current) return
          setAllDeals(Array.isArray(d) ? d : []); setAllStores(Array.isArray(s) ? s : []); setCategories(Array.isArray(c) ? c : []); setLocations(Array.isArray(l) ? l : []); setDealTypes(catalogService.getDealTypes() || [])
          setError(null)
        } catch (err) {
          if (aliveRef.current) setError(err?.message || 'Failed to load deals')
        } finally {
          if (aliveRef.current) setLoading(false)
        }
      })()
    return () => { aliveRef.current = false }
  }, [reloadToken])

  useEffect(() => {
    const nextFilters = { ...filters, q: debouncedSearch.trim() }
    const next = writeDealFiltersToParams(params, nextFilters)
    if (next.toString() !== params.toString()) setParams(next, { replace: true })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debouncedSearch])

  const setFilter = (key, value) => {
    const nextFilters = { ...filters, [key]: value }
    if (key !== 'q') nextFilters.q = search
    if (key === 'q') setSearch(value)
    setVisibleCount(12)
    const next = writeDealFiltersToParams(params, nextFilters)
    setParams(next, { replace: true })
  }

  const clearAll = () => {
    setSearch('')
    setVisibleCount(12)
    const next = new URLSearchParams(params)
      ;['search', 'q', 'category', 'gender', 'minPrice', 'maxPrice', 'minDiscount', 'discount', 'dealType', 'type', 'store', 'location', 'min', 'max', 'sort'].forEach((k) => next.delete(k))
    setParams(next, { replace: true })
  }

  const activeCount = countActiveDealFilters(filters)
  const lookups = useMemo(() => ({ categories, dealTypes, locations }), [categories, dealTypes, locations])
  const filtered = useMemo(() => sortDeals(filterDeals(allDeals, filters, locale, allStores, lookups), filters.sort), [allDeals, filters, locale, allStores, lookups])
  const mapped = filtered.map((d) => ({
    id: d.id,
    image: d.image,
    title: locale === 'ar' ? d.titleAr : d.titleEn,
    store: d.storeName,
    location: getLocationName(d.locationId, locale),
    price: formatPrice(d.price),
    oldPrice: formatPrice(d.originalPrice),
    savings: formatPrice(d.originalPrice - d.price),
    discount: d.discountPercent,
    featured: d.isFeatured,
    dealType: getDealTypeName(d.dealTypeId, locale),
    to: `/stores/${d.storeId}`,
  }))

  function getLocationName(id, locLocale) {
    const loc = locations.find((l) => l.id === id)
    return loc ? (locLocale === 'ar' ? loc.nameAr : loc.nameEn) : ''
  }
  function getDealTypeName(id, locLocale) {
    const type = dealTypes.find((dt) => dt.id === id)
    return type ? (locLocale === 'ar' ? type.nameAr : type.nameEn) : ''
  }

  const activeChips = []
  if (filters.q) activeChips.push({ key: 'q', label: `${locale === 'ar' ? '???' : 'Search'}: ${filters.q}`, clear: () => setFilter('q', '') })
  const categoryLabel = (id) => {
    if (!id || id === 'all') return t('categories.all')
    const c = categories.find((x) => x.id === id || x.slug === id)
    if (c) return locale === 'ar' ? c.nameAr : c.nameEn
    if (id === 'clothing') return t('filters.clothing')
    const tr = t(`categories.${id}`)
    return tr === `categories.${id}` ? String(id) : tr
  }
  if (filters.category !== 'all') activeChips.push({ key: 'category', label: categoryLabel(filters.category), clear: () => setFilter('category', 'all') })
  if (filters.gender !== 'all') activeChips.push({ key: 'gender', label: t(`categories.${filters.gender}`), clear: () => setFilter('gender', 'all') })
  if (filters.minDiscount !== 'all') activeChips.push({ key: 'minDiscount', label: `${filters.minDiscount}%+`, clear: () => setFilter('minDiscount', 'all') })
  if (filters.minPrice) activeChips.push({ key: 'minPrice', label: `${t('filters.min')}: ${filters.minPrice}`, clear: () => setFilter('minPrice', '') })
  if (filters.maxPrice) activeChips.push({ key: 'maxPrice', label: `${t('filters.max')}: ${filters.maxPrice}`, clear: () => setFilter('maxPrice', '') })
  if (filters.dealType !== 'all') activeChips.push({ key: 'dealType', label: getDealTypeName(filters.dealType, locale), clear: () => setFilter('dealType', 'all') })
  if (filters.store !== 'all') activeChips.push({ key: 'store', label: allStores.find((s) => s.id === filters.store)?.[locale === 'ar' ? 'nameAr' : 'nameEn'] || filters.store, clear: () => setFilter('store', 'all') })
  if (filters.location !== 'all') activeChips.push({ key: 'location', label: getLocationName(filters.location, locale), clear: () => setFilter('location', 'all') })

  const sortOptions = [
    { value: 'newest', label: t('explore.sortNewest') },
    { value: 'discount', label: t('explore.sortDiscount') },
    { value: 'price-low', label: t('explore.sortPriceLow') },
    { value: 'price-high', label: t('explore.sortPriceHigh') },
    { value: 'ending', label: t('explore.sortEnding') },
  ]

  return (
    <div className="explore-page">
      <div className="container explore-page__header">
        <div>
          <span className="eyebrow">{t('nav.explore')}</span>
          <h1 className="explore-page__title">{t('explore.title')}</h1>
          <p className="explore-page__subtitle">{t('explore.subtitle')}</p>
        </div>
        <div className="explore-page__count"><strong>{filtered.length}</strong> {t('explore.count')}</div>
      </div>

      <div className="container explore-page__toolbar">
        <div className="explore-page__search">
          <Search size={18} className="explore-page__search-icon" />
          <input className="input" type="search" value={search} onChange={(e) => setSearch(e.target.value)} placeholder={t('explore.searchPlaceholder')} aria-label={t('explore.searchPlaceholder')} />
          {search ? <button type="button" className="explore-page__clear" onClick={() => setSearch('')} aria-label={locale === 'ar' ? 'Ù…Ø³Ø­' : 'Clear'}><X size={16} /></button> : null}
        </div>
        <div className="explore-page__toolbar-actions">
          <button type="button" className="explore-page__filter-btn button button--secondary button--small" onClick={() => setDrawerOpen(true)}>
            <SlidersHorizontal size={16} /> {t('explore.filters')} {activeCount > 0 ? <span className="explore-page__filter-count">{activeCount}</span> : null}
          </button>
          <SelectMenu className="explore-page__sort" value={filters.sort} options={sortOptions} onChange={(value) => setFilter('sort', value)} ariaLabel={t('explore.sort')} />
        </div>
      </div>

      <div className="container explore-page__categories">
        <button type="button" className={`chip${filters.category === 'all' ? ' chip--active' : ''}`} onClick={() => setFilter('category', 'all')}>{t('categories.all')}</button>
        {categories.map((c) => (
          <button key={c.id} type="button" className={`chip${filters.category === c.id ? ' chip--active' : ''}`} onClick={() => setFilter('category', c.id)}>{locale === 'ar' ? c.nameAr : c.nameEn}</button>
        ))}
      </div>

      {activeChips.length > 0 ? (
        <div className="container explore-page__active-filters" aria-label={t('explore.activeFilters')}>
          <div className="explore-page__active-filters-list">
            {activeChips.map((chip) => (
              <button key={chip.key} type="button" className="active-filter-chip" onClick={chip.clear}>
                <span>{chip.label}</span><X size={14} aria-hidden="true" />
              </button>
            ))}
          </div>
          <button type="button" className="explore-page__clear-all" onClick={clearAll}>{t('explore.clearFilters')}</button>
        </div>
      ) : null}

      <div className="container explore-page__body">
        <aside className="explore-page__sidebar">
          <FiltersPanel filters={filters} setFilter={setFilter} clearAll={clearAll} activeCount={activeCount} locale={locale} t={t} dealTypes={dealTypes} allStores={allStores} locations={locations} />
        </aside>
        <div className="explore-page__results">
          {error ? (
            <EmptyState title={locale === 'ar' ? '???? ????? ??????' : 'Could not load deals'} text={locale === 'ar' ? '???? ?? ??????? ?? ???? ??? ????.' : 'Check your connection and try again.'} actionLabel={locale === 'ar' ? '????? ????????' : 'Try again'} onAction={retry} />
          ) : loading ? <DealGrid loading skeletonCount={8} /> : mapped.length ? (
            <>
              <DealGrid deals={mapped.slice(0, visibleCount)} />
              {mapped.length > visibleCount ? (
                <div style={{ display: 'flex', justifyContent: 'center', marginTop: 'var(--space-8)' }}>
                  <Button variant="secondary" onClick={() => setVisibleCount((n) => n + 12)}>
                    {locale === 'ar' ? '??? ??????' : 'Load more'} ({Math.min(visibleCount, mapped.length)}/{mapped.length})
                  </Button>
                </div>
              ) : null}
            </>
          ) : (
            <EmptyState title={t('explore.noResults')} text={t('explore.noResultsText')} actionLabel={t('explore.clearFilters')} onAction={clearAll} />
          )}
        </div>
      </div>

      {drawerOpen ? (
        <div className="explore-drawer" role="dialog" aria-modal="true" aria-label={t('explore.filters')}>
          <div className="explore-drawer__backdrop" onClick={() => setDrawerOpen(false)} />
          <div className="explore-drawer__panel">
            <div className="explore-drawer__header">
              <h2>{t('explore.filters')}</h2>
              <button type="button" className="explore-drawer__close" onClick={() => setDrawerOpen(false)} aria-label={locale === 'ar' ? 'Ø¥ØºÙ„Ø§Ù‚' : 'Close'}><X size={20} /></button>
            </div>
            <div className="explore-drawer__content">
              <FiltersPanel mobile filters={filters} setFilter={setFilter} clearAll={clearAll} activeCount={activeCount} locale={locale} t={t} dealTypes={dealTypes} allStores={allStores} locations={locations} />
            </div>
            <div className="explore-drawer__footer">
              <Button block onClick={() => setDrawerOpen(false)}>{t('filters.apply')}</Button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  )
}

