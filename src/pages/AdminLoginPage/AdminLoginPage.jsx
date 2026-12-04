import { useState } from 'react'
import { Navigate, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../../hooks/useAuth'
import { useLocale } from '../../context/LocaleContext'
import Button from '../../components/ui/Button/Button'
import './AdminLoginPage.css'

export default function AdminLoginPage() {
  const { signIn, signOut, isAuthenticated, isAdmin, isConfigured, loading } = useAuth()
  const { locale } = useLocale()
  const navigate = useNavigate()
  const location = useLocation()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')

  const from = location.state?.from?.pathname || '/admin'

  if (!loading && isAuthenticated && isAdmin) {
    return <Navigate to={from} replace />
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setSubmitting(true)
    try {
      const { profile } = await signIn({ email, password })
      if (profile?.role !== 'admin') {
        await signOut()
        setError(locale === 'ar' ? 'هذا الحساب ليس لديه صلاحية مسؤول.' : 'This account does not have administrator access.')
        return
      }
      navigate(from, { replace: true })
    } catch (err) {
      setError(err?.message || (locale === 'ar' ? 'فشل تسجيل الدخول.' : 'Sign-in failed.'))
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="admin-login">
      <div className="admin-login__card">
        <span className="eyebrow">SALEZ</span>
        <h1 className="admin-login__title">{locale === 'ar' ? 'دخول المسؤول' : 'Administrator sign in'}</h1>
        <p className="admin-login__text">
          {locale === 'ar'
            ? 'هذه الصفحة مخصصة لمسؤولي SALEZ فقط.'
            : 'This page is for SALEZ administrators only.'}
        </p>

        {!isConfigured ? (
          <div className="admin-login__error" role="alert">
            {locale === 'ar'
              ? 'Supabase غير مُهيأ. أضف مفاتيح VITE_SUPABASE_URL و VITE_SUPABASE_ANON_KEY.'
              : 'Supabase is not configured. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY.'}
          </div>
        ) : null}

        {location.state?.reason === 'forbidden' ? (
          <div className="admin-login__error" role="alert">
            {locale === 'ar' ? 'يلزم حساب مسؤول.' : 'Administrator access required.'}
          </div>
        ) : null}

        {error ? <div className="admin-login__error" role="alert">{error}</div> : null}

        <form className="admin-login__form" onSubmit={handleSubmit}>
          <label className="admin-login__field">
            <span>{locale === 'ar' ? 'البريد الإلكتروني' : 'Email'}</span>
            <input className="input" type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
          </label>
          <label className="admin-login__field">
            <span>{locale === 'ar' ? 'كلمة المرور' : 'Password'}</span>
            <input className="input" type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} required />
          </label>
          <Button type="submit" disabled={submitting || !isConfigured} block>
            {submitting ? (locale === 'ar' ? 'جارٍ الدخول...' : 'Signing in...') : (locale === 'ar' ? 'تسجيل الدخول' : 'Sign in')}
          </Button>
        </form>
      </div>
    </div>
  )
}
