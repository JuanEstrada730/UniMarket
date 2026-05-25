import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useCarrito } from '../context/CarritoContext'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'
import { Icon } from '../components/Icons'
import ProductCard from '../components/ProductCard'
import './ProductDetail.css'

function Stars({ rating }) {
  return (
    <div className="pd-stars">
      {[1,2,3,4,5].map(i => (
        i <= rating
          ? <Icon.StarFill key={i} size={15} />
          : <Icon.Star key={i} size={15} color="var(--gray-200)" />
      ))}
    </div>
  )
}

function getRating(id) {
  if (!id) return 4
  return 3 + (id.charCodeAt(id.length - 1) % 3)
}

export default function ProductDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { user } = useAuth()
  const { agregar, items, cambiarCantidad, eliminar } = useCarrito()
  const toast = useToast()

  const [producto, setProducto]     = useState(null)
  const [relacionados, setRelacionados] = useState([])
  const [cargando, setCargando]     = useState(true)
  const [error, setError]           = useState(null)

  useEffect(() => {
    setCargando(true)
    fetch(`${import.meta.env.VITE_API_URL}/api/catalog/${id}`)
      .then(r => r.json())
      .then(data => {
        if (data.producto) {
          setProducto(data.producto)
          setRelacionados(data.relacionados || [])
        } else {
          setError('Producto no encontrado')
        }
      })
      .catch(() => setError('Error al cargar el producto'))
      .finally(() => setCargando(false))
  }, [id])

  if (cargando) {
    return (
      <div className="pd-page">
        <div className="pd-loading">
          <div className="pd-loading-spinner" />
          <span>Cargando producto…</span>
        </div>
      </div>
    )
  }

  if (error || !producto) {
    return (
      <div className="pd-page">
        <div className="pd-error">
          <div className="pd-error-icon">
            <Icon.AlertCircle size={42} color="var(--gray-300)" strokeWidth={1.2} />
          </div>
          <h3>Producto no disponible</h3>
          <p>{error || 'Este producto no existe o fue eliminado'}</p>
          <button className="btn btn-primary" onClick={() => navigate('/catalogo')}>
            Volver al catálogo
          </button>
        </div>
      </div>
    )
  }

  const itemEnCarrito = items.find(i => i._id === producto._id)
  const cantidadEnCarrito = itemEnCarrito?.cantidad || 0
  const agotado = producto.stock !== undefined && producto.stock === 0
  const rating  = getRating(producto._id)

  const iniciales = producto.vendedor?.nombre
    ? producto.vendedor.nombre.split(' ').slice(0,2).map(n => n[0]).join('').toUpperCase()
    : '?'

  function handleAgregar() {
    agregar(producto)
    toast.success(`"${producto.titulo}" agregado al carrito 🛒`)
  }

  return (
    <div className="pd-page">

      {/* ── Topbar ── */}
      <nav className="pd-topbar">
        <div className="pd-topbar-inner">
          <button className="pd-back" onClick={() => navigate('/catalogo')}>
            <Icon.ChevronLeft size={16} />
            Catálogo
          </button>
          <span className="pd-topbar-sep">/</span>
          <span className="pd-topbar-cat">{producto.categoria}</span>
          <span className="pd-topbar-sep">/</span>
          <span className="pd-topbar-cat" style={{ color: 'var(--gray-700)', fontWeight: 600 }}>
            {producto.titulo.length > 30 ? producto.titulo.slice(0,30) + '…' : producto.titulo}
          </span>
        </div>
      </nav>

      <div className="pd-body">
        <div className="pd-main">

          {/* ── Galería ── */}
          <div className="pd-gallery">
            <div className="pd-img-main">
              {producto.imagen ? (
                <img src={producto.imagen} alt={producto.titulo} />
              ) : (
                <div className="pd-img-placeholder">
                  <Icon.Image size={56} color="var(--gray-300)" strokeWidth={1} />
                  <p>Sin imagen disponible</p>
                </div>
              )}
            </div>
          </div>

          {/* ── Info ── */}
          <div className="pd-info">
            <span className="pd-cat-badge">{producto.categoria}</span>

            <h1 className="pd-title">{producto.titulo}</h1>

            <div className="pd-stars-row">
              <Stars rating={rating} />
              <span className="pd-rating-label">{rating}.0 · Sin reseñas aún</span>
            </div>

            <div className="pd-price-block">
              <p className="pd-price">${Number(producto.precio).toLocaleString('es-CO')}</p>
              <p className="pd-price-label">COP · Precio por unidad</p>
            </div>

            {producto.stock !== undefined && (
              <div className={`pd-stock ${agotado ? 'agotado' : 'disponible'}`}>
                <span className="pd-stock-dot" />
                {agotado
                  ? 'Sin stock disponible'
                  : `${producto.stock} unidades disponibles`
                }
              </div>
            )}

            <p className="pd-desc-label">Descripción</p>
            <p className="pd-desc">{producto.descripcion}</p>

            {/* Vendedor */}
            <div
              className="pd-seller"
              style={{ cursor: 'pointer' }}
              onClick={() => navigate(`/tienda/${producto.vendedor?._id}`)}
              title="Ver tienda del vendedor"
            >
              <div className="pd-seller-avatar">{iniciales}</div>
              <div className="pd-seller-info">
                <p className="pd-seller-name">{producto.vendedor?.nombre}</p>
                <p className="pd-seller-label">Vendedor verificado · UniMarket</p>
              </div>
              <Icon.ChevronRight size={16} color="var(--gray-400)" />
            </div>

            {/* Acciones para compradores */}
            {user?.rol === 'Comprador' && (
              <div className="pd-actions">
                {cantidadEnCarrito === 0 ? (
                  <button
                    className="pd-btn-main"
                    onClick={handleAgregar}
                    disabled={agotado}
                  >
                    <Icon.Cart size={17} color="#fff" />
                    {agotado ? 'Sin stock disponible' : 'Agregar al carrito'}
                  </button>
                ) : (
                  <div className="pd-counter">
                    <button onClick={() => {
                      if (cantidadEnCarrito === 1) eliminar(producto._id)
                      else cambiarCantidad(producto._id, cantidadEnCarrito - 1)
                    }}>−</button>
                    <span>{cantidadEnCarrito} en carrito</span>
                    <button onClick={() => cambiarCantidad(producto._id, cantidadEnCarrito + 1)}>+</button>
                  </div>
                )}
                <button
                  className="pd-btn-secondary"
                  onClick={() => navigate('/carrito')}
                >
                  <Icon.ChevronRight size={15} />
                  Ver mi carrito
                </button>
              </div>
            )}
          </div>
        </div>

        {/* ── Productos relacionados ── */}
        {relacionados.length > 0 && (
          <div className="pd-related">
            <h2 className="pd-related-title">También te puede interesar</h2>
            <div className="pd-related-grid">
              {relacionados.map(p => (
                <ProductCard key={p._id} producto={p} />
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
