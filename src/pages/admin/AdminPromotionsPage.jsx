import { useEffect, useState } from 'react'
import { Plus, Pencil, Trash2, Eye, EyeOff } from 'lucide-react'
import { adminService } from '../../services/adminService'
import { useLocale } from '../../context/LocaleContext'
import { useToast } from '../../components/admin/Toast/useToast'
import Modal from '../../components/admin/Modal/Modal'
import '../admin/admin.css'

const empty = { title_en:'', title_ar:'', description_en:'', description_ar:'', badge_en:'', badge_ar:'', image_url:'', store_id:'', is_active:true, display_order:0 }

export default function AdminPromotionsPage() {
  const { locale } = useLocale(); const ar = locale === 'ar'
  const toast = useToast()
  const [items, setItems] = useState([]); const [stores, setStores] = useState([])
  const [loading, setLoading] = useState(true)
  const [modal, setModal] = useState(false); const [saving, setSaving] = useState(false)
  const [form, setForm] = useState(empty); const [editingId, setEditingId] = useState(null)

  const load = async () => { setLoading(true); try { const [p,s]=await Promise.all([adminService.listPromotions(), adminService.listStores({pageSize:100})]); setItems(p||[]); setStores(s.items||[]) } catch(e){ toast.error(e.message) } finally { setLoading(false) } }
  useEffect(()=>{ load() },[]) // eslint-disable-line
  const set = (k,v)=>setForm(f=>({...f,[k]:v}))
  const openNew = ()=>{ setEditingId(null); setForm(empty); setModal(true) }
  const openEdit = (p)=>{ setEditingId(p.id); setForm({ ...empty, ...p, store_id:p.store_id||'', display_order:p.display_order??0 }); setModal(true) }
  const save = async (e)=>{ e.preventDefault(); setSaving(true); try { const payload={...form, store_id:form.store_id||null, image_url:form.image_url||null, display_order:Number(form.display_order||0)}; if(editingId) await adminService.updatePromotion(editingId,payload); else await adminService.createPromotion(payload); toast.success(ar?'تم الحفظ':'Saved'); setModal(false); load() } catch(e2){ toast.error(e2.message)} finally{setSaving(false)} }
  const remove = async (id)=>{ if(!confirm(ar?'حذف الحملة؟':'Delete this promotion?')) return; try{ await adminService.deletePromotion(id); toast.success(ar?'تم الحذف':'Deleted'); load() } catch(e){ toast.error(e.message)} }
  const toggle = async (p)=>{ try{ await adminService.updatePromotion(p.id,{is_active:!p.is_active}); load() } catch(e){ toast.error(e.message)} }

  return (
    <div className="admin-page">
      <div className="admin-page__header">
        <div><h1 className="admin-page__title">{ar?'الحملات العامة':'Promotions'}</h1><p className="admin-page__subtitle">{ar?'إدارة الحملات العامة للمتاجر ونشرها.':'Create and publish general store promotions.'}</p></div>
        <div className="admin-page__actions"><button className="button button--primary button--small" onClick={openNew}><Plus size={16}/> {ar?'إضافة حملة':'Add promotion'}</button></div>
      </div>
      <div className="admin-card">
        <div className="admin-card__header"><h2 className="admin-card__title">{ar?'كل الحملات':'All promotions'} ({items.length})</h2></div>
        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead><tr><th>{ar?'الحملة':'Promotion'}</th><th>{ar?'المتجر':'Store'}</th><th>{ar?'الترتيب':'Order'}</th><th>{ar?'الحالة':'Status'}</th><th>{ar?'إجراءات':'Actions'}</th></tr></thead>
            <tbody>
              {loading ? <tr><td colSpan="5" className="admin-empty">{ar?'جاري التحميل...':'Loading...'}</td></tr> : null}
              {!loading && !items.length ? <tr><td colSpan="5" className="admin-empty">{ar?'لا يوجد حملات':'No promotions'}</td></tr> : null}
              {items.map(p => (
                <tr key={p.id}>
                  <td><div className="admin-table__main">{ar?p.title_ar:p.title_en}</div><div className="admin-table__sub">{ar?p.badge_ar:p.badge_en}</div></td>
                  <td>{ar?p.store?.name_ar:p.store?.name_en || '—'}</td>
                  <td>{p.display_order ?? 0}</td>
                  <td><span className={`admin-pill ${p.is_active?'admin-pill--success':'admin-pill--warn'}`}>{p.is_active?(ar?'منشور':'Published'):(ar?'مخفي':'Hidden')}</span></td>
                  <td><div className="admin-table__actions">
                    <button className="button button--secondary button--small" onClick={()=>openEdit(p)}><Pencil size={14}/></button>
                    <button className="button button--secondary button--small" onClick={()=>toggle(p)}>{p.is_active?<EyeOff size={14}/>:<Eye size={14}/>}</button>
                    <button className="button button--secondary button--small" onClick={()=>remove(p.id)}><Trash2 size={14}/></button>
                  </div></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      <Modal open={modal} title={editingId?(ar?'تعديل حملة':'Edit promotion'):(ar?'إضافة حملة':'Add promotion')} onClose={()=>setModal(false)} wide footer={<><button className="button button--secondary" onClick={()=>setModal(false)}>{ar?'إلغاء':'Cancel'}</button><button className="button button--primary" disabled={saving} onClick={save}>{saving?(ar?'جارٍ الحفظ...':'Saving...'):(ar?'حفظ':'Save')}</button></>}>
        <form className="admin-form" onSubmit={save}><div className="admin-form__grid">
          <label>{ar?'العنوان (EN)':'Title (EN)'}<input className="input" value={form.title_en} onChange={e=>set('title_en',e.target.value)} required /></label>
          <label>{ar?'العنوان (AR)':'Title (AR)'}<input className="input" value={form.title_ar} onChange={e=>set('title_ar',e.target.value)} required /></label>
          <label className="span-2">{ar?'الوصف (EN)':'Description (EN)'}<textarea className="input" value={form.description_en||''} onChange={e=>set('description_en',e.target.value)} /></label>
          <label className="span-2">{ar?'الوصف (AR)':'Description (AR)'}<textarea className="input" value={form.description_ar||''} onChange={e=>set('description_ar',e.target.value)} /></label>
          <label>{ar?'Badge (EN)':'Badge (EN)'}<input className="input" value={form.badge_en||''} onChange={e=>set('badge_en',e.target.value)} /></label>
          <label>{ar?'Badge (AR)':'Badge (AR)'}<input className="input" value={form.badge_ar||''} onChange={e=>set('badge_ar',e.target.value)} /></label>
          <label>{ar?'المتجر':'Store'}<select className="input" value={form.store_id||''} onChange={e=>set('store_id',e.target.value)}><option value="">{ar?'عام / بدون متجر':'General / no store'}</option>{stores.map(s=><option key={s.id} value={s.id}>{ar?s.name_ar:s.name_en}</option>)}</select></label>
          <label>{ar?'الترتيب':'Display order'}<input className="input" type="number" value={form.display_order} onChange={e=>set('display_order',e.target.value)} /></label>
          <label className="span-2">{ar?'رابط الصورة':'Image URL'}<input className="input" value={form.image_url||''} onChange={e=>set('image_url',e.target.value)} /></label>
          <label className="admin-form__check"><input type="checkbox" checked={!!form.is_active} onChange={e=>set('is_active',e.target.checked)} /> {ar?'منشور':'Published'}</label>
        </div></form>
      </Modal>
    </div>
  )
}

