<template>
  <div class="min-h-screen bg-[#fafafa] text-black">
    <aside class="fixed inset-y-0 left-0 z-20 w-[300px] border-r border-[#e5e5e5] bg-white">
      <div class="flex h-[68px] items-center gap-3 border-b border-[#e5e5e5] px-6">
        <div class="grid h-[34px] w-[34px] place-items-center rounded-[8px] bg-black">
          <svg class="h-5 w-5" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path d="M7.5 7.5c3.7 0 6.7 3 6.7 6.7" stroke="#fff" stroke-width="2.4" stroke-linecap="round" />
            <path d="M15.7 16.4h.1" stroke="#22c55e" stroke-width="5" stroke-linecap="round" />
          </svg>
        </div>
        <span class="text-[18px] font-bold">Routeline</span>
      </div>

      <div class="flex min-h-[calc(100vh-68px)] flex-col justify-between px-[15px] py-7">
        <div>
          <button type="button" class="mb-8 flex w-full items-center justify-between rounded-[10px] px-2 py-1 text-left">
            <span class="flex items-center gap-3">
              <span class="grid h-[35px] w-[35px] place-items-center rounded-[8px] bg-[#c9f7d9] text-[14px] font-bold text-[#057a35]">GT</span>
              <span>
                <strong class="block text-[16px] leading-tight">GUO Transport</strong>
                <small class="text-[13px] text-[#555]">Growth plan</small>
              </span>
            </span>
            <svg class="h-4 w-4 text-[#9b9b9b]" viewBox="0 0 20 20" fill="none" aria-hidden="true">
              <path d="m6 8 4 4 4-4" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" />
            </svg>
          </button>

          <p class="mb-4 px-2 text-[12px] font-bold uppercase tracking-[0.24em] text-[#a0a0a0]">Workspace</p>
          <nav class="space-y-1">
            <button
              v-for="item in workspaceItems"
              :key="item.value"
              type="button"
              class="flex h-[41px] w-full cursor-pointer items-center gap-3 rounded-[6px] px-[10px] text-left text-[18px] font-semibold"
              :class="activePage === item.value ? 'bg-black text-white' : 'text-[#333] hover:bg-[#f4f4f4]'"
              @click="navigateToPage(item.value)">
              <span v-html="item.icon"></span>
              {{ item.label }}
            </button>
          </nav>
        </div>
      </div>
    </aside>

    <header class="fixed left-[300px] right-0 top-0 z-10 flex h-[69px] items-center justify-between border-b border-[#e5e5e5] bg-white px-10">
      <label class="relative block w-full max-w-[560px]">
        <svg class="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-[#9b9b9b]" viewBox="0 0 20 20" fill="none" aria-hidden="true">
          <circle cx="9" cy="9" r="5.5" stroke="currentColor" stroke-width="1.5" />
          <path d="m13 13 3 3" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" />
        </svg>
        <input v-model="globalSearch" class="h-[42px] w-full rounded-[9px] border border-[#dfdfdf] bg-white pl-12 pr-4 text-[18px] outline-none placeholder:text-[#9b9b9b] focus:border-[#111]" placeholder="Search staff, tickets, parcels..." />
      </label>

      <div class="flex items-center gap-7">
        <button type="button" class="relative grid h-9 w-9 place-items-center text-[#202020]" aria-label="Notifications">
          <span class="absolute right-[7px] top-[5px] h-2 w-2 rounded-full border border-white bg-[#138444]"></span>
          <svg class="h-5 w-5" viewBox="0 0 20 20" fill="none" aria-hidden="true">
            <path d="M6 8a4 4 0 0 1 8 0v3.5l1.5 2h-11l1.5-2V8Zm2.5 7.5a1.8 1.8 0 0 0 3 0" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" />
          </svg>
        </button>

        <div class="relative">
          <button type="button" class="flex items-center gap-3" @click="isProfileMenuOpen = !isProfileMenuOpen">
            <span class="grid h-[35px] w-[35px] place-items-center rounded-full bg-black text-[14px] font-bold text-white">JD</span>
            <span class="text-[16px] font-bold">Jane Doe</span>
            <svg class="h-4 w-4 text-[#444]" viewBox="0 0 20 20" fill="none" aria-hidden="true">
              <path d="m6 8 4 4 4-4" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" />
            </svg>
          </button>

          <div v-if="isProfileMenuOpen" class="absolute right-0 top-12 w-[180px] rounded-[9px] border border-[#dfdfdf] bg-white p-2 shadow-[0_12px_28px_rgba(0,0,0,0.12)]">
            <button type="button" class="h-10 w-full rounded-[7px] px-3 text-left text-[15px] font-bold hover:bg-[#f4f4f4]" @click="handleLogout">
              {{ isLoggingOut ? 'Logging out...' : 'Logout' }}
            </button>
            <p v-if="logoutError" class="px-3 py-2 text-[12px] font-semibold text-[#b42318]">{{ logoutError }}</p>
          </div>
        </div>
      </div>
    </header>

    <main class="ml-[300px] pt-[69px]">
      <component :is="activeComponent" />
    </main>
  </div>
</template>

<script setup>
import { computed, onMounted, onUnmounted, ref } from 'vue'
import { logout } from '../services/auth'
import DashboardHome from './dashboard.vue'
import Tickets from './tickets.vue'
import Fleet from './fleet.vue'
import Drivers from './drivers.vue'
import Parcel from './parcel.vue'
import Staff from './staff.vue'
import Terminal from './terminal.vue'
import Routes from './routes.vue'
import Reports from './reports.vue'
import Settings from './settings.vue'

const emit = defineEmits(['logged-out'])
const globalSearch = ref('')
const pagePaths = {
  dashboard: '/dashboard',
  tickets: '/tickets',
  fleet: '/fleet',
  drivers: '/drivers',
  parcels: '/parcels',
  terminal: '/terminals',
  routes: '/routes',
  staff: '/staffs',
  reports: '/reports',
  settings: '/settings'
}

function pageForPath(pathname) {
  return Object.entries(pagePaths).find(([, path]) => path === pathname)?.[0] || 'staff'
}

const activePage = ref(pageForPath(window.location.pathname))
const isProfileMenuOpen = ref(false)
const isLoggingOut = ref(false)
const logoutError = ref('')

const workspaceItems = [
  { value: 'dashboard', label: 'Dashboard', icon: '<svg class="h-5 w-5" viewBox="0 0 20 20" fill="none"><path d="M4 4h5v5H4V4Zm7 0h5v5h-5V4ZM4 11h5v5H4v-5Zm7 0h5v5h-5v-5Z" stroke="currentColor" stroke-width="1.4"/></svg>' },
  { value: 'staff', label: 'Staff', icon: '<svg class="h-5 w-5" viewBox="0 0 20 20" fill="none"><path d="M7.5 10a3 3 0 1 0 0-6 3 3 0 0 0 0 6Zm-5 6a5 5 0 0 1 10 0M14 9.5a2.2 2.2 0 1 0 0-4.4M13.5 12.5A4 4 0 0 1 17.5 16" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/></svg>' },
  { value: 'terminal', label: 'Terminals', icon: '<svg class="h-5 w-5" viewBox="0 0 20 20" fill="none"><path d="M4 5h12v3H4V5Zm0 7h12v3H4v-3Zm2-10h2v2H6V2Zm6 0h2v2h-2V2Z" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/></svg>' },
  { value: 'fleet', label: 'Fleet', icon: '<svg class="h-5 w-5" viewBox="0 0 20 20" fill="none"><path d="M4 8h11l2 3v4H3V9a1 1 0 0 1 1-1Z" stroke="currentColor" stroke-width="1.4"/><path d="M6 15.5a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3Zm8 0a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3Z" stroke="currentColor" stroke-width="1.4"/></svg>' },
  { value: 'routes', label: 'Routes', icon: '<svg class="h-5 w-5" viewBox="0 0 20 20" fill="none"><circle cx="5" cy="5" r="2" stroke="currentColor" stroke-width="1.4"/><circle cx="15" cy="15" r="2" stroke="currentColor" stroke-width="1.4"/><path d="M6.5 6.5 8 8a3 3 0 0 0 3 3l1.5 1.5" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/></svg>' },
  { value: 'drivers', label: 'Drivers', icon: '<svg class="h-5 w-5" viewBox="0 0 20 20" fill="none"><circle cx="10" cy="7" r="3" stroke="currentColor" stroke-width="1.4"/><path d="M4.5 16.5a5.5 5.5 0 0 1 11 0" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/><path d="M14.5 4.5A3 3 0 0 1 15 10.4" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/></svg>' },
  { value: 'tickets', label: 'Tickets', icon: '<svg class="h-5 w-5" viewBox="0 0 20 20" fill="none"><path d="M3 7h14v3a2 2 0 0 0 0 4v3H3v-3a2 2 0 0 0 0-4V7Z" stroke="currentColor" stroke-width="1.4"/><path d="M8 7v10" stroke="currentColor" stroke-width="1.4" stroke-dasharray="2 2"/></svg>' },
  { value: 'parcels', label: 'Parcels', icon: '<svg class="h-5 w-5" viewBox="0 0 20 20" fill="none"><path d="m10 3 6 3.5v7L10 17l-6-3.5v-7L10 3Z" stroke="currentColor" stroke-width="1.4"/><path d="m4.5 6.8 5.5 3.1 5.5-3.1M10 10v6.5" stroke="currentColor" stroke-width="1.4"/></svg>' },
  { value: 'reports', label: 'Reports', icon: '<svg class="h-5 w-5" viewBox="0 0 20 20" fill="none"><path d="M4 15h12M5 12l3-3 2.5 2.5L15 6" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/></svg>' },
  { value: 'settings', label: 'Settings', icon: '<svg class="h-5 w-5" viewBox="0 0 20 20" fill="none"><path d="M10 12.8a2.8 2.8 0 1 0 0-5.6 2.8 2.8 0 0 0 0 5.6Z" stroke="currentColor" stroke-width="1.4"/><path d="M15.6 11.4a6 6 0 0 0 .1-1.4l1.5-1.1-1.5-2.6-1.8.7a6 6 0 0 0-1.2-.7L12.5 4h-3l-.3 2.3A6 6 0 0 0 8 7l-1.8-.7-1.5 2.6L6.2 10a6 6 0 0 0 0 1.4l-1.5 1.1 1.5 2.6 1.8-.7c.4.3.8.5 1.2.7l.3 2.3h3l.3-2.3c.4-.2.8-.4 1.2-.7l1.8.7 1.5-2.6-1.7-1.1Z" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round"/></svg>' }
]

const pages = {
  dashboard: DashboardHome,
  tickets: Tickets,
  fleet: Fleet,
  drivers: Drivers,
  parcels: Parcel,
  staff: Staff,
  terminal: Terminal,
  routes: Routes,
  reports: Reports,
  settings: Settings
}

const activeComponent = computed(() => pages[activePage.value] || Staff)

function navigateToPage(page) {
  const path = pagePaths[page]
  if (!path || page === activePage.value) return

  window.history.pushState({}, '', path)
  activePage.value = page
}

function handlePopState() {
  activePage.value = pageForPath(window.location.pathname)
}

onMounted(() => {
  window.addEventListener('popstate', handlePopState)
})

onUnmounted(() => {
  window.removeEventListener('popstate', handlePopState)
})

async function handleLogout() {
  if (isLoggingOut.value) return

  logoutError.value = ''
  isLoggingOut.value = true

  try {
    await logout()
    emit('logged-out')
  } catch (error) {
    logoutError.value = error.message
  } finally {
    isLoggingOut.value = false
  }
}
</script>
