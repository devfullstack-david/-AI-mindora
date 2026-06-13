import { describe, it, expect, vi, beforeEach } from 'vitest'
import jwt from 'jsonwebtoken'
import { authMiddleware, AuthRequest } from '../../infrastructure/http/middlewares/authMiddleware'
import { Response, NextFunction } from 'express'

const JWT_SECRET = 'test-secret'

describe('authMiddleware', () => {
  let req: Partial<AuthRequest>
  let res: Partial<Response>
  let next: any
  let jsonMock: ReturnType<typeof vi.fn>
  let statusMock: ReturnType<typeof vi.fn>

  beforeEach(() => {
    process.env.JWT_SECRET = JWT_SECRET
    jsonMock = vi.fn()
    statusMock = vi.fn().mockReturnValue({ json: jsonMock })
    req = { headers: {} }
    res = { status: statusMock, json: jsonMock } as any
    next = vi.fn()
  })

  it('deve chamar next() com token válido', () => {
    const token = jwt.sign({ id: 1, email: 'test@test.com' }, JWT_SECRET)
    req.headers = { authorization: `Bearer ${token}` }
    authMiddleware(req as AuthRequest, res as Response, next)
    expect(next).toHaveBeenCalled()
    expect(req.userId).toBe(1)
    expect(req.userEmail).toBe('test@test.com')
  })

  it('deve retornar 401 sem header Authorization', () => {
    req.headers = {}
    authMiddleware(req as AuthRequest, res as Response, next)
    expect(statusMock).toHaveBeenCalledWith(401)
    expect(jsonMock).toHaveBeenCalledWith({ message: 'Token não fornecido' })
  })

  it('deve retornar 401 com token inválido', () => {
    req.headers = { authorization: 'Bearer invalid-token' }
    authMiddleware(req as AuthRequest, res as Response, next)
    expect(statusMock).toHaveBeenCalledWith(401)
    expect(jsonMock).toHaveBeenCalledWith({ message: 'Token inválido ou expirado' })
  })

  it('deve retornar 401 com token expirado', () => {
    const token = jwt.sign({ id: 1, email: 'test@test.com' }, JWT_SECRET, { expiresIn: '0s' })
    // Wait a tiny bit to ensure it's truly expired
    req.headers = { authorization: `Bearer ${token}` }
    authMiddleware(req as AuthRequest, res as Response, next)
    expect(statusMock).toHaveBeenCalledWith(401)
  })
})
