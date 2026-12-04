import { useCallback, useMemo, useState } from 'react'
import { ToastContext } from './toastContext'

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([])
  const remove = useCallback((id) => setToasts((t) => t.filter((x) => x.id !== id)), [])
  const push = useCallback((toast) => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2)}`
    const item = { id, type: toast.type || 'info', message: toast.message || '' }
    setToasts((t) => [...t, item])
    setTimeout(() => remove(id), toast.duration ?? 3200)
    return id
  }, [remove])
  const value = useMemo(() => ({ push, success: (m) => push({ type: 'success', message: m }), error: (m) => push({ type: 'error', message: m }) }), [push])
  return (
    <ToastContext.Provider value={value}>
      {children}
      <div className="toast-viewport" aria-live="polite" aria-atomic="true">
        {toasts.map((t) => (
          <div key={t.id} className={`toast toast--${t.type}`} role="status">
            <span>{t.message}</span>
            <button type="button" className="toast__close" onClick={() => remove(t.id)} aria-label="Close">×</button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  )
}
