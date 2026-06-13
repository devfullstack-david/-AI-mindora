import { describe, it, expect, vi, beforeEach } from 'vitest'
import { CreateGameUseCase } from '../../application/use-cases/games/CreateGameUseCase'
import { IGameRepository } from '../../domain/repositories/IGameRepository'
import { IClueRepository } from '../../domain/repositories/IClueRepository'

const mockGameRepo: IGameRepository = {
  findAll: vi.fn(),
  findById: vi.fn(),
  findByCreatedBy: vi.fn(),
  create: vi.fn(),
  update: vi.fn(),
  delete: vi.fn(),
}

const mockClueRepo: IClueRepository = {
  findByGameId: vi.fn(),
  create: vi.fn(),
  deleteByGameId: vi.fn(),
}

describe('CreateGameUseCase', () => {
  let useCase: CreateGameUseCase

  beforeEach(() => {
    useCase = new CreateGameUseCase(mockGameRepo, mockClueRepo)
    vi.clearAllMocks()
  })

  it('deve criar um jogo com dados válidos', async () => {
    const mockGame = { id: 'uuid-1', title: 'Teste', objective: 'Obj', theme: 'Outros', problem: 'P', status: 'published', created_by: 1, cover_image_url: null, created_at: new Date(), updated_at: new Date() }
    vi.mocked(mockGameRepo.create).mockResolvedValue(mockGame)
    const result = await useCase.execute({ title: 'Teste', objective: 'Obj', theme: 'Outros', problem: 'P' }, 1)
    expect(result.title).toBe('Teste')
    expect(mockGameRepo.create).toHaveBeenCalledOnce()
  })

  it('deve criar jogo com pistas', async () => {
    const mockGame = { id: 'uuid-2', title: 'T', objective: 'O', theme: 'X', problem: 'P', status: 'published', created_by: 1, cover_image_url: null, created_at: new Date(), updated_at: new Date() }
    vi.mocked(mockGameRepo.create).mockResolvedValue(mockGame)
    vi.mocked(mockClueRepo.create).mockResolvedValue({ id: 'c1', game_id: 'uuid-2', order: 1, content: 'Pista', created_at: new Date() })
    await useCase.execute({ title: 'T', objective: 'O', theme: 'X', problem: 'P', clues: ['Pista 1', 'Pista 2'] }, 1)
    expect(mockClueRepo.create).toHaveBeenCalledTimes(2)
  })

  it('deve lançar erro sem título', async () => {
    await expect(useCase.execute({ title: '', objective: 'Obj', theme: 'Outros', problem: 'P' }, 1))
      .rejects.toThrow('Título é obrigatório')
  })

  it('deve lançar erro sem objetivo', async () => {
    await expect(useCase.execute({ title: 'Teste', objective: '', theme: 'Outros', problem: 'P' }, 1))
      .rejects.toThrow('Objetivo é obrigatório')
  })

  it('deve lançar erro com mais de 3 pistas', async () => {
    await expect(useCase.execute({ title: 'T', objective: 'O', theme: 'Outros', problem: 'P', clues: ['a', 'b', 'c', 'd'] }, 1))
      .rejects.toThrow('Máximo de 3 pistas permitidas')
  })
})
