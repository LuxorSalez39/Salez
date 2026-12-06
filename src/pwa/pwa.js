export function registerServiceWorker() {
  if (!import.meta.env.PROD || !('serviceWorker' in navigator)) return
  window.addEventListener('load', async () => {
    try {
      const base = import.meta.env.BASE_URL || '/'
      const reg = await navigator.serviceWorker.register(`${base}sw.js`, { scope: base })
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

function urlBase64ToUint8Array(base64String) {
  const padding = '='.repeat((4 - (base64String.length % 4)) % 4)
  const base64 = (base64String + padding).replace(/-/g, '+').replace(/_/g, '/')
  const raw = atob(base64)
  return Uint8Array.from([...raw].map((c) => c.charCodeAt(0)))
}

export async function subscribeToPush() {
  if (!('serviceWorker' in navigator) || !('PushManager' in window)) return { ok: false, reason: 'unsupported' }
  const permission = await Notification.requestPermission()
  if (permission !== 'granted') return { ok: false, reason: permission }

  const reg = await navigator.serviceWorker.ready
  const vapid = import.meta.env.VITE_VAPID_PUBLIC_KEY
  if (!vapid) return { ok: true, reason: 'no-vapid-key', subscription: null }

  const existing = await reg.pushManager.getSubscription()
  const subscription = existing || await reg.pushManager.subscribe({
    userVisibleOnly: true,
    applicationServerKey: urlBase64ToUint8Array(vapid),
  })

  try {
    await fetch('/api/push/subscribe', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ subscription, locale: document.documentElement.lang || 'ar' }),
    })
  } catch {
    // keep local subscription
  }

  return { ok: true, subscription }
}
