import { Request, Response, NextFunction } from 'express'

export function errorHandler(err: Error, _req: Request, res: Response, _next: NextFunction) {
  console.error(err.message)

  const knownErrors: Record<string, number> = {
    'Jogo não encontrado': 404,
    'Resposta não encontrada': 404,
    'Você não tem permissão': 403,
    'Você não pode resolver o seu próprio jogo': 422,
    'Você já respondeu este jogo': 422,
    'Esta resposta já foi revisada': 422,
  }

  const status = Object.entries(knownErrors).find(([key]) => err.message.includes(key))?.[1] || 500

  return res.status(status).json({ success: false, message: err.message })
}
