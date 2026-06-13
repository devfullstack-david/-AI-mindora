import { Router } from 'express'
import { authMiddleware } from '../middlewares/authMiddleware'
import { GameController } from '../controllers/GameController'

const gameRoutes: Router = Router()
const gameController = new GameController()

gameRoutes.get('/mine', authMiddleware, (req, res, next) => gameController.getMine(req, res, next))
gameRoutes.get('/', authMiddleware, (req, res, next) => gameController.getAll(req, res, next))
gameRoutes.get('/:id', authMiddleware, (req, res, next) => gameController.getById(req, res, next))
gameRoutes.post('/', authMiddleware, (req, res, next) => gameController.create(req, res, next))
gameRoutes.put('/:id', authMiddleware, (req, res, next) => gameController.update(req, res, next))
gameRoutes.delete('/:id', authMiddleware, (req, res, next) => gameController.delete(req, res, next))

export { gameRoutes }
