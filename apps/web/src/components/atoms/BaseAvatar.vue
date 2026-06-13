<template>
  <v-avatar :size="size" :color="color">
    <v-img v-if="src" :src="getAvatarUrl(src)" :alt="alt" />
    <v-icon v-else icon="mdi-account" />
  </v-avatar>
</template>

<script setup lang="ts">
import { getAvatarUrl } from '../../utils/avatar'

defineProps<{
  src?: string | null
  alt?: string
  size?: number | string
  color?: string
}>()
</script>
