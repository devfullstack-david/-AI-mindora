import { describe, it, expect, vi, beforeEach } from 'vitest'
import { SubmitAnswerUseCase } from '../../application/use-cases/answers/SubmitAnswerUseCase'
import { IAnswerRepository } from '../../domain/repositories/IAnswerRepository'
import { IGameRepository } from '../../domain/repositories/IGameRepository'

const mockAnswerRepo: IAnswerRepository = {
  findById: vi.fn(),
  findByGameAndUser: vi.fn(),
  findInProgressByUser: vi.fn(),
  findCompletedByUser: vi.fn(),
  findPendingByGameCreator: vi.fn(),
  create: vi.fn(),
  updateStatus: vi.fn(),
}

const mockGameRepo: IGameRepository = {
  findAll: vi.fn(),
  findById: vi.fn(),
  findByCreatedBy: vi.fn(),
  create: vi.fn(),
  update: vi.fn(),
  delete: vi.fn(),
}

const makeGame = (overrides = {}) => ({
  id: 'g1', title: 'T', objective: 'O', theme: 'X', problem: 'P',
  status: 'published', created_by: 10, cover_image_url: null,
  created_at: new Date(), updated_at: new Date(), ...overrides,
})

describe('SubmitAnswerUseCase', () => {
  let useCase: SubmitAnswerUseCase

  beforeEach(() => {
    useCase = new SubmitAnswerUseCase(mockAnswerRepo, mockGameRepo)
    vi.clearAllMocks()
  })

  it('deve enviar resposta válida', async () => {
    vi.mocked(mockGameRepo.findById).mockResolvedValue(makeGame())
    vi.mocked(mockAnswerRepo.findByGameAndUser).mockResolvedValue(null)
    const mockAnswer = { id: 'a1', game_id: 'g1', user_id: 1, content: 'Resposta', status: 'pending', reviewer_note: null, submitted_at: new Date(), reviewed_at: null }
    vi.mocked(mockAnswerRepo.create).mockResolvedValue(mockAnswer)

    const result = await useCase.execute('g1', 1, 'Resposta')
    expect(result.status).toBe('pending')
    expect(mockAnswerRepo.create).toHaveBeenCalledOnce()
  })

  it('deve lançar erro quando jogo não existe', async () => {
    vi.mocked(mockGameRepo.findById).mockResolvedValue(null)
    await expect(useCase.execute('g999', 1, 'R')).rejects.toThrow('Jogo não encontrado')
  })

  it('deve lançar erro quando usuário tenta resolver próprio jogo', async () => {
    vi.mocked(mockGameRepo.findById).mockResolvedValue(makeGame({ created_by: 1 }))
    await expect(useCase.execute('g1', 1, 'R')).rejects.toThrow('Você não pode resolver o seu próprio jogo')
  })

  it('deve lançar erro quando resposta duplicada', async () => {
    vi.mocked(mockGameRepo.findById).mockResolvedValue(makeGame())
    vi.mocked(mockAnswerRepo.findByGameAndUser).mockResolvedValue({ id: 'a-old', game_id: 'g1', user_id: 1, content: 'Já respondeu', status: 'pending', reviewer_note: null, submitted_at: new Date(), reviewed_at: null })
    await expect(useCase.execute('g1', 1, 'R')).rejects.toThrow('Você já respondeu este jogo')
  })
})
