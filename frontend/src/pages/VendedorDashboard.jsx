import { useState, useEffect, useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'
import { Icon } from '../components/Icons'
import ProductForm from '../components/ProductForm'
import './VendedorDashboard.css'

function StatCard({ IconComp, label, value, sub }) {
  return (
    <div className="vd-stat">
      <div className="vd-stat-icon">
        <IconComp size={22} color="var(--brand)" strokeWidth={1.75} />
      </div>
      <div className="vd-stat-body">
        <p className="vd-stat-value">{value}</p>
        <p className="vd-stat-label">{label}</p>
        {sub && <p className="vd-stat-sub">{sub}</p>}
      </div>
    </div>
  )
}

export default function VendedorDashboard() {
  const { token, user, logout } = useAuth()
  const toast    = useToast()
  const navigate = useNavigate()

  const [productos, setProductos]           = useState([])
  const [modo, setModo]                     = useState(null)
  const [productoActivo, setProductoActivo] = useState(null)
  const [cargando, setCargando]             = useState(false)

  const headers = { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` }

  async function cargarProductos() {
    const res  = await fetch(`${import.meta.env.VITE_API_URL}/api/products/mios`, { headers })
    const data = await res.json()
    setProductos(Array.isArray(data) ? data : [])
  }

  useEffect(() => { cargarProductos() }, [])

  // Stats calculadas desde los productos
  const stats = useMemo(() => {
    const totalStock  = productos.reduce((s, p) => s + (p.stock || 0), 0)
    const masBarato   = productos.length ? Math.min(...productos.map(p => p.precio)) : 0
    const masCaro     = productos.length ? Math.max(...productos.map(p => p.precio)) : 0
    const categorias  = [...new Set(productos.map(p => p.categoria))].length
    return { totalStock, masBarato, masCaro, categorias }
  }, [productos])

  async function handleCrear(form) {
    setCargando(true)
    try {
      const res  = await fetch(`${import.meta.env.VITE_API_URL}/api/products`, {
        method: 'POST', headers, body: JSON.stringify(form)
      })
      const data = await res.json()
      toast.success(data.mensaje || 'Producto publicado correctamente')
      setModo(null)
      cargarProductos()
    } catch {
      toast.error('Error al publicar el producto')
    } finally {
      setCargando(false)
    }
  }

  async function handleEditar(form) {
    setCargando(true)
    try {
      const res  = await fetch(`${import.meta.env.VITE_API_URL}/api/products/${productoActivo._id}`, {
        method: 'PUT', headers, body: JSON.stringify(form)
      })
      const data = await res.json()
      toast.success(data.mensaje || 'Producto actualizado')
      setModo(null); setProductoActivo(null)
      cargarProductos()
    } catch {
      toast.error('Error al actualizar el producto')
    } finally {
      setCargando(false)
    }
  }

  async function handleEliminar(id, titulo) {
    if (!confirm(`¿Eliminar "${titulo}"?`)) return
    try {
      const res  = await fetch(`${import.meta.env.VITE_API_URL}/api/products/${id}`, {
        method: 'DELETE', headers
      })
      const data = await res.json()
      toast.info(data.mensaje || 'Producto eliminado')
      cargarProductos()
    } catch {
      toast.error('Error al eliminar el producto')
    }
  }

  function abrirEditar(p) {
    setProductoActivo(p)
    setModo('editar')
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  return (
    <div className="vd-page">

      {/* Topbar */}
      <div className="vd-topbar">
        <div className="vd-topbar-text">
          <h1>Mis productos</h1>
          <p>Hola, {user?.nombre} — gestiona tu catálogo</p>
        </div>
        <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
          <button className="btn-nav-vd" onClick={() => navigate('/catalogo')}>
            Ver catálogo
          </button>
          <button className="btn-primary" onClick={() => { setModo('crear'); setProductoActivo(null) }}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
              <line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>
            </svg>
            Publicar producto
          </button>
          <button className="btn-nav-vd" onClick={logout}>Salir</button>
        </div>
      </div>

      {/* Stats rápidas */}
      {productos.length > 0 && (
        <div className="vd-stats">
          <StatCard IconComp={Icon.Package}    label="Productos"       value={productos.length}                                    sub="publicados" />
          <StatCard IconComp={Icon.Layers}     label="Categorías"      value={stats.categorias}                                    sub="distintas" />
          <StatCard IconComp={Icon.Archive}    label="Stock total"     value={stats.totalStock}                                    sub="unidades" />
          <StatCard IconComp={Icon.BarChart}   label="Rango de precios"
            value={`$${Number(stats.masBarato).toLocaleString('es-CO')}`}
            sub={`hasta $${Number(stats.masCaro).toLocaleString('es-CO')}`}
          />
        </div>
      )}

      {/* Formulario */}
      {(modo === 'crear' || modo === 'editar') && (
        <div className="vd-form-card">
          <div className="vd-form-card-header">
            <h2>
              {modo === 'crear'
                ? <><Icon.Plus size={16} color="var(--brand)" style={{marginRight:6}} />Nuevo producto</>
                : <><Icon.Edit size={16} color="var(--brand)" style={{marginRight:6}} />Editar producto</>
              }
            </h2>
            <button
              className="vd-form-close"
              onClick={() => { setModo(null); setProductoActivo(null) }}
            >×</button>
          </div>
          <ProductForm
            inicial={productoActivo}
            onSubmit={modo === 'crear' ? handleCrear : handleEditar}
            cargando={cargando}
            onCancel={() => { setModo(null); setProductoActivo(null) }}
          />
        </div>
      )}

      {/* Lista de productos */}
      <div className="vd-section-header">
        <h2>Publicados</h2>
        <span className="vd-badge">{productos.length} producto{productos.length !== 1 ? 's' : ''}</span>
      </div>

      {productos.length === 0 ? (
        <div className="vd-empty">
          <div className="vd-empty-icon">
            <Icon.Package size={36} color="var(--gray-300)" strokeWidth={1.2} />
          </div>
          <strong>Aún no tienes productos</strong>
          <span>Publica tu primer producto usando el botón de arriba</span>
        </div>
      ) : (
        <div className="vd-grid">
          {productos.map(p => (
            <div key={p._id} className="vd-card">
              <div className="vd-card-img">
                {p.imagen
                  ? <img src={p.imagen} alt={p.titulo} />
                  : <div className="vd-card-img-placeholder">
                      <Icon.Image size={32} color="var(--gray-300)" strokeWidth={1.2} />
                      <span>Sin imagen</span>
                    </div>
                }
                {/* Badge de stock */}
                {p.stock !== undefined && (
                  <div className={`vd-stock-badge ${p.stock === 0 ? 'sin-stock' : ''}`}>
                    {p.stock === 0
                      ? <><Icon.XCircle size={11} style={{marginRight:4}} />Sin stock</>
                      : <><Icon.Package size={11} style={{marginRight:4}} />{p.stock} uds</>
                    }
                  </div>
                )}
              </div>
              <div className="vd-card-body">
                <p className="vd-cat">{p.categoria}</p>
                <p className="vd-title">{p.titulo}</p>
                <p className="vd-price">${Number(p.precio).toLocaleString('es-CO')}</p>
                <div className="vd-card-actions">
                  <button className="btn-edit" onClick={() => abrirEditar(p)}>
                    <Icon.Edit size={12} strokeWidth={2.5} /> Editar
                  </button>
                  <button className="btn-delete" onClick={() => handleEliminar(p._id, p.titulo)}>
                    <Icon.Trash size={12} strokeWidth={2.5} /> Eliminar
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
