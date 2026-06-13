<template>
  <div class="view-container">
    <div class="view-header mb-8">
      <div class="d-flex align-center ga-3">
        <div class="view-header__icon">
          <v-icon icon="mdi-clipboard-check-outline" size="24" color="white" />
        </div>
        <div>
          <h1 class="text-h4 font-weight-black game-title">{{ t('answers.pendingReview.title') }}</h1>
          <p class="text-body-2 text-medium-emphasis">Respostas aguardando sua avaliação</p>
        </div>
      </div>
    </div>

    <!-- Loading -->
    <div v-if="answersStore.loading" class="d-flex justify-center py-12">
      <v-progress-circular indeterminate color="primary" size="56" />
    </div>

    <!-- Empty State -->
    <div v-else-if="answersStore.toReview.length === 0" class="empty-state-wrapper">
      <div class="empty-state-card">
        <div class="empty-state-icon mb-4">
          <v-icon icon="mdi-clipboard-check-outline" size="52" color="primary" />
        </div>
        <h3 class="text-h6 font-weight-bold mb-2">Nada para exibir</h3>
        <p class="text-body-2 text-medium-emphasis text-center">
          {{ t('answers.pendingReview.emptyState') }}
        </p>
      </div>
    </div>

    <!-- Content -->
    <template v-else>
      <v-row>
        <v-col
          v-for="item in answersStore.toReview"
          :key="item.id"
          cols="12" sm="6" md="4" lg="3"
          class="d-flex"
        >
          <v-card class="review-card d-flex flex-column w-100" rounded="xl" elevation="0">
            <v-card-text class="pa-6 flex-grow-1">
              <div class="d-flex justify-space-between align-start mb-4">
                <div>
                  <h3 class="text-subtitle-1 font-weight-bold card-title-clamp">{{ item.game?.title }}</h3>
                </div>
                <v-chip v-if="item.game?.theme" size="x-small" variant="flat" color="primary" class="ml-2 flex-shrink-0">
                  {{ item.game.theme }}
                </v-chip>
              </div>

              <p class="text-body-2 text-medium-emphasis mb-4 card-desc-clamp">{{ item.game?.objective }}</p>

              <div class="d-flex align-center ga-2 mb-2">
                <v-avatar size="24" color="primary">
                  <v-img v-if="item.user?.avatar_url" :src="getAvatarUrl(item.user.avatar_url)" />
                  <v-icon v-else icon="mdi-account" size="12" />
                </v-avatar>
                <div class="d-flex flex-column">
                  <span class="text-caption font-weight-bold line-height-tight">{{ item.user?.username }}</span>
                  <span class="text-caption text-medium-emphasis">{{ formatDate(item.submitted_at, locale) }}</span>
                </div>
              </div>
            </v-card-text>

            <v-card-actions class="pa-6 pt-0">
              <BaseButton
                :label="t('answers.pendingReview.reviewButton')"
                variant="primary"
                class="w-100"
                @click="router.push(`/my-games/pending-review/${item.id}`)"
              />
            </v-card-actions>
          </v-card>
        </v-col>
      </v-row>
    </template>
  </div>
</template>

<script setup lang="ts">
import { onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useI18n } from 'vue-i18n'
import { useAnswersStore } from '../stores/answers'
import { formatDate } from '@mindora/utils'
import { getAvatarUrl } from '../utils/avatar'
import BaseButton from '../components/atoms/BaseButton.vue'

const { t, locale } = useI18n()
const router = useRouter()
const answersStore = useAnswersStore()

onMounted(() => {
  answersStore.fetchToReview()
})
</script>

<style scoped>
.game-title {
  background: linear-gradient(135deg, #c084fc, #818cf8);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
  font-family: 'Fredoka One', 'Nunito', sans-serif;
}
.view-header__icon {
  width: 48px; height: 48px;
  background: linear-gradient(135deg, #7c3aed, #6d28d9);
  border-radius: 14px;
  display: flex; align-items: center; justify-content: center;
  box-shadow: 0 4px 16px rgba(124, 58, 237, 0.4);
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
  animation: wiggle 3s ease-in-out infinite;
}
@keyframes wiggle {
  0%, 100% { transform: rotate(0deg); }
  25% { transform: rotate(-5deg); }
  75% { transform: rotate(5deg); }
}
.review-card {
  background: rgba(255,255,255,0.04) !important;
  border: 1px solid rgba(255,255,255,0.08);
  transition: transform 0.25s ease, border-color 0.25s ease, box-shadow 0.25s ease;
}
.review-card:hover {
  transform: translateY(-4px);
  border-color: rgba(var(--v-theme-primary), 0.4);
  box-shadow: 0 12px 32px rgba(var(--v-theme-primary), 0.15) !important;
}
.card-title-clamp {
  display: -webkit-box;
  -webkit-line-clamp: 1;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
.card-desc-clamp {
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  min-height: 40px;
}
.line-height-tight {
  line-height: 1.2;
}
</style>
