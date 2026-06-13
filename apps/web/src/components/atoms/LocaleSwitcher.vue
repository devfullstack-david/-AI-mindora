<template>
  <div class="locale-switcher">
    <v-btn
      size="small"
      :color="locale === 'pt-BR' ? '#026799' : 'default'"
      :variant="locale === 'pt-BR' ? 'elevated' : 'text'"
      @click="switchLocale('pt-BR')"
    >
      PT
    </v-btn>
    <v-btn
      size="small"
      :color="locale === 'en-US' ? '#026799' : 'default'"
      :variant="locale === 'en-US' ? 'elevated' : 'text'"
      @click="switchLocale('en-US')"
    >
      EN
    </v-btn>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useLocaleStore } from '../../stores/locale'
import { useAuthStore } from '../../stores/auth'
import api from '../../plugins/axios'

const localeStore = useLocaleStore()
const authStore = useAuthStore()

const locale = computed(() => localeStore.locale)

async function switchLocale(newLocale: 'pt-BR' | 'en-US') {
  localeStore.setLocale(newLocale)
  if (authStore.isAuthenticated) {
    try {
      await api.put('/users/me', { locale: newLocale })
    } catch {
      // silently fail
    }
  }
}
</script>

<style scoped>
.locale-switcher {
  display: flex;
  gap: 4px;
}
</style>
