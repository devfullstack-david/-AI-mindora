import { describe, it, expect, vi, beforeEach } from 'vitest'
import { GetInProgressAnswersUseCase } from '../../application/use-cases/answers/GetInProgressAnswersUseCase'
import { IAnswerRepository } from '../../domain/repositories/IAnswerRepository'

const mockAnswerRepo: IAnswerRepository = {
  findById: vi.fn(),
  findByGameAndUser: vi.fn(),
  findInProgressByUser: vi.fn(),
  findCompletedByUser: vi.fn(),
  findPendingByGameCreator: vi.fn(),
  create: vi.fn(),
  updateStatus: vi.fn(),
}

describe('GetInProgressAnswersUseCase', () => {
  let useCase: GetInProgressAnswersUseCase

  beforeEach(() => {
    useCase = new GetInProgressAnswersUseCase(mockAnswerRepo)
    vi.clearAllMocks()
  })

  it('deve retornar somente respostas pending do usuário logado', async () => {
    const pendingAnswers = [
      { id: 'a1', game_id: 'g1', user_id: 5, content: 'R', status: 'pending', reviewer_note: null, submitted_at: new Date(), reviewed_at: null },
    ]
    vi.mocked(mockAnswerRepo.findInProgressByUser).mockResolvedValue(pendingAnswers)
    const result = await useCase.execute(5)
    expect(result).toHaveLength(1)
    expect(result[0].status).toBe('pending')
    expect(mockAnswerRepo.findInProgressByUser).toHaveBeenCalledWith(5)
  })

  it('deve retornar array vazio se não tem respostas pendentes', async () => {
    vi.mocked(mockAnswerRepo.findInProgressByUser).mockResolvedValue([])
    const result = await useCase.execute(5)
    expect(result).toHaveLength(0)
  })
})
