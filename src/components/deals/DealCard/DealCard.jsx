import { ArrowUpRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useLocale } from '../../../context/LocaleContext'
import Badge from '../../ui/Badge/Badge'
import WhatsAppShareButton from '../../common/WhatsAppShareButton/WhatsAppShareButton'
import './DealCard.css'

export default function DealCard({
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
  onClick,
  shareText,
  shareUrl,
  className = '',
}) {
  const { locale, t } = useLocale()
  const classes = ['deal-card', featured ? 'deal-card--featured' : '', className]
    .filter(Boolean)
    .join(' ')

  const discountLabel =
    discount == null ? null : typeof discount === 'number' ? `-${discount}%` : discount
  const Wrapper = to ? Link : 'a'
  const wrapperProps = to ? { to } : { href: href || '#' }
  const discountAmount = discountLabel ? String(discountLabel).replace('-', '') : ''
  const defaultShareText = locale === 'ar'
    ? `${discountAmount ? `خصم ${discountAmount}% على ` : ''}${title || 'العرض'}${store ? ` من ${store}` : ''}${price ? ` — ${price}` : ''}`
    : `${discountAmount ? `${discountAmount}% off ` : ''}${title || 'this deal'}${store ? ` from ${store}` : ''}${price ? ` — ${price}` : ''}`
  const shareLabel = locale === 'ar'
    ? `مشاركة ${title || 'العرض'} على واتساب`
    : `Share ${title || 'this deal'} on WhatsApp`

  return (
    <article className={classes}>
      <div className="deal-card__media">
        <img
          className="deal-card__image"
          src={image}
          alt={imageAlt ?? title}
          loading="lazy"
          decoding="async"
          width="800"
          height="1000"
        />
        <div className="deal-card__badges">
          {discountLabel ? <Badge variant="discount">{discountLabel}</Badge> : null}
          {featured ? <Badge variant="featured">{t('deal.featured')}</Badge> : null}
          {dealType ? <Badge variant="new">{dealType}</Badge> : null}
        </div>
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

        <div className="deal-card__footer">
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
      </div>
    </article>
  )
}
