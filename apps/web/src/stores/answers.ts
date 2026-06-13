import { defineStore } from 'pinia'
import { ref } from 'vue'
import api from '../plugins/axios'

export interface Answer {
  id: string
  game_id: string
  user_id: number
  content: string
  status: string
  reviewer_note: string | null
  submitted_at: string
  reviewed_at: string | null
  game?: { 
    title: string; 
    objective: string; 
    theme: string;
    problem?: string;
    creator?: { username: string; avatar_url: string | null }
  }
  user?: { username: string; avatar_url: string | null }
}

export const useAnswersStore = defineStore('answers', () => {
  const inProgress = ref<Answer[]>([])
  const completed = ref<Answer[]>([])
  const toReview = ref<Answer[]>([])
  const loading = ref(false)

  async function fetchInProgress() {
    loading.value = true
    try {
      const { data } = await api.get('/answers/mine/in-progress')
      inProgress.value = data.data
    } finally {
      loading.value = false
    }
  }

  async function fetchCompleted() {
    loading.value = true
    try {
      const { data } = await api.get('/answers/mine/completed')
      completed.value = data.data
    } finally {
      loading.value = false
    }
  }

  async function fetchToReview() {
    loading.value = true
    try {
      const { data } = await api.get('/answers/to-review')
      toReview.value = data.data
    } finally {
      loading.value = false
    }
  }

  async function submit(gameId: string, content: string) {
    const { data } = await api.post(`/games/${gameId}/answers`, { content })
    return data.answer
  }

  async function review(answerId: string, status: 'correct' | 'incorrect', reviewerNote?: string) {
    const { data } = await api.patch(`/answers/${answerId}/review`, { status, reviewer_note: reviewerNote })
    return data.answer
  }

  return { inProgress, completed, toReview, loading, fetchInProgress, fetchCompleted, fetchToReview, submit, review }
})
