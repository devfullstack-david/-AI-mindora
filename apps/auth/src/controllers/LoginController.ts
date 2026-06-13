import { Request, Response } from 'express'
import bcrypt from 'bcrypt'
import jwt from 'jsonwebtoken'
import { UserModel } from '../models/UserModel'

export class LoginController {
  async handle(req: Request, res: Response): Promise<Response> {
    const { email, password } = req.body

    const user = await UserModel.findByEmail(email)
    if (!user) {
      return res.status(401).json({ success: false, message: 'Credenciais inválidas' })
    }

    const passwordMatch = await bcrypt.compare(password, user.password_hash)
    if (!passwordMatch) {
      return res.status(401).json({ success: false, message: 'Credenciais inválidas' })
    }

    const access_token = jwt.sign(
      { id: user.id, email: user.email },
      process.env.JWT_SECRET!,
      { expiresIn: process.env.JWT_EXPIRES_IN || '15m' } as jwt.SignOptions,
    )

    const refresh_token = jwt.sign(
      { id: user.id },
      process.env.JWT_REFRESH_SECRET!,
      { expiresIn: process.env.JWT_REFRESH_EXPIRES_IN || '7d' } as jwt.SignOptions,
    )

    return res.status(200).json({
      success: true,
      access_token,
      refresh_token,
      user: {
        id: user.id,
        username: user.username,
        email: user.email,
        country: user.country,
        avatar_url: user.avatar_url,
        locale: user.locale,
      },
    })
  }
}
