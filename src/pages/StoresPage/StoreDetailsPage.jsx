import { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { ArrowLeft, ArrowRight, MapPin, Phone, MessageCircle, Navigation as NavIcon, Clock } from 'lucide-react'
import { useLocale } from '../../context/LocaleContext'
import { catalogService } from '../../services/catalogService'
import DealGrid from '../../components/deals/DealGrid/DealGrid'
import Button from '../../components/ui/Button/Button'
import EmptyState from '../../components/common/EmptyState/EmptyState'
import './StoreDetailsPage.css'

export default function StoreDetailsPage() {
  const { storeId } = useParams()
  const { locale, t, formatPrice } = useLocale()
  const [store, setStore] = useState(null)
  const [storeDeals, setStoreDeals] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const BackIcon = locale === 'ar' ? ArrowRight : ArrowLeft

  const [reloadToken, setReloadToken] = useState(0)
  const retry = () => { setError(null); setLoading(true); setReloadToken((n) => n + 1) }

  useEffect(() => {
    const aliveRef = { current: true }
    ;(async () => {
      try {
        const [s, d] = await Promise.all([
          catalogService.getStoreById(storeId),
          catalogService.getDealsByStore(storeId),
        ])
        if (!aliveRef.current) return
        setStore(s)
        setStoreDeals((d || []).filter((x) => x.isActive !== false))
        setError(null)
      } catch (err) {
        if (aliveRef.current) setError(err?.message || 'Failed to load store')
      } finally {
        if (aliveRef.current) setLoading(false)
      }
    })()
    return () => { aliveRef.current = false }
  }, [storeId, reloadToken])

  if (loading) {
    return <div className="container" style={{ paddingBlock: '4rem' }}><div className="skeleton" style={{ height: 280, borderRadius: 16 }} /></div>
  }

  if (error) {
    return <div className="container" style={{ paddingBlock: '4rem' }}><EmptyState title={locale === 'ar' ? '???? ????? ??????' : 'Could not load store'} text={locale === 'ar' ? '???? ?? ??????? ?? ???? ??? ????.' : 'Check your connection and try again.'} actionLabel={locale === 'ar' ? '????? ????????' : 'Try again'} onAction={retry} /></div>
  }

  if (!store) {
    return <div className="container" style={{ paddingBlock: '4rem' }}><EmptyState title={locale === 'ar' ? 'المتجر غير موجود' : 'Store not found'} text={locale === 'ar' ? 'قد يكون الرابط غير صحيح.' : 'The link may be incorrect.'} actionLabel={locale === 'ar' ? 'كل المتاجر' : 'All stores'} onAction={() => window.location.assign('/stores')} /></div>
  }

  const mappedDeals = storeDeals.map((d) => ({
    id: d.id,
    image: d.image,
    title: locale === 'ar' ? d.titleAr : d.titleEn || d.title,
    store: locale === 'ar' ? store.nameAr : store.nameEn || store.name,
    price: formatPrice(d.price),
    oldPrice: formatPrice(d.originalPrice ?? d.oldPrice),
    savings: formatPrice((d.originalPrice ?? d.oldPrice) - d.price),
    discount: d.discountPercent ?? d.discount,
    featured: d.isFeatured ?? d.featured,
    to: '/explore',
  }))

  const name = locale === 'ar' ? store.nameAr : store.nameEn || store.name
  const desc = locale === 'ar' ? store.descriptionAr || store.description : store.descriptionEn
  const address = locale === 'ar' ? store.addressAr || store.address : store.addressEn
  const hasCoords = Number.isFinite(Number(store.lat)) && Number.isFinite(Number(store.lng))
  const mapsQuery = hasCoords ? `${store.lat},${store.lng}` : encodeURIComponent(address || name || 'Luxor')
  const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${mapsQuery}`
  const whatsappNumber = String(store.whatsapp || '').replace(/[^\d]/g, '')
  const whatsappUrl = whatsappNumber ? `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(locale === 'ar' ? `مرحباً، رأيت عروض ${name} على SALEZ` : `Hi, I saw ${name} deals on SALEZ`)}` : null
  const phoneHref = store.phone ? `tel:${String(store.phone).replace(/\s+/g, '')}` : null

  return (
    <div className="store-details">
      <div className="store-details__hero">
        <img className="store-details__cover" src={store.coverImage || store.cover || store.image} alt="" onError={(e) => { e.currentTarget.style.display = 'none' }} />
        <div className="store-details__hero-overlay" />
        <div className="container store-details__hero-content">
          <Link to="/stores" className="store-details__back"><BackIcon size={16} /> {t('stores.title')}</Link>
        </div>
      </div>

      <div className="container store-details__body">
        <div className="store-details__info">
          <div className="store-details__identity">
            <img className="store-details__logo" src={store.image} alt={name} onError={(e) => { e.currentTarget.style.display = 'none' }} />
            <div>
              <span className="eyebrow">{t(`categories.${store.categoryId || store.category}`) || ''}</span>
              <h1 className="store-details__name" dir="auto">{name}</h1>
              <p className="store-details__desc">{desc}</p>
            </div>
          </div>

          <div className="store-details__meta">
            <div className="store-details__meta-item"><MapPin size={18} /><div><span className="store-details__meta-label">{t('stores.address')}</span><span dir="auto">{address}</span></div></div>
            <div className="store-details__meta-item"><Clock size={18} /><div><span className="store-details__meta-label">{locale === 'ar' ? 'العروض النشطة' : 'Active deals'}</span><span>{mappedDeals.length} {t('stores.activeDeals')}</span></div></div>
            <div className="store-details__meta-item"><Phone size={18} /><div><span className="store-details__meta-label">{t('stores.phone')}</span>            {phoneHref ? <a href={phoneHref} dir="ltr">{store.phone}</a> : <span dir="ltr">{store.phone || '-'}</span>}</div></div>
          </div>

          <div className="store-details__actions">
            {whatsappUrl ? <Button as="a" href={whatsappUrl} target="_blank" rel="noopener noreferrer" variant="primary" iconLeft={<MessageCircle size={18} />}>{t('stores.whatsapp')}</Button> : null}
            {phoneHref ? <Button as="a" href={phoneHref} variant="secondary" iconLeft={<Phone size={18} />}>{t('stores.phone')}</Button> : null}
            <Button as="a" href={mapsUrl} target="_blank" rel="noopener noreferrer" variant="secondary" iconLeft={<NavIcon size={18} />}>{t('stores.directions')}</Button>
          </div>
        </div>

        <div className="store-details__map-preview">
          <div className="store-details__map-box">
            <MapPin size={28} />
            <p dir="auto">{address}</p>
            <Button as="a" href={mapsUrl} target="_blank" rel="noopener noreferrer" variant="text" size="small">{t('stores.directions')}</Button>
          </div>
        </div>
      </div>

      <section className="container store-details__deals">
        <div className="store-details__deals-head">
          <h2>{t('stores.activePromotions')}</h2>
          <span className="text-secondary">{mappedDeals.length} {t('explore.count')}</span>
        </div>
        {mappedDeals.length ? <DealGrid deals={mappedDeals} /> : <EmptyState title={t('explore.noResults')} text={t('explore.noResultsText')} />}
      </section>
    </div>
  )
}
