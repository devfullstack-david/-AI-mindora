import { Router } from 'express'
import { authRoutes } from './auth.routes'
import { userRoutes } from './user.routes'
import { gameRoutes } from './game.routes'
import { answerRoutes } from './answer.routes'
import { authMiddleware } from '../middlewares/authMiddleware'
import { AnswerController } from '../controllers/AnswerController'

const router: Router = Router()
const answerController = new AnswerController()

router.get('/health', (_req, res) => {
  res.json({ status: 'ok', service: 'api', timestamp: new Date().toISOString() })
})

router.use('/auth', authRoutes)
router.use('/users', userRoutes)

// POST /games/:id/answers — submit answer for a game
router.post('/games/:id/answers', authMiddleware, (req, res, next) => answerController.submit(req, res, next))

router.use('/games', gameRoutes)
router.use('/answers', answerRoutes)

export { router }
