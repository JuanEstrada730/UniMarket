import { useState, useEffect } from 'react'
import { useAuth } from '../context/AuthContext'
import ProductForm from '../components/ProductForm'
import './VendedorDashboard.css'

export default function VendedorDashboard() {
  const { token, user } = useAuth()
  const [productos, setProductos]           = useState([])
  const [modo, setModo]                     = useState(null)
  const [productoActivo, setProductoActivo] = useState(null)
  const [cargando, setCargando]             = useState(false)
  const [mensaje, setMensaje]               = useState('')

  const headers = { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` }

  async function cargarProductos() {
    const res  = await fetch(`${import.meta.env.VITE_API_URL}/api/products/mios`, { headers })
    const data = await res.json()
    setProductos(Array.isArray(data) ? data : [])
  }

  useEffect(() => { cargarProductos() }, [])

  async function handleCrear(form) {
    setCargando(true)
    const res  = await fetch(`${import.meta.env.VITE_API_URL}/api/products`, {
      method: 'POST', headers, body: JSON.stringify(form)
    })
    const data = await res.json()
    setMensaje(data.mensaje)
    setCargando(false)
    setModo(null)
    cargarProductos()
  }

  async function handleEditar(form) {
    setCargando(true)
    const res  = await fetch(`${import.meta.env.VITE_API_URL}/api/products/${productoActivo._id}`, {
      method: 'PUT', headers, body: JSON.stringify(form)
    })
    const data = await res.json()
    setMensaje(data.mensaje)
    setCargando(false)
    setModo(null)
    setProductoActivo(null)
    cargarProductos()
  }

  async function handleEliminar(id) {
    if (!confirm('¿Eliminar este producto?')) return
    const res  = await fetch(`${import.meta.env.VITE_API_URL}/api/products/${id}`, {
      method: 'DELETE', headers
    })
    const data = await res.json()
    setMensaje(data.mensaje)
    cargarProductos()
  }

  function abrirEditar(p) {
    setProductoActivo(p)
    setModo('editar')
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  return (
    <div className="vd-page">
      <div className="vd-topbar">
        <div>
          <h1>Mis productos</h1>
          <p>Bienvenido, {user?.nombre}</p>
        </div>
        <button className="btn-primary" onClick={() => { setModo('crear'); setProductoActivo(null) }}>
          + Publicar producto
        </button>
      </div>

      {mensaje && (
        <div className="vd-mensaje" onClick={() => setMensaje('')}>{mensaje}</div>
      )}

      {(modo === 'crear' || modo === 'editar') && (
        <div className="vd-form-card">
          <h2>{modo === 'crear' ? 'Nuevo producto' : 'Editar producto'}</h2>
          <ProductForm
            inicial={productoActivo}
            onSubmit={modo === 'crear' ? handleCrear : handleEditar}
            cargando={cargando}
            onCancel={() => { setModo(null); setProductoActivo(null) }}
          />
        </div>
      )}

      <div className="vd-section-header">
        <h2>Publicados</h2>
        <span className="vd-badge">{productos.length} producto{productos.length !== 1 ? 's' : ''}</span>
      </div>

      {productos.length === 0 ? (
        <div className="vd-empty">No tienes productos publicados aún.</div>
      ) : (
        <div className="vd-grid">
          {productos.map(p => (
            <div key={p._id} className="vd-card">
              <div
                className="vd-card-img"
                style={p.imagen ? {
                  backgroundImage: `url(${p.imagen})`,
                  backgroundSize: 'cover',
                  backgroundPosition: 'center'
                } : {}}
              >
                {!p.imagen && <span>Sin imagen</span>}
              </div>
              <div className="vd-card-body">
                <p className="vd-cat">{p.categoria}</p>
                <p className="vd-title">{p.titulo}</p>
                <p className="vd-price">${Number(p.precio).toLocaleString('es-CO')}</p>
                <div className="vd-card-actions">
                  <button className="btn-edit" onClick={() => abrirEditar(p)}>Editar</button>
                  <button className="btn-delete" onClick={() => handleEliminar(p._id)}>Eliminar</button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}