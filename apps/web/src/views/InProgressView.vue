<template>
  <div class="view-container">
    <div class="view-header mb-8">
      <div class="d-flex align-center ga-3">
        <div class="view-header__icon">
          <v-icon icon="mdi-clock-outline" size="24" color="white" />
        </div>
        <div>
          <h1 class="text-h4 font-weight-black game-title">{{ t('games.inProgress.title') }}</h1>
          <p class="text-body-2 text-medium-emphasis">Continue de onde parou!</p>
        </div>
      </div>
    </div>

    <!-- Loading -->
    <div v-if="answersStore.loading" class="d-flex justify-center py-12">
      <v-progress-circular indeterminate color="primary" size="56" />
    </div>

    <!-- Empty state -->
    <div v-else-if="answersStore.inProgress.length === 0" class="empty-state-wrapper">
      <div class="empty-state-card">
        <div class="empty-state-icon mb-4">
          <v-icon icon="mdi-clock-outline" size="52" color="primary" />
        </div>
        <h3 class="text-h6 font-weight-bold mb-2">Nada para exibir</h3>
        <p class="text-body-2 text-medium-emphasis text-center">
          {{ t('games.inProgress.emptyState') }}
        </p>
        <v-btn
          variant="elevated"
          color="primary"
          prepend-icon="mdi-gamepad-variant"
          class="mt-6"
          to="/games"
        >
          Explorar Jogos
        </v-btn>
      </div>
    </div>

    <!-- Content -->
    <v-row v-else>
      <v-col
        v-for="answer in answersStore.inProgress"
        :key="answer.id"
        cols="12" sm="6" md="4" lg="3"
      >
        <v-card class="answer-card" rounded="xl" elevation="0" @click="openAnswerModal(answer)">
          <div class="answer-card__header">
            <v-icon icon="mdi-controller-classic" size="32" color="primary" />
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

            <v-chip color="warning" size="small" variant="flat" class="mb-3">
              <v-icon start size="12">mdi-clock</v-icon>
              Aguardando revisão
            </v-chip>
            
            <p v-if="answer.submitted_at" class="text-caption text-medium-emphasis">
              {{ formatDate(answer.submitted_at, locale) }}
            </p>
          </v-card-text>
        </v-card>
      </v-col>
    </v-row>

    <!-- Answer Detail Modal -->
    <BaseDialog
      v-model="showAnswerModal"
      :title="selectedAnswer?.game?.title || 'Detalhes da Resposta'"
      width="600"
    >
      <div class="answer-detail">
        <div class="answer-detail__info mb-6 pa-4 rounded-lg">
          <div class="d-flex align-center ga-3 mb-2">
            <v-icon icon="mdi-information-outline" color="primary" size="20" />
            <span class="text-subtitle-2 font-weight-bold">Informações do Envio</span>
          </div>
          <p class="text-body-2 text-medium-emphasis ml-8">
            Enviado em {{ selectedAnswer?.submitted_at ? formatDate(selectedAnswer.submitted_at, locale) : '---' }}
          </p>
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
        <v-btn variant="text" color="primary" @click="showAnswerModal = false">Fechar</v-btn>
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

const showAnswerModal = ref(false)
const selectedAnswer = ref<Answer | null>(null)

function openAnswerModal(answer: Answer) {
  selectedAnswer.value = answer
  showAnswerModal.value = true
}

onMounted(() => {
  answersStore.fetchInProgress()
})
</script>

<style scoped>
.game-title {
  background: linear-gradient(135deg, #fbbf24, #f59e0b);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
  font-family: 'Fredoka One', 'Nunito', sans-serif;
}
.view-header__icon {
  width: 48px; height: 48px;
  background: linear-gradient(135deg, #d97706, #f59e0b);
  border-radius: 14px;
  display: flex; align-items: center; justify-content: center;
  box-shadow: 0 4px 16px rgba(245, 158, 11, 0.4);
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
  background: rgba(var(--v-theme-primary), 0.1);
  border-radius: 50%;
  display: flex; align-items: center; justify-content: center;
  animation: pulse 2.5s ease-in-out infinite;
}
@keyframes pulse {
  0%, 100% { transform: scale(1); box-shadow: 0 0 0 0 rgba(var(--v-theme-primary), 0.3); }
  50% { transform: scale(1.05); box-shadow: 0 0 0 12px rgba(var(--v-theme-primary), 0); }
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
  border-color: rgba(var(--v-theme-primary), 0.4);
  box-shadow: 0 12px 32px rgba(var(--v-theme-primary), 0.15) !important;
}
.answer-card__header {
  padding: 16px 16px 0;
}

.answer-detail__info {
  background: rgba(var(--v-theme-primary), 0.05);
  border: 1px solid rgba(var(--v-theme-primary), 0.1);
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
