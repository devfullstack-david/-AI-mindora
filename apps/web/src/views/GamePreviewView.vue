<template>
  <div>
    <div class="d-flex align-center mb-6">
      <v-btn variant="text" prepend-icon="mdi-arrow-left" class="mr-4" @click="router.back()">
        {{ t('common.back') }}
      </v-btn>
      <h1 class="text-h5 font-weight-bold">Preview</h1>
    </div>

    <v-card class="pa-6 mx-auto" max-width="800" rounded="lg" elevation="2">
       <v-card-title>This is a placeholder for the game preview.</v-card-title>
       <v-card-text>
         Game preview will reuse the game component but mock data without hitting endpoints.
       </v-card-text>
    </v-card>
  </div>
</template>
<script setup lang="ts">
import { useRouter } from 'vue-router'
import { useI18n } from 'vue-i18n'
const router = useRouter()
const { t } = useI18n()
</script>
