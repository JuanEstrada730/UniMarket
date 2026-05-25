import { useCarrito } from '../context/CarritoContext'
import { useNavigate } from 'react-router-dom'
import { Icon } from '../components/Icons'
import './Carrito.css'

export default function Carrito() {
  const { items, cambiarCantidad, eliminar, vaciar, total } = useCarrito()
  const navigate = useNavigate()

  return (
    <div className="carr-page">
      <div className="carr-header">
        <button className="carr-back" onClick={() => navigate('/catalogo')}>
          <Icon.ChevronLeft size={16} />
          Seguir comprando
        </button>
        <h1>Mi carrito</h1>
      </div>

      {items.length === 0 ? (
        <div className="carr-empty">
          <div className="carr-empty-icon">
          <Icon.Cart size={40} color="var(--gray-300)" strokeWidth={1.2} />
        </div>
          <h3>Tu carrito está vacío</h3>
          <p>Agrega productos desde el catálogo para empezar tu compra</p>
          <button
            className="btn btn-primary btn-lg"
            style={{ marginTop: '1rem' }}
            onClick={() => navigate('/catalogo')}
          >
            Ver productos
          </button>
        </div>
      ) : (
        <div className="carr-layout">

          {/* ── Lista de productos ── */}
          <div className="carr-items">
            {items.map(item => (
              <div key={item._id} className="carr-item">
                <div className="carr-item-img">
                  {item.imagen
                    ? <img src={item.imagen} alt={item.titulo} />
                    : (
                      <div className="carr-item-img-placeholder">
                        <Icon.Image size={24} color="var(--gray-300)" strokeWidth={1.4} />
                      </div>
                    )
                  }
                </div>

                <div className="carr-item-info">
                  <p className="carr-item-cat">{item.categoria}</p>
                  <p className="carr-item-title">{item.titulo}</p>
                  <p className="carr-item-price">${Number(item.precio).toLocaleString('es-CO')} c/u</p>
                </div>

                <div className="carr-item-controls">
                  <button onClick={() => cambiarCantidad(item._id, item.cantidad - 1)}>−</button>
                  <span>{item.cantidad}</span>
                  <button onClick={() => cambiarCantidad(item._id, item.cantidad + 1)}>+</button>
                </div>

                <div className="carr-item-subtotal">
                  ${Number(item.precio * item.cantidad).toLocaleString('es-CO')}
                </div>

                <button className="carr-item-del" onClick={() => eliminar(item._id)} title="Eliminar">
                  <Icon.X size={14} />
                </button>
              </div>
            ))}
          </div>

          {/* ── Resumen ── */}
          <div className="carr-resumen">
            <h2>Resumen del pedido</h2>

            <div className="carr-resumen-rows">
              <div className="carr-resumen-row">
                <span>Subtotal ({items.length} ítem{items.length !== 1 ? 's' : ''})</span>
                <span>${Number(total).toLocaleString('es-CO')}</span>
              </div>
              <div className="carr-resumen-row">
                <span>Envío</span>
                <span style={{ color: 'var(--success)', fontWeight: 700 }}>Gratis</span>
              </div>
            </div>

            <hr className="carr-resumen-divider" />

            <div className="carr-resumen-total">
              <span>Total</span>
              <span className="carr-resumen-total-num">${Number(total).toLocaleString('es-CO')}</span>
            </div>

            <button className="btn-checkout" onClick={() => navigate('/compra')}>
              <Icon.CreditCard size={16} color="#fff" />
              Proceder al pago
            </button>
            <button className="btn-vaciar" onClick={vaciar}>Vaciar carrito</button>

            <p className="carr-secure">
              <Icon.Lock size={12} color="var(--gray-400)" />
              Compra 100% segura y protegida
            </p>
          </div>
        </div>
      )}
    </div>
  )
}
