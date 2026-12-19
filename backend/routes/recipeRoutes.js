import { Router } from 'express'
import {
  generateRecipes,
  suggestUnlocks,
  saveRecipe,
  getSavedRecipes,
  getRecipe,
  deleteRecipe,
  markCooked,
  rateRecipe,
  getStats,
} from '../controllers/recipeController.js'
import { protect } from '../middleware/auth.js'

const router = Router()

router.use(protect)

router.post('/generate', generateRecipes)
router.post('/unlock', suggestUnlocks)
router.get('/stats', getStats) // ⚠️ "/:id" se PEHLE hona chahiye

router.get('/', getSavedRecipes)
router.post('/', saveRecipe)

router.get('/:id', getRecipe)
router.delete('/:id', deleteRecipe)
router.patch('/:id/cooked', markCooked)
router.patch('/:id/rating', rateRecipe)

export default router