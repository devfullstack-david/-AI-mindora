import { db } from '../knex'
import { Answer } from '../../../domain/entities/Answer'
import { IAnswerRepository } from '../../../domain/repositories/IAnswerRepository'

function mapAnswerRow(row: any): any {
  if (!row) return null
  const {
    game_title, game_objective, game_theme, game_problem,
    creator_username, creator_avatar_url,
    submitter_username, submitter_avatar_url,
    ...answer
  } = row

  const result = { ...answer }

  if (game_title) {
    result.game = {
      title: game_title,
      objective: game_objective,
      theme: game_theme,
      problem: game_problem,
      creator: creator_username ? { username: creator_username, avatar_url: creator_avatar_url } : undefined
    }
  }

  if (submitter_username) {
    result.user = { username: submitter_username, avatar_url: submitter_avatar_url }
  }

  return result
}

export class KnexAnswerRepository implements IAnswerRepository {
  async findById(id: string): Promise<Answer | null> {
    const row = await db('answers')
      .leftJoin('games', 'answers.game_id', 'games.id')
      .leftJoin('users as creators', 'games.created_by', 'creators.id')
      .leftJoin('users as submitters', 'answers.user_id', 'submitters.id')
      .where('answers.id', id)
      .select(
        'answers.*',
        'games.title as game_title', 'games.objective as game_objective', 'games.theme as game_theme', 'games.problem as game_problem',
        'creators.username as creator_username', 'creators.avatar_url as creator_avatar_url',
        'submitters.username as submitter_username', 'submitters.avatar_url as submitter_avatar_url'
      )
      .first()
    return mapAnswerRow(row)
  }

  async findByGameAndUser(gameId: string, userId: number): Promise<Answer | null> {
    const row = await db('answers')
      .where({ game_id: gameId, user_id: userId })
      .first()
    return row || null
  }

  async findInProgressByUser(userId: number): Promise<Answer[]> {
    const rows = await db('answers')
      .leftJoin('games', 'answers.game_id', 'games.id')
      .leftJoin('users as creators', 'games.created_by', 'creators.id')
      .where({ 'answers.user_id': userId, 'answers.status': 'pending' })
      .select(
        'answers.*',
        'games.title as game_title', 'games.objective as game_objective', 'games.theme as game_theme', 'games.problem as game_problem',
        'creators.username as creator_username', 'creators.avatar_url as creator_avatar_url'
      )
      .orderBy('answers.submitted_at', 'desc')
    return rows.map(mapAnswerRow)
  }

  async findCompletedByUser(userId: number): Promise<Answer[]> {
    const rows = await db('answers')
      .leftJoin('games', 'answers.game_id', 'games.id')
      .leftJoin('users as creators', 'games.created_by', 'creators.id')
      .where({ 'answers.user_id': userId })
      .whereIn('answers.status', ['correct', 'incorrect'])
      .select(
        'answers.*',
        'games.title as game_title', 'games.objective as game_objective', 'games.theme as game_theme', 'games.problem as game_problem',
        'creators.username as creator_username', 'creators.avatar_url as creator_avatar_url'
      )
      .orderBy('answers.reviewed_at', 'desc')
    return rows.map(mapAnswerRow)
  }

  async findPendingByGameCreator(creatorId: number): Promise<Answer[]> {
    const rows = await db('answers')
      .join('games', 'answers.game_id', 'games.id')
      .leftJoin('users as submitters', 'answers.user_id', 'submitters.id')
      .where({ 'games.created_by': creatorId, 'answers.status': 'pending' })
      .select(
        'answers.*',
        'games.title as game_title',
        'submitters.username as submitter_username', 'submitters.avatar_url as submitter_avatar_url'
      )
      .orderBy('answers.submitted_at', 'desc')
    return rows.map(mapAnswerRow)
  }

  async create(data: Omit<Answer, 'id' | 'submitted_at' | 'reviewed_at'>): Promise<Answer> {
    const [answer] = await db('answers').insert(data).returning('*')
    return answer
  }

  async updateStatus(id: string, status: string, reviewerNote?: string): Promise<Answer> {
    const updateData: Record<string, unknown> = { status, reviewed_at: db.fn.now() }
    if (reviewerNote !== undefined) {
      updateData.reviewer_note = reviewerNote
    }
    const [answer] = await db('answers').where({ id }).update(updateData).returning('*')
    return answer
  }
}
