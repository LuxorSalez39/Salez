import { useEffect, useState } from 'react'
import { Plus, Pencil, Trash2, Check, X, Star } from 'lucide-react'
import { adminService } from '../../services/adminService'
import { useLocale } from '../../context/LocaleContext'
import { useToast } from '../../components/admin/Toast/useToast'
import Modal from '../../components/admin/Modal/Modal'
import '../admin/admin.css'

const empty = { title_en:'', title_ar:'', description_en:'', description_ar:'', image_url:'', original_price:'', sale_price:'', discount_percent:'', deal_type:'discount', gender:'unisex', starts_at:'', ends_at:'', is_active:false, is_featured:false, store_id:'', category_id:'', location_id:'' }

export default function AdminDealsPage() {
  const { locale } = useLocale(); const ar = locale === 'ar'
  const toast = useToast()
  const [items, setItems] = useState([])
  const [stores, setStores] = useState([]); const [categories, setCategories] = useState([]); const [locations, setLocations] = useState([])
  const [loading, setLoading] = useState(true)
  const [q, setQ] = useState(''); const [status, setStatus] = useState('all')
  const [modal, setModal] = useState(false); const [saving, setSaving] = useState(false)
  const [form, setForm] = useState(empty); const [editingId, setEditingId] = useState(null)

  const load = async () => {
    setLoading(true)
    try {
      const [d, s, c, l] = await Promise.all([adminService.listDeals({ pageSize: 100, search: q, status }), adminService.listStores({ pageSize: 100 }), adminService.listCategories(), adminService.listLocations()])
      setItems(d.items || []); setStores(s.items || []); setCategories(c || []); setLocations(l || [])
    } catch (e) { toast.error(e.message) } finally { setLoading(false) }
  }
  useEffect(() => { load() }, [status]) // eslint-disable-line

  const set = (k,v) => setForm(f=>({...f,[k]:v}))
  const openNew = () => { setEditingId(null); setForm(empty); setModal(true) }
  const openEdit = (d) => { setEditingId(d.id); setForm({ ...empty, ...d, original_price:d.original_price ?? '', sale_price:d.sale_price ?? '', discount_percent:d.discount_percent ?? '', starts_at:d.starts_at?String(d.starts_at).slice(0,16):'', ends_at:d.ends_at?String(d.ends_at).slice(0,16):'', store_id:d.store_id||'', category_id:d.category_id||'', location_id:d.location_id||'' }); setModal(true) }

  const save = async (e) => {
    e.preventDefault(); setSaving(true)
    try {
      const payload = {
        ...form,
        original_price: form.original_price===''?null:Number(form.original_price),
        sale_price: form.sale_price===''?null:Number(form.sale_price),
        discount_percent: form.discount_percent===''?null:Number(form.discount_percent),
        starts_at: form.starts_at || null, ends_at: form.ends_at || null,
        store_id: form.store_id || null, category_id: form.category_id || null, location_id: form.location_id || null,
      }
      if (editingId) await adminService.updateDeal(editingId, payload); else await adminService.createDeal(payload)
      toast.success(ar?'تم الحفظ':'Saved'); setModal(false); load()
    } catch (e2) { toast.error(e2.message) } finally { setSaving(false) }
  }
  const remove = async (id) => { if (!confirm(ar?'حذف العرض؟':'Delete this deal?')) return; try { await adminService.deleteDeal(id); toast.success(ar?'تم الحذف':'Deleted'); load() } catch(e){ toast.error(e.message) } }
  const patch = async (id, payload, msg) => { try { await adminService.updateDeal(id, payload); if(msg) toast.success(msg); load() } catch(e){ toast.error(e.message) } }

  return (
    <div className="admin-page">
      <div className="admin-page__header">
        <div><h1 className="admin-page__title">{ar?'العروض':'Deals'}</h1><p className="admin-page__subtitle">{ar?'إدارة العروض، الموافقة، النشر، والتمييز.':'Manage deals, approval, publishing, and featuring.'}</p></div>
        <div className="admin-page__actions"><button className="button button--primary button--small" onClick={openNew}><Plus size={16}/> {ar?'إضافة عرض':'Add deal'}</button></div>
      </div>
      <div className="admin-card">
        <div className="admin-card__header">
          <h2 className="admin-card__title">{ar?'كل العروض':'All deals'} ({items.length})</h2>
          <div className="admin-toolbar">
            <input className="input" placeholder={ar?'بحث...':'Search...'} value={q} onChange={e=>setQ(e.target.value)} />
            <select className="input" value={status} onChange={e=>setStatus(e.target.value)}>
              <option value="all">{ar?'الكل':'All'}</option>
              <option value="active">{ar?'منشور/مقبول':'Published'}</option>
              <option value="inactive">{ar?'غير منشور/معلق':'Unpublished/Pending'}</option>
              <option value="featured">{ar?'مميز':'Featured'}</option>
            </select>
            <button className="button button--secondary button--small" onClick={load}>{ar?'تحديث':'Refresh'}</button>
          </div>
        </div>
        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead><tr><th>{ar?'العرض':'Deal'}</th><th>{ar?'المتجر':'Store'}</th><th>{ar?'السعر':'Price'}</th><th>{ar?'الحالة':'Status'}</th><th>{ar?'إجراءات':'Actions'}</th></tr></thead>
            <tbody>
              {loading ? <tr><td colSpan="5" className="admin-empty">{ar?'جاري التحميل...':'Loading...'}</td></tr> : null}
              {!loading && !items.length ? <tr><td colSpan="5" className="admin-empty">{ar?'لا يوجد عروض':'No deals found'}</td></tr> : null}
              {items.map((d) => (
                <tr key={d.id}>
                  <td><div className="admin-table__main">{ar?d.title_ar:d.title_en}</div><div className="admin-table__sub">{ar?d.category?.name_ar:d.category?.name_en} {d.discount_percent?`• ${d.discount_percent}%`:''}</div></td>
                  <td>{ar?d.store?.name_ar:d.store?.name_en || '—'}</td>
                  <td>{d.sale_price ?? '—'} {d.original_price ? <span className="admin-table__sub" style={{textDecoration:'line-through'}}>{d.original_price}</span> : null}</td>
                  <td style={{display:'flex',gap:6,flexWrap:'wrap'}}>
                    <span className={`admin-pill ${d.is_active?'admin-pill--success':'admin-pill--warn'}`}>{d.is_active?(ar?'منشور':'Published'):(ar?'معلق':'Pending')}</span>
                    {d.is_featured ? <span className="admin-pill admin-pill--accent">{ar?'مميز':'Featured'}</span> : null}
                  </td>
                  <td><div className="admin-table__actions">
                    <button className="button button--secondary button--small" title={ar?'تعديل':'Edit'} onClick={()=>openEdit(d)}><Pencil size={14}/></button>
                    <button className="button button--secondary button--small" title={ar?'موافقة/نشر':'Approve/Publish'} onClick={()=>patch(d.id,{is_active:true}, ar?'تم النشر':'Published')}><Check size={14}/></button>
                    <button className="button button--secondary button--small" title={ar?'رفض/إلغاء نشر':'Reject/Unpublish'} onClick={()=>patch(d.id,{is_active:false}, ar?'تم إلغاء النشر':'Unpublished')}><X size={14}/></button>
                    <button className="button button--secondary button--small" title={ar?'تمييز':'Feature'} onClick={()=>patch(d.id,{is_featured:!d.is_featured})}><Star size={14}/></button>
                    <button className="button button--secondary button--small" title={ar?'حذف':'Delete'} onClick={()=>remove(d.id)}><Trash2 size={14}/></button>
                  </div></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <Modal open={modal} title={editingId?(ar?'تعديل عرض':'Edit deal'):(ar?'إضافة عرض':'Add deal')} onClose={()=>setModal(false)} wide footer={<><button className="button button--secondary" onClick={()=>setModal(false)}>{ar?'إلغاء':'Cancel'}</button><button className="button button--primary" disabled={saving} onClick={save}>{saving?(ar?'جارٍ الحفظ...':'Saving...'):(ar?'حفظ':'Save')}</button></>}>
        <form className="admin-form" onSubmit={save}>
          <div className="admin-form__grid">
            <label>{ar?'العنوان (EN)':'Title (EN)'}<input className="input" value={form.title_en} onChange={e=>set('title_en',e.target.value)} required /></label>
            <label>{ar?'العنوان (AR)':'Title (AR)'}<input className="input" value={form.title_ar} onChange={e=>set('title_ar',e.target.value)} required /></label>
            <label className="span-2">{ar?'الوصف (EN)':'Description (EN)'}<textarea className="input" value={form.description_en||''} onChange={e=>set('description_en',e.target.value)} /></label>
            <label className="span-2">{ar?'الوصف (AR)':'Description (AR)'}<textarea className="input" value={form.description_ar||''} onChange={e=>set('description_ar',e.target.value)} /></label>
            <label>{ar?'المتجر':'Store'}<select className="input" value={form.store_id||''} onChange={e=>set('store_id',e.target.value)}><option value="">{ar?'اختر':'Select'}</option>{stores.map(s=><option key={s.id} value={s.id}>{ar?s.name_ar:s.name_en}</option>)}</select></label>
            <label>{ar?'التصنيف':'Category'}<select className="input" value={form.category_id||''} onChange={e=>set('category_id',e.target.value)}><option value="">{ar?'اختر':'Select'}</option>{categories.map(c=><option key={c.id} value={c.id}>{ar?c.name_ar:c.name_en}</option>)}</select></label>
            <label>{ar?'الموقع':'Location'}<select className="input" value={form.location_id||''} onChange={e=>set('location_id',e.target.value)}><option value="">{ar?'اختر':'Select'}</option>{locations.map(l=><option key={l.id} value={l.id}>{ar?l.name_ar:l.name_en}</option>)}</select></label>
            <label>{ar?'نوع العرض':'Deal type'}<select className="input" value={form.deal_type||'discount'} onChange={e=>set('deal_type',e.target.value)}><option value="discount">discount</option><option value="bundle">bundle</option><option value="clearance">clearance</option><option value="new-arrival">new-arrival</option></select></label>
            <label>{ar?'السعر الأصلي':'Original price'}<input className="input" type="number" value={form.original_price} onChange={e=>set('original_price',e.target.value)} /></label>
            <label>{ar?'سعر العرض':'Sale price'}<input className="input" type="number" value={form.sale_price} onChange={e=>set('sale_price',e.target.value)} /></label>
            <label>{ar?'نسبة الخصم %':'Discount %'}<input className="input" type="number" value={form.discount_percent} onChange={e=>set('discount_percent',e.target.value)} /></label>
            <label>{ar?'الجنس':'Gender'}<select className="input" value={form.gender||'unisex'} onChange={e=>set('gender',e.target.value)}><option value="unisex">unisex</option><option value="men">men</option><option value="women">women</option><option value="kids">kids</option></select></label>
            <label>{ar?'يبدأ':'Starts at'}<input className="input" type="datetime-local" value={form.starts_at||''} onChange={e=>set('starts_at',e.target.value)} /></label>
            <label>{ar?'ينتهي':'Ends at'}<input className="input" type="datetime-local" value={form.ends_at||''} onChange={e=>set('ends_at',e.target.value)} /></label>
            <label className="span-2">{ar?'رابط الصورة':'Image URL'}<input className="input" value={form.image_url||''} onChange={e=>set('image_url',e.target.value)} /></label>
            <label className="admin-form__check"><input type="checkbox" checked={!!form.is_active} onChange={e=>set('is_active',e.target.checked)} /> {ar?'منشور / موافق عليه':'Published / approved'}</label>
            <label className="admin-form__check"><input type="checkbox" checked={!!form.is_featured} onChange={e=>set('is_featured',e.target.checked)} /> {ar?'عرض مميز':'Featured deal'}</label>
          </div>
        </form>
      </Modal>
    </div>
  )
}

