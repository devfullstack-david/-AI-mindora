import { describe, it, expect, vi, beforeEach } from 'vitest'
import { GetCompletedAnswersUseCase } from '../../application/use-cases/answers/GetCompletedAnswersUseCase'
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

describe('GetCompletedAnswersUseCase', () => {
  let useCase: GetCompletedAnswersUseCase

  beforeEach(() => {
    useCase = new GetCompletedAnswersUseCase(mockAnswerRepo)
    vi.clearAllMocks()
  })

  it('deve retornar somente respostas revisadas do usuário logado', async () => {
    const completed = [
      { id: 'a1', game_id: 'g1', user_id: 5, content: 'R', status: 'correct', reviewer_note: null, submitted_at: new Date(), reviewed_at: new Date() },
      { id: 'a2', game_id: 'g2', user_id: 5, content: 'R2', status: 'incorrect', reviewer_note: 'Errado', submitted_at: new Date(), reviewed_at: new Date() },
    ]
    vi.mocked(mockAnswerRepo.findCompletedByUser).mockResolvedValue(completed)
    const result = await useCase.execute(5)
    expect(result).toHaveLength(2)
    expect(mockAnswerRepo.findCompletedByUser).toHaveBeenCalledWith(5)
  })
})
