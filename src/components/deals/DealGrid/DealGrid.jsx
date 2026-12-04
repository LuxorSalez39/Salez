import DealCard from '../DealCard/DealCard'
import { DealCardSkeleton } from '../../common/LoadingSkeleton/LoadingSkeleton'

export default function DealGrid({ deals = [], loading = false, skeletonCount = 8 }) {
  if (loading) {
    return (
      <div className="deal-grid">
        {Array.from({ length: skeletonCount }).map((_, i) => <DealCardSkeleton key={i} />)}
      </div>
    )
  }
  return (
    <div className="deal-grid">
      {deals.map((deal) => <DealCard key={deal.id} {...deal} />)}
    </div>
  )
}
