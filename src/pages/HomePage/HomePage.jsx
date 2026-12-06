import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ChevronLeft, ChevronRight, Search, SlidersHorizontal, X } from 'lucide-react'
import { useLocale } from '../../context/LocaleContext'
import { catalogService } from '../../services/catalogService'
import Button from '../../components/ui/Button/Button'
import DealGrid from '../../components/deals/DealGrid/DealGrid'
import StoreCard from '../../components/stores/StoreCard/StoreCard'
import SectionHeading from '../../components/common/SectionHeading/SectionHeading'
import WhatsAppShareButton from '../../components/common/WhatsAppShareButton/WhatsAppShareButton'
import EmptyState from '../../components/common/EmptyState/EmptyState'
import './HomePage.css'

const PILLS = ['all', 'women', 'kids', 'cosmatics']

function HeroCarousel({ promotions = [], stores = [] }) {
  const { locale } = useLocale()
  const trackRef = useRef(null)
  const [active, setActive] = useState(0)
  const [paused, setPaused] = useState(false)
  const [interact, setInteract] = useState(0)
  const reduced = typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches

  const scrollToSlide = useCallback((i, behavior) => {
    const el = trackRef.current
    const slide = el?.children[i]
    if (!el || !slide) return
    const y = window.scrollY
    const tr = el.getBoundingClientRect()
    const sr = slide.getBoundingClientRect()
    const left = el.scrollLeft + (sr.left - tr.left)
    const prevSnap = el.style.scrollSnapType
    el.style.scrollSnapType = 'none'
    const lock = () => window.scrollTo({ top: y })
    window.addEventListener('scroll', lock, { passive: true })
    let done = false
    const restore = () => {
      if (done) return
      done = true
      el.style.scrollSnapType = prevSnap
      window.removeEventListener('scroll', lock)
      window.scrollTo({ top: y })
    }
    el.scrollTo({ left, behavior })
    if (behavior === 'auto') { restore(); return }
    el.addEventListener('scrollend', restore, { once: true })
    setTimeout(restore, 500)
  }, [])

  const scrollTo = useCallback((i) => {
    scrollToSlide(i, reduced ? 'auto' : 'smooth')
    setActive(i)
    setInteract((n) => n + 1)
  }, [reduced, scrollToSlide])

  const updateActive = useCallback(() => {
    const el = trackRef.current
    if (!el) return
    const center = el.scrollLeft + el.clientWidth / 2
    let closest = 0, min = Infinity
    ;[...el.children].forEach((child, i) => {
      const d = Math.abs(child.offsetLeft + child.offsetWidth / 2 - center)
      if (d < min) { min = d; closest = i }
    })
    setActive(closest)
  }, [])

  useEffect(() => {
    const el = trackRef.current
    if (!el) return
    el.addEventListener('scroll', updateActive, { passive: true })
    return () => el.removeEventListener('scroll', updateActive)
  }, [updateActive])

  useEffect(() => {
    if (reduced || paused || promotions.length < 2) return undefined
    const id = setInterval(() => {
      setActive((prev) => {
        const next = (prev + 1) % promotions.length
        scrollToSlide(next, 'smooth')
        return next
      })
    }, 4500)
    return () => clearInterval(id)
  }, [paused, reduced, interact, scrollToSlide, promotions.length])

  const Prev = locale === 'ar' ? ChevronRight : ChevronLeft
  const Next = locale === 'ar' ? ChevronLeft : ChevronRight

  return (
    <section className="home-carousel" aria-roledescription="carousel" aria-label={locale === 'ar' ? '???? ???????' : 'Promotional carousel'} onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}>
      <div className="container">
        <div className="home-carousel__shell">
          <div className="home-carousel__track" ref={trackRef}>
            {promotions.map((promo, i) => {
              const store = stores.find((s) => s.id === promo.storeId)
              return (
                <article className="home-carousel__slide" key={promo.id} aria-roledescription="slide" aria-label={`${i + 1} / ${promotions.length}`}>
                  <img className="home-carousel__image" src={promo.image} alt="" loading={i === 0 ? 'eager' : 'lazy'} />
                  <div className="home-carousel__overlay" />
                  <WhatsAppShareButton
                    variant="slide"
                    text={locale === 'ar'
                      ? `${promo.badgeAr} — ${promo.titleAr}. ${promo.descriptionAr}${store ? ` (${store.nameAr})` : ''}`
                      : `${promo.badgeEn} — ${promo.titleEn}. ${promo.descriptionEn}${store ? ` (${store.name})` : ''}`}
                    url={`/stores/${promo.storeId}`}
                    label={locale === 'ar' ? 'شارك العرض على واتساب' : 'Share this offer on WhatsApp'}
                  />
                  <div className="home-carousel__content">
                    <span className="home-carousel__label">{locale === 'ar' ? promo.badgeAr : promo.badgeEn}</span>
                    <h2 className="home-carousel__title">{locale === 'ar' ? promo.titleAr : promo.titleEn}</h2>
                    <p className="home-carousel__desc">{locale === 'ar' ? promo.descriptionAr : promo.descriptionEn}</p>
                    <div className="home-carousel__meta">
                      {store ? <span className="home-carousel__store" dir="auto">{locale === 'ar' ? store.nameAr : store.name}</span> : null}
                    </div>
                    <Button as={Link} to="/explore" variant="primary" size="large" className="home-carousel__cta">{locale === 'ar' ? '????? ?????' : 'Explore offer'}</Button>
                  </div>
                </article>
              )
            })}
          </div>
          <button type="button" className="home-carousel__nav home-carousel__nav--prev" onClick={() => scrollTo((active - 1 + promotions.length) % promotions.length)} aria-label={locale === 'ar' ? '??????' : 'Previous'}><Prev size={20} /></button>
          <button type="button" className="home-carousel__nav home-carousel__nav--next" onClick={() => scrollTo((active + 1) % promotions.length)} aria-label={locale === 'ar' ? '??????' : 'Next'}><Next size={20} /></button>
          <div className="home-carousel__pagination" role="tablist" aria-label={locale === 'ar' ? '????? ?????' : 'Carousel pagination'}>
            {promotions.map((p, i) => (
              <button key={p.id} type="button" role="tab" aria-selected={i === active} className={`home-carousel__dot${i === active ? ' home-carousel__dot--active' : ''}`} onClick={() => scrollTo(i)} aria-label={`${locale === 'ar' ? '?????' : 'Slide'} ${i + 1}`} />
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}

export default function HomePage() {
  const { locale, t, formatPrice } = useLocale()
  const navigate = useNavigate()
  const [q, setQ] = useState('')
  const [category, setCategory] = useState('all')
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [filters, setFilters] = useState({ gender: 'all', min: '', max: '', discount: 'all', type: 'all' })
  const [deals, setDeals] = useState([])
  const [promotions, setPromotions] = useState([])
  const [stores, setStores] = useState([])
  const [dealTypes, setDealTypes] = useState([])
  const [loadError, setLoadError] = useState(null)

  useEffect(() => {
    let alive = true
    ;(async () => {
      try {
        const [d, p, st] = await Promise.all([
          catalogService.getDeals(),
          catalogService.getPromotions(),
          catalogService.getStores(),
        ])
        if (!alive) return
        setDeals(Array.isArray(d) ? d : []); setPromotions(Array.isArray(p) ? p : []); setStores(Array.isArray(st) ? st : []); setDealTypes(catalogService.getDealTypes() || [])
      } catch (err) {
        if (alive) setLoadError(err?.message || 'Failed to load')
      }
    })()
    return () => { alive = false }
  }, [])

  const filteredDeals = useMemo(() => {
    return deals.filter((d) => {
      if (d.isActive === false) return false
      if (category !== 'all' && (d.categoryId || d.category) !== category) return false
      return true
    }).slice(0, 8).map((d) => {
      const store = stores.find((s) => s.id === d.storeId)
      const originalPrice = d.originalPrice ?? d.oldPrice
      return {
        id: d.id, image: d.image, title: locale === 'ar' ? d.titleAr : d.titleEn || d.title,
        store: locale === 'ar' ? store?.nameAr : store?.nameEn || store?.name,
        price: formatPrice(d.price), oldPrice: formatPrice(originalPrice),
        savings: formatPrice(originalPrice - d.price), discount: d.discountPercent ?? d.discount, featured: d.isFeatured ?? d.featured,
        to: `/stores/${d.storeId}`,
      }
    })
  }, [category, locale, formatPrice, deals, stores])

  const popularStores = useMemo(() => stores.filter((s) => s.isFeatured ?? s.featured).slice(0, 4), [stores])

  const submitSearch = (e) => {
    e.preventDefault()
    const params = new URLSearchParams()
    if (q.trim()) params.set('search', q.trim())
    if (category !== 'all') params.set('category', category)
    navigate(`/explore${params.toString() ? `?${params}` : ''}`)
  }

  const applyFilters = () => {
    const params = new URLSearchParams()
    if (q.trim()) params.set('search', q.trim())
    if (category !== 'all') params.set('category', category)
    if (filters.gender !== 'all') params.set('gender', filters.gender)
    if (filters.min) params.set('minPrice', filters.min)
    if (filters.max) params.set('maxPrice', filters.max)
    if (filters.discount !== 'all') params.set('minDiscount', filters.discount)
    if (filters.type !== 'all') params.set('dealType', filters.type)
    setDrawerOpen(false)
    navigate(`/explore${params.toString() ? `?${params}` : ''}`)
  }

  return (
    <div className="home-page">
      <section className="home-search">
        <div className="container">
          <form className="home-search__bar" onSubmit={submitSearch} role="search">
            <div className="home-search__input-wrap">
              <Search size={20} className="home-search__icon" aria-hidden="true" />
              <input className="home-search__input" type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder={locale === 'ar' ? '????? ??? ????' : 'What are you looking for?'} aria-label={locale === 'ar' ? '???' : 'Search'} dir={locale === 'ar' ? 'rtl' : 'ltr'} />
              {q ? <button type="button" className="home-search__clear" onClick={() => setQ('')} aria-label={locale === 'ar' ? '???' : 'Clear'}><X size={16} /></button> : null}
            </div>
            <button type="button" className="home-search__filter" onClick={() => setDrawerOpen(true)} aria-label={locale === 'ar' ? '???????' : 'Filters'}>
              <SlidersHorizontal size={20} />
            </button>
          </form>

          <div className="home-pills" role="tablist" aria-label={locale === 'ar' ? '??????' : 'Categories'}>
            {PILLS.map((id) => {
              const label = id === 'all' ? t('categories.all') : t(`categories.${id}`)
              const active = category === id
              return (
                <button key={id} type="button" data-category={id} role="tab" aria-selected={active} className={`home-pill${active ? ' home-pill--active' : ''}`} onClick={() => setCategory(id)}>
                  {label}
                </button>
              )
            })}
          </div>
        </div>
      </section>

      <HeroCarousel promotions={promotions} stores={stores} />

      <section className="home-section">
        <div className="container">
          <SectionHeading title={locale === 'ar' ? 'العـروض المميـزة' : 'Featured Deals'} actions={<Button as={Link} to="/explore" variant="text">{locale === 'ar' ? '??? ????' : 'View all'}</Button>} />
                    {loadError ? (
            <EmptyState title={locale === 'ar' ? '???? ????? ??????' : 'Could not load deals'} text={locale === 'ar' ? '???? ?? ??????? ?? ??? ????? ??????.' : 'Check your connection and reload the page.'} />
          ) : (
            <DealGrid deals={filteredDeals} />
          )}
        </div>
      </section>

      <section className="home-section home-section--alt">
        <div className="container">
          <SectionHeading title={locale === 'ar' ? '????? ??????' : 'Popular Stores'} actions={<Button as={Link} to="/stores" variant="text">{locale === 'ar' ? '??? ????' : 'View all'}</Button>} />
          <div className="home-stores-grid">
            {popularStores.map((s) => (
              <StoreCard
                key={s.id}
                image={s.image}
                name={locale === 'ar' ? s.nameAr : s.nameEn || s.name}
                category={(() => { const id = s.categoryId || s.category; const tr = t(`categories.${id}`); return tr === `categories.${id}` ? '' : tr })()}
                location={locale === 'ar' ? (s.addressAr || s.address || '').split('،')[0] : (s.addressEn || '').split(',')[0]}
                dealsCount={deals.filter((d) => d.storeId === s.id && d.isActive !== false).length}
                featured={s.isFeatured ?? s.featured}
                to={`/stores/${s.id}`}
              />
            ))}
          </div>
        </div>
      </section>

      {drawerOpen ? (
        <div className="home-drawer" role="dialog" aria-modal="true" aria-label={locale === 'ar' ? '???????' : 'Filters'}>
          <div className="home-drawer__backdrop" onClick={() => setDrawerOpen(false)} />
          <div className="home-drawer__panel">
            <div className="home-drawer__header">
              <h2>{locale === 'ar' ? '???????' : 'Filters'}</h2>
              <button type="button" className="home-drawer__close" onClick={() => setDrawerOpen(false)} aria-label={locale === 'ar' ? '?????' : 'Close'}><X size={20} /></button>
            </div>
            <div className="home-drawer__content">
              <div className="home-drawer__group">
                <label className="home-drawer__label">{t('filters.gender')}</label>
                <div className="home-drawer__chips">
                  {['all', 'women', 'kids', "cosmatics"].map((v) => <button key={v} type="button" className={`chip${filters.gender === v ? ' chip--active' : ''}`} onClick={() => setFilters((f) => ({ ...f, gender: v }))}>{v === 'all' ? t('filters.all') : t(`categories.${v}`)}</button>)}
                </div>
              </div>
              <div className="home-drawer__group">
                <label className="home-drawer__label">{t('filters.price')}</label>
                <div className="home-drawer__price">
                  <input className="input" type="number" placeholder={t('filters.min')} value={filters.min} onChange={(e) => setFilters((f) => ({ ...f, min: e.target.value }))} />
                  <input className="input" type="number" placeholder={t('filters.max')} value={filters.max} onChange={(e) => setFilters((f) => ({ ...f, max: e.target.value }))} />
                </div>
              </div>
              <div className="home-drawer__group">
                <label className="home-drawer__label">{t('filters.discount')}</label>
                <div className="home-drawer__chips">
                  {[['all', t('filters.all')], ['10', '10%+'], ['20', '20%+'], ['30', '30%+'], ['50', '50%+']].map(([v, l]) => <button key={v} type="button" className={`chip${filters.discount === v ? ' chip--active' : ''}`} onClick={() => setFilters((f) => ({ ...f, discount: v }))}>{l}</button>)}
                </div>
              </div>
              <div className="home-drawer__group">
                <label className="home-drawer__label">{t('filters.dealType')}</label>
                <div className="home-drawer__chips">
                  <button type="button" className={`chip${filters.type === 'all' ? ' chip--active' : ''}`} onClick={() => setFilters((f) => ({ ...f, type: 'all' }))}>{t('filters.all')}</button>
                  {dealTypes.filter((dt) => ['discount', 'bundle', 'bogo', 'clearance'].includes(dt.id)).map((dt) => <button key={dt.id} type="button" className={`chip${filters.type === dt.id ? ' chip--active' : ''}`} onClick={() => setFilters((f) => ({ ...f, type: dt.id }))}>{locale === 'ar' ? dt.nameAr : dt.nameEn}</button>)}
                </div>
              </div>
            </div>
            <div className="home-drawer__footer">
              <Button variant="secondary" onClick={() => { setFilters({ gender: 'all', min: '', max: '', discount: 'all', type: 'all' }); }}>{locale === 'ar' ? '???' : 'Clear'}</Button>
              <Button onClick={applyFilters}>{locale === 'ar' ? '?????' : 'Apply'}</Button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  )
}
