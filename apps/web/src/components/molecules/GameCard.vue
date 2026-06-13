<template>
  <v-card class="game-card d-flex flex-column" rounded="xl" elevation="0" width="100%">
    <v-img
      :src="game.cover_image_url || undefined"
      height="160"
      cover
      class="game-card__image"
    >
      <template v-if="!game.cover_image_url" #default>
        <div class="game-card__placeholder d-flex align-center justify-center fill-height">
          <v-icon icon="mdi-puzzle" size="48" color="rgba(255,255,255,0.2)" />
        </div>
      </template>
      <div class="game-card__badge-overlay">
        <v-chip :color="themeColor" size="small" variant="flat" class="game-card__theme-chip">
          {{ game.theme }}
        </v-chip>
      </div>
    </v-img>

    <v-card-title class="text-subtitle-1 font-weight-bold pb-1 pt-3">
      {{ game.title }}
    </v-card-title>

    <v-card-text class="pb-2 flex-grow-1">
      <p class="game-card__objective text-body-2 text-medium-emphasis">
        {{ game.objective }}
      </p>
      
      <div class="d-flex align-center mt-4 mb-2">
        <div class="d-flex align-center ga-1 text-caption text-medium-emphasis">
          <v-icon icon="mdi-comment-check-outline" size="14" />
          <span>{{ game.answers_count || 0 }} {{ t('games.card.responses') }}</span>
        </div>
      </div>

      <div class="d-flex align-center mt-1 ga-2">
        <v-avatar size="22" color="primary" class="creator-avatar">
          <v-img v-if="game.creator?.avatar_url" :src="getAvatarUrl(game.creator.avatar_url)" />
          <v-icon v-else icon="mdi-account" size="12" />
        </v-avatar>
        <span class="text-caption text-medium-emphasis creator-name">
          {{ game.creator?.username || t('games.card.createdBy') }}
        </span>
        <v-spacer />
        <span class="text-caption text-medium-emphasis">
          {{ formatDate(game.created_at) }}
        </span>
      </div>
    </v-card-text>

    <v-card-actions v-if="$slots.actions" class="px-4 pb-4">
      <slot name="actions" />
    </v-card-actions>
  </v-card>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { getAvatarUrl } from '../../utils/avatar'

const { t } = useI18n()

const props = defineProps<{
  game: {
    id: string
    title: string
    objective: string
    cover_image_url: string | null
    theme: string
    created_at: string
    answers_count?: number
    creator?: { username: string; avatar_url: string | null }
  }
  showDelete?: boolean
}>()

const themeColor = computed(() => {
  const colors: Record<string, string> = {
    'Matemática': '#818cf8',
    'Math': '#818cf8',
    'Raciocínio Lógico': '#c084fc',
    'Logical Reasoning': '#c084fc',
    'Humanas': '#fb923c',
    'Humanities': '#fb923c',
    'Ciências': '#34d399',
    'Sciences': '#34d399',
    'Linguagens': '#f472b6',
    'Languages': '#f472b6',
  }
  return colors[props.game.theme] || '#7c3aed'
})

function formatDate(dateStr: string) {
  return new Date(dateStr).toLocaleDateString()
}
</script>

<style scoped>
.game-card {
  background: rgba(255,255,255,0.04) !important;
  border: 1px solid rgba(255,255,255,0.07);
  transition: transform 0.25s ease, box-shadow 0.25s ease, border-color 0.25s ease;
  overflow: hidden;
}
.game-card:hover {
  transform: translateY(-6px);
  border-color: rgba(124, 58, 237, 0.4);
  box-shadow: 0 16px 40px rgba(124, 58, 237, 0.18) !important;
}
.game-card__placeholder {
  background: linear-gradient(135deg, #12002a 0%, #1a0a3e 100%);
}
.game-card__badge-overlay {
  position: absolute;
  top: 8px;
  right: 8px;
}
.game-card__theme-chip {
  font-weight: 700;
  font-size: 11px;
  letter-spacing: 0.3px;
}
.game-card__objective {
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  line-height: 1.5;
}
.creator-avatar {
  border: 1px solid rgba(124,58,237,0.4);
}
.creator-name {
  font-weight: 600;
}
</style>
