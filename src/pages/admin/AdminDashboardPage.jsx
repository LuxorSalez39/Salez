import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Store, Tags, TicketPercent, BadgeCheck, Package, LayoutGrid } from 'lucide-react'
import { adminService } from '../../services/adminService'
import { useLocale } from '../../context/LocaleContext'
import { InlineLoading } from '../../components/common/LoadingSkeleton/LoadingSkeleton'
import './admin.css'

export default function AdminDashboardPage() {
  const { locale } = useLocale()
  const ar = locale === 'ar'
  const [stats, setStats] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    let alive = true
    ;(async () => {
      try { setStats(await adminService.getOverviewStats()) }
      catch (e) { if (alive) setError(e.message) }
      finally { if (alive) setLoading(false) }
    })()
    return () => { alive = false }
  }, [])

  const cards = [
    { label: ar ? '???????' : 'Stores', value: stats?.stores ?? 0, icon: Store, to: '/admin/stores', meta: ar ? '?????? ???????' : 'Total stores' },
    { label: ar ? '??????' : 'Deals', value: stats?.deals ?? 0, icon: Tags, to: '/admin/deals', meta: ar ? '?? ??????' : 'All deals' },
    { label: ar ? '?????? ??????' : 'Active Deals', value: stats?.activeDeals ?? 0, icon: BadgeCheck, to: '/admin/deals', meta: ar ? '?????? ???????' : 'Published to customers' },
    { label: ar ? '?????? ???????' : 'Featured Deals', value: stats?.featuredDeals ?? 0, icon: LayoutGrid, to: '/admin/deals', meta: ar ? '???? ?? ?????? ????????' : 'Shown on homepage' },
    { label: ar ? '?????????' : 'Categories', value: stats?.categories ?? 0, icon: Package, to: '/admin/categories', meta: ar ? '??????? ???????/??????' : 'Store/deal categories' },
    { label: ar ? '?????????' : 'Promotions', value: stats?.promotions ?? 0, icon: TicketPercent, to: '/admin/promotions', meta: ar ? '???? ????' : 'General promotions' },
  ]

  return (
    <div className="admin-page">
      <div className="admin-page__header">
        <div>
          <span className="eyebrow">{ar ? 'SALEZ Admin' : 'SALEZ Admin'}</span>
          <h1 className="admin-page__title">{ar ? '???? ????' : 'Overview'}</h1>
          <p className="admin-page__subtitle">{ar ? '???? ???? ?????? ??????.' : 'Quick summary and platform management.'}</p>
        </div>
        <div className="admin-page__actions">
          <Link className="button button--primary button--small" to="/admin/deals">{ar ? '????? ??????' : 'Manage deals'}</Link>
          <Link className="button button--secondary button--small" to="/admin/stores">{ar ? '????? ???????' : 'Manage stores'}</Link>
        </div>
      </div>

      {error ? <div className="admin-card"><div className="admin-empty admin-danger">{error}</div></div> : null}
      {loading ? <div className="admin-card"><div className="admin-empty"><InlineLoading label={ar ? '???? ????? ??????????...' : 'Loading stats...'} /></div></div> : null}

      {!loading && !error ? (
        <>
          <div className="admin-stats">
            {cards.map(({ label, value, icon: Icon, to, meta }) => (
              <Link key={label} to={to} className="admin-stat" style={{ textDecoration: 'none' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, alignItems: 'center' }}>
                  <span className="admin-stat__label">{label}</span>
                  <Icon size={18} color="var(--accent)" />
                </div>
                <div className="admin-stat__value">{value}</div>
                <div className="admin-stat__meta">{meta}</div>
              </Link>
            ))}
          </div>

          <div className="admin-card">
            <div className="admin-card__header"><h2 className="admin-card__title">{ar ? '??????? ???????' : 'Operational notes'}</h2></div>
            <div style={{ padding: 'var(--space-5)', color: 'var(--text-secondary)', display: 'grid', gap: 10 }}>
              <p>{ar ? '? ???? ?????? ?? ???? ?????? ??? ???????/???????.' : '? Approve/reject submitted deals from Deals by publishing/unpublishing (active toggle).'}</p>
              <p>{ar ? '? ???? ?????? ???????? ???????? ???? ????.' : '? Feature selected deals/stores to highlight them.'}</p>
              <p>{ar ? '? ??? ?????? ?????? ????? ?? ???? ????????.' : '? Add products with multiple images from the Products page.'}</p>
              <p>{ar ? '? ???? ?? ????? ?????? RLS ?? Supabase ??? ???????.' : '? Ensure Supabase RLS/admin policies are applied before production use (see supabase/admin_setup.sql).'}</p>
            </div>
          </div>
        </>
      ) : null}
    </div>
  )
}
