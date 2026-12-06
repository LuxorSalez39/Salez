import { useEffect, useState } from 'react'
import { Plus, Pencil, Trash2 } from 'lucide-react'
import { adminService } from '../../services/adminService'
import { useLocale } from '../../context/LocaleContext'
import { useToast } from '../../components/admin/Toast/useToast'
import Modal from '../../components/admin/Modal/Modal'
import { TableSkeleton } from '../../components/common/LoadingSkeleton/LoadingSkeleton'
import '../admin/admin.css'

const empty = { name_en:'', name_ar:'', slug:'', image_url:'', display_order:0, is_active:true }

export default function AdminCategoriesPage() {
  const { locale } = useLocale(); const ar = locale === 'ar'
  const toast = useToast()
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [modal, setModal] = useState(false); const [saving, setSaving] = useState(false); const [busyId, setBusyId] = useState(null)
  const [form, setForm] = useState(empty); const [editingId, setEditingId] = useState(null)

  useEffect(()=>{ let alive=true; (async()=>{ setLoading(true); try{ const rows=await adminService.listCategories(); if(alive) setItems(rows||[]) } catch(e){ if(alive) toast.error(e.message) } finally{ if(alive) setLoading(false) } })(); return ()=>{alive=false} },[]) // eslint-disable-line
  const set = (k,v)=>setForm(f=>({...f,[k]:v}))
  const openNew = ()=>{ setEditingId(null); setForm(empty); setModal(true) }
  const openEdit = (c)=>{ setEditingId(c.id); setForm({ ...empty, ...c, display_order:c.display_order ?? 0 }); setModal(true) }
  const save = async (e)=>{ e.preventDefault(); setSaving(true); try { const payload={...form, display_order:Number(form.display_order||0), image_url:form.image_url||null}; const saved = editingId ? await adminService.updateCategory(editingId,payload) : await adminService.createCategory(payload); setItems((prev)=>{ const exists=prev.some(x=>x.id===saved.id); return exists? prev.map(x=>x.id===saved.id?{...x,...saved}:x) : [...prev,saved].sort((a,b)=>(a.display_order??0)-(b.display_order??0)||String(a.name_en||'').localeCompare(String(b.name_en||''))) }); toast.success(ar?'?? ?????':'Saved'); setModal(false) } catch(e2){ toast.error(e2.message)} finally{setSaving(false)} }
  const remove = async (id)=>{ if(!confirm(ar?'??? ????????':'Delete this category?')) return; setBusyId(id); try{ await adminService.deleteCategory(id); setItems((prev)=>prev.filter(x=>x.id!==id)); toast.success(ar?'?? ?????':'Deleted') } catch(e){ toast.error(e.message)} finally{ setBusyId(null) } }

  return (
    <div className="admin-page">
      <div className="admin-page__header">
        <div><h1 className="admin-page__title">{ar?'?????????':'Categories'}</h1><p className="admin-page__subtitle">{ar?'????? ??????? ??????? ???????.':'Manage store and deal categories.'}</p></div>
        <div className="admin-page__actions"><button className="button button--primary button--small" onClick={openNew}><Plus size={16}/> {ar?'????? ?????':'Add category'}</button></div>
      </div>
      <div className="admin-card">
        <div className="admin-card__header"><h2 className="admin-card__title">{ar?'?? ?????????':'All categories'} ({items.length})</h2></div>
        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead><tr><th>{ar?'?????':'Name'}</th><th>Slug</th><th>{ar?'???????':'Order'}</th><th>{ar?'??????':'Status'}</th><th>{ar?'???????':'Actions'}</th></tr></thead>
            <tbody>
              {loading ? <TableSkeleton rows={6} cols={5} /> : null}
              {!loading && !items.length ? <tr><td colSpan="5" className="admin-empty">{ar?'?? ???? ???????':'No categories'}</td></tr> : null}
              {!loading && items.map(c => (
                <tr key={c.id} style={busyId===c.id?{opacity:.6}:undefined}>
                  <td><div className="admin-table__main">{ar?c.name_ar:c.name_en}</div><div className="admin-table__sub">{ar?c.name_en:c.name_ar}</div></td>
                  <td>{c.slug}</td><td>{c.display_order ?? 0}</td>
                  <td><span className={`admin-pill ${c.is_active?'admin-pill--success':'admin-pill--warn'}`}>{c.is_active?(ar?'???':'Active'):(ar?'??? ???':'Inactive')}</span></td>
                  <td><div className="admin-table__actions"><button className="button button--secondary button--small" onClick={()=>openEdit(c)} disabled={busyId===c.id}><Pencil size={14}/></button><button className="button button--secondary button--small" onClick={()=>remove(c.id)} disabled={busyId===c.id}><Trash2 size={14}/></button></div></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      <Modal open={modal} title={editingId?(ar?'????? ?????':'Edit category'):(ar?'????? ?????':'Add category')} onClose={()=>setModal(false)} footer={<><button className="button button--secondary" onClick={()=>setModal(false)} disabled={saving}>{ar?'?????':'Cancel'}</button><button className="button button--primary" disabled={saving} onClick={save}>{saving?(ar?'???? ?????...':'Saving...'):(ar?'???':'Save')}</button></>}>
        <form className="admin-form" onSubmit={save}><div className="admin-form__grid">
          <label>{ar?'????? (EN)':'Name (EN)'}<input className="input" value={form.name_en} onChange={e=>set('name_en',e.target.value)} required /></label>
          <label>{ar?'????? (AR)':'Name (AR)'}<input className="input" value={form.name_ar} onChange={e=>set('name_ar',e.target.value)} required /></label>
          <label>Slug<input className="input" value={form.slug} onChange={e=>set('slug',e.target.value)} required /></label>
          <label>{ar?'???????':'Display order'}<input className="input" type="number" value={form.display_order} onChange={e=>set('display_order',e.target.value)} /></label>
          <label className="span-2">{ar?'???? ??????':'Image URL'}<input className="input" value={form.image_url||''} onChange={e=>set('image_url',e.target.value)} /></label>
          <label className="admin-form__check"><input type="checkbox" checked={!!form.is_active} onChange={e=>set('is_active',e.target.checked)} /> {ar?'???':'Active'}</label>
        </div></form>
      </Modal>
    </div>
  )
}
