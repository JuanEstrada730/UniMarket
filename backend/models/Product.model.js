const mongoose = require('mongoose')

const productSchema = new mongoose.Schema({
  titulo:      { type: String, required: true, trim: true },
  descripcion: { type: String, required: true },
  precio:      { type: Number, required: true, min: 0 },
  categoria:   { type: String, required: true },
  imagen:      { type: String, default: '' }, // URL
  vendedor:    { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  estado:      { type: Boolean, default: true },
  stock:       { type: Number, default: 0, min: 0 }
}, { timestamps: true })

module.exports = mongoose.model('Product', productSchema)
