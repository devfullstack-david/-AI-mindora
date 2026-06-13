import { createVuetify } from 'vuetify'
import * as components from 'vuetify/components'
import * as directives from 'vuetify/directives'
import 'vuetify/styles'
import '@mdi/font/css/materialdesignicons.css'

export const vuetify = createVuetify({
  components,
  directives,
  theme: {
    defaultTheme: 'dark',
    themes: {
      dark: {
        dark: true,
        colors: {
          primary: '#7c3aed',
          secondary: '#2563eb',
          background: '#080614',
          surface: '#12001f',
          error: '#f43f5e',
          success: '#22c55e',
          warning: '#f59e0b',
          info: '#38bdf8',
        },
      },
    },
  },
  defaults: {
    global: {
      fontFamily: "'Nunito', sans-serif",
    },
    VCard: {
      style: "font-family: 'Nunito', sans-serif;",
    },
    VBtn: {
      style: "font-family: 'Nunito', sans-serif; font-weight: 700; letter-spacing: 0.5px; border-radius: 10px;",
    },
  },
})
