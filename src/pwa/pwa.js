export function registerServiceWorker() {
  if (!import.meta.env.PROD || !('serviceWorker' in navigator)) return
  window.addEventListener('load', async () => {
    try {
      const base = import.meta.env.BASE_URL || '/'
      const reg = await navigator.serviceWorker.register(`${base}sw.js`, { scope: base })
      // check for updates periodically
      setInterval(() => reg.update().catch(() => {}), 60 * 60 * 1000)
    } catch (err) {
      console.warn('[SALEZ] Service worker registration failed:', err)
    }
  })
}

export function markCatalogUpdated() {
  try { localStorage.setItem('salez-catalog-updated-at', new Date().toISOString()) } catch { /* ignore */ }
}

export function getCatalogUpdatedAt() {
  try { return localStorage.getItem('salez-catalog-updated-at') } catch { return null }
}

export async function subscribeToPush() {
  if (!('serviceWorker' in navigator) || !('PushManager' in window)) return { ok: false, reason: 'unsupported' }
  const permission = await Notification.requestPermission()
  if (permission !== 'granted') return { ok: false, reason: permission }
  const reg = await navigator.serviceWorker.ready
  // VAPID public key should be provided via env when backend push is connected.
  const vapid = import.meta.env.VITE_VAPID_PUBLIC_KEY
  if (!vapid) return { ok: true, reason: 'no-vapid-key', subscription: null }
  const sub = await reg.pushManager.subscribe({
    userVisibleOnly: true,
    applicationServerKey: vapid,
  })
  return { ok: true, subscription: sub }
}
