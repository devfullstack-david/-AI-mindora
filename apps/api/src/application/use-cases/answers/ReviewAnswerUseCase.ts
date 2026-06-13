import { Answer } from '../../../domain/entities/Answer'
import { IAnswerRepository } from '../../../domain/repositories/IAnswerRepository'
import { IGameRepository } from '../../../domain/repositories/IGameRepository'

export class ReviewAnswerUseCase {
  constructor(
    private answerRepository: IAnswerRepository,
    private gameRepository: IGameRepository,
  ) {}

  async execute(answerId: string, reviewerId: number, status: 'correct' | 'incorrect', reviewerNote?: string): Promise<Answer> {
    const answer = await this.answerRepository.findById(answerId)
    if (!answer) throw new Error('Resposta não encontrada')

    const game = await this.gameRepository.findById(answer.game_id)
    if (!game) throw new Error('Jogo não encontrado')
    if (game.created_by !== reviewerId) throw new Error('Você não tem permissão para revisar esta resposta')
    if (answer.status !== 'pending') throw new Error('Esta resposta já foi revisada')

    return this.answerRepository.updateStatus(answerId, status, reviewerNote)
  }
}
