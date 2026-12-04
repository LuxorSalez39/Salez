import { useEffect, useState } from 'react'
import { Plus, Pencil, Trash2 } from 'lucide-react'
import { adminService } from '../../services/adminService'
import { useLocale } from '../../context/LocaleContext'
import { useToast } from '../../components/admin/Toast/useToast'
import Modal from '../../components/admin/Modal/Modal'
import '../admin/admin.css'

const empty = { name_en:'', name_ar:'', slug:'', image_url:'', display_order:0, is_active:true }

export default function AdminCategoriesPage() {
  const { locale } = useLocale(); const ar = locale === 'ar'
  const toast = useToast()
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [modal, setModal] = useState(false); const [saving, setSaving] = useState(false)
  const [form, setForm] = useState(empty); const [editingId, setEditingId] = useState(null)

  const load = async () => { setLoading(true); try { setItems(await adminService.listCategories() || []) } catch(e){ toast.error(e.message) } finally { setLoading(false) } }
  useEffect(()=>{ load() },[]) // eslint-disable-line
  const set = (k,v)=>setForm(f=>({...f,[k]:v}))
  const openNew = ()=>{ setEditingId(null); setForm(empty); setModal(true) }
  const openEdit = (c)=>{ setEditingId(c.id); setForm({ ...empty, ...c, display_order:c.display_order ?? 0 }); setModal(true) }
  const save = async (e)=>{ e.preventDefault(); setSaving(true); try { const payload={...form, display_order:Number(form.display_order||0), image_url:form.image_url||null}; if(editingId) await adminService.updateCategory(editingId,payload); else await adminService.createCategory(payload); toast.success(ar?'تم الحفظ':'Saved'); setModal(false); load() } catch(e2){ toast.error(e2.message)} finally{setSaving(false)} }
  const remove = async (id)=>{ if(!confirm(ar?'حذف التصنيف؟':'Delete this category?')) return; try{ await adminService.deleteCategory(id); toast.success(ar?'تم الحذف':'Deleted'); load() } catch(e){ toast.error(e.message)} }

  return (
    <div className="admin-page">
      <div className="admin-page__header">
        <div><h1 className="admin-page__title">{ar?'التصنيفات':'Categories'}</h1><p className="admin-page__subtitle">{ar?'إدارة تصنيفات المتاجر والعروض.':'Manage store and deal categories.'}</p></div>
        <div className="admin-page__actions"><button className="button button--primary button--small" onClick={openNew}><Plus size={16}/> {ar?'إضافة تصنيف':'Add category'}</button></div>
      </div>
      <div className="admin-card">
        <div className="admin-card__header"><h2 className="admin-card__title">{ar?'كل التصنيفات':'All categories'} ({items.length})</h2></div>
        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead><tr><th>{ar?'الاسم':'Name'}</th><th>Slug</th><th>{ar?'الترتيب':'Order'}</th><th>{ar?'الحالة':'Status'}</th><th>{ar?'إجراءات':'Actions'}</th></tr></thead>
            <tbody>
              {loading ? <tr><td colSpan="5" className="admin-empty">{ar?'جاري التحميل...':'Loading...'}</td></tr> : null}
              {!loading && !items.length ? <tr><td colSpan="5" className="admin-empty">{ar?'لا يوجد تصنيفات':'No categories'}</td></tr> : null}
              {items.map(c => (
                <tr key={c.id}>
                  <td><div className="admin-table__main">{ar?c.name_ar:c.name_en}</div><div className="admin-table__sub">{ar?c.name_en:c.name_ar}</div></td>
                  <td>{c.slug}</td><td>{c.display_order ?? 0}</td>
                  <td><span className={`admin-pill ${c.is_active?'admin-pill--success':'admin-pill--warn'}`}>{c.is_active?(ar?'نشط':'Active'):(ar?'غير نشط':'Inactive')}</span></td>
                  <td><div className="admin-table__actions"><button className="button button--secondary button--small" onClick={()=>openEdit(c)}><Pencil size={14}/></button><button className="button button--secondary button--small" onClick={()=>remove(c.id)}><Trash2 size={14}/></button></div></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      <Modal open={modal} title={editingId?(ar?'تعديل تصنيف':'Edit category'):(ar?'إضافة تصنيف':'Add category')} onClose={()=>setModal(false)} footer={<><button className="button button--secondary" onClick={()=>setModal(false)}>{ar?'إلغاء':'Cancel'}</button><button className="button button--primary" disabled={saving} onClick={save}>{saving?(ar?'جارٍ الحفظ...':'Saving...'):(ar?'حفظ':'Save')}</button></>}>
        <form className="admin-form" onSubmit={save}><div className="admin-form__grid">
          <label>{ar?'الاسم (EN)':'Name (EN)'}<input className="input" value={form.name_en} onChange={e=>set('name_en',e.target.value)} required /></label>
          <label>{ar?'الاسم (AR)':'Name (AR)'}<input className="input" value={form.name_ar} onChange={e=>set('name_ar',e.target.value)} required /></label>
          <label>Slug<input className="input" value={form.slug} onChange={e=>set('slug',e.target.value)} required /></label>
          <label>{ar?'الترتيب':'Display order'}<input className="input" type="number" value={form.display_order} onChange={e=>set('display_order',e.target.value)} /></label>
          <label className="span-2">{ar?'رابط الصورة':'Image URL'}<input className="input" value={form.image_url||''} onChange={e=>set('image_url',e.target.value)} /></label>
          <label className="admin-form__check"><input type="checkbox" checked={!!form.is_active} onChange={e=>set('is_active',e.target.checked)} /> {ar?'نشط':'Active'}</label>
        </div></form>
      </Modal>
    </div>
  )
}

