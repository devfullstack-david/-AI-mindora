<template>
  <v-textarea
    :label="label"
    :model-value="modelValue"
    :error-messages="error ? [error] : []"
    :placeholder="placeholder"
    :rows="rows"
    variant="outlined"
    density="comfortable"
    @update:model-value="$emit('update:modelValue', $event)"
  />
</template>

<script setup lang="ts">
defineProps<{
  label: string
  modelValue: string
  error?: string
  placeholder?: string
  rows?: number
}>()

defineEmits<{
  'update:modelValue': [value: string]
}>()
</script>
