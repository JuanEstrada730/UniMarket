const User    = require('../models/User.model')
const Product = require('../models/Product.model')

// Listar todos los usuarios
exports.listarUsuarios = async (req, res) => {
  try {
    const usuarios = await User.find({}, '-password').sort({ createdAt: -1 })
    res.json(usuarios)
  } catch (err) {
    res.status(500).json({ mensaje: 'Error al obtener usuarios', error: err.message })
  }
}

// Activar/desactivar usuario
exports.toggleUsuario = async (req, res) => {
  try {
    const user = await User.findById(req.params.id)
    if (!user) return res.status(404).json({ mensaje: 'Usuario no encontrado' })
    if (user.rol === 'Administrador') return res.status(403).json({ mensaje: 'No puedes modificar un administrador' })

    user.estado = !user.estado
    await user.save()
    res.json({ mensaje: `Usuario ${user.estado ? 'activado' : 'desactivado'}`, user })
  } catch (err) {
    res.status(500).json({ mensaje: 'Error al modificar usuario', error: err.message })
  }
}

// Listar todos los productos
exports.listarProductos = async (req, res) => {
  try {
    const productos = await Product.find({})
      .populate('vendedor', 'nombre email')
      .sort({ createdAt: -1 })
    res.json(productos)
  } catch (err) {
    res.status(500).json({ mensaje: 'Error al obtener productos', error: err.message })
  }
}

// Activar/desactivar producto
exports.toggleProducto = async (req, res) => {
  try {
    const producto = await Product.findById(req.params.id)
    if (!producto) return res.status(404).json({ mensaje: 'Producto no encontrado' })

    producto.estado = !producto.estado
    await producto.save()
    res.json({ mensaje: `Producto ${producto.estado ? 'activado' : 'desactivado'}`, producto })
  } catch (err) {
    res.status(500).json({ mensaje: 'Error al modificar producto', error: err.message })
  }
}