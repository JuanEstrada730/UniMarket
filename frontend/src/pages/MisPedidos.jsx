import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { Icon } from '../components/Icons'
import './MisPedidos.css'

const STATUS_MAP = {
  'Confirmado': { label: 'Confirmado', cls: 'confirmado', Icon: Icon.CheckCircle },
  'En camino':  { label: 'En camino',  cls: 'camino',     Icon: Icon.Truck },
  'Entregado':  { label: 'Entregado',  cls: 'entregado',  Icon: Icon.Package },
  'Cancelado':  { label: 'Cancelado',  cls: 'cancelado',  Icon: Icon.XCircle },
}

function OrderCard({ orden }) {
  const [abierto, setAbierto] = useState(false)
  const status = STATUS_MAP[orden.estado] || STATUS_MAP['Confirmado']

  const fecha = new Date(orden.createdAt).toLocaleDateString('es-CO', {
    year: 'numeric', month: 'long', day: 'numeric'
  })
  const hora = new Date(orden.createdAt).toLocaleTimeString('es-CO', {
    hour: '2-digit', minute: '2-digit'
  })

  return (
    <div className="mp-order">
      <div className="mp-order-header" onClick={() => setAbierto(v => !v)}>
        <div className="mp-order-header-left">
          <div className="mp-order-icon">
            <Icon.ClipboardList size={20} color="var(--brand)" strokeWidth={1.75} />
          </div>
          <div className="mp-order-meta">
            <p className="mp-order-id"># {String(orden._id).slice(-10).toUpperCase()}</p>
            <p className="mp-order-date">{fecha} · {hora}</p>
          </div>
        </div>
        <div className="mp-order-header-right">
          <span className="mp-order-total">
            ${Number(orden.total).toLocaleString('es-CO')}
          </span>
          <span className={`mp-status ${status.cls}`}>
            <status.Icon size={12} strokeWidth={2.2} />
            {status.label}
          </span>
          <Icon.ChevronDown
            size={16} color="var(--gray-400)"
            className={`mp-chevron ${abierto ? 'open' : ''}`}
          />
        </div>
      </div>

      {abierto && (
        <div className="mp-order-body">
          <p className="mp-items-label">Productos ({orden.items.length})</p>

          <div className="mp-items">
            {orden.items.map((item, i) => (
              <div key={i} className="mp-item">
                <div className="mp-item-img">
                  {item.imagen
                    ? <img src={item.imagen} alt={item.titulo} />
                    : <Icon.Image size={20} color="var(--gray-400)" strokeWidth={1.4} />
                  }
                </div>
                <div className="mp-item-info">
                  <p className="mp-item-title">{item.titulo}</p>
                  <p className="mp-item-qty">Cantidad: {item.cantidad}</p>
                </div>
                <span className="mp-item-price">
                  ${Number(item.precio * item.cantidad).toLocaleString('es-CO')}
                </span>
              </div>
            ))}
          </div>

          <div className="mp-order-footer">
            <span style={{ fontSize: 'var(--text-xs)', color: 'var(--gray-400)' }}>
              {orden.items.reduce((s, i) => s + i.cantidad, 0)} ítem(s) en esta orden
            </span>
            <div className="mp-order-footer-total">
              <span>Total pagado</span>
              <strong>${Number(orden.total).toLocaleString('es-CO')}</strong>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default function MisPedidos() {
  const { token } = useAuth()
  const navigate  = useNavigate()
  const [pedidos, setPedidos]   = useState([])
  const [cargando, setCargando] = useState(true)

  useEffect(() => {
    fetch(`${import.meta.env.VITE_API_URL}/api/compra/mis-pedidos`, {
      headers: { Authorization: `Bearer ${token}` }
    })
      .then(r => r.json())
      .then(data => setPedidos(Array.isArray(data) ? data : []))
      .catch(() => setPedidos([]))
      .finally(() => setCargando(false))
  }, [token])

  return (
    <div className="mp-page">
      <div className="mp-header">
        <button className="mp-back" onClick={() => navigate('/catalogo')}>
          <Icon.ChevronLeft size={16} />
          Catálogo
        </button>
        <div className="mp-header-text">
          <h1>Mis pedidos</h1>
          <p>Historial completo de tus compras</p>
        </div>
      </div>

      {cargando ? (
        <div className="mp-loading">
          <div className="mp-spinner" />
          <span>Cargando tus pedidos…</span>
        </div>
      ) : pedidos.length === 0 ? (
        <div className="mp-empty">
          <div className="mp-empty-icon">
          <Icon.Inbox size={40} color="var(--gray-300)" strokeWidth={1.2} />
        </div>
          <h3>Aún no tienes pedidos</h3>
          <p>Cuando realices tu primera compra, aparecerá aquí</p>
          <button
            className="btn btn-primary"
            style={{ marginTop: '1rem' }}
            onClick={() => navigate('/catalogo')}
          >
            Ver productos
          </button>
        </div>
      ) : (
        <div className="mp-list">
          {pedidos.map(p => <OrderCard key={p._id} orden={p} />)}
        </div>
      )}
    </div>
  )
}
