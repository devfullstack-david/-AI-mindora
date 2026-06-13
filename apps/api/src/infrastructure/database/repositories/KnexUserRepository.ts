import { db } from '../knex'
import { User } from '../../../domain/entities/User'
import { IUserRepository } from '../../../domain/repositories/IUserRepository'

export class KnexUserRepository implements IUserRepository {
  async findById(id: number): Promise<User | null> {
    const user = await db('users').where({ id }).first()
    return user || null
  }

  async findByEmail(email: string): Promise<User | null> {
    const user = await db('users').where({ email }).first()
    return user || null
  }

  async update(id: number, data: Partial<User>): Promise<User> {
    const [user] = await db('users').where({ id }).update(data).returning('*')
    return user
  }
}
