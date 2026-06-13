import { Game } from '../../../domain/entities/Game'
import { IGameRepository } from '../../../domain/repositories/IGameRepository'
import { IClueRepository } from '../../../domain/repositories/IClueRepository'

export interface CreateGameDTO {
  title: string
  objective: string
  cover_image_url?: string
  theme: string
  problem: string
  status?: string
  clues?: string[]
}

export class CreateGameUseCase {
  constructor(
    private gameRepository: IGameRepository,
    private clueRepository: IClueRepository,
  ) {}

  async execute(data: CreateGameDTO, userId: number): Promise<Game> {
    if (!data.title) throw new Error('Título é obrigatório')
    if (!data.objective) throw new Error('Objetivo é obrigatório')
    if (data.clues && data.clues.length > 3) throw new Error('Máximo de 3 pistas permitidas')

    const game = await this.gameRepository.create({
      title: data.title,
      objective: data.objective,
      cover_image_url: data.cover_image_url || null,
      theme: data.theme,
      problem: data.problem,
      status: data.status || 'published',
      created_by: userId,
    })

    if (data.clues?.length) {
      for (const [index, clue] of data.clues.entries()) {
        await this.clueRepository.create({ game_id: game.id, order: index + 1, content: clue })
      }
    }

    return game
  }
}
