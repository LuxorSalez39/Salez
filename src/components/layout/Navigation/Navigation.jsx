import { Compass, Home, Map, Moon, Store, Sun, Languages, ShoppingBag } from 'lucide-react'
import { NavLink, Link, useLocation } from 'react-router-dom'
import { useLocale } from '../../../context/LocaleContext'
import { useTheme } from '../../../hooks/useTheme'
import Logo from '../../common/Logo/Logo'
import './Navigation.css'

export default function Navigation() {
  const { locale, toggleLocale, t } = useLocale()
  const { theme, toggleTheme } = useTheme()
  const location = useLocation()

  const items = [
    { id: 'home', label: t('nav.home'), to: '/', icon: Home },
    { id: 'explore', label: t('nav.explore'), to: '/explore', icon: Compass },
    { id: 'products', label: locale === 'ar' ? 'المنتجات' : 'Products', to: '/products', icon: ShoppingBag },
    { id: 'stores', label: t('nav.stores'), to: '/stores', icon: Store },
    { id: 'map', label: t('nav.map'), to: '/map', icon: Map },
  ]

  const isActive = (to) =>
    to === '/' ? location.pathname === '/' : location.pathname.startsWith(to)

  return (
    <>
      <header className="navigation">
        <div className="navigation__inner container">
          <Link to="/" className="navigation__brand" aria-label="SALEZ home">
            <Logo />
          </Link>
          <div className="navigation__actions">
            <button
              type="button"
              className="navigation__icon-button navigation__lang-button"
              aria-label={locale === 'ar' ? 'Switch to English' : 'التبديل إلى العربية'}
              title={locale === 'ar' ? 'English' : 'العربية'}
              onClick={toggleLocale}
            >
              <Languages aria-hidden="true" size={18} strokeWidth={1.8} />
              <span className="navigation__lang-label">{locale === 'ar' ? 'EN' : 'AR'}</span>
            </button>
            <button
              type="button"
              className="navigation__icon-button"
              aria-label={theme === 'dark' ? t('nav.themeLight') : t('nav.themeDark')}
              title={theme === 'dark' ? t('nav.themeLight') : t('nav.themeDark')}
              onClick={toggleTheme}
            >
              {theme === 'dark' ? (
                <Sun aria-hidden="true" size={18} strokeWidth={1.8} />
              ) : (
                <Moon aria-hidden="true" size={18} strokeWidth={1.8} />
              )}
            </button>
          </div>
        </div>
      </header>

      <div className="mobile-topbar">
        <Link to="/" className="mobile-topbar__brand" aria-label="SALEZ home">
          <Logo />
        </Link>
        <div className="mobile-topbar__actions">
          <button
            type="button"
            className="mobile-topbar__btn mobile-topbar__btn--lang"
            aria-label={locale === 'ar' ? 'Switch to English' : 'التبديل إلى العربية'}
            title={locale === 'ar' ? 'English' : 'العربية'}
            onClick={toggleLocale}
          >
            {locale === 'ar' ? 'EN' : 'AR'}
          </button>
          <button
            type="button"
            className="mobile-topbar__btn"
            aria-label={theme === 'dark' ? t('nav.themeLight') : t('nav.themeDark')}
            title={theme === 'dark' ? t('nav.themeLight') : t('nav.themeDark')}
            onClick={toggleTheme}
          >
            {theme === 'dark' ? (
              <Sun size={18} strokeWidth={1.8} />
            ) : (
              <Moon size={18} strokeWidth={1.8} />
            )}
          </button>
        </div>
      </div>

      <nav className="bottom-nav" aria-label="Primary mobile">
        <div className="bottom-nav__inner">
          {items.map((item) => {
            const Icon = item.icon
            const active = isActive(item.to)
            return (
              <NavLink
                key={item.id}
                to={item.to}
                className={`bottom-nav__item${active ? ' bottom-nav__item--active' : ''}`}
                aria-current={active ? 'page' : undefined}
                end={item.to === '/'}
              >
                <Icon className="bottom-nav__icon" aria-hidden="true" size={22} strokeWidth={1.8} />
                <span className="bottom-nav__label">{item.label}</span>
              </NavLink>
            )
          })}
        </div>
      </nav>
    </>
  )
}