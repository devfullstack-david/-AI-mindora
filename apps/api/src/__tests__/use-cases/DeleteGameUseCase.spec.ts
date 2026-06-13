import { describe, it, expect, vi, beforeEach } from 'vitest'
import { DeleteGameUseCase } from '../../application/use-cases/games/DeleteGameUseCase'
import { IGameRepository } from '../../domain/repositories/IGameRepository'

const mockGameRepo: IGameRepository = {
  findAll: vi.fn(),
  findById: vi.fn(),
  findByCreatedBy: vi.fn(),
  create: vi.fn(),
  update: vi.fn(),
  delete: vi.fn(),
}

describe('DeleteGameUseCase', () => {
  let useCase: DeleteGameUseCase

  beforeEach(() => {
    useCase = new DeleteGameUseCase(mockGameRepo)
    vi.clearAllMocks()
  })

  it('deve deletar quando o criador é o usuário logado', async () => {
    vi.mocked(mockGameRepo.findById).mockResolvedValue({ id: 'g1', title: 'T', objective: 'O', theme: 'X', problem: 'P', status: 'published', created_by: 1, cover_image_url: null, created_at: new Date(), updated_at: new Date() })
    vi.mocked(mockGameRepo.delete).mockResolvedValue()
    await expect(useCase.execute('g1', 1)).resolves.toBeUndefined()
    expect(mockGameRepo.delete).toHaveBeenCalledWith('g1')
  })

  it('deve lançar erro quando jogo não existe', async () => {
    vi.mocked(mockGameRepo.findById).mockResolvedValue(null)
    await expect(useCase.execute('g999', 1)).rejects.toThrow('Jogo não encontrado')
  })

  it('deve lançar erro quando outro usuário tenta deletar', async () => {
    vi.mocked(mockGameRepo.findById).mockResolvedValue({ id: 'g1', title: 'T', objective: 'O', theme: 'X', problem: 'P', status: 'published', created_by: 1, cover_image_url: null, created_at: new Date(), updated_at: new Date() })
    await expect(useCase.execute('g1', 999)).rejects.toThrow('Você não tem permissão para excluir este jogo')
  })
})
