import { Request, Response } from 'express'
import bcrypt from 'bcrypt'
import jwt from 'jsonwebtoken'
import { UserModel } from '../models/UserModel'

export class RegisterController {
  async handle(req: Request, res: Response): Promise<Response> {
    const { username, email, password, country, avatar_url, locale } = req.body

    const emailInUse = await UserModel.emailExists(email)
    if (emailInUse) {
      return res.status(409).json({ success: false, message: 'Email já cadastrado' })
    }

    const usernameInUse = await UserModel.usernameExists(username)
    if (usernameInUse) {
      return res.status(409).json({ success: false, message: 'Nome de usuário já está em uso' })
    }

    const rounds = parseInt(process.env.BCRYPT_ROUNDS || '10')
    const password_hash = await bcrypt.hash(password, rounds)

    const user = await UserModel.create({
      username,
      email,
      password_hash,
      country,
      avatar_url,
      locale: locale || 'pt-BR',
    })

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

    return res.status(201).json({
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
