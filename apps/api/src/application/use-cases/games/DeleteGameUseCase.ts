import { IGameRepository } from '../../../domain/repositories/IGameRepository'

export class DeleteGameUseCase {
  constructor(private gameRepository: IGameRepository) {}

  async execute(gameId: string, userId: number): Promise<void> {
    const game = await this.gameRepository.findById(gameId)
    if (!game) throw new Error('Jogo não encontrado')
    if (game.created_by !== userId) throw new Error('Você não tem permissão para excluir este jogo')
    await this.gameRepository.delete(gameId)
  }
}
