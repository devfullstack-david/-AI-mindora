<template>
  <v-data-table
    :headers="headers"
    :items="items"
    :loading="loading"
    class="elevation-1"
  >
    <template v-for="(_, name) in $slots" #[name]="slotData">
      <slot :name="name" v-bind="slotData || {}" />
    </template>
  </v-data-table>
</template>

<script setup lang="ts">
defineProps<{
  headers: { key: string; title: string }[]
  items: object[]
  loading?: boolean
}>()
</script>
