<template>
  <v-dialog :model-value="modelValue" max-width="680" scrollable @update:model-value="$emit('update:modelValue', $event)">
    <v-card class="terms-modal" rounded="xl">
      <v-card-title class="terms-modal__header d-flex align-center ga-3 pa-6 pb-4">
        <v-icon icon="mdi-shield-check" color="primary" size="28" />
        <span class="text-h6 font-weight-bold">Termos de Uso &amp; Política de Privacidade (LGPD)</span>
      </v-card-title>

      <v-divider />

      <v-card-text class="terms-modal__body pa-6" style="max-height: 420px; overflow-y: auto;">
        <h3 class="text-subtitle-1 font-weight-bold mb-2">1. Aceitação dos Termos</h3>
        <p class="text-body-2 mb-4 text-medium-emphasis">
          Ao se cadastrar no <strong>Mindora</strong>, você concorda com estes Termos de Uso e nossa Política de Privacidade.
          Se não concordar, por favor, não utilize a plataforma.
        </p>

        <h3 class="text-subtitle-1 font-weight-bold mb-2">2. Uso da Plataforma</h3>
        <p class="text-body-2 mb-4 text-medium-emphasis">
          O Mindora é uma plataforma de jogos educativos. Você se compromete a usar a plataforma de forma ética,
          não publicar conteúdo ofensivo, ilegal ou que viole direitos de terceiros.
        </p>

        <h3 class="text-subtitle-1 font-weight-bold mb-2">3. Proteção de Dados (LGPD)</h3>
        <p class="text-body-2 mb-4 text-medium-emphasis">
          Em conformidade com a <strong>Lei Geral de Proteção de Dados (Lei nº 13.709/2018)</strong>, coletamos apenas
          os dados estritamente necessários para o funcionamento do serviço: nome de usuário, e-mail e país de origem.
        </p>

        <h3 class="text-subtitle-1 font-weight-bold mb-2">4. Uso dos Dados</h3>
        <p class="text-body-2 mb-4 text-medium-emphasis">
          Seus dados são utilizados exclusivamente para:
        </p>
        <ul class="text-body-2 text-medium-emphasis mb-4 pl-4">
          <li>Autenticação e personalização da experiência</li>
          <li>Comunicação sobre sua conta</li>
          <li>Melhoria contínua da plataforma</li>
        </ul>
        <p class="text-body-2 mb-4 text-medium-emphasis">
          <strong>Não compartilhamos seus dados com terceiros</strong> sem seu consentimento expresso, exceto quando
          exigido por lei.
        </p>

        <h3 class="text-subtitle-1 font-weight-bold mb-2">5. Seus Direitos</h3>
        <p class="text-body-2 mb-4 text-medium-emphasis">
          Você tem direito a: acessar seus dados, corrigir informações incorretas, solicitar exclusão da conta e
          revogar consentimento a qualquer momento. Entre em contato pelo suporte da plataforma.
        </p>

        <h3 class="text-subtitle-1 font-weight-bold mb-2">6. Segurança</h3>
        <p class="text-body-2 mb-4 text-medium-emphasis">
          Adotamos medidas técnicas e organizacionais para proteger seus dados contra acesso não autorizado,
          perda ou destruição.
        </p>

        <h3 class="text-subtitle-1 font-weight-bold mb-2">7. Contato</h3>
        <p class="text-body-2 text-medium-emphasis">
          Para dúvidas sobre esta política, entre em contato: <strong>suporte@mindora.app</strong>
        </p>
      </v-card-text>

      <v-divider />

      <v-card-actions class="pa-6 ga-3">
        <v-btn variant="text" color="medium-emphasis" @click="$emit('update:modelValue', false)">
          Fechar
        </v-btn>
        <v-spacer />
        <v-btn
          variant="elevated"
          color="primary"
          prepend-icon="mdi-check-circle"
          class="px-6"
          @click="accept"
        >
          Aceitar e Continuar
        </v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>

<script setup lang="ts">
defineProps<{ modelValue: boolean }>()
const emit = defineEmits<{
  'update:modelValue': [value: boolean]
  'accepted': []
}>()

function accept() {
  emit('accepted')
  emit('update:modelValue', false)
}
</script>

<style scoped>
.terms-modal {
  background: #1e1e2e !important;
}
.terms-modal__header {
  background: linear-gradient(135deg, #1e1e2e 0%, #2a2a3e 100%);
}
.terms-modal__body ul {
  list-style: disc;
}
</style>
