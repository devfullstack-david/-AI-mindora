<template>
  <v-select
    :label="label"
    :model-value="modelValue"
    :items="items"
    :error-messages="error ? [error] : []"
    variant="outlined"
    density="comfortable"
    @update:model-value="$emit('update:modelValue', $event)"
  />
</template>

<script setup lang="ts">
defineProps<{
  label: string
  modelValue: string
  items: { title: string; value: string }[] | string[]
  error?: string
}>()

defineEmits<{
  'update:modelValue': [value: string]
}>()
</script>
