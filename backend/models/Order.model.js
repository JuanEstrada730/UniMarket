const mongoose = require('mongoose')

const orderItemSchema = new mongoose.Schema({
  productoId:  { type: mongoose.Schema.Types.ObjectId, ref: 'Product' },
  titulo:      String,
  precio:      Number,
  cantidad:    Number,
  imagen:      String,
  categoria:   String
}, { _id: false })

const orderSchema = new mongoose.Schema({
  comprador: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  items:     [orderItemSchema],
  total:     { type: Number, required: true },
  estado:    { type: String, default: 'Confirmado', enum: ['Confirmado', 'En camino', 'Entregado', 'Cancelado'] },
  datosPago: {
    nombre:      String,
    ultimosDigitos: String   // guardamos solo los últimos 4 por seguridad
  }
}, { timestamps: true })

module.exports = mongoose.model('Order', orderSchema)
