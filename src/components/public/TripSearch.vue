<script setup>
// Searches /api/public/trips across every operator. There is no public terminals endpoint,
// so origin and destination are free-text city names (origin_city / destination_city).
import { onMounted, ref } from 'vue'
import { ArrowLeftRight, Search } from '@lucide/vue'
import { searchTrips } from '../../api/publicApi'
import { formatMoney } from '../../utils/money'
import { formatTime, formatDuration, toDateInput } from '../../utils/datetime'
import { normaliseMeta } from '../../utils/paginate'
import { fieldClass, primaryButtonClass } from '../../utils/styles'
import Pagination from '../ui/Pagination.vue'
import ErrorNotice from '../ui/ErrorNotice.vue'
import Spinner from '../ui/Spinner.vue'

const emit = defineEmits(['select'])

const today = toDateInput(new Date())
const form = ref({ from: '', to: '', date: '', passengers: '1', sort: 'departure' })
const searched = ref({ ...form.value })
const page = ref(1)
const rows = ref([])
const meta = ref(normaliseMeta(null))
const loading = ref(false)
const error = ref(null)
const hasSearched = ref(false)
let seq = 0

async function load() {
  const id = ++seq
  loading.value = true
  error.value = null
  try {
    const s = searched.value
    const res = await searchTrips({
      origin_city: s.from.trim(),
      destination_city: s.to.trim(),
      date: s.date,
      passengers: s.passengers,
      sort: s.sort,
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

function submit() {
  searched.value = { ...form.value }
  hasSearched.value = true
  page.value = 1
  load()
}

function swap() {
  form.value = { ...form.value, from: form.value.to, to: form.value.from }
}

function goPage(p) {
  page.value = p
  load()
}

const via = (t) =>
  (t.stopovers || [])
    .map((s) => (typeof s === 'string' ? s : s?.city || s?.terminal?.city || s?.terminal || ''))
    .filter(Boolean)
    .join(', ')

const heading = () => {
  const s = searched.value
  const route = s.from.trim() || s.to.trim() ? `${s.from.trim() || 'Anywhere'} to ${s.to.trim() || 'anywhere'}` : 'Departures on sale'
  const day = s.date ? new Date(`${s.date}T00:00:00`).toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' }) : ''
  return day ? `${route} · ${day}` : route
}

onMounted(load)
</script>

<template>
  <div>
    <section class="py-10 sm:py-14">
      <h1 class="text-3xl sm:text-4xl font-bold text-[#0C0A09] tracking-tight max-w-xl">Where are you travelling?</h1>
      <p class="text-sm text-[#57534E] mt-2">Pick your seat, pay with Paystack, and board with a code.</p>

      <form
        class="mt-8 bg-white border border-[#E7E5E4] rounded-xl p-3 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)_180px_220px_auto] gap-2 items-end"
        @submit.prevent="submit"
      >
        <label class="block">
          <span class="block text-[11px] font-semibold text-[#57534E] mb-1 px-1">From</span>
          <input v-model="form.from" :class="fieldClass" placeholder="City, e.g. Lagos" autocomplete="off" />
        </label>
        <button
          type="button"
          class="hidden lg:flex w-9 h-9 items-center justify-center rounded-lg text-[#57534E] hover:bg-[#F5F5F4] mb-0.5 cursor-pointer"
          aria-label="Swap origin and destination"
          @click="swap"
        >
          <ArrowLeftRight class="w-4 h-4" />
        </button>
        <label class="block">
          <span class="block text-[11px] font-semibold text-[#57534E] mb-1 px-1">To</span>
          <input v-model="form.to" :class="fieldClass" placeholder="City, e.g. Abuja" autocomplete="off" />
        </label>
        <label class="block">
          <span class="block text-[11px] font-semibold text-[#57534E] mb-1 px-1">Date</span>
          <input v-model="form.date" type="date" :min="today" :class="fieldClass" />
        </label>
        <label class="block">
          <span class="block whitespace-nowrap text-[11px] font-semibold text-[#57534E] mb-1 px-1">Seats (Number Of Seats Available)</span>
          <select v-model="form.passengers" :class="fieldClass">
            <option v-for="n in 6" :key="n" :value="String(n)">{{ n }}</option>
          </select>
        </label>
        <button type="submit" :class="[primaryButtonClass, 'h-[38px] md:col-span-2 md:justify-self-end lg:col-span-1']">
          <Search class="w-4 h-4" />
          Search
        </button>
      </form>
    </section>

    <section aria-live="polite">
      <div class="flex items-center justify-between gap-3 mb-3">
        <h2 class="text-sm font-bold text-[#0C0A09]">{{ heading() }}</h2>
        <label class="flex items-center gap-2 text-xs text-[#57534E]">
          Sort by
          <select v-model="form.sort" class="bg-white border border-[#E7E5E4] rounded-md px-2 py-1 text-xs text-[#0C0A09]" @change="submit">
            <option value="departure">Departure time</option>
            <option value="fare">Lowest fare</option>
          </select>
        </label>
      </div>

      <ErrorNotice :error="error" class="mb-3" />

      <div v-if="loading && rows.length === 0" class="flex justify-center py-14"><Spinner class="w-5 h-5 text-[#A8A29E]" /></div>
      <div v-else-if="rows.length === 0 && !error" class="bg-white border border-[#E7E5E4] rounded-xl px-6 py-10 text-center">
        <p class="text-sm font-semibold text-[#0C0A09]">{{ hasSearched ? 'No departures match your search' : 'No departures on sale right now' }}</p>
        <p class="text-xs text-[#57534E] mt-1">Try another city, date or number of seats.</p>
      </div>
      <template v-else>
        <ul class="space-y-2" :class="loading ? 'opacity-60' : ''">
          <li
            v-for="t in rows"
            :key="t.id"
            class="bg-white border border-[#E7E5E4] rounded-xl p-4 sm:px-6 grid grid-cols-[1fr_auto] sm:grid-cols-[200px_1fr_140px_auto] items-center gap-4"
          >
            <div>
              <div class="flex items-center gap-3">
                <span class="text-xl font-bold text-[#0C0A09] tabular-nums">{{ formatTime(t.departure_at) }}</span>
                <span class="text-xs text-[#A8A29E]">→</span>
                <span class="text-sm text-[#57534E] tabular-nums">{{ formatTime(t.arrival_estimate_at) }}</span>
              </div>
              <p class="text-[11px] text-[#57534E] mt-0.5">
                {{ new Date(t.departure_at).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' }) }}
              </p>
            </div>
            <div class="hidden sm:block text-xs text-[#57534E] min-w-0">
              <p class="text-sm font-semibold text-[#0C0A09] truncate">
                {{ t.origin?.city }} → {{ t.destination?.city }}
                <span v-if="t.operator?.name" class="font-normal text-[#57534E]">· {{ t.operator.name }}</span>
              </p>
              <p class="truncate">
                {{ t.origin?.terminal }} · {{ formatDuration(t.duration_minutes) }}<template v-if="via(t)"> · via {{ via(t) }}</template>
              </p>
            </div>
            <div class="hidden sm:block text-right">
              <p class="text-base font-bold text-[#0C0A09] tabular-nums">{{ formatMoney(t.fare, t.currency) }}</p>
              <p class="text-[11px]" :class="t.seats_available <= 5 ? 'text-[#B45309] font-semibold' : 'text-[#57534E]'">
                {{ t.seats_available === 0 ? 'Sold out' : `${t.seats_available} seats left` }}
              </p>
            </div>
            <button :disabled="t.seats_available === 0" :class="primaryButtonClass" @click="emit('select', t.id)">
              {{ t.seats_available === 0 ? 'Sold out' : 'Select' }}
            </button>
            <!-- mobile summary -->
            <div class="sm:hidden col-span-2 flex items-center justify-between text-xs text-[#57534E] -mt-2">
              <span class="truncate">{{ t.origin?.city }} → {{ t.destination?.city }}<template v-if="t.operator?.name"> · {{ t.operator.name }}</template></span>
              <span class="tabular-nums font-semibold text-[#0C0A09] ml-3 whitespace-nowrap">{{ formatMoney(t.fare, t.currency) }} · {{ t.seats_available }} left</span>
            </div>
          </li>
        </ul>
        <div class="mt-3 bg-white border border-[#E7E5E4] rounded-xl overflow-hidden" v-if="meta.last_page > 1">
          <Pagination :meta="meta" @page="goPage" />
        </div>
      </template>
    </section>
  </div>
</template>
