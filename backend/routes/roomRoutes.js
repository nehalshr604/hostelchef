import { Router } from 'express'
import { getMyRoom, createRoom, joinRoom, leaveRoom } from '../controllers/roomController.js'
import { protect } from '../middleware/auth.js'

const router = Router()

router.use(protect)

router.get('/me', getMyRoom)
router.post('/', createRoom)
router.post('/join', joinRoom)
router.post('/leave', leaveRoom)

export default router