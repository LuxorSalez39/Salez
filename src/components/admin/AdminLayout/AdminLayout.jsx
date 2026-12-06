import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import { LayoutDashboard, Store, Package, Tags, Percent, TicketPercent, LogOut, Menu, X, Globe, Users } from 'lucide-react'
import { useState } from 'react'
import { useAuth } from '../../../hooks/useAuth'
import { useLocale } from '../../../context/LocaleContext'
import { ToastProvider } from '../Toast/Toast'
import '../Toast/Toast.css'
import '../Modal/Modal.css'
import './AdminLayout.css'

const items = [
  { to: '/admin', end: true, icon: LayoutDashboard, key: 'dashboard' },
  { to: '/admin/stores', icon: Store, key: 'stores' },
  { to: '/admin/deals', icon: Tags, key: 'deals' },
  { to: '/admin/products', icon: Package, key: 'products' },
  { to: '/admin/categories', icon: Percent, key: 'categories' },
  { to: '/admin/promotions', icon: TicketPercent, key: 'promotions' },
  { to: '/admin/users', icon: Users, key: 'users' },
]

const labels = {
  en: { dashboard: 'Overview', stores: 'Stores', deals: 'Deals', products: 'Products', categories: 'Categories', promotions: 'Promotions', users: 'Users', signOut: 'Sign out', admin: 'Admin Dashboard', viewSite: 'View site' },
  ar: { dashboard: '???? ????', stores: '???????', deals: '??????', products: '????????', categories: '?????????', promotions: '?????????', users: '??????????', signOut: '????? ??????', admin: '???? ??????', viewSite: '??? ??????' },
}

export default function AdminLayout() {
  const { profile, signOut } = useAuth()
  const { locale, toggleLocale } = useLocale()
  const navigate = useNavigate()
  const [open, setOpen] = useState(false)
  const l = labels[locale] || labels.en
  const handleSignOut = async () => { await signOut(); navigate('/admin/login', { replace: true }) }

  return (
    <ToastProvider>
      <div className="admin-shell">
        <aside className={`admin-shell__sidebar ${open ? 'is-open' : ''}`}>
          <div className="admin-shell__brand">
            <span className="admin-shell__brand-mark">SALEZ</span>
            <span className="admin-shell__brand-sub">{l.admin}</span>
          </div>
          <nav className="admin-shell__nav" aria-label="Admin">
            {items.map(({ to, end, icon: Icon, key }) => (
              <NavLink key={to} to={to} end={end} className={({ isActive }) => `admin-shell__link ${isActive ? 'is-active' : ''}`} onClick={() => setOpen(false)}>
                <Icon size={18} /><span>{l[key]}</span>
              </NavLink>
            ))}
          </nav>
          <div className="admin-shell__sidebar-foot">
            <NavLink to="/" className="admin-shell__link" onClick={() => setOpen(false)}><Globe size={18} /><span>{l.viewSite}</span></NavLink>
            <button type="button" className="admin-shell__link admin-shell__link--button" onClick={handleSignOut}><LogOut size={18} /><span>{l.signOut}</span></button>
          </div>
        </aside>
        {open ? <button className="admin-shell__backdrop" aria-label="Close menu" onClick={() => setOpen(false)} /> : null}
        <div className="admin-shell__main">
          <header className="admin-shell__topbar">
            <button type="button" className="admin-shell__menu-btn" onClick={() => setOpen((v) => !v)} aria-label="Menu">{open ? <X size={20} /> : <Menu size={20} />}</button>
            <div className="admin-shell__topbar-title">{l.admin}</div>
            <div className="admin-shell__topbar-actions">
              <button type="button" className="button button--secondary button--small" onClick={toggleLocale}>{locale === 'ar' ? 'EN' : 'AR'}</button>
              <div className="admin-shell__user" title={profile?.full_name || ''}>
                <span className="admin-shell__avatar">{(profile?.full_name || 'A').slice(0, 1).toUpperCase()}</span>
                <span className="admin-shell__user-name">{profile?.full_name || 'Admin'}</span>
              </div>
            </div>
          </header>
          <main className="admin-shell__content"><Outlet /></main>
        </div>
      </div>
    </ToastProvider>
  )
}
