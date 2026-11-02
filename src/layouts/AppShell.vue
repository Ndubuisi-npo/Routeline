<script setup>
import { computed, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { LayoutDashboard, Users, Ticket, Bus, LineChart, Settings as SettingsIcon, LogOut, Menu, IdCard, Route as RouteIcon, Building2 } from '@lucide/vue'
import { useSessionStore } from '../stores/session'
import { initials } from '../utils/bookings'
import BrandMark from '../components/BrandMark.vue'

const session = useSessionStore()
const route = useRoute()
const router = useRouter()
const mobileOpen = ref(false)

const NAV_GROUPS = [
  {
    label: 'Operations',
    items: [
      { id: 'dashboard', label: 'Dashboard', to: '/dashboard', icon: LayoutDashboard },
      { id: 'tickets', label: 'Tickets', to: '/tickets', icon: Ticket },
      { id: 'fleet', label: 'Fleet', to: '/fleet', icon: Bus },
      { id: 'drivers', label: 'Drivers', to: '/drivers', icon: IdCard }
    ]
  },
  {
    label: 'Network',
    items: [
      { id: 'routes', label: 'Routes', to: '/routes', icon: RouteIcon },
      { id: 'terminals', label: 'Terminals', to: '/terminals', icon: Building2 }
    ]
  },
  {
    label: 'Company',
    items: [
      { id: 'staff', label: 'Staff', to: '/staffs', icon: Users },
      { id: 'reports', label: 'Reports', to: '/reports', icon: LineChart },
      { id: 'settings', label: 'Settings', to: '/settings', icon: SettingsIcon }
    ]
  }
]

const groups = computed(() =>
  NAV_GROUPS.map((g) => ({ ...g, items: g.items.filter((i) => session.canSee(i.id)) })).filter((g) => g.items.length > 0)
)
const activePage = computed(() => route.meta.page)

watch(
  () => route.fullPath,
  () => {
    mobileOpen.value = false
  }
)

async function signOut() {
  await session.signOut()
  router.replace({ name: 'login' })
}
</script>

<template>
  <div class="min-h-screen w-full bg-[#FAFAF9]">
    <aside class="hidden lg:flex fixed left-0 top-0 bottom-0 w-60 bg-white border-r border-[#E7E5E4] flex-col z-30 print:hidden">
      <div class="h-14 px-5 flex items-center border-b border-[#E7E5E4]">
        <div class="flex items-center gap-2">
          <BrandMark :size="28" />
          <span class="text-sm font-bold text-[#0C0A09] tracking-tight">Routeline</span>
        </div>
      </div>
      <div class="px-5 pt-4 pb-1">
        <div class="flex items-center gap-2 min-w-0">
          <div class="w-7 h-7 rounded-md bg-[#DCFCE7] text-[#15803D] flex items-center justify-center text-[11px] font-bold flex-shrink-0">
            {{ initials(session.brandName) }}
          </div>
          <div class="min-w-0">
            <p class="text-xs font-semibold text-[#0C0A09] truncate">{{ session.brandName }}</p>
            <p v-if="session.plan" class="text-[10px] text-[#57534E] truncate">{{ session.plan }} plan</p>
          </div>
        </div>
      </div>
      <nav class="flex-1 px-3 py-3 overflow-y-auto" aria-label="Main">
        <div v-for="group in groups" :key="group.label" class="mb-4">
          <p class="px-2 mb-1 text-[11px] font-medium text-[#A8A29E]">{{ group.label }}</p>
          <ul class="space-y-0.5">
            <li v-for="item in group.items" :key="item.id">
              <router-link
                :to="item.to"
                :aria-current="item.id === activePage ? 'page' : undefined"
                class="w-full flex items-center gap-2.5 px-2 py-1.5 rounded-md text-sm transition-colors"
                :class="item.id === activePage ? 'bg-[#0C0A09] text-white font-semibold' : 'text-[#57534E] hover:bg-[#FAFAF9] hover:text-[#0C0A09] font-medium'"
              >
                <component :is="item.icon" class="w-4 h-4" :class="item.id === activePage ? 'text-white' : 'text-[#A8A29E]'" />
                {{ item.label }}
              </router-link>
            </li>
          </ul>
        </div>
      </nav>
      <div class="p-3 border-t border-[#E7E5E4]">
        <button class="w-full flex items-center gap-2.5 px-2 py-1.5 rounded-md text-sm text-[#57534E] hover:bg-[#FAFAF9] hover:text-[#0C0A09] font-medium transition-colors cursor-pointer" @click="signOut">
          <LogOut class="w-4 h-4 text-[#A8A29E]" />
          Sign out
        </button>
      </div>
    </aside>

    <template v-if="mobileOpen">
      <div class="lg:hidden fixed inset-0 bg-[#0C0A09]/40 z-40" @click="mobileOpen = false" />
      <aside class="lg:hidden fixed left-0 top-0 bottom-0 w-64 bg-white border-r border-[#E7E5E4] flex flex-col z-50 animate-slideInLeft">
        <div class="h-14 px-5 flex items-center border-b border-[#E7E5E4]">
          <div class="flex items-center gap-2">
            <BrandMark :size="28" />
            <span class="text-sm font-bold text-[#0C0A09] tracking-tight">Routeline</span>
          </div>
        </div>
        <div class="px-5 pt-4 pb-1">
          <p class="text-xs font-semibold text-[#0C0A09] truncate">{{ session.brandName }}</p>
          <p v-if="session.plan" class="text-[10px] text-[#57534E]">{{ session.plan }} plan</p>
        </div>
        <nav class="flex-1 px-3 py-3 overflow-y-auto" aria-label="Main">
          <div v-for="group in groups" :key="group.label" class="mb-4">
            <p class="px-2 mb-1 text-[11px] font-medium text-[#A8A29E]">{{ group.label }}</p>
            <ul class="space-y-0.5">
              <li v-for="item in group.items" :key="item.id">
                <router-link
                  :to="item.to"
                  class="w-full flex items-center gap-2.5 px-2 py-1.5 rounded-md text-sm transition-colors"
                  :class="item.id === activePage ? 'bg-[#0C0A09] text-white font-semibold' : 'text-[#57534E] hover:bg-[#FAFAF9] font-medium'"
                >
                  <component :is="item.icon" class="w-4 h-4" />
                  {{ item.label }}
                </router-link>
              </li>
            </ul>
          </div>
        </nav>
        <div class="p-3 border-t border-[#E7E5E4]">
          <button class="w-full flex items-center gap-2.5 px-2 py-1.5 rounded-md text-sm text-[#57534E] hover:bg-[#FAFAF9] font-medium cursor-pointer" @click="signOut">
            <LogOut class="w-4 h-4 text-[#A8A29E]" />
            Sign out
          </button>
        </div>
      </aside>
    </template>

    <div class="lg:ml-60 flex flex-col min-h-screen">
      <header class="sticky top-0 z-20 bg-white/90 backdrop-blur-md border-b border-[#E7E5E4] print:hidden">
        <div class="flex items-center justify-between px-4 sm:px-6 lg:px-8 h-14">
          <button class="lg:hidden p-1.5 -ml-1.5 rounded-md hover:bg-[#F5F5F4] text-[#0C0A09] cursor-pointer" aria-label="Open menu" @click="mobileOpen = true">
            <Menu class="w-5 h-5" />
          </button>
          <div class="hidden lg:block" />
          <router-link to="/settings" class="flex items-center gap-2.5 pl-1.5 pr-2.5 py-1 rounded-lg hover:bg-[#F5F5F4] transition-colors">
            <div class="w-7 h-7 rounded-full bg-[#0C0A09] text-white text-[11px] font-bold flex items-center justify-center">{{ session.userInitials || '?' }}</div>
            <div class="text-left hidden sm:block">
              <p class="text-xs font-semibold text-[#0C0A09] leading-tight">{{ session.user?.name }}</p>
              <p class="text-[10px] text-[#57534E] leading-tight">{{ session.roleLabel }}</p>
            </div>
          </router-link>
        </div>
      </header>

      <main class="flex-1 px-4 sm:px-6 lg:px-8 py-6 lg:py-8 pb-16">
        <router-view />
      </main>
    </div>
  </div>
</template>
