import { Router } from 'express'
import rateLimit from 'express-rate-limit'
import { RegisterController } from '../controllers/RegisterController'
import { LoginController } from '../controllers/LoginController'
import { validateBody, registerSchema, loginSchema } from '../middlewares/validateBody'

const router: Router = Router()

const authLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 10,
  message: { success: false, message: 'Muitas tentativas. Tente novamente em 1 minuto.' },
})

const registerController = new RegisterController()
const loginController = new LoginController()

router.post('/register', authLimiter, validateBody(registerSchema), (req, res) => registerController.handle(req, res))
router.post('/login', authLimiter, validateBody(loginSchema), (req, res) => loginController.handle(req, res))

export default router
