import { Game } from '../../../domain/entities/Game'
import { IGameRepository } from '../../../domain/repositories/IGameRepository'

export class GetMyGamesUseCase {
  constructor(private gameRepository: IGameRepository) {}

  async execute(userId: number): Promise<Game[]> {
    return this.gameRepository.findByCreatedBy(userId)
  }
}
