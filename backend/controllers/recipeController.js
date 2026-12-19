import { randomUUID } from 'crypto'
import mongoose from 'mongoose'
import Recipe from '../models/Recipe.js'
import CookLog from '../models/CookLog.js'
import { generateRecipesWithAI, suggestUnlocksWithAI } from '../services/gemini.js'
import { findFoodPhoto } from '../services/unsplash.js'
import { loadMyRoom, combineKitchens } from '../services/roomService.js'
import { ALLOWED_TOOLS } from '../config/tools.js'
import { daysUntil } from '../utils/dates.js'

const TIME_OPTIONS = [10, 20, 30]
const BUDGET_OPTIONS = [0, 50, 100]
const USE_SOON_DAYS = 3

function areFiltersValid({ maxTime, maxBudget, vegOnly }) {
  return TIME_OPTIONS.includes(maxTime) && BUDGET_OPTIONS.includes(maxBudget) && typeof vegOnly === 'boolean'
}

function getUseSoon(user) {
  return (user.expiries || [])
    .map((e) => ({ item: e.item, expiresOn: e.expiresOn, daysLeft: daysUntil(e.expiresOn) }))
    .filter((e) => e.daysLeft <= USE_SOON_DAYS)
    .sort((a, b) => a.daysLeft - b.daysLeft)
}

// ================= AI se generate =================
// POST /api/recipes/generate
export async function generateRecipes(req, res) {
  const { maxTime, maxBudget, vegOnly, useRoom = false } = req.body

  if (!areFiltersValid(req.body) || typeof useRoom !== 'boolean') {
    return res.status(400).json({ message: 'Invalid filters.' })
  }

  const language = req.user.recipeLanguage === 'hi' ? 'hi' : 'en'

  // Apni kitchen, ya poore room ki milake
  let { pantry, tools } = req.user
  if (useRoom) {
    const room = await loadMyRoom(req.user)
    if (!room) {
      return res.status(400).json({ message: 'You are not in a room right now.' })
    }
    ;({ pantry, tools } = combineKitchens(room.members))
  }

  if (pantry.length === 0 || tools.length === 0) {
    return res.status(400).json({ message: 'Please add ingredients and at least one tool in My Kitchen first.' })
  }

  const useFirst = getUseSoon(req.user)
    .filter((e) => e.daysLeft >= 0)
    .map((e) => e.item)

  let aiRecipes
  try {
    aiRecipes = await generateRecipesWithAI({ pantry, tools, maxTime, maxBudget, vegOnly, language, useFirst })
  } catch (error) {
    console.error('Gemini error:', error.message)
    return res.status(502).json({ message: 'Our recipe assistant is busy right now. Please try again in a moment.' })
  }

  // Safety check: AI ke jawab pe aankh band karke bharosa nahi
  const safeRecipes = aiRecipes.filter((r) => {
    const usesOnlyMyTools = r.toolsUsed.length > 0 && r.toolsUsed.every((t) => tools.includes(t))
    const fitsDiet = !vegOnly || r.isVeg
    const fitsBudget = maxBudget === 0 || r.costRupees <= maxBudget
    const fitsTime = r.timeMinutes <= maxTime
    return usesOnlyMyTools && fitsDiet && fitsBudget && fitsTime
  })

  if (safeRecipes.length === 0) {
    return res.status(422).json({
      message: 'We could not find recipes that fit your kitchen. Try adding a few more ingredients or relaxing the filters.',
    })
  }

  const photos = await Promise.all(safeRecipes.map((r) => findFoodPhoto(r.imageQuery)))

  const recipes = safeRecipes.map((r, index) => {
    const { imageQuery, ...rest } = r
    return { ...rest, photo: photos[index], language, id: randomUUID() }
  })

  res.json({ recipes })
}

// ================= "Bas ek cheez le aao" =================
// POST /api/recipes/unlock
export async function suggestUnlocks(req, res) {
  const { maxTime, maxBudget, vegOnly } = req.body

  if (!areFiltersValid(req.body)) {
    return res.status(400).json({ message: 'Invalid filters.' })
  }

  const { pantry, tools } = req.user
  if (tools.length === 0) {
    return res.status(400).json({ message: 'Please select at least one cooking tool in My Kitchen first.' })
  }

  let aiSuggestions
  try {
    aiSuggestions = await suggestUnlocksWithAI({ pantry, tools, maxTime, maxBudget, vegOnly })
  } catch (error) {
    console.error('Gemini error:', error.message)
    return res.status(502).json({ message: 'Our recipe assistant is busy right now. Please try again in a moment.' })
  }

  const seen = new Set()
  const suggestions = aiSuggestions
    .map((s) => ({
      ingredient: String(s.ingredient || '').trim().toLowerCase().slice(0, 40),
      approxCostRupees: Number(s.approxCostRupees),
      unlocks: (Array.isArray(s.unlocks) ? s.unlocks : [])
        .filter((u) => typeof u === 'string' && u.trim())
        .map((u) => u.trim().slice(0, 60))
        .slice(0, 3),
    }))
    .filter((s) => {
      if (!s.ingredient || seen.has(s.ingredient)) return false
      seen.add(s.ingredient)
      const alreadyHave = pantry.some((p) => p === s.ingredient || p.includes(s.ingredient) || s.ingredient.includes(p))
      const sensiblePrice = Number.isFinite(s.approxCostRupees) && s.approxCostRupees > 0 && s.approxCostRupees <= 200
      return !alreadyHave && sensiblePrice && s.unlocks.length > 0
    })
    .slice(0, 3)

  if (suggestions.length === 0) {
    return res.status(422).json({ message: 'We could not find a quick shopping idea right now. Please try again.' })
  }

  res.json({ suggestions })
}

// ================= Helpers =================
const isText = (value, max) => typeof value === 'string' && value.trim().length > 0 && value.length <= max

function isValidRecipe(r) {
  return (
    r &&
    isText(r.title, 120) &&
    Array.isArray(r.ingredients) &&
    r.ingredients.length > 0 &&
    r.ingredients.length <= 30 &&
    r.ingredients.every((i) => i && isText(i.name, 100) && isText(i.qty, 100)) &&
    Array.isArray(r.steps) &&
    r.steps.length > 0 &&
    r.steps.length <= 12 &&
    r.steps.every((s) => isText(s, 500)) &&
    Array.isArray(r.toolsUsed) &&
    r.toolsUsed.every((t) => ALLOWED_TOOLS.includes(t)) &&
    Number.isFinite(r.timeMinutes) &&
    Number.isFinite(r.costRupees) &&
    typeof r.isVeg === 'boolean' &&
    (r.tip === undefined || typeof r.tip === 'string')
  )
}

function cleanPhoto(photo) {
  if (!photo || typeof photo !== 'object') return null
  const { url, thumbUrl, alt, photographerName, photographerUrl } = photo
  const isUnsplashImage = (link) => typeof link === 'string' && link.startsWith('https://images.unsplash.com/')

  if (!isUnsplashImage(url) || !isUnsplashImage(thumbUrl)) return null
  if (typeof photographerUrl !== 'string' || !photographerUrl.startsWith('https://unsplash.com/')) return null

  return {
    url,
    thumbUrl,
    alt: typeof alt === 'string' ? alt.slice(0, 200) : '',
    photographerName: typeof photographerName === 'string' ? photographerName.slice(0, 100) : 'Unsplash',
    photographerUrl,
  }
}

async function findMyRecipe(id, userId) {
  if (!mongoose.isValidObjectId(id)) return null
  return Recipe.findOne({ _id: id, user: userId })
}

// ================= Save =================
// POST /api/recipes
export async function saveRecipe(req, res) {
  const r = req.body

  if (!isValidRecipe(r)) {
    return res.status(400).json({ message: 'This recipe could not be saved. Please try again.' })
  }

  const existing = await Recipe.findOne({ user: req.user._id, title: r.title.trim() })
  if (existing) {
    return res.json({ recipe: existing, alreadySaved: true })
  }

  const recipe = await Recipe.create({
    user: req.user._id,
    title: r.title,
    ingredients: r.ingredients.map((i) => ({ name: i.name, qty: i.qty })),
    steps: r.steps,
    toolsUsed: r.toolsUsed,
    timeMinutes: r.timeMinutes,
    costRupees: r.costRupees,
    isVeg: r.isVeg,
    tip: (r.tip || '').slice(0, 300),
    photo: cleanPhoto(r.photo),
    language: r.language === 'hi' ? 'hi' : 'en',
  })

  res.status(201).json({ recipe, alreadySaved: false })
}

// ================= List =================
// GET /api/recipes
export async function getSavedRecipes(req, res) {
  const recipes = await Recipe.find({ user: req.user._id }).sort({ createdAt: -1 })
  res.json({ recipes })
}

// ================= Ek recipe =================
// GET /api/recipes/:id
export async function getRecipe(req, res) {
  const recipe = await findMyRecipe(req.params.id, req.user._id)
  if (!recipe) return res.status(404).json({ message: 'Recipe not found.' })
  res.json({ recipe })
}

// ================= Delete =================
// DELETE /api/recipes/:id
export async function deleteRecipe(req, res) {
  const recipe = await findMyRecipe(req.params.id, req.user._id)
  if (!recipe) return res.status(404).json({ message: 'Recipe not found.' })
  await recipe.deleteOne()
  res.json({ message: 'Recipe removed.' })
}

// ================= "I made this" =================
// PATCH /api/recipes/:id/cooked
export async function markCooked(req, res) {
  const recipe = await findMyRecipe(req.params.id, req.user._id)
  if (!recipe) return res.status(404).json({ message: 'Recipe not found.' })

  recipe.cookedCount += 1
  await recipe.save()

  await CookLog.create({
    user: req.user._id,
    recipe: recipe._id,
    costRupees: recipe.costRupees,
  })

  res.json({ recipe })
}

// ================= Rating =================
// PATCH /api/recipes/:id/rating
export async function rateRecipe(req, res) {
  const { rating } = req.body
  if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
    return res.status(400).json({ message: 'Rating must be between 1 and 5.' })
  }
  const recipe = await findMyRecipe(req.params.id, req.user._id)
  if (!recipe) return res.status(404).json({ message: 'Recipe not found.' })
  recipe.rating = rating
  await recipe.save()
  res.json({ recipe })
}

// ================= Savings helper =================
async function sumCookLogs(match, avgOrderCost) {
  const [result] = await CookLog.aggregate([
    { $match: match },
    {
      $group: {
        _id: null,
        cooks: { $sum: 1 },
        spent: { $sum: '$costRupees' },
        saved: { $sum: { $max: [0, { $subtract: [avgOrderCost, '$costRupees'] }] } },
      },
    },
  ])
  return result ? { cooks: result.cooks, spent: result.spent, saved: result.saved } : { cooks: 0, spent: 0, saved: 0 }
}

// ================= Dashboard stats =================
// GET /api/recipes/stats
export async function getStats(req, res) {
  const recipes = await Recipe.find({ user: req.user._id }).select('ingredients cookedCount')
  const pantry = req.user.pantry
  const avgOrderCost = req.user.avgOrderCost ?? 200

  const timesCooked = recipes.reduce((total, r) => total + r.cookedCount, 0)

  const mostUsedIngredients = pantry
    .map((item) => ({
      item,
      count: recipes.filter((r) => r.ingredients.some((ing) => ing.name.toLowerCase().includes(item))).length,
    }))
    .filter((x) => x.count > 0)
    .sort((a, b) => b.count - a.count)
    .slice(0, 8)
    .map((x) => x.item)

  const now = new Date()
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1)

  const [thisMonth, allTime] = await Promise.all([
    sumCookLogs({ user: req.user._id, cookedAt: { $gte: monthStart } }, avgOrderCost),
    sumCookLogs({ user: req.user._id }, avgOrderCost),
  ])

  res.json({
    savedCount: recipes.length,
    timesCooked,
    pantryCount: pantry.length,
    mostUsedIngredients,
    savings: { avgOrderCost, thisMonth, allTime },
    useSoon: getUseSoon(req.user),
  })
}