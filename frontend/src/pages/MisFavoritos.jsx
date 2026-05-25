import { useWishlist } from '../context/WishlistContext'
import { useAuth } from '../context/AuthContext'
import { useNavigate } from 'react-router-dom'
import { Icon } from '../components/Icons'
import ProductCard from '../components/ProductCard'
import './MisFavoritos.css'

export default function MisFavoritos() {
  const { favoritos } = useWishlist()
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  const iniciales = user?.nombre
    ? user.nombre.split(' ').slice(0, 2).map(n => n[0]).join('').toUpperCase()
    : '?'

  return (
    <div className="mf-page">

      {/* Navbar */}
      <nav className="mf-nav">
        <div className="mf-nav-inner">
          <button className="mf-back" onClick={() => navigate('/catalogo')}>
            <Icon.ChevronLeft size={16} strokeWidth={2.5} />
            Volver al catálogo
          </button>
          <div className="mf-nav-logo">
            <div className="mf-nav-logo-mark">U</div>
            <span>UniMarket</span>
          </div>
          <div className="mf-nav-right">
            <div className="mf-user-chip">
              <div className="mf-user-avatar">{iniciales}</div>
              <span>{user?.nombre?.split(' ')[0]}</span>
            </div>
            <button className="mf-btn-logout" onClick={logout} title="Cerrar sesión">
              <Icon.Logout size={15} />
            </button>
          </div>
        </div>
      </nav>

      {/* Cuerpo */}
      <div className="mf-body">

        {/* Encabezado */}
        <div className="mf-header">
          <div className="mf-header-icon">
            <Icon.HeartFill size={24} color="#EF4444" />
          </div>
          <div>
            <h1>Mis favoritos</h1>
            <p>{favoritos.length} producto{favoritos.length !== 1 ? 's' : ''} guardado{favoritos.length !== 1 ? 's' : ''}</p>
          </div>
        </div>

        {/* Grid o estado vacío */}
        {favoritos.length === 0 ? (
          <div className="mf-empty">
            <div className="mf-empty-icon">
              <Icon.Heart size={40} color="var(--gray-300)" strokeWidth={1.2} />
            </div>
            <h3>No tienes favoritos aún</h3>
            <p>Haz clic en el corazón de cualquier producto para guardarlo aquí</p>
            <button onClick={() => navigate('/catalogo')}>
              <Icon.Store size={14} />
              Explorar productos
            </button>
          </div>
        ) : (
          <div className="mf-grid">
            {favoritos.map(p => (
              <ProductCard key={p._id} producto={p} />
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
