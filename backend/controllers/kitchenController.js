import { ALLOWED_TOOLS } from '../config/tools.js'
import { isISODate, daysUntil } from '../utils/dates.js'

const MAX_PANTRY_ITEMS = 60
const MAX_ITEM_LENGTH = 40

// GET /api/kitchen
export async function getKitchen(req, res) {
  const { pantry, tools, isVeg, expiries } = req.user
  res.json({ pantry, tools, isVeg, expiries })
}

// PUT /api/kitchen
export async function updateKitchen(req, res) {
  const { pantry, tools, isVeg, expiries } = req.body

  if (!Array.isArray(pantry) || !Array.isArray(tools) || typeof isVeg !== 'boolean') {
    return res.status(400).json({ message: 'Invalid kitchen data.' })
  }
  if (expiries !== undefined && !Array.isArray(expiries)) {
    return res.status(400).json({ message: 'Invalid use-by dates.' })
  }

  // Pantry saaf karo: sirf text, chhota likha hua, khaali nahi, duplicate nahi
  const cleanPantry = [
    ...new Set(
      pantry
        .filter((item) => typeof item === 'string')
        .map((item) => item.trim().toLowerCase())
        .filter((item) => item.length > 0 && item.length <= MAX_ITEM_LENGTH)
    ),
  ]

  if (cleanPantry.length > MAX_PANTRY_ITEMS) {
    return res.status(400).json({ message: `You can save up to ${MAX_PANTRY_ITEMS} pantry items.` })
  }

  const cleanTools = [...new Set(tools.filter((t) => ALLOWED_TOOLS.includes(t)))]

  // Dates: agar request mein nahi aayi (jaise "I bought this" se), toh purani hi rakho
  const source = expiries === undefined ? req.user.expiries : expiries

  const byItem = new Map()
  for (const e of source) {
    if (!e || typeof e.item !== 'string' || !isISODate(e.expiresOn)) continue
    const item = e.item.trim().toLowerCase()
    const days = daysUntil(e.expiresOn)
    // Sirf pantry mein maujood items, aur sensible dates (60 din purani se 1 saal aage tak)
    if (cleanPantry.includes(item) && days >= -60 && days <= 365) {
      byItem.set(item, { item, expiresOn: e.expiresOn })
    }
  }

  req.user.pantry = cleanPantry
  req.user.tools = cleanTools
  req.user.isVeg = isVeg
  req.user.expiries = [...byItem.values()]
  await req.user.save()

  const { pantry: p, tools: t, isVeg: v, expiries: ex } = req.user
  res.json({ pantry: p, tools: t, isVeg: v, expiries: ex })
}