import { createRouter, createWebHistory } from 'vue-router'
import { useAuthStore } from '../stores/auth'

const routes = [
  { path: '/login', component: () => import('../views/LoginView.vue'), meta: { public: true } },
  { path: '/register', component: () => import('../views/RegisterView.vue'), meta: { public: true } },
  { path: '/', redirect: '/games' },
  { path: '/games', component: () => import('../views/AllGamesView.vue') },
  { path: '/games/in-progress', component: () => import('../views/InProgressView.vue') },
  { path: '/games/completed', component: () => import('../views/CompletedGamesView.vue') },
  { path: '/games/:id/solve', component: () => import('../views/SolveGameView.vue') },
  { path: '/my-games', component: () => import('../views/MyGamesView.vue') },
  { path: '/my-games/create', component: () => import('../views/CreateGameView.vue') },
  { path: '/my-games/pending-review', component: () => import('../views/PendingReviewView.vue') },
  { path: '/my-games/pending-review/:answerId', component: () => import('../views/ReviewAnswerView.vue') },
  { path: '/my-games/:id/preview', component: () => import('../views/GamePreviewView.vue') },
  { path: '/profile', component: () => import('../views/ProfileView.vue') },
]

const router = createRouter({
  history: createWebHistory(),
  routes,
})

router.beforeEach((to) => {
  const auth = useAuthStore()
  if (!to.meta.public && !auth.isAuthenticated) {
    return '/login'
  }
  if (to.meta.public && auth.isAuthenticated) {
    return '/games'
  }
})

export default router
