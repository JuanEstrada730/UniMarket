import { createContext, useContext, useState } from 'react'

const CarritoContext = createContext()

export function CarritoProvider({ children }) {
  const [items, setItems] = useState([])

  function agregar(producto) {
    setItems(prev => {
      const existe = prev.find(i => i._id === producto._id)
      if (existe) {
        return prev.map(i => i._id === producto._id
          ? { ...i, cantidad: i.cantidad + 1 }
          : i)
      }
      return [...prev, { ...producto, cantidad: 1 }]
    })
  }

  function cambiarCantidad(id, cantidad) {
    if (cantidad < 1) return
    setItems(prev => prev.map(i => i._id === id ? { ...i, cantidad } : i))
  }

  function eliminar(id) {
    setItems(prev => prev.filter(i => i._id !== id))
  }

  function vaciar() {
    setItems([])
  }

  const total = items.reduce((sum, i) => sum + i.precio * i.cantidad, 0)
  const cantidad = items.reduce((sum, i) => sum + i.cantidad, 0)

  return (
    <CarritoContext.Provider value={{ items, agregar, cambiarCantidad, eliminar, vaciar, total, cantidad }}>
      {children}
    </CarritoContext.Provider>
  )
}

export function useCarrito() { return useContext(CarritoContext) }