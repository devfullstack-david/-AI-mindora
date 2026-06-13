<template>
  <div class="view-container">
    <div class="view-header mb-8">
      <div class="d-flex align-center justify-space-between flex-wrap ga-4">
        <div class="d-flex align-center ga-3">
          <div class="view-header__icon">
            <v-icon icon="mdi-folder-outline" size="24" color="white" />
          </div>
          <div>
            <h1 class="text-h4 font-weight-black game-title">{{ t('games.myGames.title') }}</h1>
            <p class="text-body-2 text-medium-emphasis">Seus jogos criados</p>
          </div>
        </div>
        <v-btn
          variant="elevated"
          color="primary"
          prepend-icon="mdi-plus"
          class="create-btn"
          to="/my-games/create"
        >
          Criar Novo Jogo
        </v-btn>
      </div>
    </div>

    <!-- Loading -->
    <div v-if="gamesStore.loading" class="d-flex justify-center py-12">
      <v-progress-circular indeterminate color="primary" size="56" />
    </div>

    <!-- Empty State -->
    <div v-else-if="gamesStore.myGames.length === 0" class="empty-state-wrapper">
      <div class="empty-state-card">
        <div class="empty-state-icon mb-4">
          <v-icon icon="mdi-gamepad-variant-outline" size="52" color="primary" />
        </div>
        <h3 class="text-h6 font-weight-bold mb-2">Nada para exibir</h3>
        <p class="text-body-2 text-medium-emphasis text-center mb-6">
          {{ t('games.myGames.emptyState') }}
        </p>
        <BaseButton :label="t('sidebar.createGame')" variant="primary" @click="router.push('/my-games/create')" />
      </div>
    </div>

    <!-- Games Grid -->
    <template v-else>
      <GameCardGrid :games="gamesStore.myGames">
        <template #card-actions="{ game }">
          <v-spacer />
          <BaseButton :label="t('games.myGames.deleteButton')" variant="danger" @click="confirmDelete(game.id)" />
        </template>
      </GameCardGrid>
    </template>

    <BaseDialog v-model="showDeleteDialog" :title="t('games.myGames.deleteConfirm')" width="400">
      <p class="mb-4">{{ t('common.confirm') }}?</p>
      <template #actions>
        <BaseButton :label="t('common.cancel')" variant="secondary" @click="showDeleteDialog = false" />
        <BaseButton :label="t('common.delete')" variant="danger" :loading="deleting" @click="handleDelete" />
      </template>
    </BaseDialog>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useI18n } from 'vue-i18n'
import { useGamesStore } from '../stores/games'
import GameCardGrid from '../components/molecules/GameCardGrid.vue'
import BaseButton from '../components/atoms/BaseButton.vue'
import BaseDialog from '../components/atoms/BaseDialog.vue'

const { t } = useI18n()
const router = useRouter()
const gamesStore = useGamesStore()

const showDeleteDialog = ref(false)
const gameToDelete = ref<string | null>(null)
const deleting = ref(false)

function confirmDelete(gameId: string) {
  gameToDelete.value = gameId
  showDeleteDialog.value = true
}

async function handleDelete() {
  if (!gameToDelete.value) return
  deleting.value = true
  try {
    await gamesStore.remove(gameToDelete.value)
    showDeleteDialog.value = false
  } finally {
    deleting.value = false
  }
}

onMounted(() => {
  gamesStore.fetchMine()
})
</script>

<style scoped>
.game-title {
  background: linear-gradient(135deg, #34d399, #06b6d4);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
  font-family: 'Fredoka One', 'Nunito', sans-serif;
}
.view-header__icon {
  width: 48px; height: 48px;
  background: linear-gradient(135deg, #059669, #0891b2);
  border-radius: 14px;
  display: flex; align-items: center; justify-content: center;
  box-shadow: 0 4px 16px rgba(5, 150, 105, 0.4);
}
.create-btn {
  border-radius: 12px !important;
  font-weight: 700;
  letter-spacing: 0.5px;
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
  animation: spin-slow 6s linear infinite;
}
@keyframes spin-slow {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}
</style>
