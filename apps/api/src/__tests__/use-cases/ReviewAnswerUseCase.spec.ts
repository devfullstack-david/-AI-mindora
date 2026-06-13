import { describe, it, expect, vi, beforeEach } from 'vitest'
import { ReviewAnswerUseCase } from '../../application/use-cases/answers/ReviewAnswerUseCase'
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

const makeAnswer = (overrides = {}) => ({
  id: 'a1', game_id: 'g1', user_id: 2, content: 'Resposta',
  status: 'pending', reviewer_note: null,
  submitted_at: new Date(), reviewed_at: null, ...overrides,
})

const makeGame = (overrides = {}) => ({
  id: 'g1', title: 'T', objective: 'O', theme: 'X', problem: 'P',
  status: 'published', created_by: 1, cover_image_url: null,
  created_at: new Date(), updated_at: new Date(), ...overrides,
})

describe('ReviewAnswerUseCase', () => {
  let useCase: ReviewAnswerUseCase

  beforeEach(() => {
    useCase = new ReviewAnswerUseCase(mockAnswerRepo, mockGameRepo)
    vi.clearAllMocks()
  })

  it('deve aprovar resposta como criador do jogo', async () => {
    vi.mocked(mockAnswerRepo.findById).mockResolvedValue(makeAnswer())
    vi.mocked(mockGameRepo.findById).mockResolvedValue(makeGame({ created_by: 1 }))
    const reviewed = { ...makeAnswer(), status: 'correct', reviewed_at: new Date() }
    vi.mocked(mockAnswerRepo.updateStatus).mockResolvedValue(reviewed)

    const result = await useCase.execute('a1', 1, 'correct')
    expect(result.status).toBe('correct')
  })

  it('deve rejeitar resposta com nota', async () => {
    vi.mocked(mockAnswerRepo.findById).mockResolvedValue(makeAnswer())
    vi.mocked(mockGameRepo.findById).mockResolvedValue(makeGame({ created_by: 1 }))
    const reviewed = { ...makeAnswer(), status: 'incorrect', reviewer_note: 'Errado' }
    vi.mocked(mockAnswerRepo.updateStatus).mockResolvedValue(reviewed)

    const result = await useCase.execute('a1', 1, 'incorrect', 'Errado')
    expect(result.status).toBe('incorrect')
    expect(mockAnswerRepo.updateStatus).toHaveBeenCalledWith('a1', 'incorrect', 'Errado')
  })

  it('deve lançar erro quando resposta não existe', async () => {
    vi.mocked(mockAnswerRepo.findById).mockResolvedValue(null)
    await expect(useCase.execute('a999', 1, 'correct')).rejects.toThrow('Resposta não encontrada')
  })

  it('deve lançar erro quando não é o criador do jogo', async () => {
    vi.mocked(mockAnswerRepo.findById).mockResolvedValue(makeAnswer())
    vi.mocked(mockGameRepo.findById).mockResolvedValue(makeGame({ created_by: 1 }))
    await expect(useCase.execute('a1', 999, 'correct')).rejects.toThrow('Você não tem permissão para revisar esta resposta')
  })

  it('deve lançar erro quando resposta já foi revisada', async () => {
    vi.mocked(mockAnswerRepo.findById).mockResolvedValue(makeAnswer({ status: 'correct' }))
    vi.mocked(mockGameRepo.findById).mockResolvedValue(makeGame({ created_by: 1 }))
    await expect(useCase.execute('a1', 1, 'correct')).rejects.toThrow('Esta resposta já foi revisada')
  })
})
