import { Answer } from '../../../domain/entities/Answer'
import { IAnswerRepository } from '../../../domain/repositories/IAnswerRepository'
import { IGameRepository } from '../../../domain/repositories/IGameRepository'

export class SubmitAnswerUseCase {
  constructor(
    private answerRepository: IAnswerRepository,
    private gameRepository: IGameRepository,
  ) { }

  async execute(gameId: string, userId: number, content: string): Promise<Answer> {
    const game = await this.gameRepository.findById(gameId)
    if (!game) throw new Error('Jogo não encontrado')
    if (game.created_by === userId) throw new Error('Você não pode resolver o seu próprio jogo')

    const existing = await this.answerRepository.findByGameAndUser(gameId, userId)
    if (existing) throw new Error('Você já respondeu este jogo')

    return this.answerRepository.create({ game_id: gameId, user_id: userId, content, status: 'pending', reviewer_note: '' })
  }
}
