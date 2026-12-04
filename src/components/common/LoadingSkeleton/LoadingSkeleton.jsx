import './LoadingSkeleton.css'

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
