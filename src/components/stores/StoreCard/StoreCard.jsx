import { ArrowUpRight, MapPin } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useState } from 'react'
import { useLocale } from '../../../context/LocaleContext'
import Badge from '../../ui/Badge/Badge'
import './StoreCard.css'

const FALLBACK = 'data:image/svg+xml;utf8,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="160" height="160"><rect width="100%" height="100%" fill="#E9E1D5"/><text x="50%" y="52%" dominant-baseline="middle" text-anchor="middle" fill="#8A7B67" font-family="Arial,sans-serif" font-size="18">SALEZ</text></svg>')

export default function StoreCard({
  image,
  imageAlt,
  name,
  category,
  location,
  dealsCount,
  monogram,
  featured = false,
  href,
  to,
  onClick,
  className = '',
}) {
  const { t } = useLocale()
  const [imgSrc, setImgSrc] = useState(image || '')
  const classes = ['store-card', featured ? 'store-card--featured' : '', className]
    .filter(Boolean)
    .join(' ')
  const Wrapper = to ? Link : 'a'
  const wrapperProps = to ? { to } : { href: href || '#' }

  return (
    <article className={classes}>
      <div className="store-card__media">
        {imgSrc ? (
          <img
            className="store-card__image"
            src={imgSrc}
            alt={imageAlt ?? `${name}`}
            loading="lazy"
            decoding="async"
            width="160"
            height="160"
            onError={() => setImgSrc(FALLBACK)}
          />
        ) : (
          <span className="store-card__monogram" aria-hidden="true">
            {monogram ?? name?.charAt(0)}
          </span>
        )}
      </div>

      <div className="store-card__body">
        <div className="store-card__heading">
          <h3 className="store-card__name">
            <Wrapper {...wrapperProps} dir="auto" onClick={onClick}>
              {name}
            </Wrapper>
          </h3>
          {featured ? <Badge variant="featured">{t('deal.featured')}</Badge> : null}
        </div>

        {category ? (
          <p className="store-card__category" dir="auto">
            {category}
          </p>
        ) : null}

        {location ? (
          <p className="store-card__location">
            <MapPin aria-hidden="true" size={13} strokeWidth={1.8} />
            <span dir="auto">{location}</span>
          </p>
        ) : null}

        <div className="store-card__footer">
          {dealsCount != null ? (
            <span className="store-card__deals">
              <span className="store-card__dot" aria-hidden="true" />
              {dealsCount} {t('stores.activeDeals')}
            </span>
          ) : (
            <span />
          )}
          <span className="store-card__arrow" aria-hidden="true">
            <ArrowUpRight className="icon icon--directional" size={16} strokeWidth={1.8} />
          </span>
        </div>
      </div>
    </article>
  )
}
