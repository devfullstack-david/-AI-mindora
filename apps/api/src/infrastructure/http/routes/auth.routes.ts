import { Router } from 'express'
import { AuthController } from '../controllers/AuthController'

const authRoutes: Router = Router()
const authController = new AuthController()

authRoutes.post('/register', (req, res, next) => authController.register(req, res, next))
authRoutes.post('/login', (req, res, next) => authController.login(req, res, next))
authRoutes.post('/refresh', (req, res, next) => authController.refresh(req, res, next))

export { authRoutes }
