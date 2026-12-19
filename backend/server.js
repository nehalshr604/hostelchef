

import 'dotenv/config'
import express from 'express'
import cors from 'cors'
import connectDB from './config/db.js'
import authRoutes from './routes/authRoutes.js'
import kitchenRoutes from './routes/kitchenRoutes.js'
import recipeRoutes from './routes/recipeRoutes.js'
import userRoutes from './routes/userRoutes.js'
import roomRoutes from './routes/roomRoutes.js'

const app = express()
const PORT = process.env.PORT || 5000

// CLIENT_URL mein comma se alag kai URLs ho sakte hain
const allowedOrigins = (process.env.CLIENT_URL || '')
  .split(',')
  .map((url) => url.trim())
  .filter(Boolean)

// ===== Middleware =====
app.use(cors({ origin: allowedOrigins }))
app.use(express.json())

// ===== Routes =====
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'HostelChef API is running' })
})

app.use('/api/auth', authRoutes)
app.use('/api/kitchen', kitchenRoutes)
app.use('/api/recipes', recipeRoutes)
app.use('/api/users', userRoutes)
app.use('/api/rooms', roomRoutes)

// ===== 404: koi route match nahi hua =====
app.use((req, res) => {
  res.status(404).json({ message: 'Route not found.' })
})

// ===== Error handler: kahin bhi unexpected error aaye =====
app.use((err, req, res, next) => {
  console.error(err)
  res.status(500).json({ message: 'Something went wrong. Please try again.' })
})

// ===== Start =====
connectDB().then(() => {
  app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`)
  })
})