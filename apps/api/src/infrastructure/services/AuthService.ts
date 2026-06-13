import axios from 'axios'
import jwt from 'jsonwebtoken'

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
      { expiresIn: '15m' } as jwt.SignOptions,
    )
    return { access_token }
  }
}
