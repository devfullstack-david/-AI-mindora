import { describe, it, expect, vi, beforeEach } from 'vitest'
import { GetMyGamesUseCase } from '../../application/use-cases/games/GetMyGamesUseCase'
import { IGameRepository } from '../../domain/repositories/IGameRepository'

const mockGameRepo: IGameRepository = {
  findAll: vi.fn(),
  findById: vi.fn(),
  findByCreatedBy: vi.fn(),
  create: vi.fn(),
  update: vi.fn(),
  delete: vi.fn(),
}

describe('GetMyGamesUseCase', () => {
  let useCase: GetMyGamesUseCase

  beforeEach(() => {
    useCase = new GetMyGamesUseCase(mockGameRepo)
    vi.clearAllMocks()
  })

  it('deve retornar somente jogos do usuário logado', async () => {
    const myGames = [
      { id: 'g1', title: 'Meu Jogo', objective: 'O', theme: 'X', problem: 'P', status: 'published', created_by: 5, cover_image_url: null, created_at: new Date(), updated_at: new Date() },
    ]
    vi.mocked(mockGameRepo.findByCreatedBy).mockResolvedValue(myGames)
    const result = await useCase.execute(5)
    expect(result).toHaveLength(1)
    expect(result[0].created_by).toBe(5)
    expect(mockGameRepo.findByCreatedBy).toHaveBeenCalledWith(5)
  })

  it('deve retornar array vazio se o usuário não tem jogos', async () => {
    vi.mocked(mockGameRepo.findByCreatedBy).mockResolvedValue([])
    const result = await useCase.execute(99)
    expect(result).toHaveLength(0)
  })
})
