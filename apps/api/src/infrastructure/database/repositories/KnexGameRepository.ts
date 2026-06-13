import { db } from '../knex'
import { Game } from '../../../domain/entities/Game'
import { IGameRepository } from '../../../domain/repositories/IGameRepository'

function mapGameRow(row: any): Game {
  const { creator_username, creator_avatar_url, ...game } = row
  if (!creator_username) return game as Game
  return {
    ...game,
    creator: { username: creator_username, avatar_url: creator_avatar_url }
  } as Game
}

export class KnexGameRepository implements IGameRepository {
  async findAll(page: number, limit: number, excludeUserId?: number): Promise<{ data: Game[]; total: number }> {
    const offset = (page - 1) * limit
    
    let countQuery = db('games')
    let rowsQuery = db('games')
      .leftJoin('users', 'games.created_by', 'users.id')
      .select(
        'games.*', 
        'users.username as creator_username', 
        'users.avatar_url as creator_avatar_url',
        db('answers').whereRaw('answers.game_id = games.id').count('*').as('answers_count')
      )
      .orderBy('games.created_at', 'desc')

    if (excludeUserId) {
      const answeredGames = db('answers').where('user_id', excludeUserId).select('game_id')
      countQuery = countQuery.whereNotIn('id', answeredGames).whereNot('created_by', excludeUserId)
      rowsQuery = rowsQuery.whereNotIn('games.id', answeredGames).whereNot('games.created_by', excludeUserId)
    }

    const [{ count }] = await countQuery.count('* as count')
    const rows = await rowsQuery.limit(limit).offset(offset)

    return { data: rows.map(mapGameRow), total: Number(count) }
  }

  async findById(id: string): Promise<Game | null> {
    const row = await db('games')
      .leftJoin('users', 'games.created_by', 'users.id')
      .select(
        'games.*', 
        'users.username as creator_username', 
        'users.avatar_url as creator_avatar_url',
        db('answers').whereRaw('answers.game_id = games.id').count('*').as('answers_count')
      )
      .where('games.id', id)
      .first()
    return row ? mapGameRow(row) : null
  }

  async findByCreatedBy(userId: number): Promise<Game[]> {
    const rows = await db('games')
      .leftJoin('users', 'games.created_by', 'users.id')
      .select('games.*', 'users.username as creator_username', 'users.avatar_url as creator_avatar_url')
      .where({ 'games.created_by': userId })
      .orderBy('games.created_at', 'desc')
    
    return rows.map(mapGameRow)
  }

  async create(data: Omit<Game, 'id' | 'created_at' | 'updated_at'>): Promise<Game> {
    const [game] = await db('games').insert(data).returning('*')
    return game
  }

  async update(id: string, data: Partial<Game>): Promise<Game> {
    const [game] = await db('games').where({ id }).update(data).returning('*')
    return game
  }

  async delete(id: string): Promise<void> {
    await db('games').where({ id }).del()
  }
}
