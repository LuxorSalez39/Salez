import { useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Search, X } from 'lucide-react'
import { useLocale } from '../../context/LocaleContext'
import { filterStores, parseStoreFilters, sortStores, writeStoreFiltersToParams } from '../../utils/discovery'
import { catalogService } from '../../services/catalogService'
import StoreCard from '../../components/stores/StoreCard/StoreCard'
import EmptyState from '../../components/common/EmptyState/EmptyState'
import SelectMenu from '../../components/ui/SelectMenu/SelectMenu'
import './StoresPage.css'

function useDebounce(value, delay = 300) {
  const [v, setV] = useState(value)
  useEffect(() => { const t = setTimeout(() => setV(value), delay); return () => clearTimeout(t) }, [value, delay])
  return v
}

export default function StoresPage() {
  const { locale, t } = useLocale()
  const [params, setParams] = useSearchParams()
  const filters = useMemo(() => parseStoreFilters(params), [params])
  const [search, setSearch] = useState(filters.q)
  const [prevQ, setPrevQ] = useState(filters.q)
  const debouncedSearch = useDebounce(search)
  const [allStores, setAllStores] = useState([])
  const [allDeals, setAllDeals] = useState([])
  const [categories, setCategories] = useState([])
  const [locations, setLocations] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  if (filters.q !== prevQ) {
    setPrevQ(filters.q)
    setSearch(filters.q)
  }

  const [reloadToken, setReloadToken] = useState(0)
  const retry = () => { setError(null); setLoading(true); setReloadToken((n) => n + 1) }

  useEffect(() => {
    const aliveRef = { current: true }
    ;(async () => {
      try {
        const [sData, dData, cData, lData] = await Promise.all([
          catalogService.getStores(),
          catalogService.getDeals(),
          catalogService.getCategories(),
          catalogService.getLocations(),
        ])
        if (!aliveRef.current) return
        setAllStores(Array.isArray(sData) ? sData : []); setAllDeals(Array.isArray(dData) ? dData : []); setCategories(Array.isArray(cData) ? cData : []); setLocations(Array.isArray(lData) ? lData : [])
        setError(null)
      } catch (err) {
        if (aliveRef.current) setError(err?.message || 'Failed to load stores')
      } finally {
        if (aliveRef.current) setLoading(false)
      }
    })()
    return () => { aliveRef.current = false }
  }, [reloadToken])

  useEffect(() => {
    const nextFilters = { ...filters, q: debouncedSearch.trim() }
    const next = writeStoreFiltersToParams(params, nextFilters)
    if (next.toString() !== params.toString()) setParams(next, { replace: true })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debouncedSearch])

  const setFilter = (key, value) => {
    const nextFilters = { ...filters, [key]: value }
    if (key !== 'q') nextFilters.q = search
    if (key === 'q') setSearch(value)
    setParams(writeStoreFiltersToParams(params, nextFilters), { replace: true })
  }

  const clearAll = () => {
    setSearch('')
    const next = new URLSearchParams(params)
    ;['search','q','category','location','sort'].forEach((k) => next.delete(k))
    setParams(next, { replace: true })
  }

  const lookups = useMemo(() => ({ categories, locations }), [categories, locations])
  const filtered = useMemo(() => sortStores(filterStores(allStores, filters, locale, allDeals, lookups), filters.sort), [allStores, filters, locale, allDeals, lookups])

  const activeChips = []
  if (filters.q) activeChips.push({ key: 'q', label: `${locale === 'ar' ? '???' : 'Search'}: ${filters.q}`, clear: () => setFilter('q', '') })
  const categoryLabel = (id) => {
    if (!id || id === 'all') return t('categories.all')
    const c = categories.find((x) => x.id === id || x.slug === id)
    if (c) return locale === 'ar' ? c.nameAr : c.nameEn
    const translated = t(`categories.${id}`)
    return translated === `categories.${id}` ? String(id) : translated
  }

  if (filters.category !== 'all') activeChips.push({ key: 'category', label: categoryLabel(filters.category), clear: () => setFilter('category', 'all') })
  if (filters.location !== 'all') {
    const loc = locations.find((l) => l.id === filters.location)
    activeChips.push({ key: 'location', label: loc ? (locale === 'ar' ? loc.nameAr : loc.nameEn) : filters.location, clear: () => setFilter('location', 'all') })
  }

  const sortOptions = [
    { value: 'active-deals', label: t('stores.sortActiveDeals') },
    { value: 'name', label: t('stores.sortName') },
  ]

  return (
    <div className="stores-page">
      <div className="container stores-page__header">
        <div>
          <span className="eyebrow">{t('nav.stores')}</span>
          <h1 className="stores-page__title">{t('stores.title')}</h1>
          <p className="stores-page__subtitle">{t('stores.subtitle')}</p>
        </div>
        <div className="stores-page__count"><strong>{filtered.length}</strong> {t('stores.count')}</div>
      </div>

      <div className="container stores-page__toolbar">
        <div className="stores-page__search">
          <Search size={18} className="stores-page__search-icon" />
          <input className="input" type="search" value={search} onChange={(e) => setSearch(e.target.value)} placeholder={t('stores.searchPlaceholder')} aria-label={t('stores.searchPlaceholder')} />
          {search ? <button type="button" className="stores-page__clear" onClick={() => setSearch('')} aria-label={locale === 'ar' ? 'مسح' : 'Clear'}><X size={16} /></button> : null}
        </div>
        <div className="stores-page__toolbar-actions">
          <select className="input select stores-page__select" value={filters.location} onChange={(e) => setFilter('location', e.target.value)} aria-label={t('stores.neighborhood')}>
            <option value="all">{t('stores.neighborhood')}: {t('filters.all')}</option>
            {locations.map((l) => <option key={l.id} value={l.id}>{locale === 'ar' ? l.nameAr : l.nameEn}</option>)}
          </select>
          <SelectMenu className="stores-page__sort" value={filters.sort} options={sortOptions} onChange={(value) => setFilter('sort', value)} ariaLabel={t('stores.sortBy')} />
        </div>
      </div>

      <div className="container stores-page__cats">
        <button type="button" className={`chip${filters.category === 'all' ? ' chip--active' : ''}`} onClick={() => setFilter('category', 'all')}>{t('categories.all')}</button>
        {categories.map((c) => (
          <button key={c.id} type="button" className={`chip${filters.category === c.id ? ' chip--active' : ''}`} onClick={() => setFilter('category', c.id)}>{locale === 'ar' ? c.nameAr : c.nameEn}</button>
        ))}
      </div>

      {activeChips.length > 0 ? (
        <div className="container stores-page__active-filters">
          <div className="stores-page__active-filters-list">
            {activeChips.map((chip) => (
              <button key={chip.key} type="button" className="active-filter-chip" onClick={chip.clear}>
                <span>{chip.label}</span><X size={14} aria-hidden="true" />
              </button>
            ))}
          </div>
          <button type="button" className="explore-page__clear-all" onClick={clearAll}>{t('explore.clearFilters')}</button>
        </div>
      ) : null}

      <div className="container">
        {error ? (
          <EmptyState title={locale === 'ar' ? '???? ????? ???????' : 'Could not load stores'} text={locale === 'ar' ? '???? ?? ??????? ?? ???? ??? ????.' : 'Check your connection and try again.'} actionLabel={locale === 'ar' ? '????? ????????' : 'Try again'} onAction={retry} />
        ) : loading ? (
          <div className="stores-page__grid">{Array.from({ length: 6 }).map((_, i) => <div key={i} className="store-card skeleton" style={{minHeight:220}} />)}</div>
        ) : filtered.length ? (
          <div className="stores-page__grid">
            {filtered.map((s) => (
              <StoreCard
                key={s.id}
                image={s.image}
                name={locale === 'ar' ? s.nameAr : s.nameEn}
                category={categoryLabel(s.categoryId || s.category)}
                location={locale === 'ar' ? s.addressAr || s.address : s.addressEn}
                dealsCount={s.activeDealsCount}
                featured={s.isFeatured}
                to={`/stores/${s.id}`}
              />
            ))}
          </div>
        ) : (
          <EmptyState title={t('stores.noResults')} text={t('stores.noResultsText')} actionLabel={t('explore.clearFilters')} onAction={clearAll} />
        )}
      </div>
    </div>
  )
}
