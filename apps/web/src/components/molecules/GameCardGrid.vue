<template>
  <v-row>
    <v-col
      v-for="game in games"
      :key="game.id"
      cols="12"
      sm="6"
      md="4"
      lg="3"
      class="d-flex"
    >
      <GameCard :game="game">
        <template #actions>
          <slot name="card-actions" :game="game" />
        </template>
      </GameCard>
    </v-col>
  </v-row>
</template>

<script setup lang="ts">
import GameCard from './GameCard.vue'

defineProps<{
  games: any[]
}>()
</script>
