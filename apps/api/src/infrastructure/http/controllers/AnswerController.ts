import { Response, NextFunction } from 'express'
import { AuthRequest } from '../middlewares/authMiddleware'
import { KnexAnswerRepository } from '../../database/repositories/KnexAnswerRepository'
import { KnexGameRepository } from '../../database/repositories/KnexGameRepository'
import { SubmitAnswerUseCase } from '../../../application/use-cases/answers/SubmitAnswerUseCase'
import { ReviewAnswerUseCase } from '../../../application/use-cases/answers/ReviewAnswerUseCase'
import { GetInProgressAnswersUseCase } from '../../../application/use-cases/answers/GetInProgressAnswersUseCase'
import { GetCompletedAnswersUseCase } from '../../../application/use-cases/answers/GetCompletedAnswersUseCase'
import { GetAnswersToReviewUseCase } from '../../../application/use-cases/answers/GetAnswersToReviewUseCase'

const answerRepository = new KnexAnswerRepository()
const gameRepository = new KnexGameRepository()

const submitAnswerUseCase = new SubmitAnswerUseCase(answerRepository, gameRepository)
const reviewAnswerUseCase = new ReviewAnswerUseCase(answerRepository, gameRepository)
const getInProgressAnswersUseCase = new GetInProgressAnswersUseCase(answerRepository)
const getCompletedAnswersUseCase = new GetCompletedAnswersUseCase(answerRepository)
const getAnswersToReviewUseCase = new GetAnswersToReviewUseCase(answerRepository)

export class AnswerController {
  async submit(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const { content } = req.body
      const answer = await submitAnswerUseCase.execute(req.params.id, req.userId!, content)
      return res.status(201).json({ success: true, answer })
    } catch (error) {
      next(error)
    }
  }

  async getInProgress(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const answers = await getInProgressAnswersUseCase.execute(req.userId!)
      return res.json({ success: true, data: answers })
    } catch (error) {
      next(error)
    }
  }

  async getCompleted(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const answers = await getCompletedAnswersUseCase.execute(req.userId!)
      return res.json({ success: true, data: answers })
    } catch (error) {
      next(error)
    }
  }

  async getToReview(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const answers = await getAnswersToReviewUseCase.execute(req.userId!)
      return res.json({ success: true, data: answers })
    } catch (error) {
      next(error)
    }
  }

  async getById(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const answer = await answerRepository.findById(req.params.id)
      if (!answer) {
        return res.status(404).json({ success: false, message: 'Resposta não encontrada' })
      }
      return res.json({ success: true, answer })
    } catch (error) {
      next(error)
    }
  }

  async review(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const { status, reviewer_note } = req.body
      const answer = await reviewAnswerUseCase.execute(req.params.id, req.userId!, status, reviewer_note)
      return res.json({ success: true, answer })
    } catch (error) {
      next(error)
    }
  }
}
