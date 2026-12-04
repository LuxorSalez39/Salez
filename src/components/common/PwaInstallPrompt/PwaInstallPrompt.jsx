import { useEffect, useState } from 'react'
import { Download, X, WifiOff } from 'lucide-react'
import { useLocale } from '../../../context/LocaleContext'
import { getCatalogUpdatedAt } from '../../../pwa/pwa'
import './PwaInstallPrompt.css'

export default function PwaInstallPrompt() {
  const { locale } = useLocale()
  const [deferred, setDeferred] = useState(null)
  const [dismissed, setDismissed] = useState(() => {
    try { return sessionStorage.getItem('salez-install-dismissed') === '1' } catch { return false }
  })
  const [installed, setInstalled] = useState(() => window.matchMedia?.('(display-mode: standalone)').matches || window.navigator.standalone === true)
  const [online, setOnline] = useState(() => navigator.onLine)
  const [updatedAt, setUpdatedAt] = useState(() => getCatalogUpdatedAt())

  useEffect(() => {
    const onBeforeInstall = (e) => { e.preventDefault(); setDeferred(e) }
    const onInstalled = () => { setInstalled(true); setDeferred(null) }
    const onOnline = () => setOnline(true)
    const onOffline = () => setOnline(false)
    const onCatalog = () => setUpdatedAt(getCatalogUpdatedAt())
    window.addEventListener('beforeinstallprompt', onBeforeInstall)
    window.addEventListener('appinstalled', onInstalled)
    window.addEventListener('online', onOnline)
    window.addEventListener('offline', onOffline)
    window.addEventListener('salez:catalog-updated', onCatalog)
    return () => {
      window.removeEventListener('beforeinstallprompt', onBeforeInstall)
      window.removeEventListener('appinstalled', onInstalled)
      window.removeEventListener('online', onOnline)
      window.removeEventListener('offline', onOffline)
      window.removeEventListener('salez:catalog-updated', onCatalog)
    }
  }, [])

  const install = async () => {
    if (!deferred) return
    deferred.prompt()
    try { await deferred.userChoice } catch { /* ignore */ }
    setDeferred(null)
  }

  const dismiss = () => {
    setDismissed(true)
    try { sessionStorage.setItem('salez-install-dismissed', '1') } catch { /* ignore */ }
  }

  const showInstall = deferred && !installed && !dismissed
  const showOffline = !online
  const showSnapshot = !online && updatedAt

  if (!showInstall && !showOffline) return null

  const updatedLabel = updatedAt ? new Date(updatedAt).toLocaleString(locale === 'ar' ? 'ar-EG' : 'en-EG') : ''

  return (
    <div className="pwa-prompt" aria-live="polite">
      {showOffline ? (
        <div className="pwa-prompt__banner pwa-prompt__banner--offline">
          <WifiOff size={16} />
          <span>
            {locale === 'ar' ? 'أنت غير متصل. العروض المعروضة قد تكون نسخة محفوظة.' : 'You are offline. Deals shown may be saved snapshots.'}
            {showSnapshot ? <span className="pwa-prompt__meta"> {locale === 'ar' ? `آخر تحديث: ${updatedLabel}` : `Last updated: ${updatedLabel}`}</span> : null}
          </span>
        </div>
      ) : null}
      {showInstall ? (
        <div className="pwa-prompt__banner">
          <div className="pwa-prompt__text">
            <strong>{locale === 'ar' ? 'ثبّت SALEZ' : 'Install SALEZ'}</strong>
            <span>{locale === 'ar' ? 'للوصول السريع للعروض على جهازك.' : 'Get quick access to deals on your device.'}</span>
          </div>
          <div className="pwa-prompt__actions">
            <button type="button" className="button button--primary button--small" onClick={install}>
              <Download size={15} /> {locale === 'ar' ? 'تثبيت' : 'Install'}
            </button>
            <button type="button" className="pwa-prompt__close" onClick={dismiss} aria-label={locale === 'ar' ? 'إغلاق' : 'Dismiss'}>
              <X size={16} />
            </button>
          </div>
        </div>
      ) : null}
    </div>
  )
}
