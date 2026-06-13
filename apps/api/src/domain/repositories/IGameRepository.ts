import { Game } from '../entities/Game'

export interface IGameRepository {
  findAll(page: number, limit: number, excludeUserId?: number): Promise<{ data: Game[]; total: number }>
  findById(id: string): Promise<Game | null>
  findByCreatedBy(userId: number): Promise<Game[]>
  create(data: Omit<Game, 'id' | 'created_at' | 'updated_at'>): Promise<Game>
  update(id: string, data: Partial<Game>): Promise<Game>
  delete(id: string): Promise<void>
}
