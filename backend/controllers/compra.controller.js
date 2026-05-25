const Product = require('../models/Product.model')
const Order   = require('../models/Order.model')

// POST /api/compra — Registrar una compra
exports.simularCompra = async (req, res) => {
  try {
    const { items, datosPago } = req.body

    if (!items || items.length === 0)
      return res.status(400).json({ mensaje: 'El carrito está vacío' })

    const ids = items.map(i => i._id)
    const productos = await Product.find({ _id: { $in: ids }, estado: true })

    if (productos.length !== items.length)
      return res.status(400).json({ mensaje: 'Uno o más productos no están disponibles' })

    const total = items.reduce((sum, i) => sum + i.precio * i.cantidad, 0)

    const orderItems = items.map(i => ({
      productoId: i._id,
      titulo:     i.titulo,
      precio:     i.precio,
      cantidad:   i.cantidad,
      imagen:     i.imagen || '',
      categoria:  i.categoria || ''
    }))

    const orden = await Order.create({
      comprador: req.user.id,
      items:     orderItems,
      total,
      estado:    'Confirmado',
      datosPago: {
        nombre:         datosPago?.nombre || '',
        ultimosDigitos: datosPago?.numero
          ? datosPago.numero.replace(/\s/g, '').slice(-4)
          : ''
      }
    })

    res.status(201).json({
      mensaje: 'Compra realizada con éxito',
      orden: {
        id:     orden._id,
        fecha:  orden.createdAt,
        items:  orderItems,
        total,
        estado: orden.estado
      }
    })
  } catch (err) {
    res.status(500).json({ mensaje: 'Error al procesar compra', error: err.message })
  }
}

// GET /api/compra/mis-pedidos — Historial del comprador
exports.misPedidos = async (req, res) => {
  try {
    const pedidos = await Order.find({ comprador: req.user.id })
      .sort({ createdAt: -1 })
    res.json(pedidos)
  } catch (err) {
    res.status(500).json({ mensaje: 'Error al obtener pedidos', error: err.message })
  }
}
