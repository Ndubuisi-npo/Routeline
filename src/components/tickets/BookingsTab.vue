<script setup>
// Bookings list: server-side search (debounced 350 ms), status and channel filters, paging.
// Summary tiles come from the API's `summary` block (covers every booking matching the filters).
// GAPS: the API exposes no "created by" field or filter, so for agents (ownSalesOnly) the list
// cannot be narrowed to their own sales client-side; the server's scoping is the only guard.
// The channel filter is simply hidden for them.
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { Plus, Search, ChevronRight } from '@lucide/vue'
import { useSessionStore } from '../../stores/session'
import { listBookings } from '../../api/bookings'
import { BOOKING_CHANNELS, BOOKING_STATUSES, CHANNEL_LABELS } from '../../utils/labels'
import { formatMoney } from '../../utils/money'
import { formatTime, relativeDay } from '../../utils/datetime'
import { normaliseMeta } from '../../utils/paginate'
import { primaryButtonClass } from '../../utils/styles'
import SelectFilter from '../ui/SelectFilter.vue'
import Pagination from '../ui/Pagination.vue'
import ErrorNotice from '../ui/ErrorNotice.vue'
import Spinner from '../ui/Spinner.vue'
import BookingStatusPill from '../booking/BookingStatusPill.vue'
import SellTicketPanel from './SellTicketPanel.vue'
import BookingDetailPanel from './BookingDetailPanel.vue'

const session = useSessionStore()
const search = ref('')
const debounced = ref('')
const status = ref('all')
const channel = ref('all')
const page = ref(1)
const rows = ref([])
const meta = ref(normaliseMeta(null))
const summary = ref({ total: 0, by_status: { pending: 0 }, seats_sold: 0, confirmed_revenue: '0.00' })
const loading = ref(false)
const error = ref(null)
const selling = ref(false)
const openBooking = ref(null)
let seq = 0
let timer

async function load() {
  const id = ++seq
  loading.value = true
  error.value = null
  try {
    const res = await listBookings({
      search: debounced.value || undefined,
      status: status.value === 'all' ? undefined : status.value,
      channel: channel.value === 'all' ? undefined : channel.value,
      page: page.value
    })
    if (id !== seq) return
    rows.value = res.data
    meta.value = normaliseMeta(res.meta, res.data.length)
    summary.value = res.summary
  } catch (e) {
    if (id === seq) error.value = e
  } finally {
    if (id === seq) loading.value = false
  }
}

watch(search, (v) => {
  clearTimeout(timer)
  timer = setTimeout(() => {
    debounced.value = v.trim()
  }, 350)
})
watch([debounced, status, channel], () => {
  page.value = 1
  load()
})
watch(page, load)
onMounted(load)
onBeforeUnmount(() => clearTimeout(timer))

const filtered = computed(() => debounced.value || status.value !== 'all' || channel.value !== 'all')

function onChanged(b) {
  if (b) openBooking.value = { ...openBooking.value, ...b, trip: b.trip || openBooking.value?.trip, tickets: b.tickets?.length ? b.tickets : openBooking.value?.tickets }
  load()
}
function onCreated(b) {
  selling.value = false
  if (b) openBooking.value = b
  load()
}
</script>

<template>
  <div>
    <div class="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 mb-5">
      <dl class="flex flex-wrap gap-x-10 gap-y-3">
        <div>
          <dt class="text-xs text-[#57534E]">{{ session.ownSalesOnly ? 'Your confirmed sales' : 'Confirmed revenue' }}</dt>
          <dd class="text-2xl font-bold text-[#0C0A09] tabular-nums tracking-tight">{{ formatMoney(summary.confirmed_revenue) }}</dd>
        </div>
        <div v-for="[label, value] in [['Seats sold', summary.seats_sold], ['On hold', summary.by_status.pending], ['Bookings', summary.total]]" :key="label">
          <dt class="text-xs text-[#57534E]">{{ label }}</dt>
          <dd class="text-lg font-bold text-[#0C0A09] tabular-nums mt-1">{{ value }}</dd>
        </div>
      </dl>
      <button v-if="session.can('bookings.sell')" :class="primaryButtonClass" @click="selling = true">
        <Plus class="w-4 h-4" />
        New sale
      </button>
    </div>

    <div class="flex flex-col sm:flex-row gap-2 mb-4">
      <div class="relative flex-1">
        <Search class="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#A8A29E]" />
        <input
          v-model="search"
          placeholder="Reference, ticket number, name or phone"
          aria-label="Search bookings"
          class="w-full bg-white border border-[#E7E5E4] rounded-lg pl-9 pr-3 py-2 text-sm focus:outline-none focus:border-[#15803D] focus:ring-2 focus:ring-[#15803D]/15"
        />
      </div>
      <div class="sm:w-40">
        <SelectFilter v-model="status" label="Status" :options="[{ value: 'all', label: 'All statuses' }, ...BOOKING_STATUSES.map((s) => ({ value: s.id, label: s.id === 'pending' ? 'Held' : s.label }))]" />
      </div>
      <div v-if="!session.ownSalesOnly" class="sm:w-40">
        <SelectFilter v-model="channel" label="Channel" :options="[{ value: 'all', label: 'All channels' }, ...BOOKING_CHANNELS.map((c) => ({ value: c.id, label: c.label }))]" />
      </div>
    </div>

    <ErrorNotice v-if="error" :error="error" class="mb-4" />

    <div class="bg-white border border-[#E7E5E4] rounded-xl overflow-hidden">
      <div class="overflow-x-auto" :class="loading ? 'opacity-60' : ''">
        <table class="w-full text-sm">
          <thead>
            <tr class="text-left text-xs text-[#57534E] border-b border-[#E7E5E4] bg-[#FAFAF9]">
              <th class="px-5 py-2.5 font-medium">Reference</th>
              <th class="px-5 py-2.5 font-medium">Contact</th>
              <th class="px-5 py-2.5 font-medium">Departure</th>
              <th class="px-5 py-2.5 font-medium">Seats</th>
              <th class="px-5 py-2.5 font-medium">Channel</th>
              <th class="px-5 py-2.5 font-medium text-right">Amount</th>
              <th class="px-5 py-2.5 font-medium">Status</th>
              <th class="w-8" />
            </tr>
          </thead>
          <tbody class="divide-y divide-[#F5F5F4]">
            <tr v-if="loading && rows.length === 0">
              <td colspan="8" class="px-5 py-12 text-center text-[#57534E]"><Spinner class="w-4 h-4 inline" /> Loading bookings</td>
            </tr>
            <tr v-else-if="rows.length === 0">
              <td colspan="8" class="px-5 py-12 text-center text-[#57534E]">{{ filtered ? 'No bookings match these filters.' : 'No bookings yet.' }}</td>
            </tr>
            <tr v-for="b in rows" :key="b.id" class="cursor-pointer hover:bg-[#FAFAF9] transition-colors" @click="openBooking = b">
              <td class="px-5 py-3 font-mono font-semibold text-[#0C0A09]">{{ b.booking_reference }}</td>
              <td class="px-5 py-3">
                <p class="text-[#0C0A09] whitespace-nowrap">{{ b.contact_name }}</p>
                <p class="text-[11px] text-[#57534E]">{{ b.contact_phone }}</p>
              </td>
              <td class="px-5 py-3 whitespace-nowrap">
                <p class="text-[#0C0A09]">{{ b.trip?.origin ? `${b.trip.origin.city} → ${b.trip.destination?.city}` : '—' }}</p>
                <p class="text-[11px] text-[#57534E]">{{ b.trip ? `${relativeDay(b.trip.departure_at)} · ${formatTime(b.trip.departure_at)}` : '' }}</p>
              </td>
              <td class="px-5 py-3 text-[#57534E] text-xs">{{ (b.tickets.length ? b.tickets.map((t) => t.seat_number) : b.seats.map((s) => s.seat_number || s)).join(', ') }}</td>
              <td class="px-5 py-3 text-[#57534E]">{{ CHANNEL_LABELS[b.channel] || b.channel }}</td>
              <td class="px-5 py-3 text-right font-semibold tabular-nums whitespace-nowrap">{{ formatMoney(b.total_amount, b.currency) }}</td>
              <td class="px-5 py-3"><BookingStatusPill :status="b.status" /></td>
              <td class="pr-4"><ChevronRight class="w-4 h-4 text-[#A8A29E]" /></td>
            </tr>
          </tbody>
        </table>
      </div>
      <Pagination :meta="meta" @page="page = $event" />
    </div>

    <SellTicketPanel v-if="selling" @close="selling = false" @created="onCreated" />
    <BookingDetailPanel v-if="openBooking" :booking="openBooking" @close="openBooking = null" @changed="onChanged" />
  </div>
</template>
