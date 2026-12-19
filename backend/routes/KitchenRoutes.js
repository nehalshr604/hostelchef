import { Router } from 'express'
import { getKitchen, updateKitchen } from '../controllers/kitchenController.js'
import { protect } from '../middleware/auth.js'

const router = Router()

router.use(protect) // is file ke saare routes protected

router.get('/', getKitchen)
router.put('/', updateKitchen)

export default router