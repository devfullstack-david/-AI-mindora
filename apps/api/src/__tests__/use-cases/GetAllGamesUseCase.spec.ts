import { describe, it, expect, vi, beforeEach } from 'vitest'
import { GetAllGamesUseCase } from '../../application/use-cases/games/GetAllGamesUseCase'
import { IGameRepository } from '../../domain/repositories/IGameRepository'

const mockGameRepo: IGameRepository = {
  findAll: vi.fn(),
  findById: vi.fn(),
  findByCreatedBy: vi.fn(),
  create: vi.fn(),
  update: vi.fn(),
  delete: vi.fn(),
}

describe('GetAllGamesUseCase', () => {
  let useCase: GetAllGamesUseCase

  beforeEach(() => {
    useCase = new GetAllGamesUseCase(mockGameRepo)
    vi.clearAllMocks()
  })

  it('deve retornar jogos paginados', async () => {
    const games = [
      { id: 'g1', title: 'Game 1', objective: 'O', theme: 'X', problem: 'P', status: 'published', created_by: 1, cover_image_url: null, created_at: new Date(), updated_at: new Date() },
      { id: 'g2', title: 'Game 2', objective: 'O', theme: 'X', problem: 'P', status: 'published', created_by: 2, cover_image_url: null, created_at: new Date(), updated_at: new Date() },
    ]
    vi.mocked(mockGameRepo.findAll).mockResolvedValue({ data: games, total: 2 })
    const result = await useCase.execute(1, 12)
    expect(result.data).toHaveLength(2)
    expect(result.total).toBe(2)
    expect(result.page).toBe(1)
    expect(result.limit).toBe(12)
  })

  it('deve usar defaults de paginação', async () => {
    vi.mocked(mockGameRepo.findAll).mockResolvedValue({ data: [], total: 0 })
    const result = await useCase.execute()
    expect(mockGameRepo.findAll).toHaveBeenCalledWith(1, 12)
    expect(result.page).toBe(1)
    expect(result.limit).toBe(12)
  })
})
