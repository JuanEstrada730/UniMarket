import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider, useAuth } from './context/AuthContext'
import Login from './pages/Login'
import Register from './pages/Register'
import VendedorDashboard from './pages/VendedorDashboard' // ← NUEVA

function RutaVendedor({ children }) {
  const { token, user } = useAuth()
  if (!token) return <Navigate to="/login" />
  if (user?.rol !== 'Vendedor' && user?.rol !== 'Administrador') return <Navigate to="/login" />
  return children
}

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Navigate to="/login" />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/catalogo" element={<h1>Catalogo (proximamente)</h1>} />
          <Route path="/vendedor" element={
            <RutaVendedor>
              <VendedorDashboard />
            </RutaVendedor>
          } />
          <Route path="/admin" element={<h1>Panel Admin (proximamente)</h1>} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  )
}

export default App