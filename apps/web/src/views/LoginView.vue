<template>
  <div>
    <v-app>
      <!-- Animated background -->
      <div class="auth-bg">
        <div class="auth-bg__orb auth-bg__orb--1" />
        <div class="auth-bg__orb auth-bg__orb--2" />
        <div class="auth-bg__orb auth-bg__orb--3" />
        <div class="auth-bg__grid" />
      </div>

      <v-container class="d-flex align-center justify-center" style="min-height: 100vh; position: relative; z-index: 1;">
        <div class="login-wrapper">
          <!-- Left decorative panel (desktop only) -->
          <div class="login-decoration d-none d-md-flex">
            <div class="deco-content">
              <div class="deco-icon mb-4">
                <v-icon icon="mdi-brain" size="48" color="white" />
              </div>
              <h2 class="text-h4 font-weight-black deco-title mb-3">Mindora</h2>
              <p class="text-body-1 text-center" style="color:rgba(255,255,255,0.7); max-width:240px;">
                Where great minds meet greater puzzles
              </p>
              <div class="deco-stats mt-8">
                <div class="deco-stat">
                  <span class="deco-stat__number">1K+</span>
                  <span class="deco-stat__label">Jogos</span>
                </div>
                <div class="deco-stat">
                  <span class="deco-stat__number">5K+</span>
                  <span class="deco-stat__label">Jogadores</span>
                </div>
              </div>
            </div>
          </div>

          <!-- Login card -->
          <v-card width="400" class="login-card pa-8" rounded="xl" elevation="0">
            <div class="text-center mb-6">
              <div class="brand-icon d-md-none mb-3">
                <v-icon icon="mdi-brain" size="36" color="white" />
              </div>
              <h1 class="text-h5 font-weight-black game-title">Entrar na conta</h1>
              <p class="text-body-2 text-medium-emphasis mt-1">Bem-vindo de volta, explorador!</p>
            </div>

            <form @submit.prevent="handleLogin">
              <BaseTextInput
                v-model="email"
                :label="t('auth.login.emailLabel')"
                type="email"
                :error="errors.email"
                prepend-inner-icon="mdi-email"
                required
                @keyup.enter="handleLogin"
              />
              <v-text-field
                v-model="password"
                :label="t('auth.login.passwordLabel')"
                :type="showPassword ? 'text' : 'password'"
                :append-inner-icon="showPassword ? 'mdi-eye-off' : 'mdi-eye'"
                prepend-inner-icon="mdi-lock"
                :error-messages="errors.password ? [errors.password] : []"
                variant="outlined"
                density="comfortable"
                class="mb-4"
                @click:append-inner="showPassword = !showPassword"
                @keyup.enter="handleLogin"
              />
              <BaseButton
                :label="t('auth.login.submitButton')"
                variant="primary"
                type="submit"
                :loading="loading"
                :disabled="loading"
                class="w-100 mb-4"
              />
            </form>

            <div class="text-center">
              <span class="text-body-2 text-medium-emphasis">{{ t('auth.login.noAccount') }}</span>
              <router-link to="/register" class="text-primary ml-1 font-weight-bold">{{ t('auth.login.registerLink') }}</router-link>
            </div>
          </v-card>
        </div>
      </v-container>

      <NotificationToast v-model="showError" :message="errorMessage" color="error" />
    </v-app>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive } from 'vue'
import { useRouter } from 'vue-router'
import { useI18n } from 'vue-i18n'
import { useAuthStore } from '../stores/auth'
import BaseTextInput from '../components/atoms/BaseTextInput.vue'
import BaseButton from '../components/atoms/BaseButton.vue'
import NotificationToast from '../components/molecules/NotificationToast.vue'

const { t } = useI18n()
const router = useRouter()
const authStore = useAuthStore()

const email = ref('')
const password = ref('')
const showPassword = ref(false)
const loading = ref(false)
const showError = ref(false)
const errorMessage = ref('')
const errors = reactive({ email: '', password: '' })

async function handleLogin() {
  errors.email = ''
  errors.password = ''

  if (!email.value) { errors.email = t('auth.login.emailLabel'); return }
  if (!password.value) { errors.password = t('auth.login.passwordLabel'); return }

  loading.value = true
  try {
    await authStore.login(email.value, password.value)
    router.push('/games')
  } catch (err: any) {
    errorMessage.value = err.response?.data?.message || t('auth.login.invalidCredentials')
    showError.value = true
  } finally {
    loading.value = false
  }
}
</script>

<style scoped>
.auth-bg {
  position: fixed;
  inset: 0;
  background: radial-gradient(ellipse at 20% 50%, #1a1040 0%, #0d0d1a 60%, #0a0a14 100%);
  overflow: hidden;
  z-index: 0;
}
.auth-bg__orb {
  position: absolute;
  border-radius: 50%;
  filter: blur(80px);
  opacity: 0.3;
  animation: float 8s ease-in-out infinite;
}
.auth-bg__orb--1 {
  width: 500px; height: 500px;
  background: #7c3aed;
  top: -150px; left: -150px;
  animation-delay: 0s;
}
.auth-bg__orb--2 {
  width: 350px; height: 350px;
  background: #2563eb;
  bottom: -100px; right: -100px;
  animation-delay: 3s;
}
.auth-bg__orb--3 {
  width: 250px; height: 250px;
  background: #f59e0b;
  top: 40%; right: 20%;
  animation-delay: 5s;
}
.auth-bg__grid {
  position: absolute;
  inset: 0;
  background-image: radial-gradient(rgba(255,255,255,0.04) 1px, transparent 1px);
  background-size: 32px 32px;
}
@keyframes float {
  0%, 100% { transform: translateY(0px) scale(1); }
  50% { transform: translateY(-20px) scale(1.05); }
}

.login-wrapper {
  display: flex;
  align-items: stretch;
  border-radius: 24px;
  overflow: hidden;
  box-shadow: 0 32px 80px rgba(0,0,0,0.5);
}

.login-decoration {
  width: 280px;
  background: linear-gradient(135deg, #4c1d95 0%, #1e40af 100%);
  display: flex;
  align-items: center;
  justify-content: center;
  flex-direction: column;
  padding: 48px 32px;
  position: relative;
  overflow: hidden;
}
.login-decoration::before {
  content: '';
  position: absolute;
  width: 200px; height: 200px;
  background: rgba(255,255,255,0.06);
  border-radius: 50%;
  top: -60px; right: -60px;
}
.login-decoration::after {
  content: '';
  position: absolute;
  width: 150px; height: 150px;
  background: rgba(255,255,255,0.06);
  border-radius: 50%;
  bottom: -50px; left: -50px;
}
.deco-content {
  position: relative;
  z-index: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
}
.deco-icon {
  width: 80px; height: 80px;
  background: rgba(255,255,255,0.15);
  border-radius: 24px;
  display: flex; align-items: center; justify-content: center;
  backdrop-filter: blur(10px);
  border: 1px solid rgba(255,255,255,0.2);
  animation: pulse-glow 3s ease-in-out infinite;
}
@keyframes pulse-glow {
  0%, 100% { box-shadow: 0 0 0 0 rgba(255,255,255,0.2); }
  50% { box-shadow: 0 0 0 16px rgba(255,255,255,0); }
}
.deco-title {
  font-family: 'Fredoka One', 'Nunito', sans-serif;
  color: white;
  letter-spacing: 1px;
}
.deco-stats {
  display: flex;
  gap: 24px;
}
.deco-stat {
  display: flex;
  flex-direction: column;
  align-items: center;
}
.deco-stat__number {
  font-family: 'Fredoka One', sans-serif;
  font-size: 24px;
  color: white;
  font-weight: 700;
}
.deco-stat__label {
  font-size: 12px;
  color: rgba(255,255,255,0.6);
}

.login-card {
  background: rgba(10, 8, 20, 0.9) !important;
  backdrop-filter: blur(20px);
  border: 1px solid rgba(255,255,255,0.08);
  border-left: none;
  border-radius: 0 24px 24px 0 !important;
}
.game-title {
  background: linear-gradient(135deg, #a78bfa, #60a5fa);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
  font-family: 'Fredoka One', 'Nunito', sans-serif;
}
.brand-icon {
  width: 56px; height: 56px;
  background: linear-gradient(135deg, #7c3aed, #2563eb);
  border-radius: 16px;
  display: flex; align-items: center; justify-content: center;
  margin: 0 auto;
  box-shadow: 0 8px 24px rgba(124,58,237,0.4);
}
</style>
