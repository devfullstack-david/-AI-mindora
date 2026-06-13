import { Request, Response, NextFunction } from 'express'
import { AuthService } from '../../services/AuthService'

const authService = new AuthService()

export class AuthController {
  async register(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await authService.register(req.body)
      return res.status(201).json(result)
    } catch (error: any) {
      if (error.response) {
        return res.status(error.response.status).json(error.response.data)
      }
      next(error)
    }
  }

  async login(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await authService.login(req.body)
      return res.status(200).json(result)
    } catch (error: any) {
      if (error.response) {
        return res.status(error.response.status).json(error.response.data)
      }
      next(error)
    }
  }

  async refresh(req: Request, res: Response, next: NextFunction) {
    try {
      const { refresh_token } = req.body
      if (!refresh_token) {
        return res.status(400).json({ success: false, message: 'Refresh token é obrigatório' })
      }
      const result = await authService.refresh(refresh_token)
      return res.status(200).json({ success: true, ...result })
    } catch (error: any) {
      return res.status(401).json({ success: false, message: 'Refresh token inválido ou expirado' })
    }
  }
}
