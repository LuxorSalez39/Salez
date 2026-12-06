import { useLocale } from '../../../context/LocaleContext'
import './LoadingSkeleton.css'

export function Spinner({ size = 20, className = '' }) {
  return <span className={`salez-spinner ${className}`.trim()} style={{ width: size, height: size }} aria-hidden="true" />
}

export function InlineLoading({ label = 'Loading...', className = '' }) {
  return (
    <div className={`inline-loading ${className}`.trim()} role="status" aria-live="polite">
      <Spinner size={18} />
      <span>{label}</span>
    </div>
  )
}

/** Thin rose bar at the top of the page while a lazy route loads. */
export function RouteLoader() {
  const { t } = useLocale()
  return (
    <div className="route-loader" role="status" aria-live="polite">
      <span className="route-loader__bar" aria-hidden="true" />
      <span className="visually-hidden">{t('common.loading')}</span>
    </div>
  )
}

export function TableSkeleton({ rows = 5, cols = 5 }) {
  return (
    <>
      {Array.from({ length: rows }).map((_, i) => (
        <tr key={i} className="skeleton-row" aria-hidden="true">
          {Array.from({ length: cols }).map((__, j) => (
            <td key={j}>
              <div className={`skeleton skeleton--line ${j === 0 ? 'skeleton--md' : j === cols - 1 ? 'skeleton--sm' : ''}`} />
            </td>
          ))}
        </tr>
      ))}
    </>
  )
}

/** Same shape as the coupon-style DealCard: image, details, tear line, stub. */
export function DealCardSkeleton() {
  return (
    <div className="skeleton-deal" aria-hidden="true">
      <div className="skeleton skeleton--square" />
      <div className="skeleton-deal__body">
        <div className="skeleton skeleton--line skeleton--sm" />
        <div className="skeleton skeleton--line" />
        <div className="skeleton skeleton--price" />
      </div>
      <div className="skeleton-deal__stub">
        <div className="skeleton skeleton--line skeleton--sm" />
        <div className="skeleton skeleton--pill" />
      </div>
    </div>
  )
}

export function StoreCardSkeleton() {
  return (
    <div className="skeleton-store" aria-hidden="true">
      <div className="skeleton skeleton--thumb" />
      <div className="skeleton-store__body">
        <div className="skeleton skeleton--line" />
        <div className="skeleton skeleton--line skeleton--sm" />
        <div className="skeleton skeleton--line skeleton--md" />
      </div>
    </div>
  )
}

/** Placeholder for the map area while the map or store data loads. */
export function MapSkeleton({ className = '' }) {
  const { t } = useLocale()
  return (
    <div className={`map-skeleton ${className}`.trim()} role="status" aria-live="polite">
      {[1, 2, 3].map((n) => (
        <span key={n} className={`map-skeleton__pin-wrap map-skeleton__pin-wrap--${n}`} aria-hidden="true">
          <i className="map-skeleton__pin" />
        </span>
      ))}
      <span className="visually-hidden">{t('common.loading')}</span>
    </div>
  )
}