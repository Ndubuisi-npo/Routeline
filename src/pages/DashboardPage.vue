<script setup>
// Role-aware overview built only from real endpoints: bookings summary (revenue, seats, holds),
// upcoming trips and vehicle compliance. Each widget loads only if the role can see that area.
import { computed, onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import { AlertTriangle, ArrowRight, ShieldCheck } from '@lucide/vue'
import TripStatusPill from '../components/booking/TripStatusPill.vue'
import LoadBar from '../components/booking/LoadBar.vue'
import ErrorNotice from '../components/ui/ErrorNotice.vue'
import Spinner from '../components/ui/Spinner.vue'
import { listBookings } from '../api/bookings'
import { listTrips } from '../api/trips'
import { listAllVehicles } from '../api/vehicles'
import { daysUntil } from '../lib/fleet'
import { useSessionStore } from '../stores/session'
import { formatCompactMoney, formatMoney, sumMoney } from '../utils/money'
import { formatTime, relativeDay, startOfDay, toDateInput } from '../utils/datetime'
import { routeLabel } from '../utils/bookings'

const router = useRouter()
const session = useSessionStore()
const showTickets = computed(() => session.canSee('tickets'))
const showFleet = computed(() => session.canSee('fleet'))

const loading = ref(true)
const error = ref(null)
const today = ref(null) // bookings summary for today
const holds = ref(0)
const upcoming = ref([])
const departuresToday = ref(0)
const week = ref([])
const vehicles = ref(null)

const firstName = computed(() => (session.user?.name || '').split(' ')[0] || 'there')
const weekMax = computed(() => Math.max(1, ...week.value.map((w) => w.total)))
const weekTotal = computed(() => week.value.reduce((n, w) => n + w.total, 0))
const roadReady = computed(() => (vehicles.value ? `${vehicles.value.filter((v) => v.status === 'active').length}/${vehicles.value.filter((v) => v.status !== 'retired').length}` : '—'))
const compliance = computed(() =>
  (vehicles.value || [])
    .filter((v) => v.status !== 'retired')
    .map((v) => ({ v, days: Math.min(daysUntil(v.insurance_expiry_date), daysUntil(v.roadworthiness_expiry_date)) }))
    .filter((x) => x.days <= 30)
    .sort((a, b) => a.days - b.days)
)

async function load() {
  loading.value = true
  error.value = null
  const now = new Date()
  const start = startOfDay(now)
  const jobs = []
  try {
    if (showTickets.value) {
      const todayKey = toDateInput(now)
      jobs.push(
        listBookings({ status: 'confirmed', from: todayKey, to: todayKey }).then((r) => (today.value = r.summary)),
        listBookings({ status: 'pending' }).then((r) => (holds.value = r.summary.by_status.pending || r.summary.total)),
        listTrips({ from: todayKey }).then((r) => {
          const live = r.data.filter((t) => t.status !== 'cancelled' && t.status !== 'arrived')
          upcoming.value = live.slice(0, 7)
          departuresToday.value = r.data.filter((t) => toDateInput(new Date(t.departure_at)) === todayKey).length
        }),
        Promise.all(
          Array.from({ length: 7 }, (_, i) => {
            const day = new Date(start.getTime() - (6 - i) * 86400000)
            const key = toDateInput(day)
            return listBookings({ status: 'confirmed', from: key, to: key }).then((r) => ({ day, total: Number(r.summary.confirmed_revenue) || 0 }))
          })
        ).then((w) => (week.value = w))
      )
    }
    if (showFleet.value) jobs.push(listAllVehicles().then((v) => (vehicles.value = v)))
    await Promise.all(jobs)
  } catch (e) {
    error.value = e
  } finally {
    loading.value = false
  }
}
onMounted(load)
</script>

<template>
  <div class="max-w-[1600px] mx-auto">
    <div class="mb-8">
      <p class="text-sm text-[#57534E]">{{ new Date().toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' }) }}</p>
      <h1 class="text-2xl font-bold text-[#0C0A09] tracking-tight mt-0.5">Good to see you, {{ firstName }}</h1>
    </div>

    <ErrorNotice v-if="error" :error="error" class="mb-4" />
    <div v-if="loading" class="flex justify-center py-16 text-[#A8A29E]"><Spinner class="w-5 h-5" /></div>

    <template v-else>
      <section v-if="showTickets || showFleet" class="grid grid-cols-2 lg:grid-cols-[1.6fr_1fr_1fr_1fr] gap-px bg-[#E7E5E4] border border-[#E7E5E4] rounded-xl overflow-hidden mb-6">
        <div v-if="showTickets" class="bg-white p-5 col-span-2 lg:col-span-1">
          <p class="text-xs font-medium text-[#57534E]">Confirmed revenue today</p>
          <p class="text-3xl font-bold text-[#0C0A09] tracking-tight mt-1 tabular-nums">{{ formatMoney(today?.confirmed_revenue || '0') }}</p>
          <p class="text-xs text-[#57534E] mt-1">{{ today?.seats_sold || 0 }} seats sold across all channels</p>
        </div>
        <div v-if="showTickets" class="bg-white p-5"><p class="text-xs font-medium text-[#57534E]">Departures today</p><p class="text-xl font-bold text-[#0C0A09] mt-1 tabular-nums">{{ departuresToday }}</p></div>
        <div v-if="showTickets" class="bg-white p-5"><p class="text-xs font-medium text-[#57534E]">Bookings on hold</p><p class="text-xl font-bold text-[#0C0A09] mt-1 tabular-nums">{{ holds }}</p><p class="text-[11px] text-[#A8A29E] mt-0.5">Awaiting payment</p></div>
        <div v-if="showFleet" class="bg-white p-5"><p class="text-xs font-medium text-[#57534E]">Road-ready vehicles</p><p class="text-xl font-bold text-[#0C0A09] mt-1 tabular-nums">{{ roadReady }}</p></div>
      </section>

      <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <section v-if="showTickets" class="lg:col-span-2 bg-white border border-[#E7E5E4] rounded-xl">
          <header class="flex items-center justify-between px-5 py-4 border-b border-[#E7E5E4]">
            <h2 class="text-sm font-bold text-[#0C0A09]">Next departures</h2>
            <button class="text-xs font-semibold text-[#15803D] hover:text-[#166534] inline-flex items-center gap-1 cursor-pointer" @click="router.push('/tickets')">All departures <ArrowRight class="w-3.5 h-3.5" /></button>
          </header>
          <p v-if="!upcoming.length" class="px-5 py-10 text-sm text-[#57534E] text-center">No departures scheduled.</p>
          <ul v-else class="divide-y divide-[#F5F5F4]">
            <li v-for="t in upcoming" :key="t.id" class="px-5 py-3 grid grid-cols-[72px_1fr_auto] sm:grid-cols-[72px_1fr_160px_96px] items-center gap-4">
              <div><p class="text-sm font-bold text-[#0C0A09] tabular-nums">{{ formatTime(t.departure_at) }}</p><p class="text-[11px] text-[#57534E]">{{ relativeDay(t.departure_at) }}</p></div>
              <div class="min-w-0"><p class="text-sm font-semibold text-[#0C0A09] truncate">{{ routeLabel(t.route) }}</p><p class="text-[11px] text-[#57534E] font-mono truncate">{{ t.trip_code }}</p></div>
              <div class="hidden sm:block"><LoadBar :booked="t.seats_booked" :total="t.seats_total" wide /></div>
              <div class="text-right"><TripStatusPill :status="t.status" /></div>
            </li>
          </ul>
        </section>

        <div class="space-y-6" :class="showTickets ? '' : 'lg:col-span-3'">
          <section v-if="showTickets" class="bg-white border border-[#E7E5E4] rounded-xl p-5">
            <div class="flex items-baseline justify-between mb-4"><h2 class="text-sm font-bold text-[#0C0A09]">Last 7 days</h2><span class="text-xs text-[#57534E] tabular-nums">{{ formatCompactMoney(weekTotal) }}</span></div>
            <div class="flex items-end gap-2 h-28">
              <div v-for="(w, i) in week" :key="i" class="flex-1 flex flex-col items-center gap-1.5 h-full justify-end">
                <div class="w-full rounded-sm" :class="i === 6 ? 'bg-[#15803D]' : 'bg-[#D6D3D1]'" :style="{ height: `${Math.max(4, (w.total / weekMax) * 100)}%` }" :title="formatMoney(w.total)" />
                <span class="text-[10px] text-[#A8A29E]">{{ w.day.toLocaleDateString('en-GB', { weekday: 'narrow' }) }}</span>
              </div>
            </div>
          </section>

          <section v-if="showFleet" class="bg-white border border-[#E7E5E4] rounded-xl p-5">
            <h2 class="text-sm font-bold text-[#0C0A09] mb-3">Vehicle compliance</h2>
            <p v-if="!compliance.length" class="text-xs text-[#57534E] flex items-center gap-2"><ShieldCheck class="w-4 h-4 text-[#15803D]" />All documents valid for 30+ days.</p>
            <ul v-else class="space-y-2.5">
              <li v-for="{ v, days } in compliance.slice(0, 4)" :key="v.id" class="flex items-center justify-between gap-3">
                <span class="flex items-center gap-2 min-w-0"><AlertTriangle class="w-3.5 h-3.5 flex-shrink-0" :class="days < 0 ? 'text-[#DC2626]' : 'text-[#B45309]'" /><span class="text-sm font-semibold text-[#0C0A09] font-mono truncate">{{ v.registration_number }}</span></span>
                <span class="text-xs font-semibold" :class="days < 0 ? 'text-[#DC2626]' : 'text-[#B45309]'">{{ days < 0 ? 'Expired' : `${days}d left` }}</span>
              </li>
            </ul>
            <button class="mt-4 text-xs font-semibold text-[#15803D] hover:text-[#166534] inline-flex items-center gap-1 cursor-pointer" @click="router.push('/fleet')">Open fleet <ArrowRight class="w-3.5 h-3.5" /></button>
          </section>

          <p v-if="!showTickets && !showFleet" class="text-sm text-[#57534E]">Use the menu to open the areas available to your role.</p>
          <p class="text-[11px] text-[#A8A29E] px-1">{{ session.brandName }}</p>
        </div>
      </div>
    </template>
  </div>
</template>
