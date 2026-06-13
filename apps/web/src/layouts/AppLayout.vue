<template>
  <v-app>
    <!-- Sidebar Navigation -->
    <v-navigation-drawer v-model="drawer" :rail="rail" permanent class="game-sidebar">
      <!-- Logo -->
      <div class="sidebar-logo" :class="{ 'sidebar-logo--rail': rail }" @click="rail = !rail">
        <div class="sidebar-logo__icon">
          <v-icon icon="mdi-brain" size="22" color="white" />
        </div>
        <Transition name="slide-fade">
          <span v-if="!rail" class="sidebar-logo__text">Mindora</span>
        </Transition>
      </div>

      <v-divider class="sidebar-divider" />

      <v-list density="compact" nav class="sidebar-nav pa-2">
        <template v-if="!rail">
          <p class="sidebar-section-label px-3 mb-1">{{ t('sidebar.games') }}</p>
        </template>
        <SidebarItem :label="t('sidebar.allGames')" to="/games" icon="mdi-gamepad-variant" exact />
        <SidebarItem :label="t('sidebar.inProgress')" to="/games/in-progress" icon="mdi-clock-outline" />
        <SidebarItem :label="t('sidebar.completed')" to="/games/completed" icon="mdi-check-circle-outline" />

        <v-divider class="sidebar-divider my-3" />
        <template v-if="!rail">
          <p class="sidebar-section-label px-3 mb-1">{{ t('sidebar.myGames') }}</p>
        </template>
        <SidebarItem :label="t('sidebar.createGame')" to="/my-games/create" icon="mdi-plus-circle-outline" />
        <SidebarItem :label="t('sidebar.myCreatedGames')" to="/my-games" icon="mdi-folder-outline" exact />
        <SidebarItem :label="t('sidebar.pendingReview')" to="/my-games/pending-review" icon="mdi-clipboard-check-outline" />

        <v-divider class="sidebar-divider my-3" />
        <template v-if="!rail">
          <p class="sidebar-section-label px-3 mb-1">{{ t('sidebar.settings') }}</p>
        </template>
        <SidebarItem :label="t('sidebar.profile')" to="/profile" icon="mdi-account-outline" />
      </v-list>
    </v-navigation-drawer>

    <!-- App Bar -->
    <v-app-bar flat class="game-appbar" elevation="0">
      <v-app-bar-nav-icon @click="rail = !rail">
        <v-icon :icon="rail ? 'mdi-menu-open' : 'mdi-menu'" />
      </v-app-bar-nav-icon>

      <div class="appbar-brand ml-2">
        <span class="appbar-brand__text">Mindora</span>
      </div>

      <v-spacer />

      <LocaleSwitcher />

      <!-- User menu -->
      <v-menu>
        <template #activator="{ props }">
          <v-btn v-bind="props" icon class="ml-2 user-menu-btn">
            <v-avatar size="34" class="user-avatar">
              <v-img v-if="authStore.user?.avatar_url" :src="getAvatarUrl(authStore.user.avatar_url)" />
              <v-icon v-else icon="mdi-account" size="20" />
            </v-avatar>
          </v-btn>
        </template>
        <v-list density="compact" class="user-menu-list rounded-xl" min-width="220">
          <div class="user-menu-header pa-4">
            <v-avatar size="40" color="primary" class="mb-2">
              <v-img v-if="authStore.user?.avatar_url" :src="getAvatarUrl(authStore.user.avatar_url)" />
              <v-icon v-else icon="mdi-account" size="22" />
            </v-avatar>
            <p class="text-subtitle-2 font-weight-bold">{{ authStore.user?.username }}</p>
            <p class="text-caption text-medium-emphasis">{{ authStore.user?.email }}</p>
          </div>
          <v-divider />
          <v-list-item prepend-icon="mdi-account" :title="t('sidebar.profile')" to="/profile" class="mt-1" />
          <v-list-item prepend-icon="mdi-logout" title="Sair" class="text-error" @click="handleLogout" />
        </v-list>
      </v-menu>
    </v-app-bar>

    <!-- Main content -->
    <v-main class="game-main">
      <v-container fluid class="pa-6 pa-md-8">
        <slot />
      </v-container>
    </v-main>
  </v-app>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useI18n } from 'vue-i18n'
import { useAuthStore } from '../stores/auth'
import { getAvatarUrl } from '../utils/avatar'
import SidebarItem from '../components/molecules/SidebarItem.vue'
import LocaleSwitcher from '../components/atoms/LocaleSwitcher.vue'

const { t } = useI18n()
const authStore = useAuthStore()
const router = useRouter()

const drawer = ref(true)
const rail = ref(false)

function handleLogout() {
  authStore.logout()
  router.push('/login')
}
</script>

<style scoped>
/* ──────── Sidebar ──────── */
.game-sidebar {
  background: linear-gradient(180deg, #12002a 0%, #0e0020 100%) !important;
  border-right: 1px solid rgba(255, 255, 255, 0.06) !important;
}
.sidebar-logo {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 16px 14px;
  cursor: pointer;
  transition: background 0.2s ease;
  border-radius: 12px;
  margin: 8px 8px 0;
}
.sidebar-logo:hover {
  background: rgba(255,255,255,0.05);
}
.sidebar-logo--rail {
  justify-content: center;
  gap: 0;
}
.sidebar-logo__icon {
  width: 36px; height: 36px;
  background: linear-gradient(135deg, #7c3aed, #2563eb);
  border-radius: 10px;
  display: flex; align-items: center; justify-content: center;
  flex-shrink: 0;
  box-shadow: 0 4px 12px rgba(124,58,237,0.5);
}
.sidebar-logo__text {
  font-family: 'Fredoka One', 'Nunito', sans-serif;
  font-size: 20px;
  font-weight: 700;
  background: linear-gradient(135deg, #a78bfa, #60a5fa);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
  white-space: nowrap;
}
.sidebar-divider {
  border-color: rgba(255,255,255,0.06) !important;
}
.sidebar-section-label {
  font-size: 10px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 1.2px;
  color: rgba(255,255,255,0.3);
  margin-bottom: 4px;
}
.slide-fade-enter-active, .slide-fade-leave-active {
  transition: opacity 0.2s ease, transform 0.2s ease;
}
.slide-fade-enter-from, .slide-fade-leave-to {
  opacity: 0;
  transform: translateX(-8px);
}

/* ──────── App Bar ──────── */
.game-appbar {
  background: rgba(10, 8, 20, 0.85) !important;
  backdrop-filter: blur(16px);
  border-bottom: 1px solid rgba(255,255,255,0.06) !important;
}
.appbar-brand__text {
  font-family: 'Fredoka One', 'Nunito', sans-serif;
  font-size: 18px;
  font-weight: 700;
  background: linear-gradient(135deg, #a78bfa, #60a5fa);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}
.user-menu-btn {
  transition: transform 0.2s ease !important;
}
.user-menu-btn:hover {
  transform: scale(1.08);
}
.user-avatar {
  border: 2px solid rgba(124, 58, 237, 0.6);
}

/* ──────── User Menu ──────── */
.user-menu-list {
  background: #1a1030 !important;
  border: 1px solid rgba(255,255,255,0.08);
}
.user-menu-header {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
}

/* ──────── Main ──────── */
.game-main {
  background: radial-gradient(ellipse at top left, #1a0a3e 0%, #0a0814 50%, #080614 100%);
  min-height: 100vh;
}
</style>
