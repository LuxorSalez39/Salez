import { createClient } from '@supabase/supabase-js'
import webpush from 'web-push'

function getAdminClient() {
  const url = process.env.VITE_SUPABASE_URL || process.env.SUPABASE_URL
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY
  if (!url || !key) throw new Error('Missing SUPABASE_URL/VITE_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY')
  return createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } })
}

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' })
  try {
    const adminSecret = process.env.PUSH_ADMIN_SECRET
    if (adminSecret && req.headers['x-admin-secret'] !== adminSecret) {
      return res.status(401).json({ error: 'Unauthorized' })
    }

    const publicKey = process.env.VAPID_PUBLIC_KEY || process.env.VITE_VAPID_PUBLIC_KEY
    const privateKey = process.env.VAPID_PRIVATE_KEY
    const subject = process.env.VAPID_SUBJECT || 'mailto:admin@salez.app'
    if (!publicKey || !privateKey) return res.status(500).json({ error: 'Missing VAPID keys' })

    webpush.setVapidDetails(subject, publicKey, privateKey)

    const body = typeof req.body === 'string' ? JSON.parse(req.body) : (req.body || {})
    const title = body.title || 'SALEZ'
    const message = body.body || 'New major deal is available.'
    const url = body.url || '/'

    const supabase = getAdminClient()
    const { data: subs, error } = await supabase.from('push_subscriptions').select('id,endpoint,p256dh,auth').eq('is_active', true)
    if (error) return res.status(500).json({ error: error.message })

    const payload = JSON.stringify({ title, body: message, url })
    const results = await Promise.allSettled((subs || []).map(async (s) => {
      try {
        await webpush.sendNotification({ endpoint: s.endpoint, keys: { p256dh: s.p256dh, auth: s.auth } }, payload)
        return { id: s.id, ok: true }
      } catch (e) {
        if (e?.statusCode === 404 || e?.statusCode === 410) {
          await supabase.from('push_subscriptions').update({ is_active: false }).eq('id', s.id)
        }
        return { id: s.id, ok: false, error: e?.message || String(e) }
      }
    }))

    const sent = results.filter((r) => r.status === 'fulfilled' && r.value.ok).length
    return res.status(200).json({ ok: true, sent, total: (subs || []).length })
  } catch (err) {
    return res.status(500).json({ error: err.message || 'Server error' })
  }
}
