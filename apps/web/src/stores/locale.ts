import { defineStore } from 'pinia'
import { i18n } from '../i18n'

export const useLocaleStore = defineStore('locale', () => {
  const locale = i18n.global.locale

  function setLocale(newLocale: 'pt-BR' | 'en-US') {
    locale.value = newLocale
    localStorage.setItem('locale', newLocale)
  }

  function initLocale(userLocale?: string) {
    const saved = localStorage.getItem('locale')
    const target = userLocale || saved || 'pt-BR'
    setLocale(target as 'pt-BR' | 'en-US')
  }

  return { locale, setLocale, initLocale }
})
