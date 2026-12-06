import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { MapContainer, TileLayer, Marker, Popup, CircleMarker, useMap } from 'react-leaflet'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import { Crosshair, MapPin, Phone, MessageCircle, Navigation as NavIcon } from 'lucide-react'
import { catalogService } from '../../services/catalogService'
import { useLocale } from '../../context/LocaleContext'
import { InlineLoading } from '../../components/common/LoadingSkeleton/LoadingSkeleton'
import './MapPage.css'

const centerDefault = [25.6872, 32.6396] // Luxor

function makeIcon(color = '#b89562') {
  const svg = encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="28" height="40" viewBox="0 0 24 34"><path fill="${color}" stroke="#fff" stroke-width="1.5" d="M12 1C6.5 1 2 5.5 2 11c0 7.5 10 21 10 21s10-13.5 10-21C22 5.5 17.5 1 12 1z"/><circle cx="12" cy="11" r="4.5" fill="#fff"/></svg>`)
  return L.icon({ iconUrl: `data:image/svg+xml,${svg}`, iconSize: [28, 40], iconAnchor: [14, 40], popupAnchor: [0, -34] })
}
const storeIcon = makeIcon('#b89562')
const dealIcon = makeIcon('#963f43')

function Recenter({ center }) {
  const map = useMap()
  useEffect(() => { if (center) map.setView(center, map.getZoom(), { animate: true }) }, [center, map])
  return null
}

export default function MapPage() {
  const { locale } = useLocale(); const ar = locale === 'ar'
  const [stores, setStores] = useState([])
  const [deals, setDeals] = useState([])
  const [locations, setLocations] = useState([])
  const [loading, setLoading] = useState(true)
  const [q, setQ] = useState('')
  const [userPos, setUserPos] = useState(null)
  const [activeId, setActiveId] = useState(null)

  useEffect(() => {
    let alive = true
    ;(async () => {
      setLoading(true)
      try {
        const [s, d, l] = await Promise.all([catalogService.getStores(), catalogService.getDeals(), catalogService.getLocations()])
        if (!alive) return
        setStores(s || []); setDeals(d || []); setLocations(l || [])
      } finally { if (alive) setLoading(false) }
    })()
    return () => { alive = false }
  }, [])

  const points = useMemo(() => {
    const term = q.trim().toLowerCase()
    return (stores || []).filter((s) => Number.isFinite(Number(s.lat)) && Number.isFinite(Number(s.lng))).filter((s) => {
      if (!term) return true
      const name = (ar ? (s.nameAr || s.nameEn) : (s.nameEn || s.nameAr)) || ''
      return name.toLowerCase().includes(term)
    }).map((s) => ({ ...s, lat: Number(s.lat), lng: Number(s.lng), dealCount: (deals || []).filter((d) => d.storeId === s.id && d.isActive !== false).length }))
  }, [stores, deals, q, ar])

  const active = points.find((p) => p.id === activeId) || points[0] || null
  const mapCenter = userPos || (active ? [active.lat, active.lng] : centerDefault)

  const locate = () => {
    if (!navigator.geolocation) return
    navigator.geolocation.getCurrentPosition((pos) => {
      setUserPos([pos.coords.latitude, pos.coords.longitude])
    })
  }

  return (
    <main className="main-content">
      <div className="container map-page">
        <div className="map-page__header">
          <div>
            <span className="eyebrow">{ar ? '????? ??????' : 'Deals map'}</span>
            <h1 className="text-page">{ar ? '????? ??????? ??? ???????' : 'Discover stores on the map'}</h1>
            <p className="text-secondary">{ar ? '????? ?????? ?????? ??????? ??????? ?? ??????.' : 'Real map of store locations and deals in Luxor.'}</p>
          </div>
          <div className="map-page__actions">
            <input className="input" placeholder={ar ? '???? ?? ????...' : 'Search store...'} value={q} onChange={(e)=>setQ(e.target.value)} />
            <button className="button button--secondary" onClick={locate}><Crosshair size={16} /> {ar ? '?????' : 'My location'}</button>
          </div>
        </div>

        <div className="map-page__layout">
          <div className="map-page__map card-surface">
            {loading ? <div className="admin-empty"><InlineLoading label={ar?'???? ????? ???????...':'Loading map...'} /></div> : (
              <MapContainer center={mapCenter} zoom={14} scrollWheelZoom className="map-page__leaflet">
                <TileLayer attribution='&copy; OpenStreetMap contributors' url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
                <Recenter center={mapCenter} />
                {userPos ? <CircleMarker center={userPos} radius={8} pathOptions={{ color: '#1a73e8', fillColor: '#1a73e8', fillOpacity: 0.9 }}><Popup>{ar?'?????':'Your location'}</Popup></CircleMarker> : null}
                {points.map((s) => (
                  <Marker key={s.id} position={[s.lat, s.lng]} icon={s.dealCount > 0 ? dealIcon : storeIcon} eventHandlers={{ click: () => setActiveId(s.id) }}>
                    <Popup>
                      <div style={{display:'grid', gap:6, minWidth:180}}>
                        <strong>{ar ? (s.nameAr || s.nameEn) : (s.nameEn || s.nameAr)}</strong>
                        <span>{ar ? (s.addressAr || s.addressEn || '') : (s.addressEn || s.addressAr || '')}</span>
                        <span>{ar ? `???? ????: ${s.dealCount}` : `Active deals: ${s.dealCount}`}</span>
                        <Link to={`/stores/${s.slug || s.id}`}>{ar?'??? ??????':'View store'}</Link>
                      </div>
                    </Popup>
                  </Marker>
                ))}
              </MapContainer>
            )}
          </div>

          <aside className="map-page__sidebar card-surface">
            <div className="map-page__sidebar-head">
              <h2 className="text-card">{ar ? '???????' : 'Stores'}</h2>
              <span className="text-secondary">{points.length}</span>
            </div>
            <div className="map-page__list">
              {points.map((s) => {
                const name = ar ? (s.nameAr || s.nameEn) : (s.nameEn || s.nameAr)
                const selected = active?.id === s.id
                return (
                  <button key={s.id} type="button" className={`map-page__item ${selected ? 'is-active' : ''}`} onClick={() => setActiveId(s.id)}>
                    <div className="map-page__item-top">
                      <span className="map-page__item-name">{name}</span>
                      {s.dealCount > 0 ? <span className="admin-pill admin-pill--accent">{s.dealCount}</span> : null}
                    </div>
                    <span className="map-page__item-meta"><MapPin size={13} /> {ar ? (s.addressAr || s.addressEn || '??????') : (s.addressEn || s.addressAr || 'Luxor')}</span>
                  </button>
                )
              })}
              {!points.length && !loading ? <div className="admin-empty">{ar ? '?? ???? ????? ?????? ??? ???????.' : 'No stores with map locations.'}</div> : null}
            </div>

            {active ? (
              <div className="map-page__preview">
                <h3 className="text-card">{ar ? (active.nameAr || active.nameEn) : (active.nameEn || active.nameAr)}</h3>
                <div className="map-page__preview-actions">
                  <Link className="button button--primary button--small" to={`/stores/${active.slug || active.id}`}>{ar?'??? ??????':'Open store'}</Link>
                  <a className="button button--secondary button--small" href={`https://www.google.com/maps/search/?api=1&query=${active.lat},${active.lng}`} target="_blank" rel="noreferrer"><NavIcon size={14}/> {ar?'???????':'Directions'}</a>
                  {active.phone ? <a className="button button--secondary button--small" href={`tel:${active.phone}`}><Phone size={14}/></a> : null}
                  {active.whatsapp ? <a className="button button--secondary button--small" href={`https://wa.me/${String(active.whatsapp).replace(/[^0-9+]/g,'')}`} target="_blank" rel="noreferrer"><MessageCircle size={14}/></a> : null}
                </div>
              </div>
            ) : null}
          </aside>
        </div>
      </div>
    </main>
  )
}
