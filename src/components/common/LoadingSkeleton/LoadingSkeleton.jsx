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

export function DealCardSkeleton() {
  return (
    <div className="skeleton-card" aria-hidden="true">
      <div className="skeleton skeleton--media" />
      <div className="skeleton-card__body">
        <div className="skeleton skeleton--line skeleton--sm" />
        <div className="skeleton skeleton--line" />
        <div className="skeleton skeleton--line skeleton--md" />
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
