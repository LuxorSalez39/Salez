import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, ArrowRight, Clock, MapPin, Store, Phone, MessageCircle } from 'lucide-react'
import { catalogService } from '../../services/catalogService'
import { useLocale } from '../../context/LocaleContext'
import Badge from '../../components/ui/Badge/Badge'
import WhatsAppShareButton from '../../components/common/WhatsAppShareButton/WhatsAppShareButton'
import { InlineLoading } from '../../components/common/LoadingSkeleton/LoadingSkeleton'
import './DealDetailsPage.css'

function fmtPrice(v) { const n = Number(v); return Number.isFinite(n) && n > 0 ? `${n.toLocaleString()} EGP` : null }
function fmtDate(v, locale) { if (!v) return null; const d = new Date(v); return Number.isNaN(d.getTime()) ? null : d.toLocaleDateString(locale === 'ar' ? 'ar-EG' : 'en-EG', { year:'numeric', month:'short', day:'numeric' }) }

export default function DealDetailsPage() {
  const { dealId } = useParams()
  const { locale, t } = useLocale()
  const ar = locale === 'ar'
  const BackIcon = ar ? ArrowRight : ArrowLeft
  const [deal, setDeal] = useState(null)
  const [store, setStore] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let alive = true
    ;(async () => {
      setLoading(true)
      try {
        const d = await catalogService.getDealById(dealId)
        if (!alive) return
        setDeal(d)
        if (d?.storeId) {
          const s = await catalogService.getStoreById(d.storeId)
          if (alive) setStore(s)
        }
      } finally { if (alive) setLoading(false) }
    })()
    return () => { alive = false }
  }, [dealId])

  if (loading) return <main className="main-content"><div className="container"><div className="admin-card"><div className="admin-empty"><InlineLoading label={ar ? '???? ????? ?????...' : 'Loading deal...'} /></div></div></div></main>
  if (!deal) return (
    <main className="main-content"><div className="container">
      <div className="deal-details__empty">
        <h1 className="text-section">{ar ? '????? ??? ?????' : 'Deal not found'}</h1>
        <p className="text-secondary">{ar ? '?? ???? ??? ????? ??? ???? ?? ?? ????.' : 'This deal may be unavailable or removed.'}</p>
        <Link className="button button--primary" to="/explore">{ar ? '???? ??????' : 'Browse deals'}</Link>
      </div>
    </div></main>
  )

  const title = ar ? (deal.titleAr || deal.titleEn) : (deal.titleEn || deal.titleAr)
  const desc = ar ? (deal.descriptionAr || deal.descriptionEn) : (deal.descriptionEn || deal.descriptionAr)
  const storeName = store ? (ar ? (store.nameAr || store.nameEn) : (store.nameEn || store.nameAr)) : ''
  const location = store ? (ar ? (store.addressAr || store.addressEn) : (store.addressEn || store.addressAr)) : ''
  const price = fmtPrice(deal.price)
  const oldPrice = fmtPrice(deal.originalPrice)
  const ends = fmtDate(deal.endsAt, locale)
  const whatsapp = store?.whatsapp?.replace(/[^0-9+]/g, '')
  const phone = store?.phone
  const shareText = ar ? `${title} - ${storeName || 'SALEZ'} ${price || ''}` : `${title} - ${storeName || 'SALEZ'} ${price || ''}`

  return (
    <main className="main-content">
      <div className="container deal-details">
        <Link to="/explore" className="deal-details__back"><BackIcon size={16} /> {ar ? '?????? ??????' : 'Back to deals'}</Link>

        <div className="deal-details__grid">
          <div className="deal-details__media card-surface">
            {deal.image ? <img src={deal.image} alt={title} className="deal-details__image" /> : <div className="deal-details__image deal-details__image--placeholder" />}
            <div className="deal-details__badges">
              {deal.discountPercent ? <Badge variant="deal">-{deal.discountPercent}%</Badge> : null}
              {deal.isFeatured ? <Badge variant="featured">{t('deal.featured')}</Badge> : null}
            </div>
          </div>

          <div className="deal-details__content">
            <span className="eyebrow">{ar ? '?????? ?????' : 'Deal details'}</span>
            <h1 className="deal-details__title">{title}</h1>
            {storeName ? <p className="deal-details__store"><Store size={16} /> <Link to={`/stores/${store?.slug || store?.id || deal.storeId}`}>{storeName}</Link></p> : null}
            {location ? <p className="deal-details__meta"><MapPin size={16} /> {location}</p> : null}
            {ends ? <p className="deal-details__meta"><Clock size={16} /> {ar ? '?????:' : 'Ends:'} {ends}</p> : null}

            <div className="deal-details__prices">
              {price ? <span className="deal-details__price" dir="ltr">{price}</span> : null}
              {oldPrice ? <span className="deal-details__old" dir="ltr">{oldPrice}</span> : null}
              {deal.discountPercent ? <span className="deal-details__save">{ar ? `??? ${deal.discountPercent}%` : `Save ${deal.discountPercent}%`}</span> : null}
            </div>

            {desc ? <p className="deal-details__desc">{desc}</p> : <p className="deal-details__desc text-secondary">{ar ? '?? ???? ??? ????? ???? ?????.' : 'No additional description for this deal.'}</p>}

            <div className="deal-details__actions">
              {whatsapp ? <a className="button button--primary" href={`https://wa.me/${whatsapp}?text=${encodeURIComponent(shareText)}`} target="_blank" rel="noreferrer"><MessageCircle size={16} /> {ar ? '??????' : 'WhatsApp'}</a> : null}
              {phone ? <a className="button button--secondary" href={`tel:${phone}`}><Phone size={16} /> {ar ? '?????' : 'Call'}</a> : null}
              {store ? <Link className="button button--secondary" to={`/stores/${store.slug || store.id}`}>{ar ? '???? ??????' : 'Store page'}</Link> : null}
              <WhatsAppShareButton text={shareText} url={window.location.href} label={ar ? '?????? ?????' : 'Share deal'} />
            </div>
          </div>
        </div>
      </div>
    </main>
  )
}
