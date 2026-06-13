<template>
  <v-card :rounded="rounded" :elevation="elevation" class="base-card">
    <slot />
  </v-card>
</template>

<script setup lang="ts">
defineProps<{
  rounded?: string
  elevation?: number
}>()
</script>

<style scoped>
.base-card {
  border-radius: 12px;
}
</style>
