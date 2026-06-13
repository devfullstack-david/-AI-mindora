<template>
  <div class="view-container">
    <div class="view-header mb-8">
      <div class="d-flex align-center ga-3">
        <div class="view-header__icon">
          <v-icon icon="mdi-check-circle-outline" size="24" color="white" />
        </div>
        <div>
          <h1 class="text-h4 font-weight-black game-title">{{ t('games.completed.title') }}</h1>
          <p class="text-body-2 text-medium-emphasis">Seu histórico de conquistas</p>
        </div>
      </div>
    </div>

    <!-- Loading -->
    <div v-if="answersStore.loading" class="d-flex justify-center py-12">
      <v-progress-circular indeterminate color="success" size="56" />
    </div>

    <!-- Empty State -->
    <div v-else-if="answersStore.completed.length === 0" class="empty-state-wrapper">
      <div class="empty-state-card">
        <div class="empty-state-icon mb-4">
          <v-icon icon="mdi-trophy-outline" size="52" color="amber" />
        </div>
        <h3 class="text-h6 font-weight-bold mb-2">Nada para exibir</h3>
        <p class="text-body-2 text-medium-emphasis text-center">
          {{ t('games.completed.emptyState') }}
        </p>
        <v-btn
          variant="elevated"
          color="success"
          prepend-icon="mdi-gamepad-variant"
          class="mt-6"
          to="/games"
        >
          Jogar Agora
        </v-btn>
      </div>
    </div>

    <!-- Content -->
    <v-row v-else>
      <v-col
        v-for="answer in answersStore.completed"
        :key="answer.id"
        cols="12" sm="6" md="4" lg="3"
      >
        <v-card
          class="answer-card"
          :class="answer.status === 'correct' ? 'answer-card--correct' : 'answer-card--incorrect'"
          rounded="xl"
          elevation="0"
          @click="openDetail(answer)"
        >
          <div class="answer-card__header">
            <v-icon
              :icon="answer.status === 'correct' ? 'mdi-trophy' : 'mdi-close-circle'"
              size="32"
              :color="answer.status === 'correct' ? 'amber' : 'error'"
            />
          </div>
          <v-card-title class="text-subtitle-1 font-weight-bold pb-1">
            {{ answer.game?.title || 'Jogo sem título' }}
          </v-card-title>
          <v-card-text>
            <div class="d-flex align-center ga-2 mb-3">
              <v-avatar size="20" color="primary">
                <v-img v-if="answer.game?.creator?.avatar_url" :src="answer.game.creator.avatar_url" />
                <v-icon v-else icon="mdi-account" size="12" />
              </v-avatar>
              <span class="text-caption text-medium-emphasis">
                Criado por {{ answer.game?.creator?.username || '---' }}
              </span>
            </div>

            <v-chip
              :color="answer.status === 'correct' ? 'success' : 'error'"
              size="small"
              variant="flat"
              class="mb-3"
            >
              {{ answer.status === 'correct' ? t('games.completed.correct') : t('games.completed.incorrect') }}
            </v-chip>
            <p class="text-caption text-medium-emphasis">
              {{ formatDate(answer.reviewed_at || answer.submitted_at, locale) }}
            </p>
          </v-card-text>
        </v-card>
      </v-col>
    </v-row>

    <!-- Answer Detail Modal -->
    <BaseDialog
      v-model="showDetailModal"
      :title="selectedAnswer?.game?.title || 'Detalhes da Resposta'"
      width="600"
    >
      <div class="answer-detail">
        <div class="answer-detail__info mb-6 pa-4 rounded-lg">
          <div class="d-flex align-center justify-space-between mb-2">
            <div class="d-flex align-center ga-3">
              <v-icon icon="mdi-information-outline" color="primary" size="20" />
              <span class="text-subtitle-2 font-weight-bold">Status da Revisão</span>
            </div>
            <v-chip
              :color="selectedAnswer?.status === 'correct' ? 'success' : 'error'"
              size="x-small"
              variant="flat"
            >
              {{ selectedAnswer?.status === 'correct' ? t('games.completed.correct') : t('games.completed.incorrect') }}
            </v-chip>
          </div>
          <p class="text-body-2 text-medium-emphasis ml-8">
            Revisado em {{ selectedAnswer?.reviewed_at ? formatDate(selectedAnswer.reviewed_at, locale) : '---' }}
          </p>
          
          <div v-if="selectedAnswer?.reviewer_note" class="mt-4 ml-8">
            <div class="d-flex align-center ga-2 mb-1">
              <v-icon icon="mdi-comment-text-outline" size="14" color="primary" />
              <span class="text-caption font-weight-bold">Feedback do Criador:</span>
            </div>
            <p class="text-body-2 feedback-text pa-3 rounded-lg">
              {{ selectedAnswer.reviewer_note }}
            </p>
          </div>
        </div>

        <div class="answer-detail__content">
          <div class="d-flex align-center ga-3 mb-4">
            <v-icon icon="mdi-text-account" color="primary" size="20" />
            <span class="text-subtitle-2 font-weight-bold">Sua Resposta</span>
          </div>
          <div class="rich-content pa-4 rounded-xl" v-html="selectedAnswer?.content" />
        </div>
      </div>

      <template #actions>
        <v-btn variant="text" color="primary" @click="showDetailModal = false">Fechar</v-btn>
      </template>
    </BaseDialog>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useI18n } from 'vue-i18n'
import { useAnswersStore, type Answer } from '../stores/answers'
import { formatDate } from '@mindora/utils'
import BaseDialog from '../components/atoms/BaseDialog.vue'

const { t, locale } = useI18n()
const answersStore = useAnswersStore()

const showDetailModal = ref(false)
const selectedAnswer = ref<Answer | null>(null)

function openDetail(answer: Answer) {
  selectedAnswer.value = answer
  showDetailModal.value = true
}

onMounted(() => {
  answersStore.fetchCompleted()
})
</script>

<style scoped>
.game-title {
  background: linear-gradient(135deg, #4ade80, #22d3ee);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
  font-family: 'Fredoka One', 'Nunito', sans-serif;
}
.view-header__icon {
  width: 48px; height: 48px;
  background: linear-gradient(135deg, #16a34a, #22c55e);
  border-radius: 14px;
  display: flex; align-items: center; justify-content: center;
  box-shadow: 0 4px 16px rgba(34, 197, 94, 0.4);
}
.empty-state-wrapper {
  display: flex;
  justify-content: center;
  padding: 64px 16px;
}
.empty-state-card {
  display: flex;
  flex-direction: column;
  align-items: center;
  background: rgba(255,255,255,0.04);
  border: 1px solid rgba(255,255,255,0.08);
  border-radius: 24px;
  padding: 48px 40px;
  max-width: 380px;
  width: 100%;
}
.empty-state-icon {
  width: 96px; height: 96px;
  background: rgba(251, 191, 36, 0.1);
  border-radius: 50%;
  display: flex; align-items: center; justify-content: center;
  animation: bounce 2s ease-in-out infinite;
}
@keyframes bounce {
  0%, 100% { transform: translateY(0); }
  50% { transform: translateY(-8px); }
}
.answer-card {
  background: rgba(255,255,255,0.04) !important;
  border: 1px solid rgba(255,255,255,0.08);
  transition: transform 0.25s ease, box-shadow 0.25s ease, border-color 0.25s ease;
  overflow: hidden;
  cursor: pointer;
}
.answer-card:hover {
  transform: translateY(-6px);
}
.answer-card--correct:hover {
  border-color: rgba(74, 222, 128, 0.4);
  box-shadow: 0 12px 32px rgba(74, 222, 128, 0.15) !important;
}
.answer-card--incorrect:hover {
  border-color: rgba(239, 68, 68, 0.4);
  box-shadow: 0 12px 32px rgba(239, 68, 68, 0.15) !important;
}
.answer-card__header {
  padding: 16px 16px 0;
}

.answer-detail__info {
  background: rgba(var(--v-theme-primary), 0.05);
  border: 1px solid rgba(var(--v-theme-primary), 0.1);
}

.feedback-text {
  background: rgba(var(--v-theme-primary), 0.1);
  color: rgba(255, 255, 255, 0.9);
  font-style: italic;
}

.rich-content {
  background: rgba(255, 255, 255, 0.03);
  border: 1px solid rgba(255, 255, 255, 0.06);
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
