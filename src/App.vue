<template>
  <div class="min-h-screen overflow-x-hidden bg-white bg-[radial-gradient(#e8e8e8_1px,transparent_1px)] [background-size:40px_40px]">
    <div class="origin-top [zoom:0.8]">
      <Login
        v-if="screen === 'login'"
        @start-onboarding="navigateTo('onboarding')"
        @signed-in="navigateTo('dashboard')"
      />
      <Onboarding
        v-else-if="screen === 'onboarding'"
        @back-to-login="navigateTo('login')"
        @setup-complete="navigateTo('dashboard')"
      />
      <Dashboard v-else @logged-out="navigateTo('login')" />
    </div>
  </div>
</template>

<script setup>
import { onMounted, onUnmounted, ref } from 'vue'
import Login from './Login.vue'
import Onboarding from './onboarding/Onboarding.vue'
import Dashboard from './dashboard/dashboardroot.vue'

const routes = {
  login: '/login',
  onboarding: '/onboard',
  dashboard: '/dashboard'
}

function screenForPath(pathname) {
  if (pathname === routes.onboarding) return 'onboarding'
  if (pathname === routes.dashboard) return 'dashboard'
  return 'login'
}

const screen = ref(screenForPath(window.location.pathname))

function navigateTo(nextScreen, replace = false) {
  const path = routes[nextScreen]
  const method = replace ? 'replaceState' : 'pushState'

  window.history[method]({}, '', path)
  screen.value = nextScreen
}

function handlePopState() {
  screen.value = screenForPath(window.location.pathname)
}

onMounted(() => {
  if (window.location.pathname !== routes[screen.value]) {
    navigateTo(screen.value, true)
  }
  window.addEventListener('popstate', handlePopState)
})

onUnmounted(() => {
  window.removeEventListener('popstate', handlePopState)
})
</script>
