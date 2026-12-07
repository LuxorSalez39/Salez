import { useEffect, useMemo, useState } from 'react'
import { Plus, Pencil, Trash2, BadgeCheck, Eye, EyeOff } from 'lucide-react'
import { adminService } from '../../services/adminService'
import { useLocale } from '../../context/LocaleContext'
import { useToast } from '../../components/admin/Toast/useToast'
import Modal from '../../components/admin/Modal/Modal'
import { TableSkeleton } from '../../components/common/LoadingSkeleton/LoadingSkeleton'
import '../admin/admin.css'

const empty = {
  name_en: '', name_ar: '', slug: '', description_en: '', description_ar: '',
  logo_url: '', cover_url: '', phone: '', whatsapp: '', address_en: '', address_ar: '',
  location_id: '', latitude: '', longitude: '', status: 'active',
  is_featured: false, is_verified: false, categoryIds: [],
}

function parseOptionalCoord(val) {
  if (val === '' || val === null || val === undefined) return null
  const num = Number(val)
  return Number.isFinite(num) ? num : null
}

function slugify(text) {
  return String(text || '').toLowerCase().trim().replace(/[^a-z0-9\s-]/g, '').replace(/\s+/g, '-').replace(/-+/g, '-')
}

export default function AdminStoresPage() {
  const { locale } = useLocale()
  const ar = locale === 'ar'
  const toast = useToast()

  const [items, setItems] = useState([])
  const [categories, setCategories] = useState([])
  const [locations, setLocations] = useState([])
  const [loading, setLoading] = useState(true)
  const [q, setQ] = useState('')
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)
  const [totalCount, setTotalCount] = useState(0)
  const [totalPages, setTotalPages] = useState(1)
  const pageSize = 20
  const [modal, setModal] = useState(false)
  const [saving, setSaving] = useState(false)
  const [busyId, setBusyId] = useState(null)
  const [form, setForm] = useState(empty)
  const [editingId, setEditingId] = useState(null)
  const [slugTouched, setSlugTouched] = useState(false)

  useEffect(() => { const t = setTimeout(() => { setPage(1); setSearch(q.trim()) }, 350); return () => clearTimeout(t) }, [q])

  const loadStores = async ({ silent = false } = {}) => {
    if (!silent) setLoading(true)
    try {
      const [sRes, c, l] = await Promise.all([
        adminService.listStores({ page, pageSize, search }),
        categories.length ? Promise.resolve(categories) : adminService.listCategories(),
        locations.length ? Promise.resolve(locations) : adminService.listLocations(),
      ])
      setItems(sRes.items || [])
      setTotalCount(sRes.totalCount || 0)
      setTotalPages(sRes.totalPages || 1)
      if (!categories.length) setCategories(c || [])
      if (!locations.length) setLocations(l || [])
    } catch (e) { toast.error(e.message) }
    finally { if (!silent) setLoading(false) }
  }

  useEffect(() => {
    loadStores()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page, search])

  const filtered = items

  const openNew = () => { setEditingId(null); setSlugTouched(false); setForm(empty); setModal(true) }

  const openEdit = (s) => {
    setEditingId(s.id)
    setSlugTouched(true)
    setForm({
      name_en: s.name_en || '', name_ar: s.name_ar || '', slug: s.slug || '',
      description_en: s.description_en || '', description_ar: s.description_ar || '',
      logo_url: s.logo_url || '', cover_url: s.cover_url || '',
      phone: s.phone || '', whatsapp: s.whatsapp || '',
      address_en: s.address_en || '', address_ar: s.address_ar || '',
      location_id: s.location_id || '', latitude: s.latitude ?? '', longitude: s.longitude ?? '',
      status: s.status || 'active', is_featured: Boolean(s.is_featured), is_verified: Boolean(s.is_verified),
      categoryIds: (s.store_categories || []).map((x) => x?.category?.id).filter(Boolean),
    })
    setModal(true)
  }

  const set = (k, v) => {
    if (k === 'slug') setSlugTouched(true)
    setForm((f) => {
      const next = { ...f, [k]: v }
      if (k === 'name_en' && !slugTouched && !editingId) next.slug = slugify(v)
      return next
    })
  }

  const enrichStore = (saved, base = {}) => {
    const location = locations.find((l) => l.id === (saved.location_id || null)) || base.location || null
    const store_categories = (form.categoryIds || []).map((id) => {
      const cat = categories.find((c) => c.id === id)
      return cat ? { category: { id: cat.id, name_ar: cat.name_ar, name_en: cat.name_en, slug: cat.slug } } : null
    }).filter(Boolean)
    return { ...base, ...saved, location, store_categories }
  }

  const save = async (e) => {
    e.preventDefault()
    setSaving(true)
    try {
      const payload = {
        name_en: form.name_en.trim(), name_ar: form.name_ar.trim(), slug: slugify(form.slug || form.name_en),
        description_en: form.description_en.trim() || null, description_ar: form.description_ar.trim() || null,
        logo_url: form.logo_url.trim() || null, cover_url: form.cover_url.trim() || null,
        phone: form.phone.trim() || null, whatsapp: form.whatsapp.trim() || null,
        address_en: form.address_en.trim() || null, address_ar: form.address_ar.trim() || null,
        location_id: form.location_id || null, latitude: parseOptionalCoord(form.latitude), longitude: parseOptionalCoord(form.longitude),
        status: form.status || 'active', is_featured: Boolean(form.is_featured), is_verified: Boolean(form.is_verified),
      }

      const saved = editingId ? await adminService.updateStore(editingId, payload) : await adminService.createStore(payload)
      const storeId = saved?.id || editingId
      if (storeId) await adminService.setStoreCategories(storeId, form.categoryIds)

      toast.success(ar ? '?? ?????' : 'Saved')
      setModal(false)
      await loadStores({ silent: true })
    } catch (e2) {
      toast.error(e2.message)
    } finally {
      setSaving(false)
    }
  }

  const remove = async (id) => {
    if (!confirm(ar ? '??? ???????' : 'Delete this store?')) return
    setBusyId(id)
    try {
      await adminService.deleteStore(id)
      toast.success(ar ? '?? ?????' : 'Deleted')
      await loadStores({ silent: true })
    } catch (e) { toast.error(e.message) }
    finally { setBusyId(null) }
  }

  const patchLocal = (id, patch) => setItems((prev) => prev.map((x) => (x.id === id ? { ...x, ...patch } : x)))

  const toggle = async (s, field) => {
    setBusyId(s.id)
    try {
      const saved = await adminService.updateStore(s.id, { [field]: !s[field] })
      patchLocal(s.id, saved)
    } catch (e) { toast.error(e.message) }
    finally { setBusyId(null) }
  }

  const toggleStatus = async (s) => {
    setBusyId(s.id)
    try {
      const nextStatus = s.status === 'active' ? 'suspended' : 'active'
      const saved = await adminService.updateStore(s.id, { status: nextStatus })
      patchLocal(s.id, saved)
    } catch (e) { toast.error(e.message) }
    finally { setBusyId(null) }
  }

  return (
    <div className="admin-page">
      <div className="admin-page__header">
        <div>
          <h1 className="admin-page__title">{ar ? '???????' : 'Stores'}</h1>
          <p className="admin-page__subtitle">{ar ? '????? ?????? ?????? ???????.' : 'Add, edit, and manage stores.'}</p>
        </div>
        <div className="admin-page__actions">
          <button className="button button--primary button--small" onClick={openNew}><Plus size={16} /> {ar ? '????? ????' : 'Add store'}</button>
        </div>
      </div>

      <div className="admin-card">
        <div className="admin-card__header">
          <h2 className="admin-card__title">{ar ? '?? ???????' : 'All stores'} ({totalCount})</h2>
          <div className="admin-toolbar">
            <input className="input" placeholder={ar ? '???...' : 'Search...'} value={q} onChange={(e) => setQ(e.target.value)} />
          </div>
        </div>

        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th>{ar ? '??????' : 'Store'}</th>
                <th>{ar ? '??????' : 'Location'}</th>
                <th>{ar ? '??????' : 'Status'}</th>
                <th>{ar ? '??????' : 'Flags'}</th>
                <th>{ar ? '???????' : 'Actions'}</th>
              </tr>
            </thead>
            <tbody>
              {loading ? <TableSkeleton rows={6} cols={5} /> : null}
              {!loading && !filtered.length ? (
                <tr><td colSpan="5" className="admin-empty">{ar ? '?? ???? ?????' : 'No stores found'}</td></tr>
              ) : null}
              {!loading && filtered.map((s) => (
                <tr key={s.id} style={busyId === s.id ? { opacity: 0.6 } : undefined}>
                  <td>
                    <div className="admin-table__main">{ar ? s.name_ar : s.name_en}</div>
                    <div className="admin-table__sub">{s.slug}{s.phone ? ` ? ${s.phone}` : ''}</div>
                  </td>
                  <td>{ar ? s.location?.name_ar : s.location?.name_en || '-'}</td>
                  <td>
                    <span className={`admin-pill ${s.status === 'active' ? 'admin-pill--success' : 'admin-pill--warn'}`}>
                      {s.status === 'active' ? (ar ? '???' : 'Active') : (ar ? '?????' : 'Suspended')}
                    </span>
                  </td>
                  <td>
                    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                      {s.is_verified ? <span className="admin-pill admin-pill--accent">{ar ? '????' : 'Verified'}</span> : null}
                      {s.is_featured ? <span className="admin-pill admin-pill--success">{ar ? '????' : 'Featured'}</span> : null}
                    </div>
                  </td>
                  <td>
                    <div className="admin-table__actions">
                      <button className="button button--secondary button--small" onClick={() => openEdit(s)} title="Edit" disabled={busyId === s.id}><Pencil size={14} /></button>
                      <button className="button button--secondary button--small" onClick={() => toggleStatus(s)} title="Publish/Unpublish" disabled={busyId === s.id}>{s.status === 'active' ? <EyeOff size={14} /> : <Eye size={14} />}</button>
                      <button className="button button--secondary button--small" onClick={() => toggle(s, 'is_verified')} title="Verify" disabled={busyId === s.id}><BadgeCheck size={14} /></button>
                      <button className="button button--secondary button--small" onClick={() => remove(s.id)} title="Delete" disabled={busyId === s.id}><Trash2 size={14} /></button>
                    </div>
                  </td>
                </tr>
              ))}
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

      <Modal open={modal} title={editingId ? (ar ? '????? ????' : 'Edit store') : (ar ? '????? ????' : 'Add store')} onClose={() => setModal(false)} wide
        footer={<>
          <button className="button button--secondary" onClick={() => setModal(false)} disabled={saving}>{ar ? '?????' : 'Cancel'}</button>
          <button className="button button--primary" disabled={saving} onClick={save}>{saving ? (ar ? '???? ?????...' : 'Saving...') : (ar ? '???' : 'Save')}</button>
        </>}>
        <form className="admin-form" onSubmit={save}>
          <div className="admin-form__grid">
            <label>{ar ? '????? (EN)' : 'Name (EN)'}<input className="input" value={form.name_en} onChange={(e) => set('name_en', e.target.value)} required /></label>
            <label>{ar ? '????? (AR)' : 'Name (AR)'}<input className="input" value={form.name_ar} onChange={(e) => set('name_ar', e.target.value)} required /></label>
            <label>{ar ? 'Slug' : 'Slug'}<input className="input" value={form.slug} onChange={(e) => set('slug', e.target.value)} required /></label>
            <label>{ar ? '??????' : 'Status'}
              <select className="input" value={form.status} onChange={(e) => set('status', e.target.value)}>
                <option value="active">active</option><option value="pending">pending</option><option value="suspended">suspended</option><option value="archived">archived</option>
              </select>
            </label>
            <label className="span-2">{ar ? '????? (EN)' : 'Description (EN)'}<textarea className="input" value={form.description_en} onChange={(e) => set('description_en', e.target.value)} /></label>
            <label className="span-2">{ar ? '????? (AR)' : 'Description (AR)'}<textarea className="input" value={form.description_ar} onChange={(e) => set('description_ar', e.target.value)} /></label>
            <label>{ar ? '??????' : 'Phone'}<input className="input" value={form.phone} onChange={(e) => set('phone', e.target.value)} /></label>
            <label>{ar ? '??????' : 'WhatsApp'}<input className="input" value={form.whatsapp} onChange={(e) => set('whatsapp', e.target.value)} /></label>
            <label>{ar ? '??????? (EN)' : 'Address (EN)'}<input className="input" value={form.address_en} onChange={(e) => set('address_en', e.target.value)} /></label>
            <label>{ar ? '??????? (AR)' : 'Address (AR)'}<input className="input" value={form.address_ar} onChange={(e) => set('address_ar', e.target.value)} /></label>
            <label>{ar ? '??????' : 'Location'}
              <select className="input" value={form.location_id} onChange={(e) => set('location_id', e.target.value)}>
                <option value="">{ar ? '????' : 'Select'}</option>
                {locations.map((l) => <option key={l.id} value={l.id}>{ar ? l.name_ar : l.name_en}</option>)}
              </select>
            </label>
            <label>{ar ? '???????' : 'Category'}
              <select className="input" value={form.categoryIds[0] || ''} onChange={(e) => set('categoryIds', e.target.value ? [e.target.value] : [])}>
                <option value="">{ar ? '????' : 'Select'}</option>
                {categories.map((c) => <option key={c.id} value={c.id}>{ar ? c.name_ar : c.name_en}</option>)}
              </select>
            </label>
            <label>{ar ? 'Latitude' : 'Latitude'}<input className="input" value={form.latitude} onChange={(e) => set('latitude', e.target.value)} /></label>
            <label>{ar ? 'Longitude' : 'Longitude'}<input className="input" value={form.longitude} onChange={(e) => set('longitude', e.target.value)} /></label>
            <label className="span-2">{ar ? '???? ??????' : 'Logo URL'}<input className="input" value={form.logo_url} onChange={(e) => set('logo_url', e.target.value)} /></label>
            <label className="span-2">{ar ? '???? ??????' : 'Cover URL'}<input className="input" value={form.cover_url} onChange={(e) => set('cover_url', e.target.value)} /></label>
            <label className="admin-form__check"><input type="checkbox" checked={form.is_featured} onChange={(e) => set('is_featured', e.target.checked)} /> {ar ? '???? ????' : 'Featured store'}</label>
            <label className="admin-form__check"><input type="checkbox" checked={form.is_verified} onChange={(e) => set('is_verified', e.target.checked)} /> {ar ? '???? ????' : 'Verified store'}</label>
          </div>
        </form>
      </Modal>
    </div>
  )
}
