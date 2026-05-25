const Product = require('../models/Product.model')

// CAS003 — Publicar producto
exports.crear = async (req, res) => {
  try {
    const { titulo, descripcion, precio, categoria, imagen, stock } = req.body
    const producto = await Product.create({
      titulo, descripcion, precio, categoria, imagen,
      stock: stock ?? 0,
      vendedor: req.user.id
    })
    res.status(201).json({ mensaje: 'Producto publicado', producto })
  } catch (err) {
    res.status(500).json({ mensaje: 'Error al publicar producto', error: err.message })
  }
}

// Listar productos del vendedor autenticado
exports.listarMios = async (req, res) => {
  try {
    const productos = await Product.find({ vendedor: req.user.id }).sort({ createdAt: -1 })
    res.json(productos)
  } catch (err) {
    res.status(500).json({ mensaje: 'Error al obtener productos', error: err.message })
  }
}

// CAS004 — Editar producto
exports.editar = async (req, res) => {
  try {
    const producto = await Product.findOne({ _id: req.params.id, vendedor: req.user.id })
    if (!producto) return res.status(404).json({ mensaje: 'Producto no encontrado' })

    const { titulo, descripcion, precio, categoria, imagen, stock } = req.body
    producto.titulo      = titulo      ?? producto.titulo
    producto.descripcion = descripcion ?? producto.descripcion
    producto.precio      = precio      ?? producto.precio
    producto.categoria   = categoria   ?? producto.categoria
    producto.imagen      = imagen      ?? producto.imagen
    producto.stock       = stock       ?? producto.stock

    await producto.save()
    res.json({ mensaje: 'Producto actualizado', producto })
  } catch (err) {
    res.status(500).json({ mensaje: 'Error al editar producto', error: err.message })
  }
}

// CAS004 — Eliminar producto
exports.eliminar = async (req, res) => {
  try {
    const producto = await Product.findOne({ _id: req.params.id, vendedor: req.user.id })
    if (!producto) return res.status(404).json({ mensaje: 'Producto no encontrado' })

    await producto.deleteOne()
    res.json({ mensaje: 'Producto eliminado' })
  } catch (err) {
    res.status(500).json({ mensaje: 'Error al eliminar producto', error: err.message })
  }
}