import { db } from '../knex'
import { Clue } from '../../../domain/entities/Clue'
import { IClueRepository } from '../../../domain/repositories/IClueRepository'

export class KnexClueRepository implements IClueRepository {
  async findByGameId(gameId: string): Promise<Clue[]> {
    return db('clues').where({ game_id: gameId }).orderBy('order', 'asc')
  }

  async create(data: Omit<Clue, 'id' | 'created_at'>): Promise<Clue> {
    const [clue] = await db('clues').insert(data).returning('*')
    return clue
  }

  async deleteByGameId(gameId: string): Promise<void> {
    await db('clues').where({ game_id: gameId }).del()
  }
}
