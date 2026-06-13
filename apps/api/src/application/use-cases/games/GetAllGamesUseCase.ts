import { Game } from '../../../domain/entities/Game'
import { IGameRepository } from '../../../domain/repositories/IGameRepository'

export class GetAllGamesUseCase {
  constructor(private gameRepository: IGameRepository) { }

  async execute(page: number = 1, limit: number = 12, userId?: number): Promise<{ data: Game[]; total: number; page: number; limit: number }> {
    const result = await this.gameRepository.findAll(page, limit, userId)
    return { ...result, page, limit }
  }
}
