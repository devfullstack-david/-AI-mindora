<template>
  <div class="view-container">
    <!-- Header -->
    <div class="view-header mb-8">
      <div class="d-flex align-center justify-space-between flex-wrap ga-4">
        <div class="d-flex align-center ga-3">
          <div class="view-header__icon">
            <v-icon icon="mdi-gamepad-variant" size="24" color="white" />
          </div>
          <div>
            <h1 class="text-h4 font-weight-black game-title">{{ t('games.allGames.title') }}</h1>
            <p class="text-body-2 text-medium-emphasis">Escolha um desafio e teste seus limites!</p>
          </div>
        </div>
      </div>
    </div>

    <!-- Loading -->
    <div v-if="gamesStore.loading" class="d-flex justify-center py-12">
      <v-progress-circular indeterminate color="primary" size="56" />
    </div>

    <!-- Empty State -->
    <div v-else-if="gamesStore.games.length === 0" class="empty-state-wrapper">
      <div class="empty-state-card">
        <div class="empty-state-icon mb-4">
          <v-icon icon="mdi-gamepad-variant-outline" size="52" color="primary" />
        </div>
        <h3 class="text-h6 font-weight-bold mb-2">Nada para exibir</h3>
        <p class="text-body-2 text-medium-emphasis text-center">
          {{ t('games.allGames.emptyState') }}
        </p>
      </div>
    </div>

    <!-- Games Grid -->
    <template v-else>
      <GameCardGrid :games="gamesStore.games">
        <template #card-actions="{ game }">
          <v-spacer />
          <BaseButton :label="t('games.allGames.solveButton')" variant="primary" @click="router.push(`/games/${game.id}/solve`)" />
        </template>
      </GameCardGrid>

      <div class="d-flex justify-center mt-8">
        <v-pagination
          v-model="currentPage"
          :length="totalPages"
          rounded="circle"
          color="primary"
          @update:model-value="loadPage"
        />
      </div>
    </template>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useI18n } from 'vue-i18n'
import { useGamesStore } from '../stores/games'
import GameCardGrid from '../components/molecules/GameCardGrid.vue'
import BaseButton from '../components/atoms/BaseButton.vue'

const { t } = useI18n()
const router = useRouter()
const gamesStore = useGamesStore()

const currentPage = ref(1)
const limit = 12
const totalPages = computed(() => Math.ceil(gamesStore.total / limit) || 1)

function loadPage(page: number) {
  currentPage.value = page
  gamesStore.fetchAll(page, limit)
}

onMounted(() => {
  gamesStore.fetchAll(1, limit)
})
</script>

<style scoped>
.game-title {
  background: linear-gradient(135deg, #818cf8, #a78bfa);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
  font-family: 'Fredoka One', 'Nunito', sans-serif;
}
.view-header__icon {
  width: 48px; height: 48px;
  background: linear-gradient(135deg, #4338ca, #7c3aed);
  border-radius: 14px;
  display: flex; align-items: center; justify-content: center;
  box-shadow: 0 4px 16px rgba(124,58,237,0.4);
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
  animation: float 3s ease-in-out infinite;
}
@keyframes float {
  0%, 100% { transform: translateY(0); }
  50% { transform: translateY(-10px); }
}
</style>
