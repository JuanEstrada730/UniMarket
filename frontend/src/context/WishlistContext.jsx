import { createContext, useContext, useState, useEffect } from 'react'

const WishlistContext = createContext(null)

export function WishlistProvider({ children }) {
  const [favoritos, setFavoritos] = useState(() => {
    try {
      const stored = localStorage.getItem('unimarket_wishlist')
      return stored ? JSON.parse(stored) : []
    } catch {
      return []
    }
  })

  useEffect(() => {
    localStorage.setItem('unimarket_wishlist', JSON.stringify(favoritos))
  }, [favoritos])

  function toggleFavorito(producto) {
    setFavoritos(prev => {
      const existe = prev.find(p => p._id === producto._id)
      if (existe) return prev.filter(p => p._id !== producto._id)
      return [...prev, producto]
    })
  }

  function esFavorito(id) {
    return favoritos.some(p => p._id === id)
  }

  return (
    <WishlistContext.Provider value={{ favoritos, toggleFavorito, esFavorito }}>
      {children}
    </WishlistContext.Provider>
  )
}

export function useWishlist() {
  const ctx = useContext(WishlistContext)
  if (!ctx) throw new Error('useWishlist must be used inside WishlistProvider')
  return ctx
}
