<template>
  <div class="min-h-screen overflow-x-hidden bg-white bg-[radial-gradient(#e8e8e8_1px,transparent_1px)] [background-size:40px_40px]">
    <div class="origin-top [zoom:0.8]">
      <Login
        v-if="screen === 'login'"
        @start-onboarding="navigateTo('onboarding')"
        @signed-in="navigateTo('terminal')"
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
  dashboard: '/dashboard',
  tickets: '/tickets',
  fleet: '/fleet',
  parcels: '/parcels',
  terminal: '/terminals',
  routes: '/routes',
  staff: '/staffs',
  reports: '/reports',
  settings: '/settings'
}

const dashboardPaths = new Set(Object.entries(routes)
  .filter(([name]) => !['login', 'onboarding'].includes(name))
  .map(([, path]) => path))

function screenForPath(pathname) {
  if (pathname === routes.onboarding) return 'onboarding'
  if (dashboardPaths.has(pathname)) return 'dashboard'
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
  if (screen.value === 'login' && window.location.pathname !== routes.login) {
    navigateTo('login', true)
  } else if (screen.value === 'onboarding' && window.location.pathname !== routes.onboarding) {
    navigateTo('onboarding', true)
  } else if (screen.value === 'dashboard' && !dashboardPaths.has(window.location.pathname)) {
    navigateTo('dashboard', true)
  }
  window.addEventListener('popstate', handlePopState)
})

onUnmounted(() => {
  window.removeEventListener('popstate', handlePopState)
})
</script>
