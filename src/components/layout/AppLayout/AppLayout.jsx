import { useEffect } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import { useLocale } from '../../../context/LocaleContext'
import Navigation from '../Navigation/Navigation'
import Footer from '../Footer/Footer'
import PwaInstallPrompt from '../../common/PwaInstallPrompt/PwaInstallPrompt'
import '../../ui/Input/Input.css'
import './AppLayout.css'

function ScrollToTop() {
  const { pathname } = useLocation()
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' })
  }, [pathname])
  return null
}

export default function AppLayout() {
  const { locale } = useLocale()
  return (
    <div className="app-layout">
      <a className="skip-link" href="#main-content">
        {locale === 'ar' ? 'تخطي إلى المحتوى' : 'Skip to content'}
      </a>
      <Navigation />
      <ScrollToTop />
      <main id="main-content" className="app-layout__main">
        <Outlet />
      </main>
      <Footer />
      <PwaInstallPrompt />
    </div>
  )
}
