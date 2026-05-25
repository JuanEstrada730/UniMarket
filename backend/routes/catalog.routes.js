const router = require('express').Router()
const { listar, tiendaVendedor, obtenerUno } = require('../controllers/catalog.controller')

router.get('/',                    listar)
router.get('/tienda/:vendedorId',  tiendaVendedor)
router.get('/:id',                 obtenerUno)

module.exports = router
