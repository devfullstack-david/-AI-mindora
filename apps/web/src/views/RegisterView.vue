<template>
  <div>
    <v-app>
      <!-- Animated background -->
      <div class="auth-bg">
        <div class="auth-bg__orb auth-bg__orb--1" />
        <div class="auth-bg__orb auth-bg__orb--2" />
        <div class="auth-bg__orb auth-bg__orb--3" />
      </div>

      <v-container class="d-flex align-center justify-center" style="min-height: 100vh; position: relative; z-index: 1;">
        <v-card width="520" class="register-card pa-8" rounded="xl" elevation="0">
          <div class="text-center mb-6">
            <div class="brand-icon mb-3">
              <v-icon icon="mdi-brain" size="40" color="white" />
            </div>
            <h1 class="text-h4 font-weight-black game-title">Mindora</h1>
            <p class="text-body-2 text-medium-emphasis mt-1">{{ t('auth.register.title') }}</p>
          </div>

          <form @submit.prevent="handleRegister">
            <!-- Username -->
            <BaseTextInput
              v-model="form.username"
              :label="t('auth.register.usernameLabel')"
              :error="errors.username"
              prepend-inner-icon="mdi-account"
              required
              @keyup.enter="handleRegister"
            />

            <!-- Email -->
            <BaseTextInput
              v-model="form.email"
              :label="t('auth.register.emailLabel')"
              type="email"
              :error="errors.email"
              prepend-inner-icon="mdi-email"
              required
              @keyup.enter="handleRegister"
            />

            <!-- Password with show/hide -->
            <v-text-field
              v-model="form.password"
              :label="t('auth.register.passwordLabel')"
              :type="showPassword ? 'text' : 'password'"
              :append-inner-icon="showPassword ? 'mdi-eye-off' : 'mdi-eye'"
              prepend-inner-icon="mdi-lock"
              :error-messages="errors.password ? [errors.password] : []"
              variant="outlined"
              density="comfortable"
              class="mb-1"
              @click:append-inner="showPassword = !showPassword"
              @input="validatePasswordStrength"
              @keyup.enter="handleRegister"
            />

            <!-- Password strength checklist -->
            <div v-if="form.password.length > 0" class="password-checklist mb-4">
              <div
                v-for="req in passwordRequirements"
                :key="req.key"
                class="password-checklist__item"
                :class="req.met ? 'password-checklist__item--met' : 'password-checklist__item--unmet'"
              >
                <v-icon :icon="req.met ? 'mdi-check-circle' : 'mdi-circle-outline'" size="14" />
                <span>{{ req.label }}</span>
              </div>
            </div>

            <!-- Confirm Password with show/hide -->
            <v-text-field
              v-model="form.password_confirmation"
              :label="t('auth.register.confirmPasswordLabel')"
              :type="showConfirm ? 'text' : 'password'"
              :append-inner-icon="showConfirm ? 'mdi-eye-off' : 'mdi-eye'"
              prepend-inner-icon="mdi-lock-check"
              :error-messages="errors.password_confirmation ? [errors.password_confirmation] : []"
              variant="outlined"
              density="comfortable"
              class="mb-4"
              @click:append-inner="showConfirm = !showConfirm"
              @keyup.enter="handleRegister"
            />

            <!-- Country -->
            <BaseSelect
              v-model="form.country"
              :label="t('auth.register.countryLabel')"
              :items="countries"
              :error="errors.country"
            />



            <!-- LGPD Checkbox -->
            <div class="d-flex align-center ga-2 mb-5">
              <v-checkbox
                v-model="lgpdAccepted"
                color="primary"
                density="compact"
                hide-details
              />
              <span class="text-body-2 text-medium-emphasis">
                Li e concordo com os
                <a href="#" class="text-primary" @click.prevent="showTerms = true">Termos de Uso e Política de Privacidade (LGPD)</a>
              </span>
            </div>

            <BaseButton
              :label="t('auth.register.submitButton')"
              variant="primary"
              type="submit"
              :loading="loading"
              :disabled="!lgpdAccepted || loading"
              class="w-100 mb-4"
            />
          </form>

          <div class="text-center">
            <span class="text-body-2 text-medium-emphasis">{{ t('auth.register.hasAccount') }}</span>
            <router-link to="/login" class="text-primary ml-1 font-weight-bold">{{ t('auth.register.loginLink') }}</router-link>
          </div>
        </v-card>
      </v-container>

      <NotificationToast v-model="showError" :message="errorMessage" color="error" />
      <TermsModal v-model="showTerms" @accepted="lgpdAccepted = true" />
    </v-app>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed } from 'vue'
import { useRouter } from 'vue-router'
import { useI18n } from 'vue-i18n'
import { useAuthStore } from '../stores/auth'
import BaseTextInput from '../components/atoms/BaseTextInput.vue'
import BaseSelect from '../components/atoms/BaseSelect.vue'
import BaseButton from '../components/atoms/BaseButton.vue'
import NotificationToast from '../components/molecules/NotificationToast.vue'
import TermsModal from '../components/molecules/TermsModal.vue'

const { t } = useI18n()
const router = useRouter()
const authStore = useAuthStore()

const form = reactive({
  username: '',
  email: '',
  password: '',
  password_confirmation: '',
  country: '',
})

const countries = ['Brasil', 'United States', 'Portugal', 'Argentina', 'Mexico', 'Colombia', 'Chile', 'Spain', 'France', 'Germany', 'Japan', 'Other']
const lgpdAccepted = ref(false)
const loading = ref(false)
const showError = ref(false)
const errorMessage = ref('')
const showPassword = ref(false)
const showConfirm = ref(false)
const showTerms = ref(false)
const errors = reactive({ username: '', email: '', password: '', password_confirmation: '', country: '' })

// Password strength requirements
const passwordRequirements = computed(() => [
  { key: 'length',   label: 'Mínimo 8 caracteres',      met: form.password.length >= 8 },
  { key: 'upper',    label: 'Letra maiúscula (A-Z)',     met: /[A-Z]/.test(form.password) },
  { key: 'lower',    label: 'Letra minúscula (a-z)',     met: /[a-z]/.test(form.password) },
  { key: 'number',   label: 'Número (0-9)',              met: /\d/.test(form.password) },
  { key: 'special',  label: 'Caractere especial (!@#$)', met: /[!@#$%^&*(),.?":{}|<>_\-+=\[\]\\\/`~;']/.test(form.password) },
])

const isPasswordStrong = computed(() => passwordRequirements.value.every(r => r.met))

function validatePasswordStrength() {
  if (form.password && !isPasswordStrong.value) {
    errors.password = ''  // shown via checklist
  } else {
    errors.password = ''
  }
}

async function handleRegister() {
  Object.keys(errors).forEach(k => (errors as any)[k] = '')

  if (!form.username) { errors.username = 'Nome de usuário é obrigatório'; return }
  if (!form.email) { errors.email = 'E-mail é obrigatório'; return }

  if (!isPasswordStrong.value) {
    errors.password = 'A senha não atende todos os requisitos de segurança'
    return
  }
  if (form.password !== form.password_confirmation) {
    errors.password_confirmation = t('auth.register.passwordMismatch')
    return
  }
  if (!form.country) { errors.country = 'Selecione seu país'; return }
  if (!lgpdAccepted) { errorMessage.value = 'Você precisa aceitar os Termos de Uso'; showError.value = true; return }

  loading.value = true
  try {
    await authStore.register({
      username: form.username,
      email: form.email,
      password: form.password,
      password_confirmation: form.password_confirmation,
      country: form.country,
    })
    router.push('/games')
  } catch (err: any) {
    errorMessage.value = err.response?.data?.message || t('errors.generic')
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
  opacity: 0.35;
  animation: float 8s ease-in-out infinite;
}
.auth-bg__orb--1 {
  width: 400px; height: 400px;
  background: #7c3aed;
  top: -100px; left: -100px;
  animation-delay: 0s;
}
.auth-bg__orb--2 {
  width: 300px; height: 300px;
  background: #2563eb;
  bottom: -80px; right: -80px;
  animation-delay: 3s;
}
.auth-bg__orb--3 {
  width: 200px; height: 200px;
  background: #f59e0b;
  top: 50%; left: 60%;
  animation-delay: 5s;
}
@keyframes float {
  0%, 100% { transform: translateY(0px) scale(1); }
  50% { transform: translateY(-20px) scale(1.05); }
}

.register-card {
  background: rgba(255, 255, 255, 0.04) !important;
  backdrop-filter: blur(20px);
  border: 1px solid rgba(255, 255, 255, 0.08);
}

.brand-icon {
  width: 64px;
  height: 64px;
  background: linear-gradient(135deg, #7c3aed, #2563eb);
  border-radius: 20px;
  display: flex;
  align-items: center;
  justify-content: center;
  margin: 0 auto;
  box-shadow: 0 8px 32px rgba(124, 58, 237, 0.4);
  animation: pulse-glow 3s ease-in-out infinite;
}
@keyframes pulse-glow {
  0%, 100% { box-shadow: 0 8px 32px rgba(124, 58, 237, 0.4); }
  50% { box-shadow: 0 8px 48px rgba(124, 58, 237, 0.7); }
}

.game-title {
  background: linear-gradient(135deg, #a78bfa, #60a5fa);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
  font-family: 'Fredoka One', 'Nunito', sans-serif;
  letter-spacing: 1px;
}

/* Password checklist */
.password-checklist {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 4px 16px;
  padding: 12px 16px;
  background: rgba(255,255,255,0.03);
  border-radius: 10px;
  border: 1px solid rgba(255,255,255,0.06);
  margin-bottom: 8px;
}
.password-checklist__item {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 11px;
  transition: color 0.3s ease;
}
.password-checklist__item--met {
  color: #4ade80;
}
.password-checklist__item--unmet {
  color: rgba(255,255,255,0.4);
}
</style>
