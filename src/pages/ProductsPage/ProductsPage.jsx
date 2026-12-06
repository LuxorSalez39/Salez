import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { catalogService } from '../../services/catalogService'
import { useLocale } from '../../context/LocaleContext'
import { InlineLoading } from '../../components/common/LoadingSkeleton/LoadingSkeleton'
import EmptyState from '../../components/common/EmptyState/EmptyState'
import './ProductsPage.css'

function fmt(v){ const n=Number(v); return Number.isFinite(n)&&n>0?`${n.toLocaleString()} EGP`:null }

export default function ProductsPage() {
  const { locale } = useLocale(); const ar = locale === 'ar'
  const [items, setItems] = useState([])
  const [total, setTotal] = useState(0)
  const [page, setPage] = useState(1)
  const [q, setQ] = useState('')
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)
  const pageSize = 24

  useEffect(()=>{ const t=setTimeout(()=>setSearch(q.trim()), 350); return ()=>clearTimeout(t) },[q])
  useEffect(()=>{ setPage(1) },[search])

  useEffect(() => {
    let alive = true
    ;(async () => {
      setLoading(true)
      try {
        const res = await catalogService.getProducts({ page, pageSize, search })
        if (!alive) return
        setItems(res.items || [])
        setTotal(res.totalCount || 0)
      } finally { if (alive) setLoading(false) }
    })()
    return () => { alive = false }
  }, [page, search])

  const totalPages = Math.max(1, Math.ceil(total / pageSize))

  return (
    <main className="main-content">
      <div className="container products-page">
        <div className="products-page__header">
          <div>
            <span className="eyebrow">{ar ? '???? ????????' : 'Browse products'}</span>
            <h1 className="text-page">{ar ? '????????' : 'Products'}</h1>
            <p className="text-secondary">{ar ? '????? ?????? ??????? ??????? ?? ??????.' : 'Discover products from local stores in Luxor.'}</p>
          </div>
          <div className="products-page__search">
            <input className="input" value={q} onChange={(e)=>setQ(e.target.value)} placeholder={ar ? '???? ?? ????...' : 'Search products...'} />
          </div>
        </div>

        {loading ? <div className="admin-card"><div className="admin-empty"><InlineLoading label={ar?'???? ????? ????????...':'Loading products...'} /></div></div> : null}
        {!loading && !items.length ? <EmptyState title={ar?'?? ???? ??????':'No products found'} message={ar?'?? ??? ????? ?????? ???.':'No products have been added yet.'} /> : null}

        {!loading && items.length ? (
          <>
            <div className="products-grid">
              {items.map((p) => {
                const name = ar ? (p.nameAr || p.nameEn) : (p.nameEn || p.nameAr)
                const store = ar ? (p.storeNameAr || p.storeNameEn) : (p.storeNameEn || p.storeNameAr)
                return (
                  <article key={p.id} className="product-card">
                    <Link to={p.storeSlug ? `/stores/${p.storeSlug}` : '/stores'} className="product-card__media">
                      {p.image ? <img src={p.image} alt={name} loading="lazy" /> : <div className="product-card__placeholder" />}
                    </Link>
                    <div className="product-card__body">
                      {store ? <span className="product-card__store">{store}</span> : null}
                      <h3 className="product-card__title">{name}</h3>
                      <div className="product-card__meta">
                        <span className="product-card__price">{fmt(p.price) || (ar ? '????? ??? ???????' : 'Contact for price')}</span>
                        {p.categoryNameEn || p.categoryNameAr ? <span className="product-card__category">{ar ? p.categoryNameAr : p.categoryNameEn}</span> : null}
                      </div>
                    </div>
                  </article>
                )
              })}
            </div>
            <div className="products-page__pager">
              <button className="button button--secondary button--small" disabled={page<=1} onClick={()=>setPage(p=>p-1)}>{ar?'??????':'Previous'}</button>
              <span className="text-secondary">{ar?`???? ${page} ?? ${totalPages}`:`Page ${page} of ${totalPages}`}</span>
              <button className="button button--secondary button--small" disabled={page>=totalPages} onClick={()=>setPage(p=>p+1)}>{ar?'??????':'Next'}</button>
            </div>
          </>
        ) : null}
      </div>
    </main>
  )
}
