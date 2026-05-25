import { useState, useEffect, useMemo } from 'react'
import ProductCard from '../components/ProductCard'
import { Icon, CATEGORY_ICONS } from '../components/Icons'
import { useCarrito } from '../context/CarritoContext'
import { useWishlist } from '../context/WishlistContext'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'
import './Catalogo.css'

const CATEGORIAS = ['Todas', 'Tecnología', 'Ropa', 'Libros', 'Alimentos', 'Hogar', 'Otro']

function SkeletonCard() {
  return (
    <div className="cat-skeleton-card">
      <div className="cat-skeleton-img skeleton" />
      <div className="cat-skeleton-body">
        <div className="cat-skeleton-tag skeleton" />
        <div className="cat-skeleton-title skeleton" />
        <div className="cat-skeleton-price skeleton" />
        <div className="cat-skeleton-btn skeleton" />
      </div>
    </div>
  )
}

export default function Catalogo() {
  const [productos, setProductos]   = useState([])
  const [busqueda, setBusqueda]     = useState('')
  const [categoria, setCategoria]   = useState('Todas')
  const [orden, setOrden]           = useState('default')
  const [precioMin, setPrecioMin]   = useState(0)
  const [precioMax, setPrecioMax]   = useState(0)   // 0 = sin límite
  const [cargando, setCargando]     = useState(true)
  const { cantidad } = useCarrito()
  const { favoritos } = useWishlist()
  const { logout, user } = useAuth()
  const toast    = useToast()
  const navigate = useNavigate()

  useEffect(() => { cargar() }, [busqueda, categoria])

  async function cargar() {
    setCargando(true)
    const params = new URLSearchParams()
    if (busqueda) params.append('q', busqueda)
    if (categoria !== 'Todas') params.append('categoria', categoria)
    try {
      const res  = await fetch(`${import.meta.env.VITE_API_URL}/api/catalog?${params}`)
      const data = await res.json()
      setProductos(Array.isArray(data) ? data : [])
    } catch {
      setProductos([])
      toast.error('Error al cargar los productos')
    }
    setCargando(false)
  }

  // Precio máximo real del catálogo (para el slider)
  const maxPrecioCatalogo = useMemo(
    () => productos.length ? Math.max(...productos.map(p => p.precio)) : 1000000,
    [productos]
  )

  const productosFiltrados = useMemo(() => {
    let lista = [...productos]
    // Filtro de precio
    if (precioMin > 0)     lista = lista.filter(p => p.precio >= precioMin)
    if (precioMax > 0)     lista = lista.filter(p => p.precio <= precioMax)
    // Orden
    if (orden === 'precio-asc')  lista.sort((a,b) => a.precio - b.precio)
    if (orden === 'precio-desc') lista.sort((a,b) => b.precio - a.precio)
    if (orden === 'nombre')      lista.sort((a,b) => a.titulo.localeCompare(b.titulo))
    return lista
  }, [productos, orden, precioMin, precioMax])

  const hayFiltrosPrecio = precioMin > 0 || precioMax > 0

  const iniciales = user?.nombre
    ? user.nombre.split(' ').slice(0,2).map(n => n[0]).join('').toUpperCase()
    : '?'

  return (
    <div className="cat-page">

      {/* ── Navbar ── */}
      <nav className="cat-nav">
        <div className="cat-nav-inner">

          <div className="cat-logo">
            <div className="cat-logo-mark">U</div>
            <span>UniMarket</span>
          </div>

          <div className="cat-nav-search">
            <div className="cat-nav-search-icon">
              <Icon.Search size={15} />
            </div>
            <input
              type="text"
              placeholder="Buscar productos…"
              value={busqueda}
              onChange={e => setBusqueda(e.target.value)}
            />
          </div>

          <div className="cat-nav-right">
            <div className="cat-user-chip">
              <div className="cat-user-avatar">{iniciales}</div>
              <span>{user?.nombre?.split(' ')[0]}</span>
            </div>

            {user?.rol === 'Comprador' && (
              <>
                <button className="btn-nav" onClick={() => navigate('/mis-pedidos')}>
                  Mis pedidos
                </button>
                <button className="cat-wish-btn" onClick={() => navigate('/mis-favoritos')}>
                  <Icon.Heart size={15} color={favoritos.length > 0 ? '#EF4444' : 'currentColor'} />
                  {favoritos.length > 0 && <span className="cat-wish-count">{favoritos.length}</span>}
                </button>
                <button className="cat-carrito-btn" onClick={() => navigate('/carrito')}>
                  <Icon.Cart size={15} color="#fff" />
                  Carrito
                  {cantidad > 0 && <span className="cat-carrito-count">{cantidad}</span>}
                </button>
              </>
            )}
            {user?.rol === 'Vendedor' && (
              <button className="btn-nav" onClick={() => navigate('/vendedor')}>
                Mis productos
              </button>
            )}
            {user?.rol === 'Administrador' && (
              <button className="btn-nav" onClick={() => navigate('/admin')}>
                Admin
              </button>
            )}
            <button className="btn-nav btn-nav-logout" onClick={logout} title="Cerrar sesión">
              <Icon.Logout size={15} />
            </button>
          </div>
        </div>
      </nav>

      {/* ── Cuerpo ── */}
      <div className="cat-body">

        {/* Hero */}
        <div className="cat-hero">
          <div className="cat-hero-text">
            <h2>Bienvenido, {user?.nombre?.split(' ')[0]}</h2>
            <p>Explora los mejores productos de tu comunidad universitaria</p>
          </div>
          <div className="cat-hero-icon">
            <Icon.Store size={52} color="rgba(255,255,255,0.9)" strokeWidth={1.2} />
          </div>
        </div>

        {/* Toolbar */}
        <div className="cat-toolbar">
          <div className="cat-filtros">
            {CATEGORIAS.map(c => {
              const CatIcon = CATEGORY_ICONS[c]
              return (
                <button
                  key={c}
                  className={`cat-filtro-btn ${categoria === c ? 'activo' : ''}`}
                  onClick={() => setCategoria(c)}
                >
                  <CatIcon size={13} strokeWidth={2} />
                  {c}
                </button>
              )
            })}
          </div>

          <div className="cat-toolbar-right">
            {/* Filtro de precio */}
            <div className="cat-price-filter">
              <div className="cat-price-header">
                <Icon.DollarSign size={13} color="var(--gray-500)" />
                <span>Precio</span>
                {hayFiltrosPrecio && (
                  <button
                    className="cat-price-clear"
                    onClick={() => { setPrecioMin(0); setPrecioMax(0) }}
                  >limpiar</button>
                )}
              </div>
              <div className="cat-price-inputs">
                <input
                  type="number"
                  placeholder="Mín"
                  value={precioMin || ''}
                  onChange={e => setPrecioMin(Number(e.target.value) || 0)}
                  className="cat-price-input"
                  min={0}
                />
                <span className="cat-price-sep">–</span>
                <input
                  type="number"
                  placeholder="Máx"
                  value={precioMax || ''}
                  onChange={e => setPrecioMax(Number(e.target.value) || 0)}
                  className="cat-price-input"
                  min={0}
                />
              </div>
            </div>

            {!cargando && (
              <span className="cat-count">
                <strong>{productosFiltrados.length}</strong> resultado{productosFiltrados.length !== 1 ? 's' : ''}
              </span>
            )}
            <select className="cat-sort" value={orden} onChange={e => setOrden(e.target.value)}>
              <option value="default">Orden por defecto</option>
              <option value="precio-asc">Precio: menor a mayor</option>
              <option value="precio-desc">Precio: mayor a menor</option>
              <option value="nombre">Nombre A–Z</option>
            </select>
          </div>
        </div>

        {/* Grid */}
        {cargando ? (
          <div className="cat-grid">
            {Array.from({ length: 8 }).map((_, i) => <SkeletonCard key={i} />)}
          </div>
        ) : productosFiltrados.length === 0 ? (
          <div className="cat-empty">
            <div className="cat-empty-icon-wrap">
              <Icon.Search size={36} color="var(--gray-300)" strokeWidth={1.5} />
            </div>
            <h3>No encontramos productos</h3>
            <p>Intenta con otra categoría o cambia el término de búsqueda</p>
            {(busqueda || categoria !== 'Todas') && (
              <button onClick={() => { setBusqueda(''); setCategoria('Todas') }}>
                Limpiar filtros
              </button>
            )}
          </div>
        ) : (
          <div className="cat-grid">
            {productosFiltrados.map(p => <ProductCard key={p._id} producto={p} />)}
          </div>
        )}
      </div>
    </div>
  )
}
