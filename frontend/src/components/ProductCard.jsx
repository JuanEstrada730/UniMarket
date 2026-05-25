import { useCarrito } from '../context/CarritoContext'
import { useAuth } from '../context/AuthContext'
import { useWishlist } from '../context/WishlistContext'
import { useNavigate } from 'react-router-dom'
import { Icon } from './Icons'
import './ProductCard.css'

function getRating(id) {
  if (!id) return 4
  return 3 + (id.charCodeAt(id.length - 1) % 3)
}

function Stars({ rating }) {
  return (
    <div className="pc-stars">
      {[1,2,3,4,5].map(i => (
        i <= rating
          ? <Icon.StarFill key={i} size={12} />
          : <Icon.Star key={i} size={12} color="var(--gray-200)" />
      ))}
      <span className="pc-rating-text">({rating}.0)</span>
    </div>
  )
}

export default function ProductCard({ producto }) {
  const { agregar, items, cambiarCantidad, eliminar } = useCarrito()
  const { user } = useAuth()
  const { toggleFavorito, esFavorito } = useWishlist()
  const navigate = useNavigate()

  const itemEnCarrito = items.find(i => i._id === producto._id)
  const cantidad  = itemEnCarrito?.cantidad || 0
  const rating    = getRating(producto._id)
  const favorito  = esFavorito(producto._id)

  return (
    <div className="pc-card">
      {/* Imagen — click para ver detalle */}
      <div
        className="pc-img-wrapper"
        style={{ cursor: 'pointer' }}
        onClick={() => navigate(`/producto/${producto._id}`)}
      >
        {producto.imagen ? (
          <>
            <img className="pc-img" src={producto.imagen} alt={producto.titulo} loading="lazy" />
            <div className="pc-img-overlay" />
          </>
        ) : (
          <div className="pc-img-placeholder">
            <Icon.Image size={36} color="var(--gray-300)" strokeWidth={1.2} />
            <span>Sin imagen</span>
          </div>
        )}
        <div className="pc-cat-badge">{producto.categoria}</div>

        {/* Botón de favorito */}
        {user?.rol === 'Comprador' && (
          <button
            className={`pc-wish-btn ${favorito ? 'activo' : ''}`}
            onClick={e => { e.stopPropagation(); toggleFavorito(producto) }}
            title={favorito ? 'Quitar de favoritos' : 'Agregar a favoritos'}
          >
            {favorito
              ? <Icon.HeartFill size={15} color="#EF4444" />
              : <Icon.Heart size={15} color="var(--gray-400)" strokeWidth={2} />
            }
          </button>
        )}
      </div>

      {/* Información */}
      <div className="pc-body">
        <p
          className="pc-title"
          style={{ cursor: 'pointer' }}
          onClick={() => navigate(`/producto/${producto._id}`)}
        >{producto.titulo}</p>
        <p className="pc-vendedor">por <span>{producto.vendedor?.nombre}</span></p>

        <Stars rating={rating} />

        <div className="pc-price-row">
          <span className="pc-price">${Number(producto.precio).toLocaleString('es-CO')}</span>
        </div>

        {user?.rol === 'Comprador' && (
          cantidad === 0 ? (
            <button className="pc-btn" onClick={() => agregar(producto)}>
              <Icon.Cart size={14} color="#fff" />
              Agregar al carrito
            </button>
          ) : (
            <div className="pc-counter">
              <button onClick={() => {
                if (cantidad === 1) eliminar(producto._id)
                else cambiarCantidad(producto._id, cantidad - 1)
              }}>−</button>
              <span>{cantidad}</span>
              <button onClick={() => cambiarCantidad(producto._id, cantidad + 1)}>+</button>
            </div>
          )
        )}
      </div>
    </div>
  )
}
