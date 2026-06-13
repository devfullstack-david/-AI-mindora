<template>
  <v-btn
    :type="type"
    :color="variantColor"
    :loading="loading"
    :disabled="disabled"
    :variant="buttonVariant"
    rounded="lg"
    @click="$emit('click')"
  >
    {{ label }}
  </v-btn>
</template>

<script setup lang="ts">
import { computed } from 'vue'

const props = withDefaults(defineProps<{
  label: string
  variant?: 'primary' | 'secondary' | 'danger'
  loading?: boolean
  disabled?: boolean
  type?: 'button' | 'submit' | 'reset'
}>(), {
  type: 'button'
})

defineEmits<{
  click: []
}>()

const variantColor = computed(() => {
  switch (props.variant) {
    case 'danger': return 'error'
    case 'secondary': return 'secondary'
    default: return 'primary'
  }
})

const buttonVariant = computed(() => {
  return props.variant === 'secondary' ? 'outlined' : 'elevated'
})
</script>
