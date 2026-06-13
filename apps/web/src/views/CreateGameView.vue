<template>
  <div>
    <div class="d-flex align-center mb-6 ga-4">
      <v-btn variant="text" prepend-icon="mdi-arrow-left" class="back-btn" @click="router.back()">
        {{ t('common.back') }}
      </v-btn>
      <div class="d-flex align-center ga-3">
        <div class="view-header__icon">
          <v-icon icon="mdi-plus-circle" size="22" color="white" />
        </div>
        <h1 class="text-h4 font-weight-black game-title">{{ t('games.create.title') }}</h1>
      </div>
    </div>

    <v-card class="create-card pa-8 mx-auto" max-width="900" rounded="xl" elevation="0">
      <form @submit.prevent="handlePublish">
        <v-row>
          <v-col cols="12" md="8">
            <label class="field-label">{{ t('games.create.titleLabel') }}</label>
            <BaseTextInput v-model="form.title" :label="t('games.create.titleLabel')" :error="errors.title" prepend-inner-icon="mdi-format-title" required />

            <label class="field-label">{{ t('games.create.objectiveLabel') }}</label>
            <BaseTextInput v-model="form.objective" :label="t('games.create.objectiveLabel')" :error="errors.objective" prepend-inner-icon="mdi-target" required />
          </v-col>
          <v-col cols="12" md="4">
            <label class="field-label">{{ t('games.create.themeLabel') }}</label>
            <BaseSelect v-model="form.theme" :label="t('games.create.themeLabel')" :items="themes" :error="errors.theme" />

            <label class="field-label">{{ t('games.create.coverImageLabel') }}</label>
            <BaseTextInput v-model="form.cover_image_url" :label="t('games.create.coverImageLabel')" placeholder="https://..." prepend-inner-icon="mdi-image" />
          </v-col>
        </v-row>

        <!-- Problem: Rich Text Editor -->
        <div class="section-divider my-6">
          <div class="d-flex align-center ga-3 mb-4">
            <div class="section-icon">
              <v-icon icon="mdi-text-box-edit" size="18" color="white" />
            </div>
            <h3 class="text-subtitle-1 font-weight-bold">{{ t('games.create.problemLabel') }}</h3>
          </div>
          <RichTextEditor v-model="form.problem" :placeholder="t('games.create.problemLabel')" />
          <p v-if="errors.problem" class="text-error text-caption mt-1">{{ errors.problem }}</p>
        </div>

        <!-- Clues -->
        <div class="section-divider my-6">
          <div class="d-flex align-center ga-3 mb-4">
            <div class="section-icon section-icon--amber">
              <v-icon icon="mdi-lightbulb" size="18" color="white" />
            </div>
            <h3 class="text-subtitle-1 font-weight-bold">{{ t('games.create.cluesLabel') }}</h3>
          </div>
          <ClueForm v-model:clues="form.clues" />
        </div>

        <div class="d-flex justify-end mt-8 ga-3">
          <BaseButton :label="t('games.create.publishButton')" variant="primary" :loading="loading" @click="handlePublish" />
        </div>
      </form>
    </v-card>

    <NotificationToast v-model="showSuccess" :message="t('games.create.successMessage')" color="success" />
  </div>
</template>

<script setup lang="ts">
import { ref, reactive } from 'vue'
import { useRouter } from 'vue-router'
import { useI18n } from 'vue-i18n'
import { useGamesStore } from '../stores/games'
import BaseTextInput from '../components/atoms/BaseTextInput.vue'
import BaseSelect from '../components/atoms/BaseSelect.vue'
import BaseButton from '../components/atoms/BaseButton.vue'
import RichTextEditor from '../components/molecules/RichTextEditor.vue'
import ClueForm from '../components/molecules/ClueForm.vue'
import NotificationToast from '../components/molecules/NotificationToast.vue'

const { t } = useI18n()
const router = useRouter()
const gamesStore = useGamesStore()

const themes = [
  t('games.themes.math'),
  t('games.themes.logicalReasoning'),
  t('games.themes.humanities'),
  t('games.themes.sciences'),
  t('games.themes.languages'),
  t('games.themes.others'),
]

const form = reactive({
  title: '',
  objective: '',
  theme: themes[0],
  cover_image_url: '',
  problem: '',
  clues: [] as string[],
})

const errors = reactive({ title: '', objective: '', theme: '', problem: '' })
const loading = ref(false)
const showSuccess = ref(false)

async function handlePublish() {
  errors.title = ''
  errors.objective = ''
  errors.theme = ''
  errors.problem = ''

  let hasError = false
  if (!form.title) { errors.title = 'Título é obrigatório'; hasError = true }
  if (!form.objective) { errors.objective = 'Objetivo é obrigatório'; hasError = true }
  if (!form.theme) { errors.theme = 'Tema é obrigatório'; hasError = true }
  if (!form.problem || form.problem === '<p></p>') { errors.problem = 'Descreva a situação-problema'; hasError = true }

  if (hasError) return

  loading.value = true
  try {
    const payload = {
      title: form.title,
      objective: form.objective,
      theme: form.theme,
      cover_image_url: form.cover_image_url || undefined,
      problem: form.problem,
      clues: form.clues.filter(c => c.trim() !== ''),
    } as Parameters<typeof gamesStore.create>[0]
    await gamesStore.create(payload)
    showSuccess.value = true
    setTimeout(() => router.push('/my-games'), 1500)
  } catch (err: any) {
    console.error(err)
  } finally {
    loading.value = false
  }
}
</script>

<style scoped>
.game-title {
  background: linear-gradient(135deg, #f472b6, #c084fc);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
  font-family: 'Fredoka One', 'Nunito', sans-serif;
}
.view-header__icon {
  width: 44px; height: 44px;
  background: linear-gradient(135deg, #db2777, #9333ea);
  border-radius: 12px;
  display: flex; align-items: center; justify-content: center;
  box-shadow: 0 4px 16px rgba(219, 39, 119, 0.4);
}
.back-btn {
  color: rgba(255,255,255,0.6) !important;
  font-weight: 500;
}
.create-card {
  background: rgba(255,255,255,0.04) !important;
  border: 1px solid rgba(255,255,255,0.08);
}
.field-label {
  display: none; /* labels handled by inputs */
}
.section-divider {
  border-top: 1px solid rgba(255,255,255,0.06);
  padding-top: 24px;
}
.section-icon {
  width: 32px; height: 32px;
  background: linear-gradient(135deg, #7c3aed, #2563eb);
  border-radius: 8px;
  display: flex; align-items: center; justify-content: center;
}
.section-icon--amber {
  background: linear-gradient(135deg, #d97706, #f59e0b);
}
</style>
