import { useEffect, useState } from 'react'
import { Plus, Pencil, Trash2, X } from 'lucide-react'
import { adminService } from '../../services/adminService'
import { useLocale } from '../../context/LocaleContext'
import { useToast } from '../../components/admin/Toast/useToast'
import Modal from '../../components/admin/Modal/Modal'
import '../admin/admin.css'

const empty = { name_en:'', name_ar:'', description_en:'', description_ar:'', price:'', store_id:'', category_id:'', is_active:true, images:[''] }

export default function AdminProductsPage() {
  const { locale } = useLocale(); const ar = locale === 'ar'
  const toast = useToast()
  const [items, setItems] = useState([])
  const [stores, setStores] = useState([]); const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)
  const [q, setQ] = useState('')
  const [modal, setModal] = useState(false); const [saving, setSaving] = useState(false)
  const [form, setForm] = useState(empty); const [editingId, setEditingId] = useState(null)

  const load = async () => {
    setLoading(true)
    try {
      const [p, s, c] = await Promise.all([adminService.listProducts({ pageSize: 100, search: q }), adminService.listStores({ pageSize: 100 }), adminService.listCategories()])
      setItems(p.items || []); setStores(s.items || []); setCategories(c || [])
    } catch (e) { toast.error(e.message) } finally { setLoading(false) }
  }
  useEffect(() => { load() }, []) // eslint-disable-line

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

  const save = async (e) => {
    e.preventDefault(); setSaving(true)
    try {
      const payload = { name_en:form.name_en, name_ar:form.name_ar, description_en:form.description_en||null, description_ar:form.description_ar||null, price: form.price===''?null:Number(form.price), store_id:form.store_id||null, category_id:form.category_id||null, is_active:!!form.is_active }
      const imageUrls = form.images.map(s=>s.trim()).filter(Boolean)
      if (editingId) await adminService.updateProduct(editingId, payload, imageUrls)
      else await adminService.createProduct(payload, imageUrls)
      toast.success(ar?'تم الحفظ':'Saved'); setModal(false); load()
    } catch (e2) { toast.error(e2.message) } finally { setSaving(false) }
  }
  const remove = async (id) => { if (!confirm(ar?'حذف المنتج؟':'Delete this product?')) return; try { await adminService.deleteProduct(id); toast.success(ar?'تم الحذف':'Deleted'); load() } catch(e){ toast.error(e.message) } }

  return (
    <div className="admin-page">
      <div className="admin-page__header">
        <div><h1 className="admin-page__title">{ar?'المنتجات':'Products'}</h1><p className="admin-page__subtitle">{ar?'إدارة المنتجات وصور متعددة لكل منتج.':'Manage products with multiple images per product.'}</p></div>
        <div className="admin-page__actions"><button className="button button--primary button--small" onClick={openNew}><Plus size={16}/> {ar?'إضافة منتج':'Add product'}</button></div>
      </div>

      <div className="admin-card">
        <div className="admin-card__header">
          <h2 className="admin-card__title">{ar?'كل المنتجات':'All products'} ({items.length})</h2>
          <div className="admin-toolbar"><input className="input" placeholder={ar?'بحث...':'Search...'} value={q} onChange={e=>setQ(e.target.value)} /><button className="button button--secondary button--small" onClick={load}>{ar?'بحث/تحديث':'Search/Refresh'}</button></div>
        </div>
        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead><tr><th>{ar?'المنتج':'Product'}</th><th>{ar?'المتجر':'Store'}</th><th>{ar?'السعر':'Price'}</th><th>{ar?'الصور':'Images'}</th><th>{ar?'الحالة':'Status'}</th><th>{ar?'إجراءات':'Actions'}</th></tr></thead>
            <tbody>
              {loading ? <tr><td colSpan="6" className="admin-empty">{ar?'جاري التحميل...':'Loading...'}</td></tr> : null}
              {!loading && !items.length ? <tr><td colSpan="6" className="admin-empty">{ar?'لا يوجد منتجات. إذا لم يكن جدول products موجودًا، شغّل supabase/admin_setup.sql.':'No products found. If the products table does not exist, run supabase/admin_setup.sql.'}</td></tr> : null}
              {items.map((p) => (
                <tr key={p.id}>
                  <td><div className="admin-table__main">{ar?p.name_ar:p.name_en}</div><div className="admin-table__sub">{ar?p.category?.name_ar:p.category?.name_en || '—'}</div></td>
                  <td>{ar?p.store?.name_ar:p.store?.name_en || '—'}</td>
                  <td>{p.price ?? '—'}</td>
                  <td>{(p.product_images||[]).length}</td>
                  <td><span className={`admin-pill ${p.is_active?'admin-pill--success':'admin-pill--warn'}`}>{p.is_active?(ar?'نشط':'Active'):(ar?'غير نشط':'Inactive')}</span></td>
                  <td><div className="admin-table__actions">
                    <button className="button button--secondary button--small" onClick={()=>openEdit(p)}><Pencil size={14}/></button>
                    <button className="button button--secondary button--small" onClick={()=>remove(p.id)}><Trash2 size={14}/></button>
                  </div></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <Modal open={modal} title={editingId?(ar?'تعديل منتج':'Edit product'):(ar?'إضافة منتج':'Add product')} onClose={()=>setModal(false)} wide footer={<><button className="button button--secondary" onClick={()=>setModal(false)}>{ar?'إلغاء':'Cancel'}</button><button className="button button--primary" disabled={saving} onClick={save}>{saving?(ar?'جارٍ الحفظ...':'Saving...'):(ar?'حفظ':'Save')}</button></>}>
        <form className="admin-form" onSubmit={save}>
          <div className="admin-form__grid">
            <label>{ar?'الاسم (EN)':'Name (EN)'}<input className="input" value={form.name_en} onChange={e=>set('name_en',e.target.value)} required /></label>
            <label>{ar?'الاسم (AR)':'Name (AR)'}<input className="input" value={form.name_ar} onChange={e=>set('name_ar',e.target.value)} required /></label>
            <label className="span-2">{ar?'الوصف (EN)':'Description (EN)'}<textarea className="input" value={form.description_en} onChange={e=>set('description_en',e.target.value)} /></label>
            <label className="span-2">{ar?'الوصف (AR)':'Description (AR)'}<textarea className="input" value={form.description_ar} onChange={e=>set('description_ar',e.target.value)} /></label>
            <label>{ar?'المتجر':'Store'}<select className="input" value={form.store_id} onChange={e=>set('store_id',e.target.value)}><option value="">{ar?'اختر':'Select'}</option>{stores.map(s=><option key={s.id} value={s.id}>{ar?s.name_ar:s.name_en}</option>)}</select></label>
            <label>{ar?'التصنيف':'Category'}<select className="input" value={form.category_id} onChange={e=>set('category_id',e.target.value)}><option value="">{ar?'اختر':'Select'}</option>{categories.map(c=><option key={c.id} value={c.id}>{ar?c.name_ar:c.name_en}</option>)}</select></label>
            <label>{ar?'السعر':'Price'}<input className="input" type="number" value={form.price} onChange={e=>set('price',e.target.value)} /></label>
            <label className="admin-form__check"><input type="checkbox" checked={!!form.is_active} onChange={e=>set('is_active',e.target.checked)} /> {ar?'نشط':'Active'}</label>
            <div className="span-2" style={{display:'grid', gap:8}}>
              <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',gap:8}}>
                <strong style={{fontSize:'.9rem'}}>{ar?'صور المنتج (روابط متعددة)':'Product images (multiple URLs)'}</strong>
                <button type="button" className="button button--secondary button--small" onClick={addImage}><Plus size={14}/> {ar?'إضافة صورة':'Add image'}</button>
              </div>
              {form.images.map((img, i) => (
                <div key={i} style={{display:'flex',gap:8,alignItems:'center'}}>
                  <input className="input" placeholder="https://..." value={img} onChange={e=>setImage(i,e.target.value)} />
                  {form.images.length > 1 ? <button type="button" className="button button--secondary button--small" onClick={()=>removeImage(i)} aria-label="Remove"><X size={14}/></button> : null}
                </div>
              ))}
              <span className="admin-help">{ar?'يمكنك إضافة أكثر من رابط صورة. سيتم حفظها بترتيب العرض.':'Add multiple image URLs. They are saved in display order.'}</span>
            </div>
          </div>
        </form>
      </Modal>
    </div>
  )
}

