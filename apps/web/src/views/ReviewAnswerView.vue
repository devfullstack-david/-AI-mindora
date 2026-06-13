<template>
  <div>
    <div class="d-flex align-center mb-6">
      <v-btn variant="text" prepend-icon="mdi-arrow-left" class="mr-4" @click="router.back()">
        {{ t('common.back') }}
      </v-btn>
      <h1 class="text-h5 font-weight-bold">{{ t('answers.review.title') }}</h1>
    </div>

    <v-progress-linear v-if="loading" indeterminate color="primary" class="mb-4" />

    <v-row v-if="answer">
      <v-col cols="12" md="7">
        <v-card class="pa-6" rounded="lg" elevation="2">
          <h2 class="text-h6 mb-2">{{ t('answers.review.gameInfo') }}</h2>
          <p class="text-subtitle-1 font-weight-bold">{{ answer.game?.title }}</p>
          <p class="text-body-2 text-medium-emphasis mb-4">{{ answer.game?.objective }}</p>
          <v-chip size="small" class="mb-4">{{ answer.game?.theme }}</v-chip>
          
          <h3 class="text-subtitle-1 mb-2">{{ t('games.solve.problemTitle') }}</h3>
          <div class="rich-content pa-4 rounded-lg" v-html="answer.game?.problem" />
        </v-card>
      </v-col>
      <v-col cols="12" md="5">
        <v-card class="pa-6" rounded="lg" elevation="2">
          <h2 class="text-h6 mb-4">{{ t('answers.review.answerLabel') }}</h2>
          <div class="d-flex align-center ga-3 mb-4">
            <v-avatar size="32" color="primary">
              <v-img v-if="answer.user?.avatar_url" :src="getAvatarUrl(answer.user.avatar_url)" />
              <v-icon v-else icon="mdi-account" size="18" />
            </v-avatar>
            <span class="text-subtitle-2">{{ answer.user?.username }}</span>
          </div>
          
          <div class="rich-content pa-4 rounded-lg mb-6" v-html="answer.content" />

          <BaseTextarea v-model="reviewerNote" :label="t('answers.review.noteLabel')" :placeholder="t('answers.review.notePlaceholder')" :rows="4" />

          <div class="d-flex ga-3 mt-4">
            <BaseButton :label="t('answers.review.correctButton')" variant="primary" class="flex-grow-1" :loading="reviewing" @click="submitReview('correct')" />
            <BaseButton :label="t('answers.review.incorrectButton')" variant="danger" class="flex-grow-1" :loading="reviewing" @click="submitReview('incorrect')" />
          </div>
        </v-card>
      </v-col>
    </v-row>

    <NotificationToast v-model="showSuccess" :message="t('answers.review.successMessage')" color="success" />
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useI18n } from 'vue-i18n'
import { useAnswersStore } from '../stores/answers'
import api from '../plugins/axios'
import BaseTextarea from '../components/atoms/BaseTextarea.vue'
import BaseButton from '../components/atoms/BaseButton.vue'
import { getAvatarUrl } from '../utils/avatar'
import NotificationToast from '../components/molecules/NotificationToast.vue'

const { t } = useI18n()
const router = useRouter()
const route = useRoute()
const answersStore = useAnswersStore()

const loading = ref(true)
const reviewing = ref(false)
const answer = ref<any>(null)
const reviewerNote = ref('')
const showSuccess = ref(false)

async function submitReview(status: 'correct' | 'incorrect') {
  reviewing.value = true
  try {
    await answersStore.review(answer.value.id, status, reviewerNote.value)
    showSuccess.value = true
    setTimeout(() => router.push('/my-games/pending-review'), 1500)
  } catch (err) {
    console.error(err)
  } finally {
    reviewing.value = false
  }
}

onMounted(async () => {
  try {
    const { data } = await api.get(`/answers/${route.params.answerId}`)
    answer.value = data.answer
  } finally {
    loading.value = false
  }
})
</script>

<style scoped>
.rich-content {
  background: rgba(255, 255, 255, 0.03);
  border: 1px solid rgba(255, 255, 255, 0.08);
  min-height: 100px;
}

/* Base styles for rich content rendering */
:deep(.rich-content) {
  font-size: 14px;
  line-height: 1.6;
}
:deep(.rich-content p) { margin-bottom: 8px; }
:deep(.rich-content h2) { font-size: 1.3em; margin: 16px 0 8px; }
:deep(.rich-content h3) { font-size: 1.1em; margin: 12px 0 6px; }
:deep(.rich-content ul), :deep(.rich-content ol) { padding-left: 20px; margin: 8px 0; }
:deep(.rich-content blockquote) {
  border-left: 3px solid rgb(var(--v-theme-primary));
  padding-left: 12px;
  margin: 12px 0;
  opacity: 0.8;
}
:deep(.rich-content code) {
  background: rgba(255,255,255,0.08);
  padding: 2px 4px;
  border-radius: 4px;
  font-family: monospace;
}
</style>
