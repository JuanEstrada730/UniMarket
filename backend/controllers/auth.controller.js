const User = require('../models/User.model')
const bcrypt = require('bcryptjs')
const jwt = require('jsonwebtoken')

exports.register = async (req, res) => {
  try {
    const { nombre, email, password, rol } = req.body

    const existe = await User.findOne({ email })
    if (existe)
      return res.status(400).json({ mensaje: 'El correo ya está registrado' })

    const hash = await bcrypt.hash(password, 10)
    const user = await User.create({ nombre, email, password: hash, rol })

    res.status(201).json({ mensaje: 'Usuario registrado correctamente', user })
  } catch (err) {
    res.status(500).json({ mensaje: 'Error del servidor', error: err.message })
  }
}

exports.login = async (req, res) => {
  try {
    const { email, password } = req.body

    const user = await User.findOne({ email })
    if (!user)
      return res.status(400).json({ mensaje: 'Credenciales incorrectas' })

    if (!user.estado)
      return res.status(403).json({ mensaje: 'Usuario inactivo' })

    const valida = await bcrypt.compare(password, user.password)
    if (!valida)
      return res.status(400).json({ mensaje: 'Credenciales incorrectas' })

    const token = jwt.sign(
      { id: user._id, rol: user.rol },
      process.env.JWT_SECRET,
      { expiresIn: '8h' }
    )

    res.json({
      token,
      user: { id: user._id, nombre: user.nombre, email: user.email, rol: user.rol }
    })
  } catch (err) {
    res.status(500).json({ mensaje: 'Error del servidor', error: err.message })
  }
}