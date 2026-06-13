<template>
  <div class="profile-view">
    <div class="profile-view__header mb-8">
      <h1 class="text-h4 font-weight-black game-title">{{ t('profile.title') }}</h1>
      <p class="text-body-2 text-medium-emphasis mt-1">Gerencie suas informações pessoais</p>
    </div>

    <v-card class="profile-card pa-8 mx-auto" max-width="640" rounded="xl" elevation="0">
      <form @submit.prevent="handleSave">
        <!-- Avatar Section -->
        <div class="d-flex flex-column align-center mb-8">
          <div class="avatar-container mb-2" @click="triggerFileInput">
            <v-avatar size="100" color="primary" class="avatar-glow">
              <v-img v-if="form.avatar_url" :src="getAvatarUrl(form.avatar_url)" />
              <v-icon v-else icon="mdi-account" size="52" />
            </v-avatar>
            <div class="avatar-overlay d-flex flex-column align-center justify-center">
              <v-icon icon="mdi-camera" color="white" size="24" />
              <span class="text-caption text-white mt-1">{{ t('profile.changeAvatarButton') }}</span>
            </div>
            <v-overlay :model-value="uploading" contained class="align-center justify-center">
              <v-progress-circular indeterminate color="primary" size="32" />
            </v-overlay>
          </div>
          <input
            type="file"
            ref="fileInput"
            accept="image/*"
            style="display: none"
            @change="handleAvatarUpload"
          />
          <p class="text-caption text-medium-emphasis">Clique na imagem para alterar</p>
        </div>

        <BaseTextInput
          v-model="form.username"
          :label="t('profile.usernameLabel')"
          prepend-inner-icon="mdi-account"
          required
        />
        <BaseTextInput
          :model-value="authStore.user?.email"
          :label="t('profile.emailLabel')"
          type="email"
          prepend-inner-icon="mdi-email"
          disabled
        />

        <BaseTextInput
          :model-value="authStore.user?.country"
          :label="t('profile.countryLabel')"
          prepend-inner-icon="mdi-earth"
          class="mb-4"
          disabled
        />

        <div class="d-flex justify-space-between align-center mt-4 mb-6 pa-4 locale-section rounded-lg">
          <div class="d-flex align-center ga-3">
            <v-icon icon="mdi-translate" color="primary" />
            <span class="text-subtitle-2">{{ t('profile.localeLabel') }}</span>
          </div>
          <LocaleSwitcher />
        </div>

        <BaseButton
          :label="t('profile.saveButton')"
          variant="primary"
          :loading="saving"
          class="w-100"
          @click="handleSave"
        />
      </form>
    </v-card>

    <NotificationToast v-model="showSuccess" :message="t('profile.successMessage')" color="success" />
    <NotificationToast v-model="showError" :message="t('errors.generic')" color="error" />
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { useAuthStore } from '../stores/auth'
import api from '../plugins/axios'
import { getAvatarUrl } from '../utils/avatar'
import BaseTextInput from '../components/atoms/BaseTextInput.vue'
import BaseButton from '../components/atoms/BaseButton.vue'
import LocaleSwitcher from '../components/atoms/LocaleSwitcher.vue'
import NotificationToast from '../components/molecules/NotificationToast.vue'

const { t } = useI18n()
const authStore = useAuthStore()

const countries = ['Brasil', 'United States', 'Portugal', 'Argentina', 'Mexico', 'Colombia', 'Chile', 'Spain', 'France', 'Germany', 'Japan', 'Other']

const form = reactive({
  username: '',
  avatar_url: '',
})

const saving = ref(false)
const uploading = ref(false)
const showSuccess = ref(false)
const showError = ref(false)
const fileInput = ref<HTMLInputElement | null>(null)

watch(() => authStore.user, (user) => {
  if (user) {
    form.username = user.username || ''
    form.avatar_url = user.avatar_url || ''
  }
}, { immediate: true })

function triggerFileInput() {
  fileInput.value?.click()
}

async function handleAvatarUpload(event: Event) {
  const target = event.target as HTMLInputElement
  if (!target.files || target.files.length === 0) return

  const file = target.files[0]
  const formData = new FormData()
  formData.append('avatar', file)

  uploading.value = true
  try {
    const { data } = await api.post('/users/me/avatar', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    })
    
    form.avatar_url = data.user.avatar_url
    const updatedUser = { ...authStore.user, ...data.user }
    localStorage.setItem('user', JSON.stringify(updatedUser))
    authStore.user = updatedUser
    
    showSuccess.value = true
  } catch (err) {
    console.error(err)
    showError.value = true
  } finally {
    uploading.value = false
    if (fileInput.value) fileInput.value.value = ''
  }
}

async function handleSave() {
  saving.value = true
  try {
    const payload = { ...form }
    if (!payload.avatar_url) delete (payload as any).avatar_url

    const { data } = await api.put('/users/me', payload)

    const updatedUser = { ...authStore.user, ...data.user }
    localStorage.setItem('user', JSON.stringify(updatedUser))
    authStore.user = updatedUser

    showSuccess.value = true
  } catch (err) {
    console.error(err)
    showError.value = true
  } finally {
    saving.value = false
  }
}
</script>

<style scoped>
.profile-view__header {
  position: relative;
}
.game-title {
  background: linear-gradient(135deg, #a78bfa, #60a5fa);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
  font-family: 'Fredoka One', 'Nunito', sans-serif;
}
.profile-card {
  background: rgba(255, 255, 255, 0.04) !important;
  border: 1px solid rgba(255, 255, 255, 0.08);
  backdrop-filter: blur(12px);
}
.avatar-container {
  position: relative;
  cursor: pointer;
  border-radius: 50%;
  overflow: hidden;
  width: 100px;
  height: 100px;
  display: flex;
  align-items: center;
  justify-content: center;
}
.avatar-overlay {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: rgba(10, 8, 20, 0.7);
  border-radius: 50%;
  opacity: 0;
  transition: opacity 0.3s cubic-bezier(0.4, 0, 0.2, 1);
}
.avatar-container:hover .avatar-overlay {
  opacity: 1;
}
.avatar-glow {
  box-shadow: 0 0 30px rgba(124, 58, 237, 0.4) !important;
  transition: box-shadow 0.3s ease;
}
.avatar-glow:hover {
  box-shadow: 0 0 50px rgba(124, 58, 237, 0.6) !important;
}
.locale-section {
  background: rgba(255,255,255,0.04);
  border: 1px solid rgba(255,255,255,0.08);
}
</style>
