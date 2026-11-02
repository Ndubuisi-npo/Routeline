<script setup>
// Departures list. Server-side paging; filters are sent as status / route_id / from / to.
// GAPS: the API lists trips soonest-first only, so the "Past" window is oldest-first within the
// page order the server gives (the React design sorted newest-first). Route labels come from the
// route embedded in each trip, falling back to the listAllRoutes dropdown data.
import { computed, onMounted, ref, watch } from 'vue'
import { Plus, ChevronRight } from '@lucide/vue'
import { useSessionStore } from '../../stores/session'
import { listTrips } from '../../api/trips'
import { listAllRoutes } from '../../api/routes'
import { describeError } from '../../utils/reasons'
import { TRIP_STATUSES } from '../../utils/labels'
import { routeLabel } from '../../utils/bookings'
import { formatMoney } from '../../utils/money'
import { formatTime, relativeDay, toDateInput } from '../../utils/datetime'
import { normaliseMeta } from '../../utils/paginate'
import { primaryButtonClass } from '../../utils/styles'
import SelectFilter from '../ui/SelectFilter.vue'
import Pagination from '../ui/Pagination.vue'
import ErrorNotice from '../ui/ErrorNotice.vue'
import Spinner from '../ui/Spinner.vue'
import TripStatusPill from '../booking/TripStatusPill.vue'
import LoadBar from '../booking/LoadBar.vue'
import PublishTripPanel from './PublishTripPanel.vue'
import TripDetailPanel from './TripDetailPanel.vue'

const session = useSessionStore()
const when = ref('upcoming')
const status = ref('all')
const routeId = ref('all')
const page = ref(1)
const rows = ref([])
const meta = ref(normaliseMeta(null))
const routes = ref([])
const loading = ref(false)
const error = ref(null)
const publishing = ref(false)
const openTrip = ref(null)
let seq = 0

const WINDOWS = ['today', 'upcoming', 'past', 'all']
const routeOptions = computed(() => [
  { value: 'all', label: 'All routes' },
  ...routes.value.map((r) => ({ value: r.id, label: routeLabel(r) }))
])

function dateRange() {
  const today = new Date()
  const yesterday = new Date(today.getTime() - 86400000)
  if (when.value === 'today') return { from: toDateInput(today), to: toDateInput(today) }
  if (when.value === 'upcoming') return { from: toDateInput(today) }
  if (when.value === 'past') return { to: toDateInput(yesterday) }
  return {}
}

async function load() {
  const id = ++seq
  loading.value = true
  error.value = null
  try {
    const res = await listTrips({
      status: status.value === 'all' ? undefined : status.value,
      route_id: routeId.value === 'all' ? undefined : routeId.value,
      ...dateRange(),
      page: page.value
    })
    if (id !== seq) return
    rows.value = res.data
    meta.value = normaliseMeta(res.meta, res.data.length)
  } catch (e) {
    if (id === seq) error.value = e
  } finally {
    if (id === seq) loading.value = false
  }
}

watch([when, status, routeId], () => {
  page.value = 1
  load()
})
watch(page, load)

onMounted(async () => {
  load()
  try {
    routes.value = await listAllRoutes()
  } catch (e) {
    /* the route filter just stays empty; the table still works */
  }
})

const routeOf = (t) => t.route || routes.value.find((r) => r.id === t.route_id)

function onPublished(trip) {
  publishing.value = false
  load()
  if (trip) openTrip.value = trip
}
function onChanged(trip) {
  if (trip) openTrip.value = { ...openTrip.value, ...trip, route: trip.route || openTrip.value?.route }
  load()
}
</script>

<template>
  <div>
    <div class="flex flex-col lg:flex-row lg:items-center gap-3 mb-4">
      <div class="inline-flex bg-white border border-[#E7E5E4] rounded-lg p-0.5 self-start" role="group" aria-label="Time window">
        <button
          v-for="w in WINDOWS"
          :key="w"
          class="px-3 py-1.5 text-xs font-semibold rounded-md capitalize transition-colors cursor-pointer"
          :class="when === w ? 'bg-[#0C0A09] text-white' : 'text-[#57534E] hover:text-[#0C0A09]'"
          @click="when = w"
        >
          {{ w }}
        </button>
      </div>
      <div class="flex gap-2 flex-1">
        <div class="w-40">
          <SelectFilter v-model="status" label="Status" :options="[{ value: 'all', label: 'All statuses' }, ...TRIP_STATUSES.map((s) => ({ value: s.id, label: s.label }))]" />
        </div>
        <div class="w-52">
          <SelectFilter v-model="routeId" label="Route" :options="routeOptions" />
        </div>
      </div>
      <button v-if="session.can('trips.manage')" :class="primaryButtonClass" @click="publishing = true">
        <Plus class="w-4 h-4" />
        Publish departure
      </button>
    </div>

    <ErrorNotice v-if="error" :error="error" class="mb-4" />

    <div class="bg-white border border-[#E7E5E4] rounded-xl overflow-hidden">
      <div class="overflow-x-auto" :class="loading ? 'opacity-60' : ''">
        <table class="w-full text-sm">
          <thead>
            <tr class="text-left text-xs text-[#57534E] border-b border-[#E7E5E4] bg-[#FAFAF9]">
              <th class="px-5 py-2.5 font-medium">Departs</th>
              <th class="px-5 py-2.5 font-medium">Route</th>
              <th class="px-5 py-2.5 font-medium">Vehicle</th>
              <th class="px-5 py-2.5 font-medium text-right">Fare</th>
              <th class="px-5 py-2.5 font-medium">Seats</th>
              <th class="px-5 py-2.5 font-medium">Status</th>
              <th class="w-8" />
            </tr>
          </thead>
          <tbody class="divide-y divide-[#F5F5F4]">
            <tr v-if="loading && rows.length === 0">
              <td colspan="7" class="px-5 py-12 text-center text-[#57534E]"><Spinner class="w-4 h-4 inline" /> Loading departures</td>
            </tr>
            <tr v-else-if="rows.length === 0">
              <td colspan="7" class="px-5 py-12 text-center text-[#57534E]">No departures in this window.</td>
            </tr>
            <tr v-for="t in rows" :key="t.id" class="cursor-pointer hover:bg-[#FAFAF9] transition-colors" @click="openTrip = t">
              <td class="px-5 py-3 whitespace-nowrap">
                <p class="font-bold text-[#0C0A09] tabular-nums">{{ formatTime(t.departure_at) }}</p>
                <p class="text-[11px] text-[#57534E]">{{ relativeDay(t.departure_at) }}</p>
              </td>
              <td class="px-5 py-3">
                <p class="font-semibold text-[#0C0A09] whitespace-nowrap">{{ routeOf(t) ? routeLabel(routeOf(t)) : '—' }}</p>
                <p class="text-[11px] text-[#57534E] font-mono">{{ t.trip_code }}</p>
              </td>
              <td class="px-5 py-3 font-mono text-xs text-[#0C0A09] whitespace-nowrap">{{ t.vehicle?.registration_number || '—' }}</td>
              <td class="px-5 py-3 text-right tabular-nums font-semibold whitespace-nowrap">{{ formatMoney(t.base_fare, t.currency) }}</td>
              <td class="px-5 py-3"><LoadBar :booked="t.seats_booked" :total="t.seats_total" /></td>
              <td class="px-5 py-3"><TripStatusPill :status="t.status" /></td>
              <td class="pr-4"><ChevronRight class="w-4 h-4 text-[#A8A29E]" /></td>
            </tr>
          </tbody>
        </table>
      </div>
      <Pagination :meta="meta" @page="page = $event" />
    </div>

    <PublishTripPanel v-if="publishing" @close="publishing = false" @published="onPublished" />
    <TripDetailPanel
      v-if="openTrip"
      :trip="openTrip"
      @close="openTrip = null"
      @changed="onChanged"
      @deleted="openTrip = null; load()"
    />
  </div>
</template>
