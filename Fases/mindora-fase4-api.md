# Mindora — Fase 4: API Gateway

> Pré-requisito: Fases 1, 2 e 3 concluídas. Auth service rodando na porta 8000.

---

## Contexto

A API roda na **porta 8021**, segue **Clean Architecture** e atua como gateway entre o frontend e o serviço de Auth. Toda validação de JWT acontece localmente aqui — sem consultar o Auth a cada request.

- **Tecnologias:** TypeScript, Express, Knex, JWT, Zod, Vitest
- **Arquitetura:** Clean Architecture

---

## Estrutura de pastas

```
apps/api/src/
├── domain/
│   ├── entities/
│   │   ├── User.ts
│   │   ├── Game.ts
│   │   ├── Clue.ts
│   │   └── Answer.ts
│   └── repositories/
│       ├── IUserRepository.ts
│       ├── IGameRepository.ts
│       ├── IClueRepository.ts
│       └── IAnswerRepository.ts
├── application/
│   └── use-cases/
│       ├── games/
│       │   ├── CreateGameUseCase.ts
│       │   ├── DeleteGameUseCase.ts
│       │   ├── GetAllGamesUseCase.ts
│       │   └── GetMyGamesUseCase.ts
│       └── answers/
│           ├── SubmitAnswerUseCase.ts
│           ├── ReviewAnswerUseCase.ts
│           ├── GetInProgressAnswersUseCase.ts
│           ├── GetCompletedAnswersUseCase.ts
│           └── GetAnswersToReviewUseCase.ts
├── infrastructure/
│   ├── database/
│   │   ├── knex.ts
│   │   ├── migrations/
│   │   └── repositories/
│   │       ├── KnexUserRepository.ts
│   │       ├── KnexGameRepository.ts
│   │       ├── KnexClueRepository.ts
│   │       └── KnexAnswerRepository.ts
│   ├── http/
│   │   ├── controllers/
│   │   │   ├── AuthController.ts
│   │   │   ├── UserController.ts
│   │   │   ├── GameController.ts
│   │   │   └── AnswerController.ts
│   │   ├── middlewares/
│   │   │   ├── authMiddleware.ts
│   │   │   └── errorHandler.ts
│   │   └── routes/
│   │       ├── auth.routes.ts
│   │       ├── user.routes.ts
│   │       ├── game.routes.ts
│   │       ├── answer.routes.ts
│   │       └── index.ts
│   └── services/
│       └── AuthService.ts
├── __tests__/
│   ├── use-cases/
│   └── infrastructure/
└── main.ts
```

---

## Endpoints completos

### Auth (proxy → porta 8000)

| Método | Rota | Auth |
|--------|------|------|
| POST | /auth/register | ❌ |
| POST | /auth/login | ❌ |
| POST | /auth/refresh | ❌ |

### Users

| Método | Rota | Auth |
|--------|------|------|
| GET | /users/me | ✅ |
| PUT | /users/me | ✅ |

### Games

| Método | Rota | Auth |
|--------|------|------|
| GET | /games | ✅ |
| GET | /games/mine | ✅ |
| GET | /games/:id | ✅ |
| POST | /games | ✅ |
| PUT | /games/:id | ✅ |
| DELETE | /games/:id | ✅ |

> `GET /games` aceita query params: `page` (default 1) e `limit` (default 12)

### Answers

| Método | Rota | Auth |
|--------|------|------|
| POST | /games/:id/answers | ✅ |
| GET | /answers/mine/in-progress | ✅ |
| GET | /answers/mine/completed | ✅ |
| GET | /answers/to-review | ✅ |
| GET | /answers/:id | ✅ |
| PATCH | /answers/:id/review | ✅ |

---

## domain/repositories (interfaces)

```typescript
// IGameRepository.ts
import { Game } from '../entities/Game'

export interface IGameRepository {
  findAll(page: number, limit: number): Promise<{ data: Game[]; total: number }>
  findById(id: string): Promise<Game | null>
  findByCreatedBy(userId: number): Promise<Game[]>
  create(data: Omit<Game, 'id' | 'created_at' | 'updated_at'>): Promise<Game>
  update(id: string, data: Partial<Game>): Promise<Game>
  delete(id: string): Promise<void>
}

// IAnswerRepository.ts
import { Answer } from '../entities/Answer'

export interface IAnswerRepository {
  findById(id: string): Promise<Answer | null>
  findByGameAndUser(gameId: string, userId: number): Promise<Answer | null>
  findInProgressByUser(userId: number): Promise<Answer[]>
  findCompletedByUser(userId: number): Promise<Answer[]>
  findPendingByGameCreator(creatorId: number): Promise<Answer[]>
  create(data: Omit<Answer, 'id' | 'submitted_at' | 'reviewed_at'>): Promise<Answer>
  updateStatus(id: string, status: string, reviewerNote?: string): Promise<Answer>
}
```

---

## application/use-cases

```typescript
// CreateGameUseCase.ts
export class CreateGameUseCase {
  constructor(
    private gameRepository: IGameRepository,
    private clueRepository: IClueRepository
  ) {}

  async execute(data: CreateGameDTO, userId: number): Promise<Game> {
    if (!data.title) throw new Error('Título é obrigatório')
    if (!data.objective) throw new Error('Objetivo é obrigatório')
    if (data.clues && data.clues.length > 3) throw new Error('Máximo de 3 pistas permitidas')

    const game = await this.gameRepository.create({ ...data, created_by: userId })

    if (data.clues?.length) {
      for (const [index, clue] of data.clues.entries()) {
        await this.clueRepository.create({ game_id: game.id, order: index + 1, content: clue })
      }
    }

    return game
  }
}

// SubmitAnswerUseCase.ts
export class SubmitAnswerUseCase {
  constructor(
    private answerRepository: IAnswerRepository,
    private gameRepository: IGameRepository
  ) {}

  async execute(gameId: string, userId: number, content: string): Promise<Answer> {
    const game = await this.gameRepository.findById(gameId)
    if (!game) throw new Error('Jogo não encontrado')
    if (game.created_by === userId) throw new Error('Você não pode resolver o seu próprio jogo')

    const existing = await this.answerRepository.findByGameAndUser(gameId, userId)
    if (existing) throw new Error('Você já respondeu este jogo')

    return this.answerRepository.create({ game_id: gameId, user_id: userId, content, status: 'pending' })
  }
}

// ReviewAnswerUseCase.ts
export class ReviewAnswerUseCase {
  constructor(
    private answerRepository: IAnswerRepository,
    private gameRepository: IGameRepository
  ) {}

  async execute(answerId: string, reviewerId: number, status: 'correct' | 'incorrect', reviewerNote?: string): Promise<Answer> {
    const answer = await this.answerRepository.findById(answerId)
    if (!answer) throw new Error('Resposta não encontrada')

    const game = await this.gameRepository.findById(answer.game_id)
    if (!game) throw new Error('Jogo não encontrado')
    if (game.created_by !== reviewerId) throw new Error('Você não tem permissão para revisar esta resposta')
    if (answer.status !== 'pending') throw new Error('Esta resposta já foi revisada')

    return this.answerRepository.updateStatus(answerId, status, reviewerNote)
  }
}

// DeleteGameUseCase.ts
export class DeleteGameUseCase {
  constructor(private gameRepository: IGameRepository) {}

  async execute(gameId: string, userId: number): Promise<void> {
    const game = await this.gameRepository.findById(gameId)
    if (!game) throw new Error('Jogo não encontrado')
    if (game.created_by !== userId) throw new Error('Você não tem permissão para excluir este jogo')
    await this.gameRepository.delete(gameId)
  }
}
```

---

## infrastructure/middlewares/authMiddleware.ts

```typescript
import { Request, Response, NextFunction } from 'express'
import jwt from 'jsonwebtoken'

export interface AuthRequest extends Request {
  userId?: number
  userEmail?: string
}

export function authMiddleware(req: AuthRequest, res: Response, next: NextFunction) {
  const authHeader = req.headers.authorization
  if (!authHeader?.startsWith('Bearer ')) {
    return res.status(401).json({ message: 'Token não fornecido' })
  }

  const token = authHeader.split(' ')[1]

  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET!) as { id: number; email: string }
    req.userId = payload.id
    req.userEmail = payload.email
    next()
  } catch {
    return res.status(401).json({ message: 'Token inválido ou expirado' })
  }
}
```

---

## infrastructure/services/AuthService.ts

```typescript
import axios from 'axios'

export class AuthService {
  private baseURL = process.env.AUTH_SERVICE_URL || 'http://localhost:8000'

  async register(data: object) {
    const response = await axios.post(`${this.baseURL}/register`, data)
    return response.data
  }

  async login(data: object) {
    const response = await axios.post(`${this.baseURL}/login`, data)
    return response.data
  }

  async refresh(refreshToken: string) {
    const payload = jwt.verify(refreshToken, process.env.JWT_REFRESH_SECRET!) as { id: number }
    const access_token = jwt.sign(
      { id: payload.id },
      process.env.JWT_SECRET!,
      { expiresIn: '15m' }
    )
    return { access_token }
  }
}
```

---

## infrastructure/http/middlewares/errorHandler.ts

```typescript
import { Request, Response, NextFunction } from 'express'

export function errorHandler(err: Error, req: Request, res: Response, next: NextFunction) {
  console.error(err.message)

  const knownErrors: Record<string, number> = {
    'Jogo não encontrado': 404,
    'Resposta não encontrada': 404,
    'Você não tem permissão': 403,
    'Você não pode resolver o seu próprio jogo': 422,
    'Você já respondeu este jogo': 422,
    'Esta resposta já foi revisada': 422,
  }

  const status = Object.entries(knownErrors).find(([key]) => err.message.includes(key))?.[1] || 500

  return res.status(status).json({ success: false, message: err.message })
}
```

---

## main.ts

```typescript
import 'dotenv/config'
import express from 'express'
import cors from 'cors'
import { router } from './infrastructure/http/routes'
import { errorHandler } from './infrastructure/http/middlewares/errorHandler'

const app = express()
const PORT = process.env.PORT || 8021

app.use(cors())
app.use(express.json())
app.use(router)
app.use(errorHandler)

app.listen(PORT, () => {
  console.log(`API running on port ${PORT}`)
})
```

---

## Testes (Vitest) — apps/api/src/__tests__/

### use-cases/CreateGameUseCase.spec.ts (exemplo de estrutura)

```typescript
import { describe, it, expect, vi, beforeEach } from 'vitest'
import { CreateGameUseCase } from '../../application/use-cases/games/CreateGameUseCase'

const mockGameRepo = { create: vi.fn() }
const mockClueRepo = { create: vi.fn() }

describe('CreateGameUseCase', () => {
  let useCase: CreateGameUseCase

  beforeEach(() => {
    useCase = new CreateGameUseCase(mockGameRepo as any, mockClueRepo as any)
    vi.clearAllMocks()
  })

  it('deve criar um jogo com dados válidos', async () => {
    mockGameRepo.create.mockResolvedValue({ id: 'uuid', title: 'Teste' })
    const result = await useCase.execute({ title: 'Teste', objective: 'Obj', theme: 'Outros', problem: 'P' }, 1)
    expect(result.title).toBe('Teste')
  })

  it('deve lançar erro sem título', async () => {
    await expect(useCase.execute({ title: '', objective: 'Obj', theme: 'Outros', problem: 'P' }, 1))
      .rejects.toThrow('Título é obrigatório')
  })

  it('deve lançar erro com mais de 3 pistas', async () => {
    await expect(useCase.execute({ title: 'T', objective: 'O', theme: 'Outros', problem: 'P', clues: ['a','b','c','d'] }, 1))
      .rejects.toThrow('Máximo de 3 pistas')
  })
})
```

Criar specs para todos os casos de uso listados abaixo:

| Caso de uso | Cenários |
|---|---|
| CreateGame | ✅ válido / ❌ sem título / ❌ sem objetivo / ❌ mais de 3 pistas |
| DeleteGame | ✅ criador deleta / ❌ outro usuário tenta deletar |
| SubmitAnswer | ✅ envia / ❌ próprio jogo / ❌ resposta duplicada |
| ReviewAnswer | ✅ aprova / ✅ rejeita com nota / ❌ não criador tenta revisar / ❌ já revisada |
| GetAllGames | ✅ paginado / ✅ mais recentes primeiro |
| GetMyGames | ✅ só jogos do usuário logado |
| GetInProgressAnswers | ✅ só pending do usuário logado |
| GetCompletedAnswers | ✅ só revisadas do usuário logado |
| JWT middleware | ✅ token válido / ❌ expirado / ❌ inválido |
| Knex connection | ✅ conecta / ❌ DATABASE_URL inválida |

---

## Checklist desta fase

- [x] Criar entidades em `domain/entities/`
- [x] Criar interfaces de repositório em `domain/repositories/`
- [x] Implementar todos os use cases em `application/use-cases/`
- [x] Criar `infrastructure/database/knex.ts`
- [x] Implementar repositórios Knex em `infrastructure/database/repositories/`
- [x] Criar `authMiddleware.ts` com validação JWT local
- [x] Criar `errorHandler.ts`
- [x] Criar `AuthService.ts` (proxy para porta 8000)
- [x] Criar todos os controllers
- [x] Criar todas as rotas
- [x] Criar `main.ts`
- [x] Criar `.env` com base no `.env.example`
- [x] Escrever todos os testes Vitest (cobertura mínima 80% nos use cases)
- [x] Rodar `pnpm test` e garantir que todos passam

> Ao concluir esta fase, a API deve estar rodando na porta 8021 com todos os endpoints funcionando e os testes passando.
