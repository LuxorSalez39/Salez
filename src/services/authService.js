import { supabase, isSupabaseConfigured } from './supabaseClient'

function ensureClient() {
  if (!isSupabaseConfigured || !supabase) {
    throw new Error('Supabase is not configured. Set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY.')
  }
}

export const authService = {
  async signInWithPassword({ email, password }) {
    ensureClient()
    const { data, error } = await supabase.auth.signInWithPassword({ email: email.trim(), password })
    if (error) throw error
    return data
  },

  async signOut() {
    ensureClient()
    const { error } = await supabase.auth.signOut()
    if (error) throw error
  },

  async getSession() {
    ensureClient()
    const { data, error } = await supabase.auth.getSession()
    if (error) throw error
    return data.session
  },

  async getCurrentUser() {
    ensureClient()
    const { data, error } = await supabase.auth.getUser()
    if (error) throw error
    return data.user
  },

  onAuthStateChange(callback) {
    if (!isSupabaseConfigured || !supabase) return () => {}
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      callback(event, session)
    })
    return () => subscription.unsubscribe()
  },

  async getProfile(userId) {
    if (!userId) return null
    ensureClient()
    const { data, error } = await supabase
      .from('profiles')
      .select('id, full_name, role, created_at')
      .eq('id', userId)
      .maybeSingle()
    if (error) throw error
    return data
  },

  async isAdminUser(userId) {
    const profile = await this.getProfile(userId)
    return profile?.role === 'admin'
  },
}
