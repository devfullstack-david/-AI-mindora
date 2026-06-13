# Mindora — Fase 2: Banco de Dados

> Pré-requisito: Fase 1 concluída. Docker rodando com PostgreSQL ou localhost na porta 5432.

---

## Contexto

Configurar o Knex e criar todas as migrations do projeto. As migrations ficam em `apps/api/src/infrastructure/database/migrations/` e devem ser executadas em ordem.

- **Banco:** PostgreSQL 18
- **Query builder:** Knex (sem ORM)
- **Convenção de nomes:** `YYYYMMDDHHMMSS_nome_da_migration.ts`

---

## Configuração do Knex

Criar o arquivo de conexão em **dois lugares**:

### apps/api/src/infrastructure/database/knex.ts
### apps/auth/src/database/knex.ts

Ambos com o mesmo conteúdo:

```typescript
import knex from 'knex'

export const db = knex({
  client: 'pg',
  connection: process.env.DATABASE_URL,
  pool: { min: 2, max: 10 },
  migrations: {
    directory: './migrations',
    extension: 'ts',
  },
})
```

---

## Migrations (executar nessa ordem)

### 20240101000001_create_users.ts

```typescript
import { Knex } from 'knex'

export async function up(knex: Knex): Promise<void> {
  await knex.schema.createTable('users', (table) => {
    table.increments('id').primary()
    table.string('username', 50).notNullable().unique()
    table.string('email', 255).notNullable().unique()
    table.string('password_hash', 255).notNullable()
    table.string('country', 100).notNullable()
    table.text('avatar_url').nullable()
    table.string('locale', 5).notNullable().defaultTo('pt-BR')
    table.timestamps(true, true)
  })
}

export async function down(knex: Knex): Promise<void> {
  await knex.schema.dropTable('users')
}
```

### 20240101000002_create_games.ts

```typescript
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
```

### 20240101000003_create_clues.ts

```typescript
import { Knex } from 'knex'

export async function up(knex: Knex): Promise<void> {
  await knex.schema.createTable('clues', (table) => {
    table.uuid('id').primary().defaultTo(knex.raw('gen_random_uuid()'))
    table.uuid('game_id').notNullable()
      .references('id').inTable('games').onDelete('CASCADE')
    table.integer('order').notNullable()
    table.text('content').notNullable()
    table.timestamp('created_at').defaultTo(knex.fn.now())
  })
}

export async function down(knex: Knex): Promise<void> {
  await knex.schema.dropTable('clues')
}
```

### 20240101000004_create_answers.ts

```typescript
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
```

---

## Modelo de dados resumido

```
users        1 ──< games       (created_by → users.id)
games        1 ──< clues       (game_id → games.id, CASCADE DELETE)
games        1 ──< answers     (game_id → games.id, CASCADE DELETE)
users        1 ──< answers     (user_id → users.id)
```

---

## Scripts package.json (apps/api)

```json
{
  "scripts": {
    "migrate": "knex migrate:latest",
    "migrate:rollback": "knex migrate:rollback",
    "migrate:make": "knex migrate:make"
  }
}
```

---

## Checklist desta fase

- [x] Criar `apps/api/src/infrastructure/database/knex.ts`
- [x] Criar `apps/auth/src/database/knex.ts`
- [x] Criar migration `create_users` com campo `locale`
- [x] Criar migration `create_games`
- [x] Criar migration `create_clues`
- [x] Criar migration `create_answers`
- [x] Adicionar scripts de migrate no `package.json` da API
- [x] Executar `pnpm migrate` e validar que todas as tabelas foram criadas
- [x] Confirmar que `pgcrypto` foi ativado e `gen_random_uuid()` funciona

> Ao concluir esta fase, todas as tabelas devem existir no PostgreSQL e as foreign keys devem estar configuradas corretamente.
