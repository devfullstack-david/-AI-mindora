# Mindora — Fase 3: Serviço de Autenticação

> Pré-requisito: Fases 1 e 2 concluídas. Banco de dados rodando com tabela `users` criada.

---

## Contexto

O serviço de Auth é uma aplicação Express independente que roda na **porta 8000**. Ele é responsável exclusivamente por cadastrar usuários e autenticar login. A API principal (porta 8021) atua como proxy para este serviço.

- **Arquitetura:** MVC
- **Tecnologias:** TypeScript, Express, BCrypt, JWT, Knex, Zod

---

## Estrutura de pastas

```
apps/auth/src/
├── controllers/
│   ├── RegisterController.ts
│   └── LoginController.ts
├── models/
│   └── UserModel.ts
├── database/
│   └── knex.ts
├── middlewares/
│   └── validateBody.ts
├── routes/
│   └── index.ts
└── main.ts
```

---

## Endpoints

| Método | Rota | Descrição |
|--------|------|-----------|
| POST | /register | Cadastrar novo usuário |
| POST | /login | Autenticar usuário |

---

## models/UserModel.ts

```typescript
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
      'id', 'username', 'email', 'country', 'avatar_url', 'locale', 'created_at'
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
```

---

## controllers/RegisterController.ts

```typescript
import { Request, Response } from 'express'
import bcrypt from 'bcrypt'
import jwt from 'jsonwebtoken'
import { UserModel } from '../models/UserModel'

export class RegisterController {
  async handle(req: Request, res: Response): Promise<Response> {
    const { username, email, password, country, avatar_url, locale } = req.body

    const emailInUse = await UserModel.emailExists(email)
    if (emailInUse) {
      return res.status(409).json({ success: false, message: 'Email já cadastrado' })
    }

    const usernameInUse = await UserModel.usernameExists(username)
    if (usernameInUse) {
      return res.status(409).json({ success: false, message: 'Nome de usuário já está em uso' })
    }

    const rounds = parseInt(process.env.BCRYPT_ROUNDS || '10')
    const password_hash = await bcrypt.hash(password, rounds)

    const user = await UserModel.create({
      username,
      email,
      password_hash,
      country,
      avatar_url,
      locale: locale || 'pt-BR',
    })

    const access_token = jwt.sign(
      { id: user.id, email: user.email },
      process.env.JWT_SECRET!,
      { expiresIn: process.env.JWT_EXPIRES_IN || '15m' }
    )

    const refresh_token = jwt.sign(
      { id: user.id },
      process.env.JWT_REFRESH_SECRET!,
      { expiresIn: process.env.JWT_REFRESH_EXPIRES_IN || '7d' }
    )

    return res.status(201).json({
      success: true,
      access_token,
      refresh_token,
      user: {
        id: user.id,
        username: user.username,
        email: user.email,
        locale: user.locale,
      },
    })
  }
}
```

---

## controllers/LoginController.ts

```typescript
import { Request, Response } from 'express'
import bcrypt from 'bcrypt'
import jwt from 'jsonwebtoken'
import { UserModel } from '../models/UserModel'

export class LoginController {
  async handle(req: Request, res: Response): Promise<Response> {
    const { email, password } = req.body

    const user = await UserModel.findByEmail(email)
    if (!user) {
      return res.status(401).json({ success: false, message: 'Credenciais inválidas' })
    }

    const passwordMatch = await bcrypt.compare(password, user.password_hash)
    if (!passwordMatch) {
      return res.status(401).json({ success: false, message: 'Credenciais inválidas' })
    }

    const access_token = jwt.sign(
      { id: user.id, email: user.email },
      process.env.JWT_SECRET!,
      { expiresIn: process.env.JWT_EXPIRES_IN || '15m' }
    )

    const refresh_token = jwt.sign(
      { id: user.id },
      process.env.JWT_REFRESH_SECRET!,
      { expiresIn: process.env.JWT_REFRESH_EXPIRES_IN || '7d' }
    )

    return res.status(200).json({
      success: true,
      access_token,
      refresh_token,
      user: {
        id: user.id,
        username: user.username,
        email: user.email,
        avatar_url: user.avatar_url,
        locale: user.locale,
      },
    })
  }
}
```

---

## middlewares/validateBody.ts

Validação com Zod para os dois endpoints:

```typescript
import { Request, Response, NextFunction } from 'express'
import { z, ZodSchema } from 'zod'

export const registerSchema = z.object({
  username: z.string().min(3).max(50),
  email: z.string().email(),
  password: z.string().min(8),
  password_confirmation: z.string().min(8),
  country: z.string().min(1),
  avatar_url: z.string().url().optional(),
  locale: z.enum(['pt-BR', 'en-US']).optional(),
}).refine((data) => data.password === data.password_confirmation, {
  message: 'As senhas não coincidem',
  path: ['password_confirmation'],
})

export const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
})

export function validateBody(schema: ZodSchema) {
  return (req: Request, res: Response, next: NextFunction) => {
    const result = schema.safeParse(req.body)
    if (!result.success) {
      return res.status(400).json({
        success: false,
        message: 'Dados inválidos',
        errors: result.error.flatten().fieldErrors,
      })
    }
    req.body = result.data
    next()
  }
}
```

---

## routes/index.ts

```typescript
import { Router } from 'express'
import rateLimit from 'express-rate-limit'
import { RegisterController } from '../controllers/RegisterController'
import { LoginController } from '../controllers/LoginController'
import { validateBody, registerSchema, loginSchema } from '../middlewares/validateBody'

const router = Router()

const authLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 10,
  message: { success: false, message: 'Muitas tentativas. Tente novamente em 1 minuto.' },
})

const registerController = new RegisterController()
const loginController = new LoginController()

router.post('/register', authLimiter, validateBody(registerSchema), (req, res) => registerController.handle(req, res))
router.post('/login', authLimiter, validateBody(loginSchema), (req, res) => loginController.handle(req, res))

export default router
```

---

## main.ts

```typescript
import 'dotenv/config'
import express from 'express'
import cors from 'cors'
import router from './routes'

const app = express()
const PORT = process.env.PORT || 8000

app.use(cors())
app.use(express.json())
app.use(router)

app.listen(PORT, () => {
  console.log(`Auth service running on port ${PORT}`)
})
```

---

## Payloads de resposta

### Cadastro bem-sucedido (201)
```json
{
  "success": true,
  "access_token": "JWT",
  "refresh_token": "JWT",
  "user": { "id": 1, "username": "string", "email": "string", "locale": "pt-BR" }
}
```

### Login bem-sucedido (200)
```json
{
  "success": true,
  "access_token": "JWT",
  "refresh_token": "JWT",
  "user": { "id": 1, "username": "string", "email": "string", "avatar_url": null, "locale": "pt-BR" }
}
```

### Erro (400 / 401 / 409)
```json
{
  "success": false,
  "message": "Descrição do erro"
}
```

---

## Checklist desta fase

- [x] Configurar Express + TypeScript em `apps/auth`
- [x] Instalar dependências: `express`, `bcrypt`, `jsonwebtoken`, `zod`, `cors`, `dotenv`, `express-rate-limit`
- [x] Criar `database/knex.ts`
- [x] Criar `models/UserModel.ts`
- [x] Criar `controllers/RegisterController.ts`
- [x] Criar `controllers/LoginController.ts`
- [x] Criar `middlewares/validateBody.ts` com schemas Zod
- [x] Criar `routes/index.ts` com rate limiting (10 req/min)
- [x] Criar `main.ts`
- [x] Criar `.env` com base no `.env.example`
- [x] Testar `POST /register` → deve retornar tokens + user
- [x] Testar `POST /login` → deve retornar tokens + user
- [x] Testar rate limit → 11ª requisição deve retornar 429

> Ao concluir esta fase, o serviço de Auth deve estar rodando na porta 8000 e respondendo corretamente aos dois endpoints.
