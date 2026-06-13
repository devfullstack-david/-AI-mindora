import { Router } from 'express'
import { authMiddleware } from '../middlewares/authMiddleware'
import { uploadAvatarMiddleware } from '../middlewares/uploadMiddleware'
import { UserController } from '../controllers/UserController'

const userRoutes: Router = Router()
const userController = new UserController()

userRoutes.get('/me', authMiddleware, (req, res, next) => userController.getMe(req, res, next))
userRoutes.put('/me', authMiddleware, (req, res, next) => userController.updateMe(req, res, next))
userRoutes.post('/me/avatar', authMiddleware, uploadAvatarMiddleware, (req, res, next) => userController.uploadAvatar(req, res, next))

export { userRoutes }
