const router = require('express').Router()
const verifyToken = require('../middleware/auth.middleware')
const { crear, listarMios, editar, eliminar } = require('../controllers/product.controller')

router.use(verifyToken) // todas las rutas requieren token

router.post('/',           crear)
router.get('/mios',        listarMios)
router.put('/:id',         editar)
router.delete('/:id',      eliminar)

module.exports = router