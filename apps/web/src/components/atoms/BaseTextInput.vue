<template>
  <v-text-field
    v-bind="$attrs"
    :label="label"
    :model-value="modelValue"
    :type="type"
    :error-messages="error ? [error] : []"
    :placeholder="placeholder"
    :required="required"
    variant="outlined"
    density="comfortable"
    @update:model-value="$emit('update:modelValue', $event)"
  />
</template>

<script setup lang="ts">
defineProps<{
  label: string
  modelValue: string
  type?: string
  error?: string
  placeholder?: string
  required?: boolean
}>()

defineEmits<{
  'update:modelValue': [value: string]
}>()
</script>
