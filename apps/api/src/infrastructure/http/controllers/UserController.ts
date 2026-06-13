import { Response, NextFunction } from 'express'
import { AuthRequest } from '../middlewares/authMiddleware'
import { KnexUserRepository } from '../../database/repositories/KnexUserRepository'

const userRepository = new KnexUserRepository()

export class UserController {
  async getMe(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const user = await userRepository.findById(req.userId!)
      if (!user) {
        return res.status(404).json({ success: false, message: 'Usuário não encontrado' })
      }
      const { password_hash, ...safeUser } = user
      return res.json({ success: true, user: safeUser })
    } catch (error) {
      next(error)
    }
  }

  async updateMe(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const { username, country, avatar_url, locale } = req.body
      const updated = await userRepository.update(req.userId!, {
        ...(username && { username }),
        ...(country && { country }),
        ...(avatar_url !== undefined && { avatar_url }),
        ...(locale && { locale }),
      })
      const { password_hash, ...safeUser } = updated
      return res.json({ success: true, user: safeUser })
    } catch (error) {
      next(error)
    }
  }

  async uploadAvatar(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const file = (req as any).file
      if (!file) {
        return res.status(400).json({ success: false, message: 'Nenhuma imagem enviada' })
      }
      const filename = file.filename
      const avatarUrl = `/public/profile/${filename}`

      const updated = await userRepository.update(req.userId!, {
        avatar_url: avatarUrl,
      })
      const { password_hash, ...safeUser } = updated
      return res.json({ success: true, user: safeUser })
    } catch (error) {
      next(error)
    }
  }
}
