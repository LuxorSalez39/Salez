import { BrowserRouter, Route, Routes, Navigate } from 'react-router-dom'
import { LocaleProvider } from './context/LocaleContext'
import { ThemeProvider } from './context/ThemeContext'
import { AuthProvider } from './context/AuthContext.jsx'
import { useAuth } from './hooks/useAuth'
import AppLayout from './components/layout/AppLayout/AppLayout'
import HomePage from './pages/HomePage/HomePage'
import ExplorePage from './pages/ExplorePage/ExplorePage'
import StoresPage from './pages/StoresPage/StoresPage'
import StoreDetailsPage from './pages/StoresPage/StoreDetailsPage'
import MapPage from './pages/MapPage/MapPage'
import AdminLoginPage from './pages/AdminLoginPage/AdminLoginPage'
import ProtectedRoute from './components/auth/ProtectedRoute'

function AdminEntry() {
  const { profile, signOut } = useAuth()
  return (
    <div className="container" style={{ paddingBlock: '4rem', maxWidth: 720 }}>
      <span className="eyebrow">SALEZ Admin</span>
      <h1 style={{ marginTop: 8, marginBottom: 12 }}>Authentication ready</h1>
      <p style={{ color: 'var(--text-secondary)', marginBottom: 24 }}>
        Signed in as {profile?.full_name || 'Administrator'} ({profile?.role || 'no role'}). The admin dashboard will be built in Phase 6.
      </p>
      <button className="button button--secondary" onClick={() => signOut()}>Sign out</button>
    </div>
  )
}

export default function App() {
  return (
    <ThemeProvider>
      <LocaleProvider>
        <AuthProvider>
          <BrowserRouter basename={import.meta.env.BASE_URL}>
            <Routes>
              <Route element={<AppLayout />}>
                <Route path="/" element={<HomePage />} />
                <Route path="/explore" element={<ExplorePage />} />
                <Route path="/stores" element={<StoresPage />} />
                <Route path="/stores/:storeId" element={<StoreDetailsPage />} />
                <Route path="/map" element={<MapPage />} />
                <Route path="/admin/login" element={<AdminLoginPage />} />
                <Route
                  path="/admin"
                  element={
                    <ProtectedRoute requireAdmin>
                      <AdminEntry />
                    </ProtectedRoute>
                  }
                />
                <Route path="/admin/*" element={<Navigate to="/admin" replace />} />
              </Route>
            </Routes>
          </BrowserRouter>
        </AuthProvider>
      </LocaleProvider>
    </ThemeProvider>
  )
}

