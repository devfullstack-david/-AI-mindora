import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import api from '../plugins/axios'
import { useLocaleStore } from './locale'

export const useAuthStore = defineStore('auth', () => {
  const user = ref(JSON.parse(localStorage.getItem('user') || 'null'))
  const access_token = ref(localStorage.getItem('access_token') || '')
  const refresh_token = ref(localStorage.getItem('refresh_token') || '')

  const isAuthenticated = computed(() => !!access_token.value)

  async function login(email: string, password: string) {
    const { data } = await api.post('/auth/login', { email, password })
    setSession(data)
  }

  async function register(payload: object) {
    const { data } = await api.post('/auth/register', payload)
    setSession(data)
  }

  async function refresh() {
    const { data } = await api.post('/auth/refresh', { refresh_token: refresh_token.value })
    access_token.value = data.access_token
    localStorage.setItem('access_token', data.access_token)
  }

  function setSession(data: any) {
    user.value = data.user
    access_token.value = data.access_token
    refresh_token.value = data.refresh_token
    localStorage.setItem('user', JSON.stringify(data.user))
    localStorage.setItem('access_token', data.access_token)
    localStorage.setItem('refresh_token', data.refresh_token)
    const localeStore = useLocaleStore()
    localeStore.initLocale(data.user.locale)
  }

  function logout() {
    user.value = null
    access_token.value = ''
    refresh_token.value = ''
    localStorage.removeItem('user')
    localStorage.removeItem('access_token')
    localStorage.removeItem('refresh_token')
  }

  return { user, access_token, refresh_token, isAuthenticated, login, register, refresh, logout }
})
