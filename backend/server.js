const express = require('express')
const mongoose = require('mongoose')
const cors = require('cors')
require('dotenv').config()

require('./models/Order.model') // registrar modelo
const authRoutes    = require('./routes/auth.routes')
const productRoutes = require('./routes/product.routes')
const catalogRoutes = require('./routes/catalog.routes')
const compraRoutes  = require('./routes/compra.routes')
const adminRoutes   = require('./routes/admin.routes')

const app = express()

app.use(cors())
app.use(express.json())

app.use('/api/auth',     authRoutes)
app.use('/api/products', productRoutes)
app.use('/api/catalog',  catalogRoutes)
app.use('/api/compra',   compraRoutes)
app.use('/api/admin',    adminRoutes)

app.get('/', (req, res) => res.json({ message: 'UniMarket API corriendo' }))

mongoose.connect(process.env.MONGO_URI)
  .then(() => {
    console.log('MongoDB conectado')
    app.listen(process.env.PORT, () => console.log(`Servidor en puerto ${process.env.PORT}`))
  })
  .catch(err => console.error('Error MongoDB:', err))