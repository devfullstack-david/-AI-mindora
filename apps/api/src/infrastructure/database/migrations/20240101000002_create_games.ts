import { Knex } from 'knex'

export async function up(knex: Knex): Promise<void> {
  await knex.raw('CREATE EXTENSION IF NOT EXISTS "pgcrypto"')
  await knex.schema.createTable('games', (table) => {
    table.uuid('id').primary().defaultTo(knex.raw('gen_random_uuid()'))
    table.string('title', 255).notNullable()
    table.text('objective').notNullable()
    table.text('cover_image_url').nullable()
    table.string('theme', 50).notNullable()
    table.text('problem').notNullable()
    table.string('status', 20).notNullable().defaultTo('published')
    table.integer('created_by').unsigned().notNullable()
      .references('id').inTable('users').onDelete('RESTRICT')
    table.timestamps(true, true)
  })
}

export async function down(knex: Knex): Promise<void> {
  await knex.schema.dropTable('games')
}
