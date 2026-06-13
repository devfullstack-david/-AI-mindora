<template>
  <AppLayout v-if="authStore.isAuthenticated">
    <router-view />
  </AppLayout>
  <router-view v-else />
</template>

<script setup lang="ts">
import { useAuthStore } from './stores/auth'
import AppLayout from './layouts/AppLayout.vue'

const authStore = useAuthStore()
</script>

<style>
html, body {
  margin: 0;
  padding: 0;
  background: #121212;
}
</style>
