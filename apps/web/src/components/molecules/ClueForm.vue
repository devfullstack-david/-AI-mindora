<template>
  <div class="clue-form">
    <div v-for="(clue, index) in clues" :key="index" class="d-flex align-center ga-2 mb-2">
      <v-text-field
        :model-value="clue"
        :label="`${t('games.solve.clue')} ${index + 1}`"
        variant="outlined"
        density="comfortable"
        hide-details
        @update:model-value="updateClue(index, $event)"
      />
      <v-btn icon="mdi-close" size="small" variant="text" color="error" @click="removeClue(index)" />
    </div>
    <v-btn
      v-if="clues.length < 3"
      prepend-icon="mdi-plus"
      variant="text"
      color="primary"
      size="small"
      @click="addClue"
    >
      {{ t('games.create.addClueButton') }}
    </v-btn>
  </div>
</template>

<script setup lang="ts">
import { useI18n } from 'vue-i18n'

const { t } = useI18n()

const props = defineProps<{
  clues: string[]
}>()

const emit = defineEmits<{
  'update:clues': [value: string[]]
}>()

function addClue() {
  emit('update:clues', [...props.clues, ''])
}

function removeClue(index: number) {
  const updated = [...props.clues]
  updated.splice(index, 1)
  emit('update:clues', updated)
}

function updateClue(index: number, value: string) {
  const updated = [...props.clues]
  updated[index] = value
  emit('update:clues', updated)
}
</script>
