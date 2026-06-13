export type Theme = 'math' | 'logic' | 'humanities' | 'science' | 'languages' | 'others'
export type StatusGame = 'published' | 'draft'
export type StatusAnswer = 'pending' | 'correct' | 'incorrect'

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
  theme: Theme
  problem: string
  status: StatusGame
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
  status: StatusAnswer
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
