import mongoose from 'mongoose'

async function connectDB() {
  try {
    const conn = await mongoose.connect(process.env.MONGO_URI)
    console.log(`MongoDB connected: ${conn.connection.name}`)
  } catch (error) {
    console.error('MongoDB connection failed:', error.message)
    process.exit(1) // database ke bina server chalane ka fayda nahi, band kar do
  }
}

export default connectDB