import axios from 'axios'
import { useAuthStore } from '../stores/auth'
import router from '../router'

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
})

api.interceptors.request.use((config) => {
  const auth = useAuthStore()
  if (auth.access_token) {
    config.headers.Authorization = `Bearer ${auth.access_token}`
  }
  return config
})

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const auth = useAuthStore()
    const originalRequest = error.config

    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true
      try {
        await auth.refresh()
        originalRequest.headers.Authorization = `Bearer ${auth.access_token}`
        return api(originalRequest)
      } catch {
        auth.logout()
        router.push('/login')
      }
    }
    return Promise.reject(error)
  },
)

export default api
