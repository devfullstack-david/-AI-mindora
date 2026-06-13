import { Answer } from '../entities/Answer'

export interface IAnswerRepository {
  findById(id: string): Promise<Answer | null>
  findByGameAndUser(gameId: string, userId: number): Promise<Answer | null>
  findInProgressByUser(userId: number): Promise<Answer[]>
  findCompletedByUser(userId: number): Promise<Answer[]>
  findPendingByGameCreator(creatorId: number): Promise<Answer[]>
  create(data: Omit<Answer, 'id' | 'submitted_at' | 'reviewed_at'>): Promise<Answer>
  updateStatus(id: string, status: string, reviewerNote?: string): Promise<Answer>
}
