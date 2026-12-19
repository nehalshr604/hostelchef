import bcrypt from 'bcryptjs'
import User from '../models/User.js'

function publicUser(user) {
  return {
    id: user._id,
    name: user.name,
    email: user.email,
    recipeLanguage: user.recipeLanguage || 'en',
  }
}

const LANGUAGES = ['en', 'hi']

// PATCH /api/users/me
export async function updateName(req, res) {
  const { name } = req.body

  if (typeof name !== 'string' || !name.trim()) {
    return res.status(400).json({ message: 'Please enter your name.' })
  }
  if (name.trim().length > 50) {
    return res.status(400).json({ message: 'Please keep your name under 50 characters.' })
  }

  req.user.name = name.trim()
  await req.user.save()

  res.json({ user: publicUser(req.user) })
}

// PATCH /api/users/me/password
export async function changePassword(req, res) {
  const { currentPassword, newPassword } = req.body

  if (typeof currentPassword !== 'string' || typeof newPassword !== 'string' || !currentPassword || !newPassword) {
    return res.status(400).json({ message: 'Please fill in both password fields.' })
  }
  if (newPassword.length < 6) {
    return res.status(400).json({ message: 'Your new password must be at least 6 characters.' })
  }
  if (newPassword === currentPassword) {
    return res.status(400).json({ message: 'Your new password must be different from the current one.' })
  }

  const user = await User.findById(req.user._id).select('+password')

  const isMatch = await bcrypt.compare(currentPassword, user.password)
  if (!isMatch) {
    return res.status(400).json({ message: 'Your current password is incorrect.' })
  }

  user.password = await bcrypt.hash(newPassword, 10)
  await user.save()

  res.json({ message: 'Your password has been updated.' })
}

// PATCH /api/users/me/order-cost
export async function updateOrderCost(req, res) {
  const { avgOrderCost } = req.body

  if (!Number.isInteger(avgOrderCost) || avgOrderCost < 50 || avgOrderCost > 2000) {
    return res.status(400).json({ message: 'Please enter an amount between ₹50 and ₹2000.' })
  }

  req.user.avgOrderCost = avgOrderCost
  await req.user.save()

  res.json({ avgOrderCost: req.user.avgOrderCost })
}

// PATCH /api/users/me/language
export async function updateRecipeLanguage(req, res) {
  const { recipeLanguage } = req.body

  if (!LANGUAGES.includes(recipeLanguage)) {
    return res.status(400).json({ message: 'Please choose English or Hindi.' })
  }

  req.user.recipeLanguage = recipeLanguage
  await req.user.save()

  res.json({ user: publicUser(req.user) })
}