import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { Icon } from '../components/Icons'
import ProductCard from '../components/ProductCard'
import './TiendaVendedor.css'

function SkeletonCard() {
  return (
    <div className="tv-skeleton-card">
      <div className="tv-skeleton-img skeleton" />
      <div className="tv-skeleton-body">
        <div className="tv-skeleton-tag skeleton" />
        <div className="tv-skeleton-title skeleton" />
        <div className="tv-skeleton-price skeleton" />
      </div>
    </div>
  )
}

export default function TiendaVendedor() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { user, logout } = useAuth()

  const [vendedor, setVendedor] = useState(null)
  const [productos, setProductos] = useState([])
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState(false)

  useEffect(() => {
    async function cargar() {
      setCargando(true)
      try {
        const res  = await fetch(`${import.meta.env.VITE_API_URL}/api/catalog/tienda/${id}`)
        const data = await res.json()
        if (!res.ok) { setError(true); return }
        setVendedor(data.vendedor)
        setProductos(data.productos)
      } catch {
        setError(true)
      } finally {
        setCargando(false)
      }
    }
    cargar()
  }, [id])

  const iniciales = user?.nombre
    ? user.nombre.split(' ').slice(0, 2).map(n => n[0]).join('').toUpperCase()
    : '?'

  const vendedorIniciales = vendedor?.nombre
    ? vendedor.nombre.split(' ').slice(0, 2).map(n => n[0]).join('').toUpperCase()
    : '?'

  const miembroDesde = vendedor
    ? new Date(vendedor.createdAt).toLocaleDateString('es-CO', { year: 'numeric', month: 'long' })
    : ''

  return (
    <div className="tv-page">

      {/* Navbar */}
      <nav className="tv-nav">
        <div className="tv-nav-inner">
          <button className="tv-back" onClick={() => navigate(-1)}>
            <Icon.ChevronLeft size={16} strokeWidth={2.5} />
            Volver
          </button>
          <div className="tv-nav-logo" onClick={() => navigate('/catalogo')} style={{ cursor: 'pointer' }}>
            <div className="tv-nav-logo-mark">U</div>
            <span>UniMarket</span>
          </div>
          <div className="tv-nav-right">
            <div className="tv-user-chip">
              <div className="tv-user-avatar">{iniciales}</div>
              <span>{user?.nombre?.split(' ')[0]}</span>
            </div>
            <button className="tv-btn-logout" onClick={logout} title="Cerrar sesión">
              <Icon.Logout size={15} />
            </button>
          </div>
        </div>
      </nav>

      {cargando ? (
        <div className="tv-body">
          <div className="tv-profile-skeleton">
            <div className="skeleton tv-sk-avatar" />
            <div className="tv-sk-info">
              <div className="skeleton tv-sk-name" />
              <div className="skeleton tv-sk-sub" />
            </div>
          </div>
          <div className="tv-grid">
            {Array.from({ length: 6 }).map((_, i) => <SkeletonCard key={i} />)}
          </div>
        </div>
      ) : error || !vendedor ? (
        <div className="tv-body">
          <div className="tv-error">
            <div className="tv-error-icon">
              <Icon.AlertCircle size={36} color="var(--gray-300)" strokeWidth={1.2} />
            </div>
            <h3>Tienda no encontrada</h3>
            <p>Este vendedor no existe o su cuenta está inactiva</p>
            <button onClick={() => navigate('/catalogo')}>
              <Icon.Store size={14} />
              Ir al catálogo
            </button>
          </div>
        </div>
      ) : (
        <div className="tv-body">

          {/* Perfil del vendedor */}
          <div className="tv-profile">
            <div className="tv-profile-avatar">{vendedorIniciales}</div>
            <div className="tv-profile-info">
              <h1>{vendedor.nombre}</h1>
              <p className="tv-profile-sub">
                <Icon.Store size={13} color="var(--gray-400)" />
                Vendedor universitario · Miembro desde {miembroDesde}
              </p>
              <div className="tv-profile-stats">
                <div className="tv-stat">
                  <span className="tv-stat-val">{productos.length}</span>
                  <span className="tv-stat-lbl">Productos</span>
                </div>
                <div className="tv-stat-sep" />
                <div className="tv-stat">
                  <span className="tv-stat-val">
                    {[...new Set(productos.map(p => p.categoria))].length}
                  </span>
                  <span className="tv-stat-lbl">Categorías</span>
                </div>
              </div>
            </div>
          </div>

          {/* Separador */}
          <div className="tv-section-header">
            <h2>Productos de {vendedor.nombre.split(' ')[0]}</h2>
            <span className="tv-badge">{productos.length} publicado{productos.length !== 1 ? 's' : ''}</span>
          </div>

          {/* Grid */}
          {productos.length === 0 ? (
            <div className="tv-empty">
              <div className="tv-empty-icon">
                <Icon.Package size={36} color="var(--gray-300)" strokeWidth={1.2} />
              </div>
              <h3>Sin productos publicados</h3>
              <p>Este vendedor aún no tiene productos disponibles</p>
            </div>
          ) : (
            <div className="tv-grid">
              {productos.map(p => <ProductCard key={p._id} producto={{ ...p, vendedor }} />)}
            </div>
          )}
        </div>
      )}
    </div>
  )
}
