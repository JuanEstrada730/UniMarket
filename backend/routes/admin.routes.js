const router = require('express').Router()
const verifyToken = require('../middleware/auth.middleware')
const { listarUsuarios, toggleUsuario, listarProductos, toggleProducto } = require('../controllers/admin.controller')

// Solo administradores
function soloAdmin(req, res, next) {
  if (req.user.rol !== 'Administrador')
    return res.status(403).json({ mensaje: 'Acceso denegado' })
  next()
}

router.use(verifyToken, soloAdmin)

router.get('/usuarios',           listarUsuarios)
router.patch('/usuarios/:id',     toggleUsuario)
router.get('/productos',          listarProductos)
router.patch('/productos/:id',    toggleProducto)

module.exports = router