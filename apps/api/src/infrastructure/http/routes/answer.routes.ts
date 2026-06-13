import { Router } from 'express'
import { authMiddleware } from '../middlewares/authMiddleware'
import { AnswerController } from '../controllers/AnswerController'

const answerRoutes: Router = Router()
const answerController = new AnswerController()

answerRoutes.get('/mine/in-progress', authMiddleware, (req, res, next) => answerController.getInProgress(req, res, next))
answerRoutes.get('/mine/completed', authMiddleware, (req, res, next) => answerController.getCompleted(req, res, next))
answerRoutes.get('/to-review', authMiddleware, (req, res, next) => answerController.getToReview(req, res, next))
answerRoutes.get('/:id', authMiddleware, (req, res, next) => answerController.getById(req, res, next))
answerRoutes.patch('/:id/review', authMiddleware, (req, res, next) => answerController.review(req, res, next))

export { answerRoutes }
