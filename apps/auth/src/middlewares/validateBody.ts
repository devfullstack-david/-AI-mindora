import { Request, Response, NextFunction } from 'express'
import { z, ZodSchema } from 'zod'

export const registerSchema = z.object({
  username: z.string().min(3).max(50),
  email: z.string().email(),
  password: z.string().min(8),
  password_confirmation: z.string().min(8),
  country: z.string().min(1),
  avatar_url: z.string().url().optional(),
  locale: z.enum(['pt-BR', 'en-US']).optional(),
}).refine((data) => data.password === data.password_confirmation, {
  message: 'As senhas não coincidem',
  path: ['password_confirmation'],
})

export const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
})

export function validateBody(schema: ZodSchema) {
  return (req: Request, res: Response, next: NextFunction) => {
    const result = schema.safeParse(req.body)
    if (!result.success) {
      return res.status(400).json({
        success: false,
        message: 'Dados inválidos',
        errors: result.error.flatten().fieldErrors,
      })
    }
    req.body = result.data
    next()
  }
}
