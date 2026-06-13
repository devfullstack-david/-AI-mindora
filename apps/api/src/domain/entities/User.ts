export interface User {
  id: number
  username: string
  email: string
  password_hash: string
  country: string
  avatar_url: string | null
  locale: string
  created_at: Date
  updated_at: Date
}
