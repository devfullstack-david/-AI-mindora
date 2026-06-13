<template>
  <v-chip :color="color" :size="size" variant="flat">
    <slot />
  </v-chip>
</template>

<script setup lang="ts">
defineProps<{
  color?: string
  size?: string
}>()
</script>
