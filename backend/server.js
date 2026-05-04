const express = require('express')
const mongoose = require('mongoose')
const cors = require('cors')
require('dotenv').config()

const authRoutes    = require('./routes/auth.routes')
const productRoutes = require('./routes/product.routes') // ← NUEVA

const app = express()

app.use(cors())
app.use(express.json())

app.use('/api/auth',     authRoutes)
app.use('/api/products', productRoutes) // ← NUEVA

app.get('/', (req, res) => res.json({ message: 'UniMarket API corriendo' }))

mongoose.connect(process.env.MONGO_URI)
  .then(() => {
    console.log('MongoDB conectado')
    app.listen(process.env.PORT, () => console.log(`Servidor en puerto ${process.env.PORT}`))
  })
  .catch(err => console.error('Error MongoDB:', err))
  