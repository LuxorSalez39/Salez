import { BrowserRouter, Route, Routes } from 'react-router-dom'
import { LocaleProvider } from './context/LocaleContext'
import { ThemeProvider } from './context/ThemeContext'
import AppLayout from './components/layout/AppLayout/AppLayout'
import HomePage from './pages/HomePage/HomePage'
import ExplorePage from './pages/ExplorePage/ExplorePage'
import StoresPage from './pages/StoresPage/StoresPage'
import StoreDetailsPage from './pages/StoresPage/StoreDetailsPage'
import MapPage from './pages/MapPage/MapPage'

export default function App() {
  return (
    <ThemeProvider>
      <LocaleProvider>
        <BrowserRouter>
          <Routes>
            <Route element={<AppLayout />}>
              <Route path="/" element={<HomePage />} />
              <Route path="/explore" element={<ExplorePage />} />
              <Route path="/stores" element={<StoresPage />} />
              <Route path="/stores/:storeId" element={<StoreDetailsPage />} />
              <Route path="/map" element={<MapPage />} />
            </Route>
          </Routes>
        </BrowserRouter>
      </LocaleProvider>
    </ThemeProvider>
  )
}
