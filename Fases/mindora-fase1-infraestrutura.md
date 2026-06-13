# Mindora — Fase 1: Infraestrutura

> Execute esta fase primeiro. Ela estabelece a base do monorepo que todas as outras fases dependem.

---

## Contexto do Projeto

O **Mindora** é uma plataforma web de jogos de raciocínio lógico. O sistema é composto por 3 apps dentro de um monorepo:

| App | Descrição | Porta |
|-----|-----------|-------|
| `apps/auth` | Serviço de autenticação (Express + MVC) | 8000 |
| `apps/api` | API Gateway (Express + Clean Architecture) | 8021 |
| `apps/web` | Frontend (Vue 3 + Vuetify) | 5173 |

---

## Tarefa

Criar a estrutura completa do monorepo com Turborepo + pnpm workspaces.

---

## Estrutura de pastas esperada

```
mindora/
├── apps/
│   ├── auth/
│   │   ├── src/
│   │   ├── package.json
│   │   └── tsconfig.json
│   ├── api/
│   │   ├── src/
│   │   ├── package.json
│   │   └── tsconfig.json
│   └── web/
│       ├── src/
│       ├── package.json
│       └── tsconfig.json
├── packages/
│   ├── types/
│   │   ├── src/
│   │   │   └── index.ts
│   │   ├── package.json
│   │   └── tsconfig.json
│   ├── utils/
│   │   ├── src/
│   │   │   └── index.ts
│   │   ├── package.json
│   │   └── tsconfig.json
│   └── eslint-config/
│       ├── index.js
│       └── package.json
├── turbo.json
├── pnpm-workspace.yaml
├── package.json
└── docker-compose.yml
```

---

## pnpm-workspace.yaml

```yaml
packages:
  - "apps/*"
  - "packages/*"

catalog:
  typescript: "^5.4.0"
  express: "^4.19.0"
  "@types/express": "^4.17.21"
  bcrypt: "^5.1.1"
  "@types/bcrypt": "^5.0.2"
  jsonwebtoken: "^9.0.2"
  "@types/jsonwebtoken": "^9.0.6"
  knex: "^3.1.0"
  pg: "^8.11.0"
  "@types/pg": "^8.11.0"
  axios: "^1.7.0"
  vitest: "^1.6.0"
  zod: "^3.23.0"
  cors: "^2.8.5"
  dotenv: "^16.4.0"
  vue-i18n: "^9.13.0"
```

---

## turbo.json

```json
{
  "$schema": "https://turbo.build/schema.json",
  "tasks": {
    "build": {
      "dependsOn": ["^build"],
      "outputs": ["dist/**"]
    },
    "dev": {
      "cache": false,
      "persistent": true
    },
    "test": {
      "dependsOn": ["^build"]
    },
    "lint": {}
  }
}
```

---

## docker-compose.yml

```yaml
version: "3.9"
services:
  postgres:
    image: postgres:16
    environment:
      POSTGRES_USER: mindora
      POSTGRES_PASSWORD: DeanW!nch3st3r
      POSTGRES_DB: mindora_db
    ports:
      - "5432:5432"
    volumes:
      - pgdata:/var/lib/postgresql/data

volumes:
  pgdata:
```

---

## packages/types/src/index.ts

Criar as interfaces TypeScript compartilhadas entre todos os apps:

```typescript
export interface User {
  id: number
  username: string
  email: string
  country: string
  avatar_url: string | null
  locale: 'pt-BR' | 'en-US'
  created_at: string
  updated_at: string
}

export interface Game {
  id: string
  title: string
  objective: string
  cover_image_url: string | null
  theme: 'Matemática' | 'Raciocínio Lógico' | 'Humanas' | 'Ciências' | 'Linguagens' | 'Outros'
  problem: string
  status: 'published' | 'draft'
  created_by: number
  created_at: string
  updated_at: string
}

export interface Clue {
  id: string
  game_id: string
  order: 1 | 2 | 3
  content: string
  created_at: string
}

export interface Answer {
  id: string
  game_id: string
  user_id: number
  content: string
  status: 'pending' | 'correct' | 'incorrect'
  reviewer_note: string | null
  submitted_at: string
  reviewed_at: string | null
}

export interface AuthTokens {
  access_token: string
  refresh_token: string
}

export interface PaginatedResponse<T> {
  data: T[]
  page: number
  limit: number
  total: number
}
```

---

## packages/utils/src/index.ts

```typescript
export function formatDate(date: string | Date, locale: string): string {
  return new Intl.DateTimeFormat(locale, {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  }).format(new Date(date))
}

export function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
}

export function isValidPassword(password: string): boolean {
  return password.length >= 8
}

export function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms))
}
```

---

## Arquivos .env.example

### apps/auth/.env.example
```env
PORT=8000
DATABASE_URL=postgresql://mindora:mindora_pass@localhost:5432/mindora_db
JWT_SECRET=sua_chave_secreta_aqui
JWT_EXPIRES_IN=15m
JWT_REFRESH_SECRET=sua_chave_refresh_aqui
JWT_REFRESH_EXPIRES_IN=7d
BCRYPT_ROUNDS=10
```

### apps/api/.env.example
```env
PORT=8021
DATABASE_URL=postgresql://mindora:mindora_pass@localhost:5432/mindora_db
JWT_SECRET=sua_chave_secreta_aqui
JWT_REFRESH_SECRET=sua_chave_refresh_aqui
AUTH_SERVICE_URL=http://localhost:8000
```

### apps/web/.env.example
```env
VITE_API_URL=http://localhost:8021
VITE_DEFAULT_LOCALE=pt-BR
VITE_FALLBACK_LOCALE=pt-BR
```

---

## Checklist desta fase

- [x] Criar estrutura de pastas do monorepo
- [x] Criar `pnpm-workspace.yaml` com catalog
- [x] Criar `turbo.json`
- [x] Criar `docker-compose.yml`
- [x] Criar `packages/types` com interfaces compartilhadas
- [x] Criar `packages/utils` com utilitários compartilhados
- [x] Criar `packages/eslint-config`
- [x] Criar `package.json` raiz com scripts `dev`, `build`, `test`, `lint`
- [x] Criar `tsconfig.json` base e por app
- [x] Criar `.env.example` para cada app
- [x] Criar `.gitignore` na raiz

> Ao concluir esta fase, o monorepo deve estar inicializado e `pnpm install` deve rodar sem erros.
