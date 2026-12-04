import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { MapPin, Navigation, X, SlidersHorizontal, Phone, MessageCircle } from 'lucide-react'
import { useLocale } from '../../context/LocaleContext'
import { catalogService } from '../../services/catalogService'
import Button from '../../components/ui/Button/Button'
import './MapPage.css'

const BOUNDS = { minLat: 25.67, maxLat: 25.74, minLng: 32.6, maxLng: 32.68 }

function toPercent(lat, lng) {
  const safeLat = typeof lat === 'number' ? lat : 25.7
  const safeLng = typeof lng === 'number' ? lng : 32.64
  const x = ((safeLng - BOUNDS.minLng) / (BOUNDS.maxLng - BOUNDS.minLng)) * 100
  const y = ((BOUNDS.maxLat - safeLat) / (BOUNDS.maxLat - BOUNDS.minLat)) * 100
  return { left: `${Math.min(92, Math.max(8, x))}%`, top: `${Math.min(88, Math.max(12, y))}%` }
}

export default function MapPage() {
  const { locale, t } = useLocale()
  const [category, setCategory] = useState('all')
  const [stores, setStores] = useState([])
  const [deals, setDeals] = useState([])
  const [categories, setCategories] = useState([])
  const [selectedId, setSelectedId] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let alive = true
    ;(async () => {
      try {
        const [s, d, c] = await Promise.all([
          catalogService.getStores(),
          catalogService.getDeals(),
          catalogService.getCategories(),
        ])
        if (!alive) return
        setStores(Array.isArray(s) ? s : [])
        setDeals(Array.isArray(d) ? d : [])
        setCategories(Array.isArray(c) ? c : [])
        setSelectedId((prev) => prev || (s?.[0]?.id ?? null))
      } finally {
        if (alive) setLoading(false)
      }
    })()
    return () => { alive = false }
  }, [])

  const dealCountByStore = useMemo(() => {
    const map = new Map()
    deals.forEach((d) => {
      if (d.isActive === false) return
      map.set(d.storeId, (map.get(d.storeId) || 0) + 1)
    })
    return map
  }, [deals])

  const filtered = useMemo(
    () => stores.filter((s) => s.isActive !== false).filter((s) => category === 'all' || (s.categoryId || s.category) === category),
    [stores, category],
  )

  const selected = stores.find((s) => s.id === selectedId) || filtered[0] || null
  const selectedDealsCount = selected ? (dealCountByStore.get(selected.id) || 0) : 0
  const selectedName = selected ? (locale === 'ar' ? selected.nameAr : selected.nameEn || selected.name) : ''
  const selectedAddress = selected ? (locale === 'ar' ? (selected.addressAr || selected.address) : selected.addressEn) : ''
  const selectedMapsUrl = selected ? `https://www.google.com/maps/search/?api=1&query=${selected.lat},${selected.lng}` : '#'
  const selectedWhatsapp = selected?.whatsapp ? `https://wa.me/${String(selected.whatsapp).replace(/[^\d]/g, '')}?text=${encodeURIComponent(locale === 'ar' ? `مرحباً، رأيت ${selectedName} على SALEZ` : `Hi, I saw ${selectedName} on SALEZ`)}` : null

  return (
    <div className="map-page">
      <div className="container map-page__header">
        <div>
          <span className="eyebrow">{t('nav.map')}</span>
          <h1 className="map-page__title">{t('map.title')}</h1>
          <p className="map-page__subtitle">{t('map.subtitle')}</p>
        </div>
      </div>

      <div className="container map-page__filters">
        <SlidersHorizontal size={16} className="map-page__filters-icon" />
        <button type="button" className={`chip${category === 'all' ? ' chip--active' : ''}`} onClick={() => setCategory('all')}>{t('map.allStores')}</button>
        {categories.map((c) => (
          <button key={c.id} type="button" className={`chip${category === c.id ? ' chip--active' : ''}`} onClick={() => setCategory(c.id)}>{locale === 'ar' ? c.nameAr : c.nameEn}</button>
        ))}
      </div>

      <div className="container map-page__content">
        <div className="map-page__map" role="region" aria-label={t('map.title')}>
          <div className="map-canvas" dir="ltr">
            <div className="map-canvas__bg">
              <div className="map-canvas__grid" />
              <div className="map-canvas__river" />
              <div className="map-canvas__label map-canvas__label--east">{locale === 'ar' ? 'البر الشرقي' : 'East Bank'}</div>
              <div className="map-canvas__label map-canvas__label--west">{locale === 'ar' ? 'البر الغربي' : 'West Bank'}</div>
              <div className="map-canvas__label map-canvas__label--nile">{locale === 'ar' ? 'نهر النيل' : 'Nile River'}</div>
            </div>
            {!loading && filtered.map((s) => {
              const pos = toPercent(s.lat, s.lng)
              const isActive = selected?.id === s.id
              const count = dealCountByStore.get(s.id) || 0
              return (
                <button
                  key={s.id}
                  type="button"
                  className={`map-marker${isActive ? ' map-marker--active' : ''}${count > 0 ? ' map-marker--hot' : ''}`}
                  style={{ left: pos.left, top: pos.top }}
                  onClick={() => setSelectedId(s.id)}
                  aria-label={locale === 'ar' ? s.nameAr : s.nameEn || s.name}
                  aria-pressed={isActive}
                  title={`${locale === 'ar' ? s.nameAr : s.nameEn || s.name} (${count})`}
                >
                  <MapPin size={isActive ? 28 : 22} strokeWidth={2} />
                  <span className="map-marker__pulse" />
                </button>
              )
            })}
            <div className="map-canvas__note">{t('map.mapNote')}</div>
          </div>
        </div>

        <aside className={`map-page__preview${selected ? ' map-page__preview--open' : ''}`}>
          {selected ? (
            <div className="map-preview-card">
              <button type="button" className="map-preview-card__close" onClick={() => setSelectedId(null)} aria-label={locale === 'ar' ? 'إغلاق' : 'Close'}><X size={18} /></button>
              <img className="map-preview-card__image" src={selected.coverImage || selected.cover || selected.image} alt="" onError={(e) => { e.currentTarget.style.display = 'none' }} />
              <div className="map-preview-card__body">
                <span className="eyebrow">{(() => { const id = selected.categoryId || selected.category; const c = categories.find(x => x.id===id || x.slug===id); if (c) return locale==='ar'?c.nameAr:c.nameEn; const tr = t(`categories.${id}`); return tr === `categories.${id}` ? '' : tr })()}</span>
                <h2 className="map-preview-card__name" dir="auto">{selectedName}</h2>
                <p className="map-preview-card__address"><MapPin size={14} /> <span dir="auto">{selectedAddress}</span></p>
                <p className="map-preview-card__deals"><span className="map-preview-card__dot" /> {selectedDealsCount} {t('map.activeDeals')}</p>
                <div className="map-preview-card__actions">
                  <Button as={Link} to={`/stores/${selected.id}`} variant="primary" size="small" block>{t('map.viewStore')}</Button>
                  <Button as="a" href={selectedMapsUrl} target="_blank" rel="noopener noreferrer" variant="secondary" size="small" block iconLeft={<Navigation size={16} />}>{t('map.directions')}</Button>
                </div>
                <div className="map-preview-card__contact">
                  {selected.phone ? <a className="map-preview-card__contact-link" href={`tel:${selected.phone}`}><Phone size={15} /> <span dir="ltr">{selected.phone}</span></a> : null}
                  {selectedWhatsapp ? <a className="map-preview-card__contact-link" href={selectedWhatsapp} target="_blank" rel="noopener noreferrer"><MessageCircle size={15} /> <span>{t('stores.whatsapp')}</span></a> : null}
                </div>
              </div>
            </div>
          ) : (
            <div className="map-preview-card"><div className="map-preview-card__body"><p className="text-secondary">{loading ? (locale === 'ar' ? 'جاري تحميل المتاجر...' : 'Loading stores...') : (locale === 'ar' ? 'اختر متجرًا من الخريطة.' : 'Select a store on the map.')}</p></div></div>
          )}
        </aside>
      </div>
    </div>
  )
}
