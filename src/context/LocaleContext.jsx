/* eslint-disable react-refresh/only-export-components */
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { translations } from '../i18n/translations'

const STORAGE_KEY = 'salez-locale'
const LocaleContext = createContext(null)

function getInitialLocale() {
  if (typeof window !== 'undefined') {
    const stored = window.localStorage.getItem(STORAGE_KEY)
    if (stored === 'ar' || stored === 'en') return stored
  }
  return 'ar'
}

export function LocaleProvider({ children }) {
  const [locale, setLocaleState] = useState(getInitialLocale)

  useEffect(() => {
    const root = document.documentElement
    const dir = locale === 'ar' ? 'rtl' : 'ltr'
    root.lang = locale
    root.dir = dir
  }, [locale])

  const setLocale = useCallback((next) => {
    setLocaleState(next)
    window.localStorage.setItem(STORAGE_KEY, next)
  }, [])

  const toggleLocale = useCallback(() => {
    setLocale(locale === 'ar' ? 'en' : 'ar')
  }, [locale, setLocale])

  const t = useCallback(
    (path) => {
      const keys = path.split('.')
      let value = translations[locale]
      for (const key of keys) value = value?.[key]
      return value ?? path
    },
    [locale],
  )

  const formatPrice = useCallback(
    (value) => `${locale === 'ar' ? 'ج.م' : 'EGP'} ${Number(value).toLocaleString('en-US')}`,
    [locale],
  )

  const value = useMemo(
    () => ({
      locale,
      dir: locale === 'ar' ? 'rtl' : 'ltr',
      setLocale,
      toggleLocale,
      t,
      formatPrice,
    }),
    [locale, setLocale, toggleLocale, t, formatPrice],
  )

  return <LocaleContext.Provider value={value}>{children}</LocaleContext.Provider>
}

export function useLocale() {
  const context = useContext(LocaleContext)
  if (!context) throw new Error('useLocale must be used within LocaleProvider')
  return context
}
