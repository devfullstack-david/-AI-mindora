require('dotenv').config()

/** @type {import('knex').Knex.Config} */
module.exports = {
  client: 'pg',
  connection: process.env.DATABASE_URL,
  searchPath: ['application_data', 'public'],
  pool: { min: 2, max: 10 },
  migrations: {
    directory: './src/infrastructure/database/migrations',
    extension: 'ts',
    loadExtensions: ['.ts'],
  },
}
