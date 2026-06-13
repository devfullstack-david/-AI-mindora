import { Answer } from '../../../domain/entities/Answer'
import { IAnswerRepository } from '../../../domain/repositories/IAnswerRepository'

export class GetCompletedAnswersUseCase {
  constructor(private answerRepository: IAnswerRepository) {}

  async execute(userId: number): Promise<Answer[]> {
    return this.answerRepository.findCompletedByUser(userId)
  }
}
