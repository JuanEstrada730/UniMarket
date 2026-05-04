import { createContext, useContext, useState } from 'react'

export const AuthContext = createContext()

export function AuthProvider({ children }) {
  const [user, setUser] = useState(
    JSON.parse(localStorage.getItem('unimarket_user')) || null
  )
  const [token, setToken] = useState(
    localStorage.getItem('unimarket_token') || null
  )

  function login(userData, tokenData) {
    setUser(userData)
    setToken(tokenData)
    localStorage.setItem('unimarket_user', JSON.stringify(userData))
    localStorage.setItem('unimarket_token', tokenData)
  }

  function logout() {
    setUser(null)
    setToken(null)
    localStorage.removeItem('unimarket_user')
    localStorage.removeItem('unimarket_token')
  }

  return (
    <AuthContext.Provider value={{ user, token, login, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  return useContext(AuthContext)
}