import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '../../hooks/useAuth'

export default function ProtectedRoute({ children, requireAdmin = false }) {
  const { isAuthenticated, isAdmin, loading } = useAuth()
  const location = useLocation()

  if (loading) {
    return <div className="container" style={{ paddingBlock: '4rem' }}><div className="skeleton" style={{ height: 120, borderRadius: 16 }} /></div>
  }

  if (!isAuthenticated) {
    return <Navigate to="/admin/login" replace state={{ from: location }} />
  }

  if (requireAdmin && !isAdmin) {
    return <Navigate to="/admin/login" replace state={{ from: location, reason: 'forbidden' }} />
  }

  return children
}
