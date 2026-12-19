import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import User from '../models/User.js'

function createToken(userId) {
  return jwt.sign({ id: userId }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN,
  })
}

// Frontend ko sirf zaroori info bhejo, password kabhi nahi
function publicUser(user) {
  return {
    id: user._id,
    name: user.name,
    email: user.email,
    recipeLanguage: user.recipeLanguage || 'en',
  }
}

// POST /api/auth/signup
export async function signup(req, res) {
  const { name, email, password } = req.body

  if (!name || !email || !password) {
    return res.status(400).json({ message: 'Please fill in your name, email and password.' })
  }
  if (password.length < 6) {
    return res.status(400).json({ message: 'Password must be at least 6 characters.' })
  }

  const existing = await User.findOne({ email: email.toLowerCase() })
  if (existing) {
    return res.status(409).json({ message: 'An account with this email already exists.' })
  }

  const hashedPassword = await bcrypt.hash(password, 10)
  const user = await User.create({ name, email, password: hashedPassword })

  res.status(201).json({ token: createToken(user._id), user: publicUser(user) })
}

// POST /api/auth/login
export async function login(req, res) {
  const { email, password } = req.body

  if (!email || !password) {
    return res.status(400).json({ message: 'Please enter your email and password.' })
  }

  const user = await User.findOne({ email: email.toLowerCase() }).select('+password')

  if (!user || !(await bcrypt.compare(password, user.password))) {
    return res.status(401).json({ message: 'Invalid email or password.' })
  }

  res.json({ token: createToken(user._id), user: publicUser(user) })
}

// GET /api/auth/me  (protected)
export async function getMe(req, res) {
  res.json({ user: publicUser(req.user) })
}