<template>
  <div class="empty-state d-flex flex-column align-center justify-center py-12">
    <v-icon :icon="icon" size="64" color="grey-darken-1" class="mb-4" />
    <p class="text-body-1 text-medium-emphasis">{{ message }}</p>
  </div>
</template>

<script setup lang="ts">
defineProps<{
  message: string
  icon?: string
}>()
</script>
