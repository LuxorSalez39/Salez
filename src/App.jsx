import { Suspense, lazy } from 'react'
import { BrowserRouter, Route, Routes, Navigate } from 'react-router-dom'
import { LocaleProvider } from './context/LocaleContext'
import { ThemeProvider } from './context/ThemeContext'
import { AuthProvider } from './context/AuthContext.jsx'
import AppLayout from './components/layout/AppLayout/AppLayout'
import ProtectedRoute from './components/auth/ProtectedRoute'

const AdminLayout = lazy(() => import('./components/admin/AdminLayout/AdminLayout'))
const HomePage = lazy(() => import('./pages/HomePage/HomePage'))
const ExplorePage = lazy(() => import('./pages/ExplorePage/ExplorePage'))
const StoresPage = lazy(() => import('./pages/StoresPage/StoresPage'))
const StoreDetailsPage = lazy(() => import('./pages/StoresPage/StoreDetailsPage'))
const MapPage = lazy(() => import('./pages/MapPage/MapPage'))
const DealDetailsPage = lazy(() => import('./pages/DealDetailsPage/DealDetailsPage'))
const ProductsPage = lazy(() => import('./pages/ProductsPage/ProductsPage'))
const AdminLoginPage = lazy(() => import('./pages/AdminLoginPage/AdminLoginPage'))
const AdminDashboardPage = lazy(() => import('./pages/admin/AdminDashboardPage'))
const AdminStoresPage = lazy(() => import('./pages/admin/AdminStoresPage'))
const AdminDealsPage = lazy(() => import('./pages/admin/AdminDealsPage'))
const AdminProductsPage = lazy(() => import('./pages/admin/AdminProductsPage'))
const AdminCategoriesPage = lazy(() => import('./pages/admin/AdminCategoriesPage'))
const AdminPromotionsPage = lazy(() => import('./pages/admin/AdminPromotionsPage'))
const AdminUsersPage = lazy(() => import('./pages/admin/AdminUsersPage'))

function RouteLoader() {
  return <div className="container" style={{ padding: '48px 0', color: 'var(--text-secondary)' }}>Loading...</div>
}

export default function App() {
  return (
    <ThemeProvider>
      <LocaleProvider>
        <AuthProvider>
          <BrowserRouter basename={import.meta.env.BASE_URL}>
            <Suspense fallback={<RouteLoader />}>
            <Routes>
              <Route element={<AppLayout />}>
                <Route path="/" element={<HomePage />} />
                <Route path="/explore" element={<ExplorePage />} />
                <Route path="/deals/:dealId" element={<DealDetailsPage />} />
                <Route path="/products" element={<ProductsPage />} />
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
                <Route path="users" element={<AdminUsersPage />} />
                <Route path="*" element={<Navigate to="/admin" replace />} />
              </Route>
            </Routes>
            </Suspense>
          </BrowserRouter>
        </AuthProvider>
      </LocaleProvider>
    </ThemeProvider>
  )
}
