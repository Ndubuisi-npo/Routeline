<script setup>
// Reports derived from the real bookings and trips endpoints. The API has no reporting endpoints,
// so figures are computed from confirmed bookings and departures in the chosen window.
import { computed, onMounted, ref, watch } from 'vue'
import { Download } from '@lucide/vue'
import PageHeader from '../components/ui/PageHeader.vue'
import ErrorNotice from '../components/ui/ErrorNotice.vue'
import Spinner from '../components/ui/Spinner.vue'
import { fetchAllPages } from '../api/http'
import { listBookings } from '../api/bookings'
import { listAllTrips } from '../api/trips'
import { CHANNEL_LABELS } from '../utils/labels'
import { downloadCsv } from '../utils/csv'
import { formatCompactMoney, formatMoney, sumMoney } from '../utils/money'
import { isSameDay, startOfDay, toDateInput } from '../utils/datetime'
import { routeLabel } from '../utils/bookings'
import { secondaryButtonClass } from '../utils/styles'

const range = ref(7)
const loading = ref(true)
const error = ref(null)
const confirmed = ref([])
const refunded = ref(0)
const trips = ref([])

let seq = 0
async function load() {
  const mine = ++seq
  loading.value = true
  error.value = null
  const end = startOfDay(new Date())
  const start = new Date(end.getTime() - (range.value - 1) * 86400000)
  const from = toDateInput(start)
  const to = toDateInput(end)
  try {
    const [b, r, t] = await Promise.all([
      fetchAllPages((page) => listBookings({ status: 'confirmed', from, to, page })),
      listBookings({ status: 'refunded', from, to }),
      listAllTrips({ from, to })
    ])
    if (mine !== seq) return
    confirmed.value = b
    refunded.value = r.summary.total
    trips.value = t.filter((x) => x.status !== 'cancelled')
  } catch (e) {
    if (mine === seq) error.value = e
  } finally {
    if (mine === seq) loading.value = false
  }
}
onMounted(load)
watch(range, load)

const revenue = computed(() => sumMoney(confirmed.value.map((b) => b.total_amount)))
const days = computed(() => {
  const end = startOfDay(new Date()).getTime()
  return Array.from({ length: range.value }, (_, i) => {
    const day = new Date(end - (range.value - 1 - i) * 86400000)
    return { day, total: Number(sumMoney(confirmed.value.filter((b) => isSameDay(b.created_at, day)).map((b) => b.total_amount))) }
  })
})
const dayMax = computed(() => Math.max(1, ...days.value.map((d) => d.total)))
const channels = computed(() =>
  ['terminal_counter', 'online', 'agent'].map((c) => {
    const subset = confirmed.value.filter((b) => b.channel === c)
    return { channel: c, count: subset.length, total: Number(sumMoney(subset.map((b) => b.total_amount))) }
  })
)
const totalChannel = computed(() => Math.max(1, channels.value.reduce((n, c) => n + c.total, 0)))

const routeRows = computed(() => {
  const map = new Map()
  trips.value.forEach((t) => {
    const label = routeLabel(t.route)
    const row = map.get(label) || { label, trips: 0, sold: 0, seats: 0, revenue: [] }
    row.trips += 1
    row.sold += t.seats_booked
    row.seats += t.seats_total
    map.set(label, row)
  })
  // Booking revenue is attributed to a route through the trip it belongs to (origin → destination city).
  confirmed.value.forEach((b) => {
    const label = b.trip ? `${b.trip.origin?.city || 'Unknown'} → ${b.trip.destination?.city || 'Unknown'}` : 'Unknown'
    const row = map.get(label) || { label, trips: 0, sold: 0, seats: 0, revenue: [] }
    row.revenue.push(b.total_amount)
    map.set(label, row)
  })
  return [...map.values()]
    .map((r) => ({ ...r, load: r.seats ? r.sold / r.seats : 0, revenueTotal: sumMoney(r.revenue) }))
    .sort((a, b) => Number(b.revenueTotal) - Number(a.revenueTotal))
})

function exportCsv() {
  downloadCsv(`routes-${range.value}d.csv`, [
    ['Route', 'Departures', 'Seats booked', 'Seats offered', 'Load factor', 'Revenue (NGN)'],
    ...routeRows.value.map((r) => [r.label, r.trips, r.sold, r.seats, `${Math.round(r.load * 100)}%`, r.revenueTotal])
  ])
}
</script>

<template>
  <div class="max-w-[1600px] mx-auto">
    <PageHeader title="Reports" description="Confirmed revenue and route performance.">
      <div class="inline-flex bg-white border border-[#E7E5E4] rounded-lg p-0.5" role="group" aria-label="Date range">
        <button v-for="r in [7, 14, 30]" :key="r" class="px-3 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer" :class="range === r ? 'bg-[#0C0A09] text-white' : 'text-[#57534E] hover:text-[#0C0A09]'" @click="range = r">{{ r }} days</button>
      </div>
      <button :class="secondaryButtonClass" :disabled="loading || !routeRows.length" @click="exportCsv"><Download class="w-4 h-4" />Export CSV</button>
    </PageHeader>

    <ErrorNotice v-if="error" :error="error" class="mb-4" />
    <div v-if="loading" class="flex justify-center py-16 text-[#A8A29E]"><Spinner class="w-5 h-5" /></div>

    <template v-else>
      <section class="bg-white border border-[#E7E5E4] rounded-xl p-6 mb-6">
        <div class="flex flex-wrap items-end justify-between gap-6 mb-6">
          <div>
            <p class="text-xs font-medium text-[#57534E]">Confirmed revenue · last {{ range }} days</p>
            <p class="text-3xl font-bold text-[#0C0A09] tracking-tight mt-1 tabular-nums">{{ formatMoney(revenue) }}</p>
          </div>
          <dl class="flex gap-8">
            <div><dt class="text-[11px] text-[#57534E]">Paid bookings</dt><dd class="text-lg font-bold tabular-nums">{{ confirmed.length }}</dd></div>
            <div><dt class="text-[11px] text-[#57534E]">Refunded</dt><dd class="text-lg font-bold tabular-nums">{{ refunded }}</dd></div>
            <div><dt class="text-[11px] text-[#57534E]">Departures</dt><dd class="text-lg font-bold tabular-nums">{{ trips.length }}</dd></div>
          </dl>
        </div>
        <div class="flex items-end gap-1 h-40">
          <div v-for="(d, i) in days" :key="i" class="flex-1 h-full flex flex-col justify-end items-center gap-1 min-w-0">
            <div class="w-full bg-[#0C0A09] rounded-sm" :style="{ height: `${Math.max(2, (d.total / dayMax) * 100)}%` }" :title="`${d.day.toLocaleDateString('en-GB')}: ${formatMoney(d.total)}`" />
            <span v-if="range <= 14 || i % 5 === 0" class="text-[10px] text-[#A8A29E] whitespace-nowrap">{{ d.day.toLocaleDateString('en-GB', { day: '2-digit', month: 'short' }) }}</span>
          </div>
        </div>
      </section>

      <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <section class="lg:col-span-2 bg-white border border-[#E7E5E4] rounded-xl overflow-hidden">
          <h2 class="text-sm font-bold text-[#0C0A09] px-5 py-4 border-b border-[#E7E5E4]">By route</h2>
          <div class="overflow-x-auto">
            <table class="w-full text-sm">
              <thead><tr class="text-left text-xs text-[#57534E] border-b border-[#E7E5E4]"><th class="px-5 py-2.5 font-medium">Route</th><th class="px-5 py-2.5 font-medium text-right">Departures</th><th class="px-5 py-2.5 font-medium text-right">Load factor</th><th class="px-5 py-2.5 font-medium text-right">Revenue</th></tr></thead>
              <tbody class="divide-y divide-[#F5F5F4]">
                <tr v-if="!routeRows.length"><td colspan="4" class="px-5 py-8 text-center text-[#57534E]">No departures in this period.</td></tr>
                <tr v-for="r in routeRows" :key="r.label">
                  <td class="px-5 py-3 font-semibold text-[#0C0A09]">{{ r.label }}</td>
                  <td class="px-5 py-3 text-right tabular-nums text-[#57534E]">{{ r.trips }}</td>
                  <td class="px-5 py-3 text-right tabular-nums"><span :class="r.load < 0.4 ? 'text-[#B45309] font-semibold' : 'text-[#0C0A09]'">{{ Math.round(r.load * 100) }}%</span></td>
                  <td class="px-5 py-3 text-right tabular-nums font-semibold text-[#0C0A09]">{{ formatMoney(r.revenueTotal) }}</td>
                </tr>
              </tbody>
            </table>
          </div>
          <p class="px-5 py-3 text-[11px] text-[#A8A29E] border-t border-[#F5F5F4]">Load factor counts every seat not available (sold plus unexpired holds), as the API does not split them.</p>
        </section>

        <section class="bg-white border border-[#E7E5E4] rounded-xl p-5">
          <h2 class="text-sm font-bold text-[#0C0A09] mb-4">By sales channel</h2>
          <ul class="space-y-4">
            <li v-for="c in channels" :key="c.channel">
              <div class="flex items-baseline justify-between mb-1.5"><span class="text-sm text-[#0C0A09] font-medium">{{ CHANNEL_LABELS[c.channel] }}</span><span class="text-xs text-[#57534E] tabular-nums">{{ formatCompactMoney(c.total) }} · {{ c.count }}</span></div>
              <div class="h-1.5 bg-[#F5F5F4] rounded-full overflow-hidden"><div class="h-full bg-[#15803D]" :style="{ width: `${(c.total / totalChannel) * 100}%` }" /></div>
            </li>
          </ul>
        </section>
      </div>
    </template>
  </div>
</template>
