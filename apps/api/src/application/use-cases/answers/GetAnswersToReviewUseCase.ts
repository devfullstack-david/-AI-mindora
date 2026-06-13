import { Answer } from '../../../domain/entities/Answer'
import { IAnswerRepository } from '../../../domain/repositories/IAnswerRepository'

export class GetAnswersToReviewUseCase {
  constructor(private answerRepository: IAnswerRepository) {}

  async execute(creatorId: number): Promise<Answer[]> {
    return this.answerRepository.findPendingByGameCreator(creatorId)
  }
}
