<template>
  <section class="px-10 py-11">
    <div class="mb-8 flex items-start justify-between gap-6">
      <div>
        <h1 class="text-[32px] font-bold leading-none tracking-[-0.04em]">Routes</h1>
        <p class="mt-3 text-[18px] text-[#2d2d2d]">Manage the routes your fleet operates between terminals.</p>
      </div>
      <button type="button" class="flex h-[46px] cursor-pointer items-center gap-3 rounded-[9px] bg-black px-5 text-[18px] font-bold text-white hover:bg-[#202020]" @click="openDrawer">
        <svg class="h-5 w-5" viewBox="0 0 20 20" fill="none" aria-hidden="true">
          <path d="M10 4v12M4 10h12" stroke="currentColor" stroke-width="2" stroke-linecap="round" />
        </svg>
        Add route
      </button>
    </div>

    <div class="mb-5 grid grid-cols-[1fr_238px] gap-3">
      <label class="relative block">
        <svg class="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-[#9b9b9b]" viewBox="0 0 20 20" fill="none" aria-hidden="true">
          <circle cx="9" cy="9" r="5.5" stroke="currentColor" stroke-width="1.5" />
          <path d="m13 13 3 3" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" />
        </svg>
        <input v-model="routeSearch" class="h-[47px] w-full rounded-[9px] border border-[#dfdfdf] bg-white pl-12 pr-4 text-[18px] outline-none placeholder:text-[#9b9b9b] focus:border-[#111]" placeholder="Search by origin, destination or code..." />
      </label>

      <label class="relative block">
        <svg class="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-[#9b9b9b]" viewBox="0 0 20 20" fill="none" aria-hidden="true">
          <path d="M4 5h12l-5 6v3.5l-2 1V11L4 5Z" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round" />
        </svg>
        <select v-model="statusFilter" class="h-[47px] w-full appearance-none rounded-[9px] border border-[#dfdfdf] bg-white pl-12 pr-10 text-[17px] outline-none focus:border-[#111]" @change="loadRoutes">
          <option value="All">All statuses</option>
          <option value="active">Active</option>
          <option value="seasonal">Seasonal</option>
          <option value="suspended">Suspended</option>
        </select>
      </label>
    </div>

    <div class="overflow-hidden rounded-[12px] border border-[#e0e0e0] bg-white">
      <table class="w-full border-collapse">
        <thead>
          <tr class="h-[49px] border-b border-[#e5e5e5] text-left text-[13px] font-bold uppercase tracking-[0.06em] text-[#444]">
            <th class="w-[22%] px-6">Origin</th>
            <th class="w-[22%] px-4">Destination</th>
            <th class="w-[14%] px-4">Distance</th>
            <th class="w-[16%] px-4">Duration</th>
            <th class="w-[14%] px-4">Status</th>
            <th class="w-[12%] px-4">Base fare</th>
          </tr>
        </thead>
        <tbody v-if="isLoading">
          <tr v-for="n in 6" :key="'skeleton-' + n" class="h-[76px] border-b border-[#e5e5e5]">
            <td class="px-6"><div class="h-[16px] w-[75%] animate-pulse rounded bg-[#ececec]"></div></td>
            <td class="px-4"><div class="h-[16px] w-[75%] animate-pulse rounded bg-[#ececec]"></div></td>
            <td class="px-4"><div class="h-[16px] w-[50%] animate-pulse rounded bg-[#ececec]"></div></td>
            <td class="px-4"><div class="h-[16px] w-[55%] animate-pulse rounded bg-[#ececec]"></div></td>
            <td class="px-4"><div class="h-[22px] w-[70px] animate-pulse rounded-[5px] bg-[#ececec]"></div></td>
            <td class="px-4"><div class="h-[16px] w-[60%] animate-pulse rounded bg-[#ececec]"></div></td>
          </tr>
        </tbody>
        <tbody v-else>
          <tr v-for="route in filteredRoutes" :key="route.id" class="h-[76px] border-b border-[#e5e5e5] hover:bg-[#fafafa] cursor-pointer" @click="openRoute(route)">
            <td class="px-6 text-[16px] font-semibold text-[#111]">{{ route.originName }}</td>
            <td class="px-4 text-[16px] text-[#333]">{{ route.destinationName }}</td>
            <td class="px-4 text-[16px] text-[#333]">{{ route.distanceKm ? `${route.distanceKm} km` : '—' }}</td>
            <td class="px-4 text-[16px] text-[#333]">{{ formatDuration(route.durationMinutes) }}</td>
            <td class="px-4">
              <span class="inline-flex h-[30px] items-center rounded-[5px] px-[10px] text-[12px] font-bold uppercase tracking-[0.04em]" :class="statusClasses(route.status)">{{ route.status }}</span>
            </td>
            <td class="px-4 text-[16px] text-[#333]">{{ route.basePrice ? `${route.currency} ${route.basePrice}` : '—' }}</td>
          </tr>
          <tr v-if="filteredRoutes.length === 0" class="h-[80px]">
            <td colspan="6" class="px-6 text-[16px] text-[#666]">No routes match your search or filter.</td>
          </tr>
        </tbody>
      </table>
    </div>

    <Transition name="fade">
      <div v-if="isDrawerOpen" class="fixed inset-0 z-30 bg-black/40" @click="closeDrawer"></div>
    </Transition>

    <Transition name="fade">
      <div v-if="selectedRoute">
        <RouteInfo :route="selectedRoute" :terminals="terminals" @close="closeRoute" @updated="handleUpdated" @deleted="handleDeleted" />
      </div>
    </Transition>

    <Transition name="slide-panel">
      <aside v-if="isDrawerOpen" class="fixed bottom-0 right-0 top-0 z-40 flex w-full max-w-[720px] flex-col bg-white shadow-[-18px_0_36px_rgba(0,0,0,0.16)]">
        <header class="flex min-h-[107px] items-start justify-between border-b border-[#e5e5e5] px-[30px] py-8">
          <div>
            <h2 class="text-[24px] font-bold leading-none tracking-[-0.03em]">Add a new route</h2>
            <p class="mt-2 text-[16px] text-[#555]">Connect two terminals and set the fare for this route.</p>
          </div>
          <button type="button" class="grid h-8 w-8 cursor-pointer place-items-center rounded hover:bg-[#f3f3f3]" @click="closeDrawer" aria-label="Close add route panel">
            <svg class="h-6 w-6 text-[#555]" viewBox="0 0 20 20" fill="none" aria-hidden="true">
              <path d="m5 5 10 10M15 5 5 15" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" />
            </svg>
          </button>
        </header>

        <div class="flex-1 overflow-y-auto px-[30px] py-8">
          <div class="space-y-6">
            <label class="block space-y-2 text-[15px] font-bold">
              <span>Origin terminal <span class="text-[#0b7f3a]">*</span></span>
              <select v-model="routeForm.origin_terminal_id" class="h-[47px] w-full rounded-[9px] border border-[#dfdfdf] bg-white px-4 text-[18px] outline-none focus:border-[#111]">
                <option value="" disabled>Select origin terminal</option>
                <option v-for="t in terminals" :key="t.id" :value="t.id">{{ t.name }}</option>
              </select>
            </label>

            <label class="block space-y-2 text-[15px] font-bold">
              <span>Destination terminal <span class="text-[#0b7f3a]">*</span></span>
              <select v-model="routeForm.destination_terminal_id" class="h-[47px] w-full rounded-[9px] border border-[#dfdfdf] bg-white px-4 text-[18px] outline-none focus:border-[#111]">
                <option value="" disabled>Select destination terminal</option>
                <option v-for="t in terminals" :key="t.id" :value="t.id">{{ t.name }}</option>
              </select>
            </label>

            <div class="grid grid-cols-2 gap-3">
              <label class="block space-y-2 text-[15px] font-bold">
                <span>Distance (km)</span>
                <input v-model.number="routeForm.distance_km" type="number" min="0" step="0.1" class="h-[47px] w-full rounded-[9px] border border-[#dfdfdf] bg-white px-4 text-[18px] outline-none placeholder:text-[#9b9b9b] focus:border-[#111]" placeholder="e.g. 120.5" />
              </label>

              <label class="block space-y-2 text-[15px] font-bold">
                <span>Duration (minutes)</span>
                <input v-model.number="routeForm.estimated_duration_minutes" type="number" min="0" class="h-[47px] w-full rounded-[9px] border border-[#dfdfdf] bg-white px-4 text-[18px] outline-none placeholder:text-[#9b9b9b] focus:border-[#111]" placeholder="e.g. 150" />
              </label>
            </div>

            <label class="block space-y-2 text-[15px] font-bold">
              <span>Status</span>
              <select v-model="routeForm.status" class="h-[47px] w-full rounded-[9px] border border-[#dfdfdf] bg-white px-4 text-[18px] outline-none focus:border-[#111]">
                <option value="active">Active</option>
                <option value="seasonal">Seasonal</option>
                <option value="suspended">Suspended</option>
              </select>
            </label>

            <div class="grid grid-cols-2 gap-3">
              <label class="block space-y-2 text-[15px] font-bold">
                <span>Base fare <span class="text-[#0b7f3a]">*</span></span>
                <input v-model.number="routeForm.price" type="number" min="0" step="0.01" class="h-[47px] w-full rounded-[9px] border border-[#dfdfdf] bg-white px-4 text-[18px] outline-none placeholder:text-[#9b9b9b] focus:border-[#111]" placeholder="e.g. 5000" />
              </label>

              <label class="block space-y-2 text-[15px] font-bold">
                <span>Currency</span>
                <input v-model="routeForm.currency" class="h-[47px] w-full rounded-[9px] border border-[#dfdfdf] bg-white px-4 text-[18px] outline-none placeholder:text-[#9b9b9b] focus:border-[#111]" placeholder="NGN" />
              </label>
            </div>
          </div>
        </div>

        <div class="border-t border-[#e5e5e5] px-[30px] py-5">
          <div class="flex flex-wrap items-center gap-3">
            <button type="button" class="inline-flex h-[48px] items-center justify-center rounded-[10px] bg-black px-5 text-[16px] font-bold text-white hover:bg-[#202020]" @click="addRoute" :disabled="isCreating">
              <span v-if="!isCreating">Create route</span>
              <span v-else>Creating...</span>
            </button>
            <button type="button" class="inline-flex h-[48px] items-center justify-center rounded-[10px] border border-[#dfdfdf] bg-white px-5 text-[16px] font-semibold text-[#333] hover:border-[#999]" @click="closeDrawer">Cancel</button>
          </div>
        </div>
      </aside>
    </Transition>
  </section>
</template>

<script setup>
import { computed, ref, onMounted } from 'vue'
import { listRoutes, createRoute } from '../services/routes'
import { listTerminals } from '../services/terminals'
import RouteInfo from './RouteInfo.vue'

const isDrawerOpen = ref(false)
const routeSearch = ref('')
const statusFilter = ref('All')

const emptyForm = () => ({
  origin_terminal_id: '',
  destination_terminal_id: '',
  distance_km: null,
  estimated_duration_minutes: null,
  status: 'active',
  price: null,
  currency: 'NGN'
})

const routeForm = ref(emptyForm())

const routes = ref([])
const terminals = ref([])
const selectedRoute = ref(null)
const isCreating = ref(false)
const isLoading = ref(true)

function terminalLabel(t) {
  if (!t) return 'Unknown terminal'
  return t.title || t.name || t.code || 'Unknown terminal'
}

function transform(r) {
  const price = r.prices?.[0]
  return {
    id: r.id,
    originId: r.origin_terminal?.id || null,
    destinationId: r.destination_terminal?.id || null,
    originName: terminalLabel(r.origin_terminal),
    destinationName: terminalLabel(r.destination_terminal),
    distanceKm: r.distance_km ?? null,
    durationMinutes: r.estimated_duration_minutes ?? null,
    status: r.status || 'active',
    basePrice: price?.price ?? null,
    currency: price?.currency || 'NGN',
    fareType: price?.fare_type || 'standard'
  }
}

const filteredRoutes = computed(() => {
  return routes.value.filter((route) => {
    const q = routeSearch.value.toLowerCase()
    const matchesSearch = q === '' || [route.originName, route.destinationName]
      .some((field) => String(field || '').toLowerCase().includes(q))
    return matchesSearch
  })
})

function formatDuration(minutes) {
  if (!minutes && minutes !== 0) return '—'
  const h = Math.floor(minutes / 60)
  const m = minutes % 60
  if (h === 0) return `${m}m`
  return m === 0 ? `${h}h` : `${h}h ${m}m`
}

function statusClasses(status) {
  if (status === 'active') return 'bg-[#d8f7e5] text-[#07843d]'
  if (status === 'seasonal') return 'bg-[#ffefc2] text-[#b45a00]'
  return 'bg-[#fde2e1] text-[#c81e1e]'
}

async function loadTerminalsList() {
  try {
    const res = await listTerminals()
    const items = (res?.data || res)?.map ? (res.data || res).map((t) => ({ id: t.id, name: t.title || t.name || t.code })) : []
    terminals.value = items
  } catch (err) {
    console.error('Failed to load terminals for routes', err)
  }
}

async function loadRoutes() {
  isLoading.value = true
  try {
    const res = await listRoutes({ status: statusFilter.value })
    const items = (res?.data || res)?.map ? (res.data || res).map(transform) : []
    routes.value = items
  } catch (err) {
    console.error('Failed to load routes', err)
  } finally {
    isLoading.value = false
  }
}

onMounted(() => {
  loadTerminalsList()
  loadRoutes()
})

function openDrawer() {
  isDrawerOpen.value = true
}

function closeDrawer() {
  isDrawerOpen.value = false
}

function openRoute(r) {
  selectedRoute.value = r
}

function closeRoute() {
  selectedRoute.value = null
}

async function addRoute() {
  const f = routeForm.value
  if (!f.origin_terminal_id || !f.destination_terminal_id || !f.price) {
    alert('Please select an origin, destination and base fare.')
    return
  }
  if (f.origin_terminal_id === f.destination_terminal_id) {
    alert('Origin and destination terminals must be different.')
    return
  }

  const payload = {
    origin_terminal_id: f.origin_terminal_id,
    destination_terminal_id: f.destination_terminal_id,
    distance_km: f.distance_km || 0,
    estimated_duration_minutes: f.estimated_duration_minutes || 0,
    status: f.status,
    prices: [
      {
        fare_type: 'standard',
        price: f.price,
        currency: f.currency || 'NGN'
      }
    ]
  }

  isCreating.value = true
  try {
    await createRoute(payload)
    await loadRoutes()
    routeForm.value = emptyForm()
    closeDrawer()
  } catch (err) {
    alert(err.message || 'Failed to create route')
  } finally {
    isCreating.value = false
  }
}

function handleUpdated(payload) {
  const r = payload?.route || payload?.data || payload
  const updated = transform(r)
  const idx = routes.value.findIndex(x => x.id === updated.id)
  if (idx !== -1) routes.value.splice(idx, 1, updated)
  selectedRoute.value = updated
}

function handleDeleted(id) {
  const idx = routes.value.findIndex(x => x.id === id)
  if (idx !== -1) routes.value.splice(idx, 1)
  selectedRoute.value = null
}
</script>

<style scoped>
.fade-enter-active,
.fade-leave-active {
  transition: opacity 180ms ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}

.slide-panel-enter-active,
.slide-panel-leave-active {
  transition: transform 260ms ease;
}

.slide-panel-enter-from,
.slide-panel-leave-to {
  transform: translateX(100%);
}
</style>
