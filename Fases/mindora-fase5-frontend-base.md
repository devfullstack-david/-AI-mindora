# Mindora — Fase 5: Frontend Base

> Pré-requisito: Fase 1 concluída. API rodando na porta 8021.

---

## Contexto

Configurar a base completa do frontend Vue 3 antes de construir as views. Esta fase cobre: Vuetify (tema dark), Vue Router, Pinia, Axios com interceptors, vue-i18n e os componentes atômicos reutilizáveis.

- **Tecnologias:** Vue 3, TypeScript, Vite, Vuetify, Pinia, Axios, vue-i18n
- **Porta:** 5173

---

## Design Tokens

```
Tema:           Dark
Cor principal:  #026799
Cor secundária: #242424
Background:     #121212
Border radius:  8px (inputs), 12px (cards)
```

---

## Estrutura de pastas

```
apps/web/src/
├── components/
│   ├── atoms/
│   │   ├── BaseTextInput.vue
│   │   ├── BaseTextarea.vue
│   │   ├── BaseButton.vue
│   │   ├── BaseSelect.vue
│   │   ├── BaseCard.vue
│   │   ├── BaseTable.vue
│   │   ├── BaseAvatar.vue
│   │   ├── BaseBadge.vue
│   │   ├── BaseDialog.vue
│   │   └── LocaleSwitcher.vue
│   └── molecules/
│       ├── GameCard.vue
│       ├── GameCardGrid.vue
│       ├── RichTextEditor.vue
│       ├── ClueForm.vue
│       ├── SidebarItem.vue
│       ├── EmptyState.vue
│       └── NotificationToast.vue
├── i18n/
│   ├── index.ts
│   └── locales/
│       ├── pt-BR.ts
│       └── en-US.ts
├── plugins/
│   ├── vuetify.ts
│   └── axios.ts
├── router/
│   └── index.ts
├── stores/
│   ├── auth.ts
│   ├── games.ts
│   ├── answers.ts
│   └── locale.ts
├── views/        → (implementado na Fase 6)
├── layouts/
│   └── AppLayout.vue
└── main.ts
```

---

## plugins/vuetify.ts

```typescript
import { createVuetify } from 'vuetify'
import * as components from 'vuetify/components'
import * as directives from 'vuetify/directives'
import 'vuetify/styles'

export const vuetify = createVuetify({
  components,
  directives,
  theme: {
    defaultTheme: 'dark',
    themes: {
      dark: {
        dark: true,
        colors: {
          primary: '#026799',
          secondary: '#242424',
          background: '#121212',
          surface: '#1e1e1e',
          error: '#CF6679',
          success: '#4CAF50',
          warning: '#FB8C00',
        },
      },
    },
  },
})
```

---

## plugins/axios.ts

```typescript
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
  }
)

export default api
```

---

## router/index.ts

```typescript
import { createRouter, createWebHistory } from 'vue-router'
import { useAuthStore } from '../stores/auth'

const routes = [
  { path: '/login', component: () => import('../views/LoginView.vue'), meta: { public: true } },
  { path: '/register', component: () => import('../views/RegisterView.vue'), meta: { public: true } },
  { path: '/', redirect: '/games' },
  { path: '/games', component: () => import('../views/AllGamesView.vue') },
  { path: '/games/:id/solve', component: () => import('../views/SolveGameView.vue') },
  { path: '/games/in-progress', component: () => import('../views/InProgressView.vue') },
  { path: '/games/completed', component: () => import('../views/CompletedGamesView.vue') },
  { path: '/my-games', component: () => import('../views/MyGamesView.vue') },
  { path: '/my-games/create', component: () => import('../views/CreateGameView.vue') },
  { path: '/my-games/:id/preview', component: () => import('../views/GamePreviewView.vue') },
  { path: '/my-games/pending-review', component: () => import('../views/PendingReviewView.vue') },
  { path: '/my-games/pending-review/:answerId', component: () => import('../views/ReviewAnswerView.vue') },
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
```

---

## stores/auth.ts

```typescript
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
```

---

## stores/locale.ts

```typescript
import { defineStore } from 'pinia'
import { useI18n } from 'vue-i18n'

export const useLocaleStore = defineStore('locale', () => {
  const { locale } = useI18n()

  function setLocale(newLocale: 'pt-BR' | 'en-US') {
    locale.value = newLocale
    localStorage.setItem('locale', newLocale)
  }

  function initLocale(userLocale?: string) {
    const saved = localStorage.getItem('locale')
    const target = userLocale || saved || 'pt-BR'
    setLocale(target as 'pt-BR' | 'en-US')
  }

  return { locale, setLocale, initLocale }
})
```

---

## i18n/index.ts

```typescript
import { createI18n } from 'vue-i18n'
import ptBR from './locales/pt-BR'
import enUS from './locales/en-US'

export const i18n = createI18n({
  legacy: false,
  locale: localStorage.getItem('locale') || import.meta.env.VITE_DEFAULT_LOCALE || 'pt-BR',
  fallbackLocale: 'pt-BR',
  messages: { 'pt-BR': ptBR, 'en-US': enUS },
})
```

---

## i18n/locales/pt-BR.ts e en-US.ts

Criar os dois arquivos com as seguintes chaves (pt-BR em português, en-US em inglês):

```
common: save, cancel, delete, edit, back, loading, confirm, yes, no, search, noResults
auth.login: title, emailLabel, passwordLabel, submitButton, noAccount, registerLink, invalidCredentials
auth.register: title, usernameLabel, emailLabel, passwordLabel, confirmPasswordLabel, countryLabel, avatarLabel, lgpdCheckbox, lgpdLink, submitButton, hasAccount, loginLink, emailTaken, passwordMismatch
sidebar: games, allGames, inProgress, completed, myGames, createGame, myCreatedGames, pendingReview, settings, profile
games.allGames: title, solveButton, emptyState
games.create: title, titleLabel, objectiveLabel, coverImageLabel, themeLabel, problemLabel, cluesLabel, addClueButton, previewButton, publishButton, successMessage
games.card: createdBy, createdAt, theme
games.themes: math, logicalReasoning, humanities, sciences, languages, others
games.solve: problemTitle, cluesTitle, clue, answerTitle, submitButton, alreadyAnswered, ownGameError, successMessage
games.myGames: title, deleteButton, deleteConfirm, emptyState
games.inProgress: title, emptyState
games.completed: title, viewFeedbackButton, correct, incorrect, emptyState
answers.pendingReview: title, gameTitle, objective, theme, answeredBy, answeredAt, reviewButton, emptyState
answers.review: title, gameInfo, answerLabel, noteLabel, notePlaceholder, correctButton, incorrectButton, successMessage
profile: title, usernameLabel, emailLabel, countryLabel, avatarLabel, changeAvatarButton, localeLabel, saveButton, successMessage
errors: generic, network, unauthorized, notFound, serverError
```

---

## Componentes Atômicos

### BaseButton.vue
- Props: `label: string`, `variant: 'primary' | 'secondary' | 'danger'`, `loading: boolean`, `disabled: boolean`
- Mapear variant para cores Vuetify: primary → color="primary", danger → color="error"
- Mostrar `v-progress-circular` quando loading=true

### BaseTextInput.vue
- Props: `label`, `modelValue`, `type`, `error`, `placeholder`, `required`
- Emite: `update:modelValue`
- Usar `v-text-field` do Vuetify com `variant="outlined"` e `density="comfortable"`

### BaseSelect.vue
- Props: `label`, `modelValue`, `items`, `error`
- Usar `v-select` do Vuetify

### BaseTable.vue
- Props: `headers: { key: string; title: string }[]`, `items: object[]`, `loading: boolean`
- Usar `v-data-table` do Vuetify

### BaseDialog.vue
- Props: `modelValue: boolean`, `title: string`, `width: string | number`
- Slot padrão para conteúdo, slot `actions` para botões
- Usar `v-dialog` do Vuetify

### LocaleSwitcher.vue
- Dois botões "PT" e "EN"
- Botão ativo tem cor `#026799`
- Ao clicar, chama `useLocaleStore().setLocale()`
- Se usuário autenticado, também faz `PUT /users/me` com o novo locale

### GameCard.vue
Props: `game: Game & { creator: { username, avatar_url } }`, `showDelete?: boolean`

Campos obrigatórios no card:
- Imagem (`cover_image_url` ou placeholder cinza)
- Título
- Objetivo (truncado em 2 linhas com `line-clamp: 2`)
- Avatar + username do criador
- Data formatada com `formatDate(game.created_at, locale)`
- Badge com o tema (cor baseada no tema)
- Slot `actions`

### EmptyState.vue
- Props: `message: string`, `icon?: string`
- Exibir ícone centralizado + mensagem em tom muted

---

## layouts/AppLayout.vue

Layout principal com:
- **Sidebar colapsável** com os grupos e itens abaixo, todos usando `t()` para os textos
- **Header** com logo "Mindora", avatar do usuário e `LocaleSwitcher`
- **Slot de conteúdo** principal

```
Sidebar:
  Jogos
    └── Ver todos os jogos    → /games
    └── Jogos em progresso    → /games/in-progress
    └── Jogos completados     → /games/completed
  Meus Jogos
    └── Criar jogo            → /my-games/create
    └── Jogos criados por mim → /my-games
    └── Pendente de aprovação → /my-games/pending-review
  Configurações
    └── Meu perfil            → /profile
```

---

## main.ts

```typescript
import { createApp } from 'vue'
import { createPinia } from 'pinia'
import App from './App.vue'
import router from './router'
import { vuetify } from './plugins/vuetify'
import { i18n } from './i18n'

const app = createApp(App)

app.use(createPinia())
app.use(router)
app.use(vuetify)
app.use(i18n)

app.mount('#app')
```

---

## Checklist desta fase

- [x] Configurar Vue 3 + Vite + TypeScript
- [x] Instalar e configurar Vuetify (tema dark, cor primária #026799)
- [x] Criar `plugins/axios.ts` com interceptors de auth e refresh
- [x] Criar `router/index.ts` com navigation guard
- [x] Criar `stores/auth.ts`
- [x] Criar `stores/locale.ts`
- [x] Criar `stores/games.ts` (estrutura base com estado e actions)
- [x] Criar `stores/answers.ts` (estrutura base com estado e actions)
- [x] Instalar e configurar `vue-i18n`
- [x] Criar `i18n/locales/pt-BR.ts` com todas as chaves traduzidas
- [x] Criar `i18n/locales/en-US.ts` com todas as chaves traduzidas
- [x] Criar todos os átomos: BaseTextInput, BaseTextarea, BaseButton, BaseSelect, BaseCard, BaseTable, BaseAvatar, BaseBadge, BaseDialog, LocaleSwitcher
- [x] Criar moléculas: GameCard, GameCardGrid, EmptyState, NotificationToast, SidebarItem
- [x] Criar `layouts/AppLayout.vue` com sidebar colapsável
- [x] Criar `main.ts`
- [x] Validar que o app sobe na porta 5173 sem erros

> Ao concluir esta fase, o frontend deve inicializar, o roteamento deve funcionar e os componentes base devem estar prontos para uso nas views.
