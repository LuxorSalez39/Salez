import { ArrowUpRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useState } from 'react'
import { useLocale } from '../../../context/LocaleContext'
import Badge from '../../ui/Badge/Badge'
import WhatsAppShareButton from '../../common/WhatsAppShareButton/WhatsAppShareButton'
import './DealCard.css'

const FALLBACK_IMAGE = 'data:image/svg+xml;utf8,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="800" height="800"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#F8E0E5"/><stop offset="100%" stop-color="#EFC9D3"/></linearGradient></defs><rect width="100%" height="100%" fill="url(#g)"/><text x="50%" y="50%" dominant-baseline="middle" text-anchor="middle" fill="#B5617F" font-family="Arial,sans-serif" font-size="28">SALEZ</text></svg>')

export default function DealCard({
  id,
  image,
  imageAlt,
  title,
  store,
  location,
  price,
  oldPrice,
  savings,
  discount,
  featured = false,
  href,
  to,
  dealType,
  category,
  onClick,
  shareText,
  shareUrl,
  className = '',
}) {
  const { locale, t } = useLocale()
  const [imgSrc, setImgSrc] = useState(image || FALLBACK_IMAGE)
  const classes = ['deal-card', featured ? 'deal-card--featured' : '', className]
    .filter(Boolean)
    .join(' ')

  const discountLabel =
    discount == null ? null : typeof discount === 'number' ? `-${discount}%` : discount
  const resolvedTo = to || (id ? `/deals/${id}` : null)
  const Wrapper = resolvedTo ? Link : 'a'
  const wrapperProps = resolvedTo ? { to: resolvedTo } : { href: href || '#' }
  const discountAmount = discountLabel ? String(discountLabel).replace('-', '') : ''
  const defaultShareText = locale === 'ar'
    ? `${discountAmount ? `خصم ${discountAmount}% على ` : ''}${title || 'العرض'}${store ? ` من ${store}` : ''}${price ? ` — ${price}` : ''}`
    : `${discountAmount ? `${discountAmount}% off ` : ''}${title || 'this deal'}${store ? ` from ${store}` : ''}${price ? ` — ${price}` : ''}`
  const shareLabel = locale === 'ar'
    ? `مشاركة ${title || 'العرض'} على واتساب`
    : `Share ${title || 'this deal'} on WhatsApp`

  return (
    <article className={classes} data-category={category || undefined}>
      <div className="deal-card__media">
        <img
          className="deal-card__image"
          src={imgSrc}
          alt={imageAlt ?? title}
          loading="lazy"
          decoding="async"
          width="800"
          height="800"
          onError={() => { if (imgSrc !== FALLBACK_IMAGE) setImgSrc(FALLBACK_IMAGE) }}
        />
        {discountLabel ? (
          <span className="deal-card__ribbon" dir="ltr">{discountLabel}</span>
        ) : null}
        {featured || dealType ? (
          <div className="deal-card__badges">
            {featured ? <Badge variant="featured">{t('deal.featured')}</Badge> : null}
            {dealType ? <Badge variant="new">{dealType}</Badge> : null}
          </div>
        ) : null}
        <WhatsAppShareButton
          variant="card"
          text={shareText || defaultShareText}
          url={shareUrl || to || href}
          label={shareLabel}
        />
      </div>

      <div className="deal-card__content">
        <div className="deal-card__store-row">
          <span className="deal-card__store" dir="auto">
            {store}
          </span>
          {location ? (
            <span className="deal-card__location" dir="auto">
              {location}
            </span>
          ) : null}
        </div>

        <h3 className="deal-card__title">
          <Wrapper {...wrapperProps} dir="auto" onClick={onClick}>
            {title}
          </Wrapper>
        </h3>

        <div className="deal-card__prices">
          <span className="deal-card__price" dir="ltr">
            {price}
          </span>
          {oldPrice ? (
            <span className="deal-card__old-price" dir="ltr">
              {oldPrice}
            </span>
          ) : null}
        </div>
      </div>

      {/* Coupon stub: dashed tear line with side notches (see DealCard.css) */}
      <div className="deal-card__stub">
        {savings ? (
          <span className="deal-card__savings">
            {t('deal.save')} {savings}
          </span>
        ) : (
          <span />
        )}
        <span className="deal-card__cta" aria-hidden="true">
          {t('deal.view')}
          <ArrowUpRight className="icon icon--directional" size={15} strokeWidth={1.8} />
        </span>
      </div>
    </article>
  )
}
