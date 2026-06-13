import { Response, NextFunction } from 'express'
import { AuthRequest } from '../middlewares/authMiddleware'
import { KnexGameRepository } from '../../database/repositories/KnexGameRepository'
import { KnexClueRepository } from '../../database/repositories/KnexClueRepository'
import { CreateGameUseCase } from '../../../application/use-cases/games/CreateGameUseCase'
import { DeleteGameUseCase } from '../../../application/use-cases/games/DeleteGameUseCase'
import { GetAllGamesUseCase } from '../../../application/use-cases/games/GetAllGamesUseCase'
import { GetMyGamesUseCase } from '../../../application/use-cases/games/GetMyGamesUseCase'

const gameRepository = new KnexGameRepository()
const clueRepository = new KnexClueRepository()

const createGameUseCase = new CreateGameUseCase(gameRepository, clueRepository)
const deleteGameUseCase = new DeleteGameUseCase(gameRepository)
const getAllGamesUseCase = new GetAllGamesUseCase(gameRepository)
const getMyGamesUseCase = new GetMyGamesUseCase(gameRepository)

export class GameController {
  async getAll(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const page = parseInt(req.query.page as string) || 1
      const limit = parseInt(req.query.limit as string) || 12
      const result = await getAllGamesUseCase.execute(page, limit, req.userId)
      return res.json({ success: true, ...result })
    } catch (error) {
      next(error)
    }
  }

  async getMine(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const games = await getMyGamesUseCase.execute(req.userId!)
      return res.json({ success: true, data: games })
    } catch (error) {
      next(error)
    }
  }

  async getById(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const game = await gameRepository.findById(req.params.id)
      if (!game) {
        return res.status(404).json({ success: false, message: 'Jogo não encontrado' })
      }
      const clues = await clueRepository.findByGameId(game.id)
      return res.json({ success: true, game: { ...game, clues } })
    } catch (error) {
      next(error)
    }
  }

  async create(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const game = await createGameUseCase.execute(req.body, req.userId!)
      return res.status(201).json({ success: true, game })
    } catch (error) {
      next(error)
    }
  }

  async update(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const existing = await gameRepository.findById(req.params.id)
      if (!existing) {
        return res.status(404).json({ success: false, message: 'Jogo não encontrado' })
      }
      if (existing.created_by !== req.userId) {
        return res.status(403).json({ success: false, message: 'Você não tem permissão para editar este jogo' })
      }
      const { title, objective, cover_image_url, theme, problem, status } = req.body
      const game = await gameRepository.update(req.params.id, {
        ...(title && { title }),
        ...(objective && { objective }),
        ...(cover_image_url !== undefined && { cover_image_url }),
        ...(theme && { theme }),
        ...(problem && { problem }),
        ...(status && { status }),
      })
      return res.json({ success: true, game })
    } catch (error) {
      next(error)
    }
  }

  async delete(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      await deleteGameUseCase.execute(req.params.id, req.userId!)
      return res.status(204).send()
    } catch (error) {
      next(error)
    }
  }
}
