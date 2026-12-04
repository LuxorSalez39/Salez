import { useEffect, useMemo, useState } from 'react'
import { authService } from '../services/authService'
import { isSupabaseConfigured } from '../services/supabaseClient'
import { AuthContext } from './authState'

export function AuthProvider({ children }) {
  const [session, setSession] = useState(null)
  const [user, setUser] = useState(null)
  const [profile, setProfile] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    let alive = true

    async function loadProfile(userId) {
      if (!userId || !isSupabaseConfigured) return null
      try {
        return await authService.getProfile(userId)
      } catch {
        return null
      }
    }

    async function init() {
      if (!isSupabaseConfigured) {
        if (alive) setLoading(false)
        return
      }
      try {
        const currentSession = await authService.getSession()
        if (!alive) return
        setSession(currentSession)
        setUser(currentSession?.user ?? null)
        setProfile(await loadProfile(currentSession?.user?.id))
      } catch (err) {
        if (alive) setError(err?.message || 'Failed to restore session')
      } finally {
        if (alive) setLoading(false)
      }
    }

    init()

    const unsubscribe = authService.onAuthStateChange(async (_event, nextSession) => {
      if (!alive) return
      setSession(nextSession)
      setUser(nextSession?.user ?? null)
      setProfile(await loadProfile(nextSession?.user?.id))
      setLoading(false)
    })

    return () => {
      alive = false
      unsubscribe()
    }
  }, [])

  const signIn = async ({ email, password }) => {
    setError(null)
    const data = await authService.signInWithPassword({ email, password })
    const nextUser = data?.user ?? null
    setSession(data?.session ?? null)
    setUser(nextUser)
    const nextProfile = nextUser ? await authService.getProfile(nextUser.id) : null
    setProfile(nextProfile)
    return { user: nextUser, profile: nextProfile }
  }

  const signOut = async () => {
    setError(null)
    await authService.signOut()
    setSession(null)
    setUser(null)
    setProfile(null)
  }

  const value = useMemo(() => ({
    session,
    user,
    profile,
    loading,
    error,
    isConfigured: isSupabaseConfigured,
    isAuthenticated: Boolean(user),
    isAdmin: profile?.role === 'admin',
    signIn,
    signOut,
  }), [session, user, profile, loading, error])

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

