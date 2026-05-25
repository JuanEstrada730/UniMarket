import { useState, useEffect } from 'react'
import { useAuth } from '../context/AuthContext'
import { useNavigate } from 'react-router-dom'
import './AdminDashboard.css'

export default function AdminDashboard() {
  const { token, logout } = useAuth()
  const navigate = useNavigate()
  const [tab, setTab] = useState('usuarios')
  const [usuarios, setUsuarios] = useState([])
  const [productos, setProductos] = useState([])
  const [mensaje, setMensaje] = useState('')

  const headers = {
    'Content-Type': 'application/json',
    Authorization: `Bearer ${token}`
  }

  useEffect(() => {
    if (tab === 'usuarios') cargarUsuarios()
    else cargarProductos()
  }, [tab])

  async function cargarUsuarios() {
    const res = await fetch(`${import.meta.env.VITE_API_URL}/api/admin/usuarios`, { headers })
    const data = await res.json()
    setUsuarios(Array.isArray(data) ? data : [])
  }

  async function cargarProductos() {
    const res = await fetch(`${import.meta.env.VITE_API_URL}/api/admin/productos`, { headers })
    const data = await res.json()
    setProductos(Array.isArray(data) ? data : [])
  }

  async function toggleUsuario(id) {
    const res = await fetch(`${import.meta.env.VITE_API_URL}/api/admin/usuarios/${id}`, {
      method: 'PATCH', headers
    })
    const data = await res.json()
    setMensaje(data.mensaje)
    cargarUsuarios()
  }

  async function toggleProducto(id) {
    const res = await fetch(`${import.meta.env.VITE_API_URL}/api/admin/productos/${id}`, {
      method: 'PATCH', headers
    })
    const data = await res.json()
    setMensaje(data.mensaje)
    cargarProductos()
  }

  const stats = {
    totalUsuarios: usuarios.length,
    activos: usuarios.filter(u => u.estado).length,
    vendedores: usuarios.filter(u => u.rol === 'Vendedor').length,
    totalProductos: productos.length,
    productosActivos: productos.filter(p => p.estado).length,
  }

  return (
    <div className="admin-page">
      {/* Topbar */}
      <div className="admin-nav">
        <span className="admin-logo">UniMarket <span className="admin-tag">Admin</span></span>
        <button className="btn-outline-sm" onClick={logout}>Salir</button>
      </div>

      <h1 className="admin-title">Panel de Administración</h1>

      {mensaje && <div className="admin-mensaje" onClick={() => setMensaje('')}>{mensaje}</div>}

      {/* Estadísticas */}
      <div className="admin-stats">
        <div className="stat-card">
          <p className="stat-num">{stats.totalUsuarios}</p>
          <p className="stat-label">Usuarios totales</p>
        </div>
        <div className="stat-card">
          <p className="stat-num">{stats.activos}</p>
          <p className="stat-label">Usuarios activos</p>
        </div>
        <div className="stat-card">
          <p className="stat-num">{stats.vendedores}</p>
          <p className="stat-label">Vendedores</p>
        </div>
        <div className="stat-card">
          <p className="stat-num">{stats.totalProductos}</p>
          <p className="stat-label">Productos totales</p>
        </div>
        <div className="stat-card">
          <p className="stat-num">{stats.productosActivos}</p>
          <p className="stat-label">Productos activos</p>
        </div>
      </div>

      {/* Tabs */}
      <div className="admin-tabs">
        <button className={`admin-tab ${tab === 'usuarios' ? 'activo' : ''}`} onClick={() => setTab('usuarios')}>
          Usuarios ({usuarios.length})
        </button>
        <button className={`admin-tab ${tab === 'productos' ? 'activo' : ''}`} onClick={() => setTab('productos')}>
          Productos ({productos.length})
        </button>
      </div>

      {/* Tabla usuarios */}
      {tab === 'usuarios' && (
        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Nombre</th>
                <th>Email</th>
                <th>Rol</th>
                <th>Estado</th>
                <th>Acción</th>
              </tr>
            </thead>
            <tbody>
              {usuarios.map(u => (
                <tr key={u._id}>
                  <td>{u.nombre}</td>
                  <td>{u.email}</td>
                  <td><span className={`rol-badge ${u.rol.toLowerCase()}`}>{u.rol}</span></td>
                  <td>
                    <span className={`estado-badge ${u.estado ? 'activo' : 'inactivo'}`}>
                      {u.estado ? 'Activo' : 'Inactivo'}
                    </span>
                  </td>
                  <td>
                    {u.rol !== 'Administrador' && (
                      <button
                        className={`btn-toggle ${u.estado ? 'desactivar' : 'activar'}`}
                        onClick={() => toggleUsuario(u._id)}
                      >
                        {u.estado ? 'Desactivar' : 'Activar'}
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Tabla productos */}
      {tab === 'productos' && (
        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Título</th>
                <th>Categoría</th>
                <th>Precio</th>
                <th>Vendedor</th>
                <th>Estado</th>
                <th>Acción</th>
              </tr>
            </thead>
            <tbody>
              {productos.map(p => (
                <tr key={p._id}>
                  <td>{p.titulo}</td>
                  <td>{p.categoria}</td>
                  <td>${Number(p.precio).toLocaleString('es-CO')}</td>
                  <td>{p.vendedor?.nombre}</td>
                  <td>
                    <span className={`estado-badge ${p.estado ? 'activo' : 'inactivo'}`}>
                      {p.estado ? 'Activo' : 'Inactivo'}
                    </span>
                  </td>
                  <td>
                    <button
                      className={`btn-toggle ${p.estado ? 'desactivar' : 'activar'}`}
                      onClick={() => toggleProducto(p._id)}
                    >
                      {p.estado ? 'Desactivar' : 'Activar'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}