import { Clue } from '../entities/Clue'

export interface IClueRepository {
  findByGameId(gameId: string): Promise<Clue[]>
  create(data: Omit<Clue, 'id' | 'created_at'>): Promise<Clue>
  deleteByGameId(gameId: string): Promise<void>
}
