import { BrowserRouter, Route, Routes, Navigate } from 'react-router-dom'
import { LocaleProvider } from './context/LocaleContext'
import { ThemeProvider } from './context/ThemeContext'
import { AuthProvider } from './context/AuthContext.jsx'
import AppLayout from './components/layout/AppLayout/AppLayout'
import AdminLayout from './components/admin/AdminLayout/AdminLayout'
import HomePage from './pages/HomePage/HomePage'
import ExplorePage from './pages/ExplorePage/ExplorePage'
import StoresPage from './pages/StoresPage/StoresPage'
import StoreDetailsPage from './pages/StoresPage/StoreDetailsPage'
import MapPage from './pages/MapPage/MapPage'
import AdminLoginPage from './pages/AdminLoginPage/AdminLoginPage'
import AdminDashboardPage from './pages/admin/AdminDashboardPage'
import AdminStoresPage from './pages/admin/AdminStoresPage'
import AdminDealsPage from './pages/admin/AdminDealsPage'
import AdminProductsPage from './pages/admin/AdminProductsPage'
import AdminCategoriesPage from './pages/admin/AdminCategoriesPage'
import AdminPromotionsPage from './pages/admin/AdminPromotionsPage'
import ProtectedRoute from './components/auth/ProtectedRoute'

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
              </Route>

              <Route
                path="/admin"
                element={(
                  <ProtectedRoute requireAdmin>
                    <AdminLayout />
                  </ProtectedRoute>
                )}
              >
                <Route index element={<AdminDashboardPage />} />
                <Route path="stores" element={<AdminStoresPage />} />
                <Route path="deals" element={<AdminDealsPage />} />
                <Route path="products" element={<AdminProductsPage />} />
                <Route path="categories" element={<AdminCategoriesPage />} />
                <Route path="promotions" element={<AdminPromotionsPage />} />
                <Route path="*" element={<Navigate to="/admin" replace />} />
              </Route>
            </Routes>
          </BrowserRouter>
        </AuthProvider>
      </LocaleProvider>
    </ThemeProvider>
  )
}
