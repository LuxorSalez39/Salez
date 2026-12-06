import { useEffect, useState } from 'react'
import { Plus, Pencil, Trash2, X } from 'lucide-react'
import { adminService } from '../../services/adminService'
import { useLocale } from '../../context/LocaleContext'
import { useToast } from '../../components/admin/Toast/useToast'
import Modal from '../../components/admin/Modal/Modal'
import { TableSkeleton } from '../../components/common/LoadingSkeleton/LoadingSkeleton'
import '../admin/admin.css'

const empty = { name_en:'', name_ar:'', description_en:'', description_ar:'', price:'', store_id:'', category_id:'', is_active:true, images:[''] }

export default function AdminProductsPage() {
  const { locale } = useLocale(); const ar = locale === 'ar'
  const toast = useToast()
  const [items, setItems] = useState([])
  const [stores, setStores] = useState([]); const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)
  const [q, setQ] = useState('')
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)
  const [totalCount, setTotalCount] = useState(0)
  const [totalPages, setTotalPages] = useState(1)
  const pageSize = 20
  const [modal, setModal] = useState(false); const [saving, setSaving] = useState(false); const [busyId, setBusyId] = useState(null)
  const [form, setForm] = useState(empty); const [editingId, setEditingId] = useState(null)

  useEffect(()=>{ const t=setTimeout(()=>{ setPage(1); setSearch(q.trim()) }, 350); return ()=>clearTimeout(t) },[q])
  const loadProducts = async ({ silent = false } = {}) => {
    if (!silent) setLoading(true)
    try {
      const [pRes, sRes, c] = await Promise.all([adminService.listProducts({ page, pageSize, search }), stores.length?Promise.resolve({items:stores}):adminService.listStores({ pageSize: 100 }), categories.length?Promise.resolve(categories):adminService.listCategories()])
      setItems(pRes.items || []); setTotalCount(pRes.totalCount || 0); setTotalPages(pRes.totalPages || 1)
      if (!stores.length) setStores(sRes.items || [])
      if (!categories.length) setCategories(c || [])
    } catch (e) { toast.error(e.message) } finally { if (!silent) setLoading(false) }
  }
  useEffect(() => { loadProducts() // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page, search])

  const set = (k,v) => setForm(f=>({...f,[k]:v}))
  const openNew = () => { setEditingId(null); setForm(empty); setModal(true) }
  const openEdit = (p) => {
    setEditingId(p.id)
    const images = (p.product_images || []).sort((a,b)=>(a.display_order??0)-(b.display_order??0)).map(i=>i.image_url)
    setForm({ name_en:p.name_en||'', name_ar:p.name_ar||'', description_en:p.description_en||'', description_ar:p.description_ar||'', price:p.price ?? '', store_id:p.store_id||'', category_id:p.category_id||'', is_active:!!p.is_active, images: images.length?images:[''] })
    setModal(true)
  }
  const setImage = (i, val) => setForm(f => { const images=[...f.images]; images[i]=val; return {...f, images} })
  const addImage = () => setForm(f => ({...f, images:[...f.images, '']}))
  const removeImage = (i) => setForm(f => ({...f, images:f.images.filter((_,idx)=>idx!==i)}))

  const enrich = (saved, base = {}) => {
    const store = stores.find((s) => s.id === (saved.store_id || null)) || base.store || null
    const category = categories.find((c) => c.id === (saved.category_id || null)) || base.category || null
    const imageUrls = form.images.map(s=>s.trim()).filter(Boolean)
    const product_images = (base.product_images && editingId) ? imageUrls.map((url,i)=>({ id: base.product_images[i]?.id || `tmp-${i}`, image_url:url, display_order:i })) : imageUrls.map((url,i)=>({ id:`tmp-${i}`, image_url:url, display_order:i }))
    return { ...base, ...saved, store, category, product_images }
  }

  const save = async (e) => {
    e.preventDefault(); setSaving(true)
    try {
      const payload = { name_en:form.name_en, name_ar:form.name_ar, description_en:form.description_en||null, description_ar:form.description_ar||null, price: form.price===''?null:Number(form.price), store_id:form.store_id||null, category_id:form.category_id||null, is_active:!!form.is_active }
      const imageUrls = form.images.map(s=>s.trim()).filter(Boolean)
      const saved = editingId ? await adminService.updateProduct(editingId, payload, imageUrls) : await adminService.createProduct(payload, imageUrls)
      toast.success(ar?'?? ?????':'Saved'); setModal(false); await loadProducts({ silent: true })
    } catch (e2) { toast.error(e2.message) } finally { setSaving(false) }
  }
  const remove = async (id) => { if (!confirm(ar?'??? ???????':'Delete this product?')) return; setBusyId(id); try { await adminService.deleteProduct(id); toast.success(ar?'?? ?????':'Deleted'); await loadProducts({ silent: true }) } catch(e){ toast.error(e.message) } finally { setBusyId(null) } }

  const filtered = items

  return (
    <div className="admin-page">
      <div className="admin-page__header">
        <div><h1 className="admin-page__title">{ar?'????????':'Products'}</h1><p className="admin-page__subtitle">{ar?'????? ???????? ?? ??? ?????? ??? ????.':'Manage products with multiple images per product.'}</p></div>
        <div className="admin-page__actions"><button className="button button--primary button--small" onClick={openNew}><Plus size={16}/> {ar?'????? ????':'Add product'}</button></div>
      </div>

      <div className="admin-card">
        <div className="admin-card__header">
          <h2 className="admin-card__title">{ar?'?? ????????':'All products'} ({totalCount})</h2>
          <div className="admin-toolbar"><input className="input" placeholder={ar?'???...':'Search...'} value={q} onChange={e=>setQ(e.target.value)} /></div>
        </div>
        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead><tr><th>{ar?'??????':'Product'}</th><th>{ar?'??????':'Store'}</th><th>{ar?'?????':'Price'}</th><th>{ar?'?????':'Images'}</th><th>{ar?'??????':'Status'}</th><th>{ar?'???????':'Actions'}</th></tr></thead>
            <tbody>
              {loading ? <TableSkeleton rows={6} cols={6} /> : null}
              {!loading && !filtered.length ? <tr><td colSpan="6" className="admin-empty">{ar?'?? ???? ??????. ??? ?? ??? ???? products ???????? ???? supabase/admin_setup.sql.':'No products found. If the products table does not exist, run supabase/admin_setup.sql.'}</td></tr> : null}
              {!loading && filtered.map((p) => (
                <tr key={p.id} style={busyId===p.id?{opacity:.6}:undefined}>
                  <td><div className="admin-table__main">{ar?p.name_ar:p.name_en}</div><div className="admin-table__sub">{ar?p.category?.name_ar:p.category?.name_en || '-'}</div></td>
                  <td>{ar?p.store?.name_ar:p.store?.name_en || '-'}</td>
                  <td>{p.price ?? '-'}</td>
                  <td>{(p.product_images||[]).length}</td>
                  <td><span className={`admin-pill ${p.is_active?'admin-pill--success':'admin-pill--warn'}`}>{p.is_active?(ar?'???':'Active'):(ar?'??? ???':'Inactive')}</span></td>
                  <td><div className="admin-table__actions">
                    <button className="button button--secondary button--small" onClick={()=>openEdit(p)} disabled={busyId===p.id}><Pencil size={14}/></button>
                    <button className="button button--secondary button--small" onClick={()=>remove(p.id)} disabled={busyId===p.id}><Trash2 size={14}/></button>
                  </div></td>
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

      <Modal open={modal} title={editingId?(ar?'????? ????':'Edit product'):(ar?'????? ????':'Add product')} onClose={()=>setModal(false)} wide footer={<><button className="button button--secondary" onClick={()=>setModal(false)} disabled={saving}>{ar?'?????':'Cancel'}</button><button className="button button--primary" disabled={saving} onClick={save}>{saving?(ar?'???? ?????...':'Saving...'):(ar?'???':'Save')}</button></>}>
        <form className="admin-form" onSubmit={save}>
          <div className="admin-form__grid">
            <label>{ar?'????? (EN)':'Name (EN)'}<input className="input" value={form.name_en} onChange={e=>set('name_en',e.target.value)} required /></label>
            <label>{ar?'????? (AR)':'Name (AR)'}<input className="input" value={form.name_ar} onChange={e=>set('name_ar',e.target.value)} required /></label>
            <label className="span-2">{ar?'????? (EN)':'Description (EN)'}<textarea className="input" value={form.description_en} onChange={e=>set('description_en',e.target.value)} /></label>
            <label className="span-2">{ar?'????? (AR)':'Description (AR)'}<textarea className="input" value={form.description_ar} onChange={e=>set('description_ar',e.target.value)} /></label>
            <label>{ar?'??????':'Store'}<select className="input" value={form.store_id} onChange={e=>set('store_id',e.target.value)}><option value="">{ar?'????':'Select'}</option>{stores.map(s=><option key={s.id} value={s.id}>{ar?s.name_ar:s.name_en}</option>)}</select></label>
            <label>{ar?'???????':'Category'}<select className="input" value={form.category_id} onChange={e=>set('category_id',e.target.value)}><option value="">{ar?'????':'Select'}</option>{categories.map(c=><option key={c.id} value={c.id}>{ar?c.name_ar:c.name_en}</option>)}</select></label>
            <label>{ar?'?????':'Price'}<input className="input" type="number" value={form.price} onChange={e=>set('price',e.target.value)} /></label>
            <label className="admin-form__check"><input type="checkbox" checked={!!form.is_active} onChange={e=>set('is_active',e.target.checked)} /> {ar?'???':'Active'}</label>
            <div className="span-2" style={{display:'grid', gap:8}}>
              <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',gap:8}}>
                <strong style={{fontSize:'.9rem'}}>{ar?'??? ?????? (????? ??????)':'Product images (multiple URLs)'}</strong>
                <button type="button" className="button button--secondary button--small" onClick={addImage}><Plus size={14}/> {ar?'????? ????':'Add image'}</button>
              </div>
              {form.images.map((img, i) => (
                <div key={i} style={{display:'flex',gap:8,alignItems:'center'}}>
                  <input className="input" placeholder="https://..." value={img} onChange={e=>setImage(i,e.target.value)} />
                  {form.images.length > 1 ? <button type="button" className="button button--secondary button--small" onClick={()=>removeImage(i)} aria-label="Remove"><X size={14}/></button> : null}
                </div>
              ))}
              <span className="admin-help">{ar?'??? ???? ?? ???? ????. ???? ????? ????????.':'Add multiple image URLs. They are saved in display order.'}</span>
            </div>
          </div>
        </form>
      </Modal>
    </div>
  )
}
