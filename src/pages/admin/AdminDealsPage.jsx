import { useEffect, useMemo, useState } from 'react'
import { Plus, Pencil, Trash2, Star, Eye, EyeOff } from 'lucide-react'
import { adminService } from '../../services/adminService'
import { useLocale } from '../../context/LocaleContext'
import { useToast } from '../../components/admin/Toast/useToast'
import Modal from '../../components/admin/Modal/Modal'
import { TableSkeleton } from '../../components/common/LoadingSkeleton/LoadingSkeleton'
import '../admin/admin.css'

const emptyDeal = {
  title_en: '',
  title_ar: '',
  description_en: '',
  description_ar: '',
  image_url: '',
  store_id: '',
  category_id: '',
  location_id: '',
  deal_type: 'discount',
  gender: 'unisex',
  original_price: '',
  sale_price: '',
  discount_percent: '',
  starts_at: '',
  ends_at: '',
  is_active: true,
  is_featured: false,
}

function calcDiscountPercent(originalPrice, salePrice) {
  const orig = Number(originalPrice)
  const sale = Number(salePrice)
  if (!Number.isFinite(orig) || !Number.isFinite(sale) || orig <= 0 || sale < 0 || sale >= orig) {
    return ''
  }
  return String(Math.round(((orig - sale) / orig) * 100))
}

function getDisplayDiscount(deal) {
  const raw = deal.discount_percent ?? deal.discount_percentage
  if (raw !== null && raw !== undefined && raw !== '') {
    return Number(raw)
  }
  const computed = calcDiscountPercent(deal.original_price, deal.sale_price)
  return computed === '' ? 0 : Number(computed)
}

function formatEgp(value) {
  if (value === null || value === undefined || value === '') return '—'
  const num = Number(value)
  if (!Number.isFinite(num)) return '—'
  return `${num.toLocaleString()} EGP`
}

function toDatetimeLocal(isoString) {
  if (!isoString) return ''
  const d = new Date(isoString)
  if (Number.isNaN(d.getTime())) return ''
  const pad = (n) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`
}

function fromDatetimeLocal(localVal) {
  if (!localVal) return null
  const d = new Date(localVal)
  return Number.isNaN(d.getTime()) ? null : d.toISOString()
}

export default function AdminDealsPage() {
  const { locale } = useLocale()
  const ar = locale === 'ar'
  const toast = useToast()

  const [deals, setDeals] = useState([])
  const [stores, setStores] = useState([])
  const [categories, setCategories] = useState([])
  const [locations, setLocations] = useState([])
  const [loading, setLoading] = useState(true)
  const [q, setQ] = useState('')
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [page, setPage] = useState(1)
  const [totalCount, setTotalCount] = useState(0)
  const [totalPages, setTotalPages] = useState(1)
  const pageSize = 20
  const [modal, setModal] = useState(false)
  const [saving, setSaving] = useState(false)
  const [busyId, setBusyId] = useState(null)
  const [form, setForm] = useState(emptyDeal)
  const [editingId, setEditingId] = useState(null)

  useEffect(() => { const t = setTimeout(() => { setPage(1); setSearch(q.trim()) }, 350); return () => clearTimeout(t) }, [q])
  useEffect(() => { setPage(1) }, [statusFilter])

  const loadDeals = async ({ silent = false } = {}) => {
    if (!silent) setLoading(true)
    try {
      const [dRes, sRes, cRes, lRes] = await Promise.all([
        adminService.listDeals({ page, pageSize, search, status: statusFilter }),
        stores.length ? Promise.resolve({ items: stores }) : adminService.listStores({ page: 1, pageSize: 200 }),
        categories.length ? Promise.resolve(categories) : adminService.listCategories(),
        locations.length ? Promise.resolve(locations) : adminService.listLocations(),
      ])
      setDeals(dRes.items || [])
      setTotalCount(dRes.totalCount || 0)
      setTotalPages(dRes.totalPages || 1)
      if (!stores.length) setStores(sRes.items || [])
      if (!categories.length) setCategories(cRes || [])
      if (!locations.length) setLocations(lRes || [])
    } catch (e) { toast.error(e.message) }
    finally { if (!silent) setLoading(false) }
  }

  useEffect(() => { loadDeals() // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page, search, statusFilter])

  const filtered = deals

  const openNew = () => {
    setEditingId(null)
    setForm({
      ...emptyDeal,
      store_id: stores[0]?.id || '',
      category_id: categories[0]?.id || '',
      location_id: locations[0]?.id || '',
    })
    setModal(true)
  }

  const openEdit = (d) => {
    setEditingId(d.id)
    setForm({
      title_en: d.title_en || '',
      title_ar: d.title_ar || '',
      description_en: d.description_en || '',
      description_ar: d.description_ar || '',
      image_url: d.image_url || '',
      store_id: d.store_id || '',
      category_id: d.category_id || '',
      location_id: d.location_id || '',
      deal_type: d.deal_type || 'discount',
      gender: d.gender || 'unisex',
      original_price: d.original_price ?? '',
      sale_price: d.sale_price ?? '',
      discount_percent: d.discount_percent ?? d.discount_percentage ?? '',
      starts_at: toDatetimeLocal(d.starts_at),
      ends_at: toDatetimeLocal(d.ends_at),
      is_active: Boolean(d.is_active),
      is_featured: Boolean(d.is_featured),
    })
    setModal(true)
  }

  const set = (k, v) => {
    setForm((prev) => {
      const next = { ...prev, [k]: v }
      if (k === 'original_price' || k === 'sale_price') {
        const autoPct = calcDiscountPercent(next.original_price, next.sale_price)
        if (autoPct !== '') {
          next.discount_percent = autoPct
        }
      }
      return next
    })
  }

  const enrichDeal = (saved, base = {}) => {
    const store = stores.find((st) => st.id === (saved.store_id || null)) || base.store || null
    const category = categories.find((c) => c.id === (saved.category_id || null)) || base.category || null
    const location = locations.find((l) => l.id === (saved.location_id || null)) || base.location || null
    return { ...base, ...saved, store, category, location }
  }
  const patchLocal = (id, patch) => setDeals((prev) => prev.map((x) => (x.id === id ? { ...x, ...patch } : x)))

  const save = async (e) => {
    e.preventDefault()
    setSaving(true)
    try {
      const origNum = form.original_price === '' ? null : Number(form.original_price)
      const saleNum = form.sale_price === '' ? null : Number(form.sale_price)
      const pctNum = form.discount_percent === '' ? null : Math.max(0, Math.min(100, Number(form.discount_percent)))
      const validPct = pctNum !== null && Number.isFinite(pctNum) ? pctNum : null
      const payload = {
        title_en: form.title_en.trim(), title_ar: form.title_ar.trim(),
        description_en: form.description_en.trim() || null, description_ar: form.description_ar.trim() || null,
        image_url: form.image_url.trim() || null,
        store_id: form.store_id || null, category_id: form.category_id || null, location_id: form.location_id || null,
        deal_type: form.deal_type || 'discount', gender: form.gender || 'unisex',
        original_price: origNum !== null && Number.isFinite(origNum) ? origNum : null,
        sale_price: saleNum !== null && Number.isFinite(saleNum) ? saleNum : null,
        discount_percent: validPct,
        starts_at: fromDatetimeLocal(form.starts_at) || new Date().toISOString(),
        ends_at: fromDatetimeLocal(form.ends_at) || new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
        is_active: Boolean(form.is_active), is_featured: Boolean(form.is_featured),
      }
      const saved = editingId ? await adminService.updateDeal(editingId, payload) : await adminService.createDeal(payload)
      toast.success(ar ? '?? ??? ?????' : 'Deal saved')
      setModal(false)
      await loadDeals({ silent: true })
    } catch (err) { toast.error(err.message) } finally { setSaving(false) }
  }

  const remove = async (id) => {
    if (!confirm(ar ? '??? ??? ??????' : 'Delete this deal?')) return
    setBusyId(id)
    try { await adminService.deleteDeal(id); setDeals((prev) => prev.filter((x) => x.id !== id)); toast.success(ar ? '?? ??? ?????' : 'Deal deleted') }
    catch (err) { toast.error(err.message) } finally { setBusyId(null) }
  }

  const toggleFeatured = async (d) => {
    setBusyId(d.id)
    try { const saved = await adminService.updateDeal(d.id, { is_featured: !d.is_featured }); patchLocal(d.id, saved) }
    catch (err) { toast.error(err.message) } finally { setBusyId(null) }
  }

  const toggleActive = async (d) => {
    setBusyId(d.id)
    try { const saved = await adminService.updateDeal(d.id, { is_active: !d.is_active }); patchLocal(d.id, saved) }
    catch (err) { toast.error(err.message) } finally { setBusyId(null) }
  }

  return (
    <div className="admin-page">
      <div className="admin-page__header">
        <div>
          <h1 className="admin-page__title">{ar ? 'العروض' : 'Deals'}</h1>
          <p className="admin-page__subtitle">
            {ar
              ? 'إدارة العروض والأسعار ونسب الخصم.'
              : 'Manage deals, sale prices, and discount percentages.'}
          </p>
        </div>
        <div className="admin-page__actions">
          <button className="button button--primary button--small" onClick={openNew}>
            <Plus size={16} /> {ar ? 'إضافة عرض' : 'Add deal'}
          </button>
        </div>
      </div>

      <div className="admin-card">
        <div className="admin-card__header">
          <h2 className="admin-card__title">
            {ar ? 'كل العروض' : 'All deals'} ({filtered.length})
          </h2>
          <div className="admin-toolbar">
            <select
              className="input"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="all">{ar ? 'الكل' : 'All'}</option>
              <option value="active">{ar ? 'نشط' : 'Active'}</option>
              <option value="inactive">{ar ? 'غير نشط' : 'Inactive'}</option>
              <option value="featured">{ar ? 'مميز' : 'Featured'}</option>
            </select>
            <input
              className="input"
              placeholder={ar ? 'بحث...' : 'Search...'}
              value={q}
              onChange={(e) => setQ(e.target.value)}
            />
          </div>
        </div>

        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th>{ar ? 'العرض' : 'Deal'}</th>
                <th>{ar ? 'المتجر' : 'Store'}</th>
                <th>{ar ? 'السعر' : 'Price'}</th>
                <th>{ar ? 'نسبة الخصم' : 'Discount %'}</th>
                <th>{ar ? 'الحالة' : 'Status'}</th>
                <th>{ar ? 'إجراءات' : 'Actions'}</th>
              </tr>
            </thead>
            <tbody>
              {loading ? <TableSkeleton rows={6} cols={6} /> : null}

              {!loading && !filtered.length ? (
                <tr>
                  <td colSpan="6" className="admin-empty">
                    {ar ? 'لا توجد عروض' : 'No deals found'}
                  </td>
                </tr>
              ) : null}

              {filtered.map((d) => {
                const discountPct = getDisplayDiscount(d)
                return (
                  <tr key={d.id} style={busyId === d.id ? { opacity: 0.6 } : undefined}>
                    <td>
                      <div className="admin-table__main">{ar ? d.title_ar : d.title_en}</div>
                      <div className="admin-table__sub">
                        {ar ? d.category?.name_ar : d.category?.name_en || d.deal_type}
                      </div>
                    </td>
                    <td>{ar ? d.store?.name_ar : d.store?.name_en || '—'}</td>
                    <td>
                      <div className="admin-table__main">{formatEgp(d.sale_price)}</div>
                      {d.original_price ? (
                        <div className="admin-table__sub">
                          <s>{formatEgp(d.original_price)}</s>
                        </div>
                      ) : null}
                    </td>
                    <td>
                      <span className="admin-pill admin-pill--accent">{discountPct}%</span>
                    </td>
                    <td>
                      <span
                        className={`admin-pill ${d.is_active ? 'admin-pill--success' : 'admin-pill--warn'
                          }`}
                      >
                        {d.is_active ? (ar ? 'نشط' : 'Active') : ar ? 'غير نشط' : 'Inactive'}
                      </span>
                    </td>
                    <td>
                      <div className="admin-table__actions">
                        <button
                          className="button button--secondary button--small"
                          onClick={() => openEdit(d)}
                          title="Edit"
                          disabled={busyId === d.id}
                        >
                          <Pencil size={14} />
                        </button>
                        <button
                          className="button button--secondary button--small"
                          onClick={() => toggleActive(d)}
                          title="Toggle active"
                          disabled={busyId === d.id}
                        >
                          {d.is_active ? <EyeOff size={14} /> : <Eye size={14} />}
                        </button>
                        <button
                          className="button button--secondary button--small"
                          onClick={() => toggleFeatured(d)}
                          title="Feature"
                          disabled={busyId === d.id}
                        >
                          <Star size={14} />
                        </button>
                        <button
                          className="button button--secondary button--small"
                          onClick={() => remove(d.id)}
                          title="Delete"
                          disabled={busyId === d.id}
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
        <div className="admin-pager">
          <span className="admin-pager__info">{ar ? `????????: ${totalCount}` : `Total: ${totalCount}`}</span>
          <div className="admin-pager__actions">
            <button className="button button--secondary button--small" disabled={page<=1 || loading} onClick={()=>setPage(p=>p-1)}>{ar?'??????':'Previous'}</button>
            <span className="admin-pager__page">{ar?`???? ${page} ?? ${totalPages}`:`Page ${page} of ${totalPages}`}</span>
            <button className="button button--secondary button--small" disabled={page>=totalPages || loading} onClick={()=>setPage(p=>p+1)}>{ar?'??????':'Next'}</button>
          </div>
        </div>
      </div>

      <Modal
        open={modal}
        title={editingId ? (ar ? 'تعديل عرض' : 'Edit deal') : ar ? 'إضافة عرض' : 'Add deal'}
        onClose={() => setModal(false)}
        wide
        footer={
          <>
            <button className="button button--secondary" onClick={() => setModal(false)}>
              {ar ? 'إلغاء' : 'Cancel'}
            </button>
            <button className="button button--primary" disabled={saving} onClick={save}>
              {saving ? (ar ? 'جارٍ الحفظ...' : 'Saving...') : ar ? 'حفظ' : 'Save'}
            </button>
          </>
        }
      >
        <form className="admin-form" onSubmit={save}>
          <div className="admin-form__grid">
            <label>
              {ar ? 'العنوان (EN)' : 'Title (EN)'}
              <input
                className="input"
                value={form.title_en}
                onChange={(e) => set('title_en', e.target.value)}
                required
              />
            </label>
            <label>
              {ar ? 'العنوان (AR)' : 'Title (AR)'}
              <input
                className="input"
                value={form.title_ar}
                onChange={(e) => set('title_ar', e.target.value)}
                required
              />
            </label>
            <label>
              {ar ? 'المتجر' : 'Store'}
              <select
                className="input"
                value={form.store_id}
                onChange={(e) => set('store_id', e.target.value)}
                required
              >
                <option value="">{ar ? 'اختر متجر' : 'Select store'}</option>
                {stores.map((s) => (
                  <option key={s.id} value={s.id}>
                    {ar ? s.name_ar : s.name_en}
                  </option>
                ))}
              </select>
            </label>
            <label>
              {ar ? 'التصنيف' : 'Category'}
              <select
                className="input"
                value={form.category_id}
                onChange={(e) => set('category_id', e.target.value)}
              >
                <option value="">{ar ? 'اختر تصنيف' : 'Select category'}</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {ar ? c.name_ar : c.name_en}
                  </option>
                ))}
              </select>
            </label>
            <label>
              {ar ? 'المنطقة' : 'Location'}
              <select
                className="input"
                value={form.location_id}
                onChange={(e) => set('location_id', e.target.value)}
              >
                <option value="">{ar ? 'اختر منطقة' : 'Select location'}</option>
                {locations.map((l) => (
                  <option key={l.id} value={l.id}>
                    {ar ? l.name_ar : l.name_en}
                  </option>
                ))}
              </select>
            </label>
            <label>
              {ar ? 'الفئة' : 'Gender'}
              <select
                className="input"
                value={form.gender}
                onChange={(e) => set('gender', e.target.value)}
              >
                <option value="unisex">unisex</option>
                <option value="men">men</option>
                <option value="women">women</option>
                <option value="kids">kids</option>
              </select>
            </label>
            <label>
              {ar ? 'السعر الأصلي' : 'Original price'}
              <input
                type="number"
                step="0.01"
                className="input"
                value={form.original_price}
                onChange={(e) => set('original_price', e.target.value)}
                required
              />
            </label>
            <label>
              {ar ? 'سعر العرض' : 'Sale price'}
              <input
                type="number"
                step="0.01"
                className="input"
                value={form.sale_price}
                onChange={(e) => set('sale_price', e.target.value)}
                required
              />
            </label>
            <label>
              {ar ? 'نسبة الخصم (%)' : 'Discount (%)'}
              <input
                type="number"
                min="0"
                max="100"
                className="input"
                value={form.discount_percent}
                onChange={(e) => set('discount_percent', e.target.value)}
              />
            </label>
            <label>
              {ar ? 'تاريخ البداية' : 'Start date'}
              <input
                type="datetime-local"
                className="input"
                value={form.starts_at}
                onChange={(e) => set('starts_at', e.target.value)}
              />
            </label>
            <label>
              {ar ? 'تاريخ الانتهاء' : 'Expiration date'}
              <input
                type="datetime-local"
                className="input"
                value={form.ends_at}
                onChange={(e) => set('ends_at', e.target.value)}
              />
            </label>
            <label className="span-2">
              {ar ? 'رابط الصورة' : 'Image URL'}
              <input
                className="input"
                value={form.image_url}
                onChange={(e) => set('image_url', e.target.value)}
              />
            </label>
            <label className="span-2">
              {ar ? 'الوصف (EN)' : 'Description (EN)'}
              <textarea
                className="input"
                value={form.description_en}
                onChange={(e) => set('description_en', e.target.value)}
              />
            </label>
            <label className="span-2">
              {ar ? 'الوصف (AR)' : 'Description (AR)'}
              <textarea
                className="input"
                value={form.description_ar}
                onChange={(e) => set('description_ar', e.target.value)}
              />
            </label>
            <label className="admin-form__check">
              <input
                type="checkbox"
                checked={form.is_active}
                onChange={(e) => set('is_active', e.target.checked)}
              />{' '}
              {ar ? 'عرض نشط' : 'Active deal'}
            </label>
            <label className="admin-form__check">
              <input
                type="checkbox"
                checked={form.is_featured}
                onChange={(e) => set('is_featured', e.target.checked)}
              />{' '}
              {ar ? 'عرض مميز' : 'Featured deal'}
            </label>
          </div>
        </form>
      </Modal>
    </div>
  )
}