export interface Game {
  id: string
  title: string
  objective: string
  cover_image_url: string | null
  theme: string
  problem: string
  status: string
  created_by: number
  created_at: Date
  updated_at: Date
  answers_count?: number
  creator?: {
    username: string
    avatar_url: string | null
  }
}
