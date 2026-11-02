<script setup>
// Boarding desk: pick a departure (today and tomorrow, scheduled or boarding), scan or type a
// check-in code / ticket number / seat, and watch the manifest from GET /api/trips/{id}/manifest.
// GAPS: the manifest rows carry no booking reference, so rows show ticket number and phone only.
// "Today and tomorrow" is a client-side date window sent as from/to; paging is walked with listAllTrips.
import { computed, nextTick, onMounted, ref } from 'vue'
import { CheckCircle2, ScanLine, XCircle } from '@lucide/vue'
import { useSessionStore } from '../../stores/session'
import { useToast } from '../../stores/toast'
import { listAllTrips, getManifest, checkInPassenger, identifierFromInput, updateTripStatus } from '../../api/trips'
import { routeLabel } from '../../utils/bookings'
import { describeError } from '../../utils/reasons'
import { formatTime, relativeDay, toDateInput } from '../../utils/datetime'
import { primaryButtonClass, secondaryButtonClass } from '../../utils/styles'
import SelectFilter from '../ui/SelectFilter.vue'
import ErrorNotice from '../ui/ErrorNotice.vue'
import Spinner from '../ui/Spinner.vue'
import TripStatusPill from '../booking/TripStatusPill.vue'
import TicketStatusPill from '../booking/TicketStatusPill.vue'

const session = useSessionStore()
const toast = useToast()
const inputRef = ref(null)

const candidates = ref([])
const loadingTrips = ref(true)
const loadError = ref(null)
const tripId = ref('')
const manifest = ref(null)
const loadingManifest = ref(false)
const manifestError = ref(null)
const query = ref('')
const result = ref(null)
const show = ref('all')
const busy = ref(false)

const trip = computed(() => candidates.value.find((t) => t.id === tripId.value))
const canCheckIn = computed(() => session.can('boarding.checkin') && trip.value?.status === 'boarding')
const passengers = computed(() => manifest.value?.passengers || [])
const paid = computed(() => passengers.value.filter((p) => p.status !== 'held' && p.status !== 'cancelled'))
const visible = computed(() =>
  passengers.value.filter((p) => (show.value === 'all' ? true : show.value === 'boarded' ? p.status === 'checked_in' : p.status !== 'checked_in'))
)
const summary = computed(() => manifest.value?.summary || { expected: 0, checked_in: 0, seats_available: 0 })
const pct = computed(() => (paid.value.length ? (summary.value.checked_in / paid.value.length) * 100 : 0))

async function loadManifest() {
  if (!tripId.value) return
  loadingManifest.value = true
  manifestError.value = null
  try {
    manifest.value = await getManifest(tripId.value)
  } catch (e) {
    manifestError.value = e
  } finally {
    loadingManifest.value = false
  }
}

onMounted(async () => {
  try {
    const today = new Date()
    const all = await listAllTrips({ from: toDateInput(today), to: toDateInput(new Date(today.getTime() + 86400000)) })
    candidates.value = all.filter((t) => t.status === 'scheduled' || t.status === 'boarding')
    tripId.value = (candidates.value.find((t) => t.status === 'boarding') || candidates.value[0])?.id || ''
    loadManifest()
  } catch (e) {
    loadError.value = e
  } finally {
    loadingTrips.value = false
  }
})

function pickTrip(id) {
  tripId.value = id
  result.value = null
  manifest.value = null
  loadManifest()
}

async function run(raw) {
  if (!trip.value || !raw.trim() || busy.value) return
  busy.value = true
  try {
    const res = await checkInPassenger(trip.value.id, identifierFromInput(raw))
    result.value = { ok: true, name: res.ticket?.passenger_name || 'Passenger', seat: res.ticket?.seat_number || '', message: res.message }
    loadManifest()
  } catch (e) {
    const info = describeError(e)
    result.value = { ok: false, title: info.title || 'Check-in failed', message: info.message, action: info.action }
  } finally {
    busy.value = false
    query.value = ''
    nextTick(() => inputRef.value?.focus())
  }
}

async function openBoarding() {
  try {
    const updated = await updateTripStatus(trip.value, 'boarding')
    candidates.value = candidates.value.map((t) => (t.id === updated.id ? { ...t, status: updated.status } : t))
    toast(`Boarding open for ${trip.value.trip_code}`)
  } catch (e) {
    toast(describeError(e).message, 'error')
  }
}
</script>

<template>
  <div>
    <ErrorNotice v-if="loadError" :error="loadError" class="mb-4" />
    <div v-if="loadingTrips" class="bg-white border border-[#E7E5E4] rounded-xl px-6 py-16 text-center text-sm text-[#57534E]"><Spinner class="w-4 h-4 inline" /> Loading departures</div>
    <div v-else-if="candidates.length === 0" class="bg-white border border-[#E7E5E4] rounded-xl px-6 py-16 text-center">
      <p class="text-sm font-semibold text-[#0C0A09]">Nothing to board</p>
      <p class="text-xs text-[#57534E] mt-1">No departures are scheduled or boarding today or tomorrow.</p>
    </div>

    <div v-else class="grid grid-cols-1 lg:grid-cols-[380px_1fr] gap-6 items-start">
      <section class="bg-white border border-[#E7E5E4] rounded-xl p-5 space-y-5 lg:sticky lg:top-20">
        <div>
          <label class="block text-xs font-semibold text-[#0C0A09] mb-1.5">Departure</label>
          <SelectFilter
            :model-value="tripId"
            label="Departure"
            :options="candidates.map((t) => ({ value: t.id, label: `${relativeDay(t.departure_at)} ${formatTime(t.departure_at)} · ${t.route ? routeLabel(t.route) : t.trip_code}` }))"
            @update:model-value="pickTrip"
          />
        </div>

        <div v-if="trip" class="flex items-center justify-between">
          <TripStatusPill :status="trip.status" />
          <button v-if="trip.status === 'scheduled' && session.can('trips.manage')" :class="secondaryButtonClass" @click="openBoarding">Open boarding</button>
        </div>

        <form @submit.prevent="run(query)">
          <label for="checkin" class="block text-xs font-semibold text-[#0C0A09] mb-1.5">Check-in code, ticket number or seat</label>
          <div class="flex gap-2">
            <div class="relative flex-1">
              <ScanLine class="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#A8A29E]" />
              <input
                id="checkin"
                ref="inputRef"
                :value="query"
                :disabled="!canCheckIn"
                autocomplete="off"
                :placeholder="canCheckIn ? 'e.g. K7Q2MX' : trip?.status === 'scheduled' ? 'Open boarding first' : 'Check-in unavailable'"
                class="w-full bg-white border border-[#E7E5E4] rounded-lg pl-9 pr-3 py-2.5 text-base font-mono tracking-wider focus:outline-none focus:border-[#15803D] focus:ring-2 focus:ring-[#15803D]/15 disabled:bg-[#F5F5F4]"
                @input="query = $event.target.value.toUpperCase()"
              />
            </div>
            <button type="submit" :disabled="!canCheckIn || !query.trim() || busy" :class="primaryButtonClass">Check in</button>
          </div>
        </form>

        <div v-if="result" role="status" class="rounded-lg p-4 flex gap-3 animate-fadeIn" :class="result.ok ? 'bg-[#F0FDF4] border border-[#BBF7D0]' : 'bg-[#FEF2F2] border border-[#FECACA]'">
          <template v-if="result.ok">
            <CheckCircle2 class="w-5 h-5 text-[#15803D] flex-shrink-0" />
            <div>
              <p class="text-sm font-bold text-[#0C0A09]">{{ result.name }}<template v-if="result.seat"> · Seat {{ result.seat }}</template></p>
              <p class="text-xs text-[#57534E] mt-0.5">{{ result.message || 'Checked in.' }}</p>
            </div>
          </template>
          <template v-else>
            <XCircle class="w-5 h-5 text-[#DC2626] flex-shrink-0" />
            <div>
              <p class="text-sm font-bold text-[#0C0A09]">{{ result.title }}</p>
              <p class="text-xs text-[#57534E] mt-0.5">{{ result.message }}</p>
              <p v-if="result.action" class="text-xs text-[#0C0A09] mt-1">{{ result.action }}</p>
            </div>
          </template>
        </div>
      </section>

      <section class="bg-white border border-[#E7E5E4] rounded-xl overflow-hidden">
        <header class="px-5 py-4 border-b border-[#E7E5E4] flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 class="text-sm font-bold text-[#0C0A09]">Manifest</h2>
            <p class="text-xs text-[#57534E] mt-0.5 tabular-nums">
              {{ summary.checked_in }} of {{ summary.expected }} passengers boarded{{ trip?.route ? ` · ${routeLabel(trip.route)}` : '' }}
            </p>
          </div>
          <div class="inline-flex bg-[#F5F5F4] rounded-lg p-0.5" role="group" aria-label="Filter manifest">
            <button
              v-for="s in ['all', 'waiting', 'boarded']"
              :key="s"
              class="px-2.5 py-1 text-xs font-semibold rounded-md capitalize transition-colors cursor-pointer"
              :class="show === s ? 'bg-white text-[#0C0A09] shadow-sm' : 'text-[#57534E]'"
              @click="show = s"
            >
              {{ s }}
            </button>
          </div>
        </header>
        <div class="h-1 bg-[#F5F5F4]"><div class="h-full bg-[#15803D] transition-[width] duration-200" :style="{ width: pct + '%' }" /></div>
        <ErrorNotice v-if="manifestError" :error="manifestError" class="m-4" />
        <p v-if="loadingManifest && !manifest" class="px-5 py-12 text-center text-sm text-[#57534E]"><Spinner class="w-4 h-4 inline" /> Loading manifest</p>
        <p v-else-if="visible.length === 0" class="px-5 py-12 text-center text-sm text-[#57534E]">No passengers in this view.</p>
        <ul v-else class="divide-y divide-[#F5F5F4]" :class="loadingManifest ? 'opacity-60' : ''">
          <li v-for="p in visible" :key="p.id" class="px-5 py-2.5 grid grid-cols-[40px_1fr_auto] items-center gap-3">
            <span class="text-sm font-bold text-[#0C0A09] tabular-nums">{{ p.seat_number }}</span>
            <div class="min-w-0">
              <p class="text-sm text-[#0C0A09] truncate">{{ p.passenger_name }}</p>
              <p class="text-[11px] text-[#57534E] font-mono">{{ p.ticket_number }}</p>
            </div>
            <div class="flex items-center gap-2">
              <span v-if="p.status === 'checked_in'" class="text-[11px] text-[#15803D] font-semibold tabular-nums">{{ formatTime(p.checked_in_at) }}</span>
              <button v-else-if="p.status === 'confirmed' && canCheckIn" class="text-xs font-semibold text-[#15803D] hover:text-[#166534] cursor-pointer" @click="run(p.ticket_number)">Check in</button>
              <TicketStatusPill v-else :status="p.status" />
            </div>
          </li>
        </ul>
      </section>
    </div>
  </div>
</template>
