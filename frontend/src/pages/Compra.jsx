import { useState } from 'react'
import { Icon } from '../components/Icons'
import { useCarrito } from '../context/CarritoContext'
import { useAuth } from '../context/AuthContext'
import { useNavigate } from 'react-router-dom'
import './Compra.css'

export default function Compra() {
  const { items, total, vaciar } = useCarrito()
  const { token } = useAuth()
  const navigate = useNavigate()

  const [paso, setPaso] = useState(1)
  const [cargando, setCargando] = useState(false)
  const [orden, setOrden] = useState(null)
  const [pago, setPago] = useState({
    nombre: '', numero: '', vencimiento: '', cvv: ''
  })
  const [error, setError] = useState('')

  function handlePago(e) {
    setPago({ ...pago, [e.target.name]: e.target.value })
  }

  function formatCard(val) {
    return val.replace(/\D/g, '').slice(0, 16).replace(/(.{4})/g, '$1 ').trim()
  }

  async function confirmarCompra() {
    if (!pago.nombre || !pago.numero || !pago.vencimiento || !pago.cvv) {
      setError('Por favor completa todos los datos de pago')
      return
    }
    setCargando(true)
    setError('')
    try {
      const res = await fetch(`${import.meta.env.VITE_API_URL}/api/compra`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ items, datosPago: pago })
      })
      const data = await res.json()
      if (!res.ok) { setError(data.mensaje); return }
      setOrden(data.orden)
      vaciar()
      setPaso(3)
    } catch (err) {
      setError('Error al procesar la compra')
    } finally {
      setCargando(false)
    }
  }

  if (items.length === 0 && paso !== 3) {
    return (
      <div className="compra-page">
        <div className="compra-empty">
          <p>No tienes productos en el carrito.</p>
          <button className="btn-primary" onClick={() => navigate('/catalogo')}>Ver productos</button>
        </div>
      </div>
    )
  }

  return (
    <div className="compra-page">
      {/* Pasos */}
      <div className="compra-pasos">
        {['Resumen', 'Pago', 'Confirmación'].map((label, i) => (
          <div key={i} className={`compra-paso ${paso === i + 1 ? 'activo' : ''} ${paso > i + 1 ? 'done' : ''}`}>
            <div className="compra-paso-num">{paso > i + 1 ? '✓' : i + 1}</div>
            <span>{label}</span>
          </div>
        ))}
      </div>

      {/* Paso 1 — Resumen */}
      {paso === 1 && (
        <div className="compra-card">
          <h2>Resumen de tu pedido</h2>
          <div className="compra-items">
            {items.map(item => (
              <div key={item._id} className="compra-item">
                <div
                  className="compra-item-img"
                  style={item.imagen ? {
                    backgroundImage: `url(${item.imagen})`,
                    backgroundSize: 'cover',
                    backgroundPosition: 'center'
                  } : {}}
                >
                  {!item.imagen && <span>Sin img</span>}
                </div>
                <div className="compra-item-info">
                  <p className="compra-item-title">{item.titulo}</p>
                  <p className="compra-item-qty">Cantidad: {item.cantidad}</p>
                </div>
                <p className="compra-item-subtotal">
                  ${Number(item.precio * item.cantidad).toLocaleString('es-CO')}
                </p>
              </div>
            ))}
          </div>
          <div className="compra-total">
            <span>Total a pagar</span>
            <span className="compra-total-num">${Number(total).toLocaleString('es-CO')}</span>
          </div>
          <div className="compra-actions">
            <button className="btn-outline" onClick={() => navigate('/carrito')}>← Volver</button>
            <button className="btn-primary" onClick={() => setPaso(2)}>Continuar al pago</button>
          </div>
        </div>
      )}

      {/* Paso 2 — Pago */}
      {paso === 2 && (
        <div className="compra-card">
          <h2>Datos de pago</h2>
          <div className="compra-tarjeta-preview">
            <div className="tarjeta">
              <div className="tarjeta-top">
                <span className="tarjeta-banco">UniMarket Pay</span>
                <div className="tarjeta-chip" />
              </div>
              <p className="tarjeta-numero">{pago.numero || '•••• •••• •••• ••••'}</p>
              <div className="tarjeta-footer">
                <div>
                  <p className="tarjeta-footer-label">Titular</p>
                  <span>{pago.nombre || 'NOMBRE APELLIDO'}</span>
                </div>
                <div>
                  <p className="tarjeta-footer-label">Vence</p>
                  <span>{pago.vencimiento || 'MM/AA'}</span>
                </div>
              </div>
            </div>
          </div>

          <div className="pago-form">
            <div className="pago-field">
              <label>Nombre en la tarjeta</label>
              <input name="nombre" placeholder="Como aparece en la tarjeta"
                value={pago.nombre} onChange={handlePago} />
            </div>
            <div className="pago-field">
              <label>Número de tarjeta</label>
              <input name="numero" placeholder="1234 5678 9012 3456"
                value={pago.numero}
                onChange={e => setPago({ ...pago, numero: formatCard(e.target.value) })}
                maxLength={19} />
            </div>
            <div className="pago-row">
              <div className="pago-field">
                <label>Vencimiento</label>
                <input name="vencimiento" placeholder="MM/AA"
                  value={pago.vencimiento}
                  onChange={e => {
                    let v = e.target.value.replace(/\D/g, '').slice(0, 4)
                    if (v.length >= 3) v = v.slice(0, 2) + '/' + v.slice(2)
                    setPago({ ...pago, vencimiento: v })
                  }} maxLength={5} />
              </div>
              <div className="pago-field">
                <label>CVV</label>
                <input name="cvv" placeholder="123" type="password"
                  value={pago.cvv}
                  onChange={e => setPago({ ...pago, cvv: e.target.value.replace(/\D/g, '').slice(0, 3) })}
                  maxLength={3} />
              </div>
            </div>
            {error && <p className="pago-error">{error}</p>}
            <div className="compra-actions">
              <button className="btn-outline" onClick={() => setPaso(1)}>← Volver</button>
              <button className="btn-primary" onClick={confirmarCompra} disabled={cargando}>
                {cargando ? 'Procesando...' : `Pagar $${Number(total).toLocaleString('es-CO')}`}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Paso 3 — Confirmación */}
      {paso === 3 && orden && (
        <div className="compra-card compra-confirmado">
          <div className="compra-check">✓</div>
          <h2>¡Compra realizada!</h2>
          <p>Tu pedido ha sido confirmado exitosamente.</p>
          <div className="orden-info">
            <div className="orden-row">
              <span>Número de orden</span>
              <span className="orden-val">{orden.id}</span>
            </div>
            <div className="orden-row">
              <span>Fecha</span>
              <span className="orden-val">{new Date(orden.fecha).toLocaleString('es-CO')}</span>
            </div>
            <div className="orden-row">
              <span>Total pagado</span>
              <span className="orden-val">${Number(orden.total).toLocaleString('es-CO')}</span>
            </div>
            <div className="orden-row">
              <span>Estado</span>
              <span className="orden-val orden-estado">{orden.estado}</span>
            </div>
          </div>

          <div className="orden-info" style={{ marginTop: '12px' }}>
            <p style={{ fontWeight: 600, fontSize: '13px', color: '#6b7280', marginBottom: '8px' }}>PRODUCTOS</p>
            {orden.items.map((item, i) => (
              <div className="orden-row" key={i}>
                <span>{item.titulo} x{item.cantidad}</span>
                <span>${Number(item.precio * item.cantidad).toLocaleString('es-CO')}</span>
              </div>
            ))}
          </div>

          <div style={{ display: 'flex', gap: '10px', marginTop: '1.5rem' }}>
            <button className="btn-primary" onClick={() => navigate('/catalogo')}>
              Seguir comprando
            </button>
            <button className="btn-outline" onClick={() => window.print()}>
              <Icon.Print size={14} /> Imprimir factura
            </button>
          </div>
        </div>
      )}
    </div>
  )
}