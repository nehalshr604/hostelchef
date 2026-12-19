import jwt from 'jsonwebtoken'
import User from '../models/User.js'

// Yeh function protected routes se pehle chalega.
// Token sahi hai toh aage jaane dega, warna 401 error.
export async function protect(req, res, next) {
  const header = req.headers.authorization

  // Token "Bearer <token>" format mein aata hai
  if (!header || !header.startsWith('Bearer ')) {
    return res.status(401).json({ message: 'Please log in to continue.' })
  }

  const token = header.split(' ')[1]

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET)
    const user = await User.findById(decoded.id)

    if (!user) {
      return res.status(401).json({ message: 'This account no longer exists.' })
    }

    req.user = user // aage ke functions ko pata rahega kaun logged in hai
    next()
  } catch (error) {
    return res.status(401).json({ message: 'Your session has expired. Please log in again.' })
  }
}