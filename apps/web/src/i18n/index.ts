import { createI18n } from 'vue-i18n'
import ptBR from './locales/pt-BR'
import enUS from './locales/en-US'

export const i18n = createI18n({
  legacy: false,
  locale: localStorage.getItem('locale') || import.meta.env.VITE_DEFAULT_LOCALE || 'pt-BR',
  fallbackLocale: 'pt-BR',
  messages: { 'pt-BR': ptBR, 'en-US': enUS },
})
