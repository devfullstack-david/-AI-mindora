<template>
  <div>
    <v-btn variant="text" prepend-icon="mdi-arrow-left" class="mb-4" @click="router.back()">
      {{ t('common.back') }}
    </v-btn>

    <v-progress-linear v-if="loading" indeterminate color="primary" class="mb-4" />

    <template v-if="game">
      <v-row>
        <v-col cols="12" md="8">
          <v-card rounded="lg" class="mb-4">
            <v-img v-if="game.cover_image_url" :src="game.cover_image_url" height="240" cover />
            <v-card-title class="text-h5 font-weight-bold">{{ game.title }}</v-card-title>
            <v-card-subtitle>{{ game.objective }}</v-card-subtitle>
            <v-card-text>
              <div class="d-flex align-center ga-3 mb-4">
                <v-avatar size="28" color="primary">
                  <v-icon icon="mdi-account" size="16" />
                </v-avatar>
                <span class="text-body-2">{{ t('games.card.createdBy') }}: {{ game.creator?.username || game.created_by }}</span>
                <v-chip :color="themeColor" size="small" variant="flat">{{ game.theme }}</v-chip>
                <span class="text-caption text-medium-emphasis">{{ formatDate(game.created_at, locale) }}</span>
              </div>

              <h3 class="text-h6 mb-2">{{ t('games.solve.problemTitle') }}</h3>
              <div class="rich-content pa-4 rounded-lg mb-4" v-html="game.problem" />

              <template v-if="game.clues && game.clues.length > 0">
                <h3 class="text-h6 mb-2">{{ t('games.solve.cluesTitle') }}</h3>
                <v-list density="compact" class="mb-4">
                  <v-list-item v-for="(clue, idx) in game.clues" :key="clue.id" prepend-icon="mdi-lightbulb-outline">
                    <strong>{{ t('games.solve.clue') }} {{ idx + 1 }}:</strong> {{ clue.content }}
                  </v-list-item>
                </v-list>
              </template>
            </v-card-text>
          </v-card>
        </v-col>

        <v-col cols="12" md="4">
          <v-card rounded="lg">
            <v-card-title>{{ t('games.solve.answerTitle') }}</v-card-title>
            <v-card-text>
              <v-alert v-if="isOwnGame" type="warning" variant="tonal" class="mb-4">
                {{ t('games.solve.ownGameError') }}
              </v-alert>
              <v-alert v-else-if="alreadyAnswered" type="info" variant="tonal" class="mb-4">
                {{ t('games.solve.alreadyAnswered') }}
              </v-alert>
              <template v-else>
                <RichTextEditor v-model="answerContent" :placeholder="t('games.solve.answerTitle')" :rows="6" />
                <BaseButton
                  :label="t('games.solve.submitButton')"
                  variant="primary"
                  :loading="submitting"
                  :disabled="!answerContent.trim() || submitting"
                  class="w-100 mt-2"
                  @click="handleSubmit"
                />
              </template>
            </v-card-text>
          </v-card>
        </v-col>
      </v-row>
    </template>

    <NotificationToast v-model="showSuccess" :message="t('games.solve.successMessage')" color="success" />
    <NotificationToast v-model="showError" :message="errorMessage" color="error" />
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useI18n } from 'vue-i18n'
import { useGamesStore } from '../stores/games'
import { useAnswersStore } from '../stores/answers'
import { useAuthStore } from '../stores/auth'
import { formatDate } from '@mindora/utils'
import RichTextEditor from '../components/molecules/RichTextEditor.vue'
import BaseButton from '../components/atoms/BaseButton.vue'
import NotificationToast from '../components/molecules/NotificationToast.vue'

const { t, locale } = useI18n()
const route = useRoute()
const router = useRouter()
const gamesStore = useGamesStore()
const answersStore = useAnswersStore()
const authStore = useAuthStore()

const loading = ref(true)
const answerContent = ref('')
const submitting = ref(false)
const alreadyAnswered = ref(false)
const showSuccess = ref(false)
const showError = ref(false)
const errorMessage = ref('')

const game = computed(() => gamesStore.currentGame)
const isOwnGame = computed(() => game.value?.created_by === authStore.user?.id)

const themeColor = computed(() => {
  const colors: Record<string, string> = {
    'Matemática': '#1976D2', 'Math': '#1976D2',
    'Raciocínio Lógico': '#7B1FA2', 'Logical Reasoning': '#7B1FA2',
    'Humanas': '#F57C00', 'Humanities': '#F57C00',
    'Ciências': '#388E3C', 'Sciences': '#388E3C',
    'Linguagens': '#C62828', 'Languages': '#C62828',
  }
  return colors[game.value?.theme || ''] || '#026799'
})

async function handleSubmit() {
  submitting.value = true
  try {
    await answersStore.submit(route.params.id as string, answerContent.value)
    showSuccess.value = true
    setTimeout(() => router.push('/games/in-progress'), 1500)
  } catch (err: any) {
    if (err.response?.data?.message?.includes('já respondeu')) {
      alreadyAnswered.value = true
    } else {
      errorMessage.value = err.response?.data?.message || t('errors.generic')
      showError.value = true
    }
  } finally {
    submitting.value = false
  }
}

onMounted(async () => {
  try {
    await gamesStore.fetchById(route.params.id as string)
  } finally {
    loading.value = false
  }
})
</script>

<style scoped>
.rich-content {
  background: #242424;
  border: 1px solid #333;
}
</style>
