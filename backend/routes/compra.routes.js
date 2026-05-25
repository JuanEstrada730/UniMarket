const router = require('express').Router()
const verifyToken = require('../middleware/auth.middleware')
const { simularCompra, misPedidos } = require('../controllers/compra.controller')

router.post('/',            verifyToken, simularCompra)
router.get('/mis-pedidos',  verifyToken, misPedidos)

module.exports = router
