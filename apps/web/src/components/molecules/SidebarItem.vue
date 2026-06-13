<template>
  <v-list-item
    :to="to"
    :prepend-icon="icon"
    :active="isActive"
    rounded="xl"
    class="sidebar-item"
    :class="{ 'sidebar-item--active': isActive }"
  >
    <v-list-item-title class="sidebar-item__label">{{ label }}</v-list-item-title>
  </v-list-item>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useRoute } from 'vue-router'

const props = defineProps<{
  label: string
  to: string
  icon?: string
  exact?: boolean
}>()

const route = useRoute()
const isActive = computed(() => {
  if (props.exact) {
    return route.path === props.to
  }
  return route.path === props.to || route.path.startsWith(props.to + '/')
})
</script>

<style scoped>
.sidebar-item {
  margin-bottom: 2px;
  transition: background 0.2s ease, transform 0.15s ease !important;
  color: rgba(255,255,255,0.55) !important;
  border-radius: 12px !important;
}
.sidebar-item:hover {
  background: rgba(255,255,255,0.07) !important;
  color: rgba(255,255,255,0.9) !important;
  transform: translateX(2px);
}
.sidebar-item--active {
  background: linear-gradient(135deg, rgba(124,58,237,0.3), rgba(37,99,235,0.2)) !important;
  color: white !important;
  border: 1px solid rgba(124,58,237,0.3);
}
.sidebar-item__label {
  font-weight: 600;
  font-size: 13px;
  font-family: 'Nunito', sans-serif;
}
</style>
