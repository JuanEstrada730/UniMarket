import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider, useAuth } from './context/AuthContext'
import { CarritoProvider } from './context/CarritoContext'
import { ToastProvider } from './context/ToastContext'
import { WishlistProvider } from './context/WishlistContext'
import Login from './pages/Login'
import Register from './pages/Register'
import VendedorDashboard from './pages/VendedorDashboard'
import Catalogo from './pages/Catalogo'
import Carrito from './pages/Carrito'
import Compra from './pages/Compra'
import AdminDashboard from './pages/AdminDashboard'
import ProductDetail from './pages/ProductDetail'
import MisPedidos from './pages/MisPedidos'
import MisFavoritos from './pages/MisFavoritos'
import TiendaVendedor from './pages/TiendaVendedor'

function RutaProtegida({ children, roles }) {
  const { token, user } = useAuth()
  if (!token) return <Navigate to="/login" />
  if (roles && !roles.includes(user?.rol)) return <Navigate to="/catalogo" />
  return children
}

function App() {
  return (
    <AuthProvider>
      <WishlistProvider>
      <CarritoProvider>
        <ToastProvider>
          <BrowserRouter>
            <Routes>
              <Route path="/" element={<Navigate to="/login" />} />
              <Route path="/login"    element={<Login />} />
              <Route path="/register" element={<Register />} />

              <Route path="/catalogo" element={
                <RutaProtegida><Catalogo /></RutaProtegida>
              } />

              <Route path="/producto/:id" element={
                <RutaProtegida><ProductDetail /></RutaProtegida>
              } />

              <Route path="/carrito" element={
                <RutaProtegida roles={['Comprador']}><Carrito /></RutaProtegida>
              } />

              <Route path="/compra" element={
                <RutaProtegida roles={['Comprador']}><Compra /></RutaProtegida>
              } />

              <Route path="/mis-pedidos" element={
                <RutaProtegida roles={['Comprador']}><MisPedidos /></RutaProtegida>
              } />

              <Route path="/mis-favoritos" element={
                <RutaProtegida roles={['Comprador']}><MisFavoritos /></RutaProtegida>
              } />

              <Route path="/tienda/:id" element={
                <RutaProtegida><TiendaVendedor /></RutaProtegida>
              } />

              <Route path="/vendedor" element={
                <RutaProtegida roles={['Vendedor', 'Administrador']}><VendedorDashboard /></RutaProtegida>
              } />

              <Route path="/admin" element={
                <RutaProtegida roles={['Administrador']}><AdminDashboard /></RutaProtegida>
              } />
            </Routes>
          </BrowserRouter>
        </ToastProvider>
      </CarritoProvider>
      </WishlistProvider>
    </AuthProvider>
  )
}

export default App
