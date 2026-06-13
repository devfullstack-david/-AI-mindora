import { db } from '../database/knex'

export interface CreateUserDTO {
  username: string
  email: string
  password_hash: string
  country: string
  avatar_url?: string
  locale?: string
}

export const UserModel = {
  async findByEmail(email: string) {
    return db('users').where({ email }).first()
  },

  async findById(id: number) {
    return db('users').where({ id }).first()
  },

  async create(data: CreateUserDTO) {
    const [user] = await db('users').insert(data).returning([
      'id', 'username', 'email', 'country', 'avatar_url', 'locale', 'created_at',
    ])
    return user
  },

  async emailExists(email: string): Promise<boolean> {
    const user = await db('users').where({ email }).first()
    return !!user
  },

  async usernameExists(username: string): Promise<boolean> {
    const user = await db('users').where({ username }).first()
    return !!user
  },
}
