import DealCard from '../DealCard/DealCard'
import { DealCardSkeleton } from '../../common/LoadingSkeleton/LoadingSkeleton'
import { useLocale } from '../../../context/LocaleContext'

export default function DealGrid({ deals = [], loading = false, skeletonCount = 8 }) {
  const { t } = useLocale()
  if (loading) {
    return (
      <div className="deal-grid" aria-busy="true">
        <span className="visually-hidden" role="status">{t('common.loading')}</span>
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