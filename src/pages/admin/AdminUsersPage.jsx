import { useEffect, useState } from 'react'
import { Shield, User } from 'lucide-react'
import { adminService } from '../../services/adminService'
import { useLocale } from '../../context/LocaleContext'
import { useToast } from '../../components/admin/Toast/useToast'
import { TableSkeleton } from '../../components/common/LoadingSkeleton/LoadingSkeleton'
import '../admin/admin.css'

export default function AdminUsersPage() {
  const { locale } = useLocale(); const ar = locale === 'ar'
  const toast = useToast()
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [busyId, setBusyId] = useState(null)

  useEffect(() => {
    let alive = true
    ;(async () => {
      setLoading(true)
      try { const res = await adminService.listProfiles({ pageSize: 100 }); if (alive) setItems(res.items || []) }
      catch (e) { if (alive) toast.error(e.message) }
      finally { if (alive) setLoading(false) }
    })()
    return () => { alive = false }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const setRole = async (id, role) => {
    setBusyId(id)
    try {
      const saved = await adminService.updateProfileRole(id, role)
      setItems((prev) => prev.map((x) => (x.id === id ? { ...x, ...saved } : x)))
      toast.success(ar ? '?? ????? ?????' : 'Role updated')
    } catch (e) { toast.error(e.message) }
    finally { setBusyId(null) }
  }

  return (
    <div className="admin-page">
      <div className="admin-page__header">
        <div>
          <h1 className="admin-page__title">{ar ? '??????????' : 'Users'}</h1>
          <p className="admin-page__subtitle">{ar ? '????? ????? ?????????? (admin/user). ????? ????? RLS ?????? ??? profiles.' : 'Manage user roles (admin/user). Requires proper RLS policy on profiles.'}</p>
        </div>
      </div>

      <div className="admin-card">
        <div className="admin-card__header"><h2 className="admin-card__title">{ar ? '?? ??????????' : 'All users'} ({items.length})</h2></div>
        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead><tr><th>{ar ? '????????' : 'User'}</th><th>ID</th><th>{ar ? '?????' : 'Role'}</th><th>{ar ? '?????' : 'Action'}</th></tr></thead>
            <tbody>
              {loading ? <TableSkeleton rows={5} cols={4} /> : null}
              {!loading && !items.length ? <tr><td colSpan="4" className="admin-empty">{ar ? '?? ???? ???????? ?? ?? ???? ?????? ???????. ???? ?? ????? RLS.' : 'No users found, or you do not have read access. Check RLS policies.'}</td></tr> : null}
              {!loading && items.map((u) => (
                <tr key={u.id} style={busyId===u.id?{opacity:.6}:undefined}>
                  <td><div className="admin-table__main" style={{display:'flex',alignItems:'center',gap:8}}>{u.role==='admin'?<Shield size={15} color="var(--accent)"/>:<User size={15} color="var(--text-muted)"/>}{u.full_name || (ar ? '???? ???' : 'No name')}</div></td>
                  <td><span className="admin-table__sub" style={{fontFamily:'monospace'}}>{u.id}</span></td>
                  <td><span className={`admin-pill ${u.role==='admin'?'admin-pill--accent':'admin-pill--success'}`}>{u.role || 'user'}</span></td>
                  <td>
                    <div className="admin-table__actions">
                      {u.role === 'admin'
                        ? <button className="button button--secondary button--small" disabled={busyId===u.id} onClick={()=>setRole(u.id,'user')}>{ar?'???? ??????':'Make user'}</button>
                        : <button className="button button--secondary button--small" disabled={busyId===u.id} onClick={()=>setRole(u.id,'admin')}>{ar?'???? ????':'Make admin'}</button>}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
