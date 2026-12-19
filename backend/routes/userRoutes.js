import { Router } from 'express'
import { updateName, changePassword, updateOrderCost, updateRecipeLanguage } from '../controllers/userController.js'
import { protect } from '../middleware/auth.js'

const router = Router()

router.use(protect)

router.patch('/me', updateName)
router.patch('/me/password', changePassword)
router.patch('/me/order-cost', updateOrderCost)
router.patch('/me/language', updateRecipeLanguage)

export default router