const Product = require('../models/Product.model')
const User    = require('../models/User.model')

// GET /api/catalog — Listar productos activos con búsqueda y filtro
exports.listar = async (req, res) => {
  try {
    const { q, categoria } = req.query
    const filtro = { estado: true }

    if (q) filtro.titulo = { $regex: q, $options: 'i' }
    if (categoria) filtro.categoria = categoria

    const productos = await Product.find(filtro)
      .populate('vendedor', 'nombre')
      .sort({ createdAt: -1 })

    res.json(productos)
  } catch (err) {
    res.status(500).json({ mensaje: 'Error al obtener productos', error: err.message })
  }
}

// GET /api/catalog/tienda/:vendedorId — Perfil público de un vendedor
exports.tiendaVendedor = async (req, res) => {
  try {
    const vendedor = await User.findOne({
      _id:    req.params.vendedorId,
      rol:    'Vendedor',
      estado: true
    }).select('nombre email createdAt')

    if (!vendedor)
      return res.status(404).json({ mensaje: 'Vendedor no encontrado' })

    const productos = await Product.find({
      vendedor: vendedor._id,
      estado:   true
    }).sort({ createdAt: -1 })

    res.json({ vendedor, productos })
  } catch (err) {
    res.status(500).json({ mensaje: 'Error al obtener tienda', error: err.message })
  }
}

// GET /api/catalog/:id — Obtener un producto por ID
exports.obtenerUno = async (req, res) => {
  try {
    const producto = await Product.findOne({ _id: req.params.id, estado: true })
      .populate('vendedor', 'nombre email createdAt')

    if (!producto)
      return res.status(404).json({ mensaje: 'Producto no encontrado' })

    // Productos relacionados (misma categoría, excluye el actual)
    const relacionados = await Product.find({
      categoria: producto.categoria,
      estado:    true,
      _id:       { $ne: producto._id }
    })
      .populate('vendedor', 'nombre')
      .limit(4)

    res.json({ producto, relacionados })
  } catch (err) {
    res.status(500).json({ mensaje: 'Error al obtener producto', error: err.message })
  }
}
