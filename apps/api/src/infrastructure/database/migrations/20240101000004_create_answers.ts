import { Knex } from 'knex'

export async function up(knex: Knex): Promise<void> {
  await knex.schema.createTable('answers', (table) => {
    table.uuid('id').primary().defaultTo(knex.raw('gen_random_uuid()'))
    table.uuid('game_id').notNullable()
      .references('id').inTable('games').onDelete('CASCADE')
    table.integer('user_id').unsigned().notNullable()
      .references('id').inTable('users').onDelete('RESTRICT')
    table.text('content').notNullable()
    table.string('status', 20).notNullable().defaultTo('pending')
    table.text('reviewer_note').nullable()
    table.timestamp('submitted_at').defaultTo(knex.fn.now())
    table.timestamp('reviewed_at').nullable()
  })
}

export async function down(knex: Knex): Promise<void> {
  await knex.schema.dropTable('answers')
}
