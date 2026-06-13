import { defineStore } from 'pinia'
import { ref } from 'vue'
import api from '../plugins/axios'

export interface Game {
  id: string
  title: string
  objective: string
  cover_image_url: string | null
  theme: string
  problem: string
  status: string
  created_by: number
  created_at: string
  updated_at: string
  answers_count?: number
  clues?: { id: string; order: number; content: string }[]
  creator?: { username: string; avatar_url: string | null }
}

export const useGamesStore = defineStore('games', () => {
  const games = ref<Game[]>([])
  const myGames = ref<Game[]>([])
  const currentGame = ref<Game | null>(null)
  const total = ref(0)
  const loading = ref(false)

  async function fetchAll(page = 1, limit = 12) {
    loading.value = true
    try {
      const { data } = await api.get('/games', { params: { page, limit } })
      games.value = data.data
      total.value = data.total
    } finally {
      loading.value = false
    }
  }

  async function fetchMine() {
    loading.value = true
    try {
      const { data } = await api.get('/games/mine')
      myGames.value = data.data
    } finally {
      loading.value = false
    }
  }

  async function fetchById(id: string) {
    loading.value = true
    try {
      const { data } = await api.get(`/games/${id}`)
      currentGame.value = data.game
    } finally {
      loading.value = false
    }
  }

  async function create(payload: Partial<Game> & { clues?: string[] }) {
    const { data } = await api.post('/games', payload)
    return data.game
  }

  async function remove(id: string) {
    await api.delete(`/games/${id}`)
    myGames.value = myGames.value.filter(g => g.id !== id)
  }

  return { games, myGames, currentGame, total, loading, fetchAll, fetchMine, fetchById, create, remove }
})
