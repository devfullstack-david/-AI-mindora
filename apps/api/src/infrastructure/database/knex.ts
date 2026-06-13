import knex from 'knex'

export const db = knex({
  client: 'pg',
  connection: process.env.DATABASE_URL,
  searchPath: ['application_data', 'public'],
  pool: { min: 2, max: 10 },
  migrations: {
    directory: './migrations',
    extension: 'ts',
  },
})
