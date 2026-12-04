import { useParams, Link } from 'react-router-dom'
import { ArrowLeft, ArrowRight, MapPin, Phone, MessageCircle, Navigation as NavIcon, Clock } from 'lucide-react'
import { useLocale } from '../../context/LocaleContext'
import { stores } from '../../data/stores'
import { deals } from '../../data/deals'
import DealGrid from '../../components/deals/DealGrid/DealGrid'
import Button from '../../components/ui/Button/Button'
import EmptyState from '../../components/common/EmptyState/EmptyState'
import './StoreDetailsPage.css'

export default function StoreDetailsPage() {
  const { storeId } = useParams()
  const { locale, t, formatPrice } = useLocale()
  const store = stores.find((s) => s.id === storeId)
  const BackIcon = locale === 'ar' ? ArrowRight : ArrowLeft

  if (!store) {
    return <div className="container" style={{ paddingBlock: '4rem' }}><EmptyState title={locale === 'ar' ? 'المتجر غير موجود' : 'Store not found'} text={locale === 'ar' ? 'قد يكون الرابط غير صحيح.' : 'The link may be incorrect.'} actionLabel={locale === 'ar' ? 'كل المتاجر' : 'All stores'} onAction={() => window.location.assign('/stores')} /></div>
  }

  const storeDeals = deals.filter((d) => d.storeId === store.id && d.isActive !== false).map((d) => ({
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
  const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${store.lat},${store.lng}`
  const whatsappUrl = `https://wa.me/${store.whatsapp}?text=${encodeURIComponent(locale === 'ar' ? `مرحبًا، رأيت عروض ${name} على SALEZ` : `Hi, I saw ${name} deals on SALEZ`)}`

  return (
    <div className="store-details">
      <div className="store-details__hero">
        <img className="store-details__cover" src={store.coverImage || store.cover || store.image} alt="" />
        <div className="store-details__hero-overlay" />
        <div className="container store-details__hero-content">
          <Link to="/stores" className="store-details__back"><BackIcon size={16} /> {t('stores.title')}</Link>
        </div>
      </div>

      <div className="container store-details__body">
        <div className="store-details__info">
          <div className="store-details__identity">
            <img className="store-details__logo" src={store.image} alt={name} />
            <div>
              <span className="eyebrow">{t(`categories.${store.categoryId || store.category}`)}</span>
              <h1 className="store-details__name" dir="auto">{name}</h1>
              <p className="store-details__desc">{desc}</p>
            </div>
          </div>

          <div className="store-details__meta">
            <div className="store-details__meta-item"><MapPin size={18} /><div><span className="store-details__meta-label">{t('stores.address')}</span><span dir="auto">{address}</span></div></div>
            <div className="store-details__meta-item"><Clock size={18} /><div><span className="store-details__meta-label">{locale === 'ar' ? 'العروض النشطة' : 'Active deals'}</span><span>{storeDeals.length} {t('stores.activeDeals')}</span></div></div>
            <div className="store-details__meta-item"><Phone size={18} /><div><span className="store-details__meta-label">{t('stores.phone')}</span><a href={`tel:${store.phone}`} dir="ltr">{store.phone}</a></div></div>
          </div>

          <div className="store-details__actions">
            <Button as="a" href={whatsappUrl} target="_blank" rel="noopener noreferrer" variant="primary" iconLeft={<MessageCircle size={18} />}>{t('stores.whatsapp')}</Button>
            <Button as="a" href={`tel:${store.phone}`} variant="secondary" iconLeft={<Phone size={18} />}>{t('stores.phone')}</Button>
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
          <span className="text-secondary">{storeDeals.length} {t('explore.count')}</span>
        </div>
        {storeDeals.length ? <DealGrid deals={storeDeals} /> : <EmptyState title={t('explore.noResults')} text={t('explore.noResultsText')} />}
      </section>
    </div>
  )
}
