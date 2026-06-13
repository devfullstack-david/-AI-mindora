export interface Answer {
  id: string
  game_id: string
  user_id: number
  content: string
  status: string
  reviewer_note: string | null
  submitted_at: Date
  reviewed_at: Date | null
}
