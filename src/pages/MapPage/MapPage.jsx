import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { MapPin, Navigation, X, SlidersHorizontal } from 'lucide-react'
import { useLocale } from '../../context/LocaleContext'
import { stores } from '../../data/stores'
import { deals } from '../../data/deals'
import { CATEGORIES } from '../../data/categories'
import Button from '../../components/ui/Button/Button'
import './MapPage.css'

const BOUNDS = { minLat: 25.67, maxLat: 25.74, minLng: 32.60, maxLng: 32.68 }

function toPercent(lat, lng) {
  const x = ((lng - BOUNDS.minLng) / (BOUNDS.maxLng - BOUNDS.minLng)) * 100
  const y = ((BOUNDS.maxLat - lat) / (BOUNDS.maxLat - BOUNDS.minLat)) * 100
  return { left: `${Math.min(92, Math.max(8, x))}%`, top: `${Math.min(88, Math.max(12, y))}%` }
}

export default function MapPage() {
  const { locale, t } = useLocale()
  const [category, setCategory] = useState('all')
  const [selectedId, setSelectedId] = useState(stores[0]?.id)

  const filtered = useMemo(() => stores.filter((s) => category === 'all' || (s.categoryId || s.category) === category), [category])
  const selected = stores.find((s) => s.id === selectedId) || filtered[0]
  const selectedDealsCount = selected ? deals.filter((d) => d.storeId === selected.id && d.isActive !== false).length : 0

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
        {CATEGORIES.map((c) => (
          <button key={c.id} type="button" className={`chip${category === c.id ? ' chip--active' : ''}`} onClick={() => setCategory(c.id)}>{t(`categories.${c.id}`)}</button>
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
            {filtered.map((s) => {
              const pos = toPercent(s.lat, s.lng)
              const isActive = selected?.id === s.id
              return (
                <button
                  key={s.id}
                  type="button"
                  className={`map-marker${isActive ? ' map-marker--active' : ''}${deals.filter((d) => d.storeId === s.id && d.isActive !== false).length > 2 ? ' map-marker--hot' : ''}`}
                  style={{ left: pos.left, top: pos.top }}
                  onClick={() => setSelectedId(s.id)}
                  aria-label={locale === 'ar' ? s.nameAr : s.nameEn || s.name}
                  aria-pressed={isActive}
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
              <button type="button" className="map-preview-card__close" onClick={() => setSelectedId(null)} aria-label="Close"><X size={18} /></button>
              <img className="map-preview-card__image" src={selected.coverImage || selected.cover || selected.image} alt="" />
              <div className="map-preview-card__body">
                <span className="eyebrow">{t(`categories.${selected.categoryId || selected.category}`)}</span>
                <h2 className="map-preview-card__name" dir="auto">{locale === 'ar' ? selected.nameAr : selected.nameEn || selected.name}</h2>
                <p className="map-preview-card__address"><MapPin size={14} /> <span dir="auto">{locale === 'ar' ? selected.addressAr || selected.address : selected.addressEn}</span></p>
                <p className="map-preview-card__deals"><span className="map-preview-card__dot" /> {selectedDealsCount} {t('map.activeDeals')}</p>
                <div className="map-preview-card__actions">
                  <Button as={Link} to={`/stores/${selected.id}`} variant="primary" size="small" block>{t('map.viewStore')}</Button>
                  <Button as="a" href={`https://www.google.com/maps/search/?api=1&query=${selected.lat},${selected.lng}`} target="_blank" rel="noopener noreferrer" variant="secondary" size="small" block iconLeft={<Navigation size={16} />}>{t('map.directions')}</Button>
                </div>
              </div>
            </div>
          ) : null}
        </aside>
      </div>
    </div>
  )
}
