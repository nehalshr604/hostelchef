import { Router } from 'express'
import { signup, login, getMe } from '../controllers/authController.js'
import { protect } from '../middleware/auth.js'

const router = Router()

// Signup aur login PUBLIC hain, inpe protect nahi lagta
router.post('/signup', signup)
router.post('/login', login)

// Sirf /me protected hai
router.get('/me', protect, getMe)

export default router