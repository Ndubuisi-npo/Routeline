<script setup>
// Counter / agent sale. Departures come from listAllTrips (soonest first, from today) filtered to
// those accepting bookings; the seat map comes from GET /api/public/trips/{id}/seats.
// GAPS: the API does not quote prices per fare type, so the on-screen total is an estimate using the
// trip's base fare for every seat (child / VIP fares are priced by the server); the booking
// returned after the sale carries the real total. The channel is 'agent' for agent-only accounts
// and 'terminal_counter' otherwise, since the API has no "who am I" role to confirm that against.
import { computed, onMounted, ref } from 'vue'
import { useSessionStore } from '../../stores/session'
import { useToast } from '../../stores/toast'
import { listAllTrips } from '../../api/trips'
import { getTripSeats } from '../../api/publicApi'
import { sellTicket } from '../../api/bookings'
import { FARE_TYPES } from '../../utils/labels'
import { routeLabel } from '../../utils/bookings'
import { describeError } from '../../utils/reasons'
import { formatMoney, sumMoney } from '../../utils/money'
import { formatTime, relativeDay, toDateInput } from '../../utils/datetime'
import { fieldClass, ghostButtonClass, primaryButtonClass } from '../../utils/styles'
import SlideOver from '../ui/SlideOver.vue'
import Field from '../ui/Field.vue'
import ErrorNotice from '../ui/ErrorNotice.vue'
import Spinner from '../ui/Spinner.vue'
import SeatPicker from '../booking/SeatPicker.vue'

const emit = defineEmits(['close', 'created'])
const session = useSessionStore()
const toast = useToast()

const HOLD_COPY = 'Seats are reserved until payment. They release automatically if unpaid.'

const trips = ref([])
const loadingTrips = ref(true)
const loadError = ref(null)
const tripId = ref('')
const seatMap = ref(null)
const loadingSeats = ref(false)
const seats = ref([])
const passengers = ref({})
const contactEmail = ref('')
const settle = ref('paid')
const error = ref(null)
const saving = ref(false)

onMounted(async () => {
  try {
    const all = await listAllTrips({ from: toDateInput(new Date()) })
    trips.value = all.filter((t) => t.accepts_bookings && ['scheduled', 'boarding'].includes(t.status))
  } catch (e) {
    loadError.value = e
  } finally {
    loadingTrips.value = false
  }
})

const trip = computed(() => trips.value.find((t) => t.id === tripId.value))
const taken = computed(() => (seatMap.value ? seatMap.value.seats.filter((s) => !s.available).map((s) => s.seat_number) : []))

async function loadSeats() {
  if (!tripId.value) return
  loadingSeats.value = true
  try {
    seatMap.value = await getTripSeats(tripId.value)
    const gone = new Set(taken.value)
    seats.value = seats.value.filter((s) => !gone.has(s))
  } catch (e) {
    error.value = e
  } finally {
    loadingSeats.value = false
  }
}

function pickTrip() {
  seats.value = []
  passengers.value = {}
  seatMap.value = null
  error.value = null
  loadSeats()
}

function toggleSeat(seat) {
  error.value = null
  if (seats.value.includes(seat)) {
    seats.value = seats.value.filter((s) => s !== seat)
    return
  }
  if (!passengers.value[seat]) passengers.value[seat] = { name: '', phone: '', fare: 'standard' }
  seats.value = [...seats.value, seat]
}

const total = computed(() => sumMoney(seats.value.map(() => seatMap.value?.fare || trip.value?.base_fare || 0)))
const lead = computed(() => (seats.value[0] ? passengers.value[seats.value[0]] : null))
const complete = computed(
  () =>
    trip.value &&
    seats.value.length > 0 &&
    seats.value.every((s) => passengers.value[s]?.name.trim()) &&
    lead.value?.phone.replace(/\D/g, '').length >= 10
)

async function submit() {
  if (!complete.value || saving.value) return
  saving.value = true
  error.value = null
  try {
    const booking = await sellTicket({
      trip_id: trip.value.id,
      contact_name: lead.value.name.trim(),
      contact_phone: lead.value.phone.trim(),
      ...(contactEmail.value.trim() ? { contact_email: contactEmail.value.trim() } : {}),
      channel: session.ownSalesOnly ? 'agent' : 'terminal_counter',
      confirm: settle.value === 'paid',
      passengers: seats.value.map((s) => ({
        seat_number: s,
        passenger_name: passengers.value[s].name.trim(),
        passenger_phone: (passengers.value[s].phone || lead.value.phone).trim(),
        fare_type: passengers.value[s].fare
      }))
    })
    toast(settle.value === 'paid' ? `${booking.booking_reference} confirmed · ${formatMoney(booking.total_amount, booking.currency)}` : `${booking.booking_reference} held. Take payment before it expires.`)
    emit('created', booking)
  } catch (e) {
    error.value = e
    if (describeError(e).reason === 'seat_taken') await loadSeats()
  } finally {
    saving.value = false
  }
}
</script>

<template>
  <SlideOver title="New sale" :subtitle="session.ownSalesOnly ? 'Agent sale · recorded against your name' : 'Counter sale'" width="xl" @close="emit('close')">
    <form id="sell-ticket" class="p-6 space-y-7" @submit.prevent="submit">
      <ErrorNotice v-if="loadError" :error="loadError" />
      <ErrorNotice v-if="error" :error="error" />

      <Field label="Departure" required :hint="!loadingTrips && trips.length === 0 ? 'No departures are accepting bookings right now.' : ''">
        <select v-model="tripId" :class="fieldClass" :disabled="loadingTrips" @change="pickTrip">
          <option value="">{{ loadingTrips ? 'Loading departures' : 'Select a departure' }}</option>
          <option v-for="t in trips" :key="t.id" :value="t.id">
            {{ relativeDay(t.departure_at) }} {{ formatTime(t.departure_at) }} · {{ t.route ? routeLabel(t.route) : t.trip_code }} · {{ t.seats_available }} free · {{ formatMoney(t.base_fare, t.currency) }}
          </option>
        </select>
      </Field>

      <div v-if="trip" class="grid grid-cols-1 md:grid-cols-[auto_1fr] gap-6 items-start">
        <div>
          <p class="text-xs font-semibold text-[#0C0A09] mb-2">Choose seats</p>
          <p v-if="loadingSeats && !seatMap" class="text-sm text-[#57534E]"><Spinner class="w-4 h-4 inline" /> Loading seat map</p>
          <SeatPicker v-else-if="seatMap" :seats="seatMap.seats" :taken="taken" :selected="seats" @toggle="toggleSeat" />
        </div>

        <div class="space-y-4 min-w-0">
          <p class="text-xs font-semibold text-[#0C0A09]">Passengers</p>
          <p v-if="seats.length === 0" class="text-sm text-[#57534E]">Pick one or more seats on the map.</p>
          <div v-for="(s, i) in seats" :key="s" class="border border-[#E7E5E4] rounded-lg p-3 space-y-2.5">
            <div class="flex items-center justify-between">
              <span class="text-xs font-bold text-[#0C0A09]">
                Seat {{ s }}<span v-if="i === 0" class="font-normal text-[#57534E]"> · lead contact</span>
              </span>
              <span class="text-xs font-semibold tabular-nums">{{ formatMoney(seatMap?.fare || trip.base_fare, trip.currency) }}</span>
            </div>
            <input v-model="passengers[s].name" placeholder="Full name" :aria-label="`Seat ${s} passenger name`" :class="fieldClass" />
            <div class="grid grid-cols-[1fr_110px] gap-2">
              <input v-model="passengers[s].phone" :placeholder="i === 0 ? 'Phone (required)' : 'Phone (optional)'" inputmode="tel" :aria-label="`Seat ${s} phone`" :class="fieldClass" />
              <select v-model="passengers[s].fare" :aria-label="`Seat ${s} fare type`" :class="fieldClass">
                <option v-for="f in FARE_TYPES" :key="f.id" :value="f.id">{{ f.label }}</option>
              </select>
            </div>
          </div>
          <Field v-if="seats.length > 0" label="Contact email" hint="Optional. The e-ticket is sent here.">
            <input v-model="contactEmail" type="email" :class="fieldClass" />
          </Field>
        </div>
      </div>

      <fieldset v-if="trip">
        <legend class="text-xs font-semibold text-[#0C0A09] mb-2">Payment</legend>
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-2">
          <label v-for="o in [{ id: 'paid', title: 'Paid now', text: 'Cash, POS or transfer received. Tickets are issued immediately.' }, { id: 'hold', title: 'Hold seats', text: HOLD_COPY }]" :key="o.id" class="flex gap-3 border rounded-lg p-3 cursor-pointer transition-colors" :class="settle === o.id ? 'border-[#0C0A09] bg-[#FAFAF9]' : 'border-[#E7E5E4] hover:border-[#D6D3D1]'">
            <input v-model="settle" type="radio" :value="o.id" class="mt-0.5 accent-[#15803D]" />
            <span>
              <span class="block text-sm font-semibold text-[#0C0A09]">{{ o.title }}</span>
              <span class="block text-xs text-[#57534E] mt-0.5">{{ o.text }}</span>
            </span>
          </label>
        </div>
      </fieldset>
    </form>
    <template #footer>
      <div>
        <p class="text-[11px] text-[#57534E]">{{ seats.length }} seat{{ seats.length === 1 ? '' : 's' }} · estimate</p>
        <p class="text-lg font-bold text-[#0C0A09] tabular-nums">{{ formatMoney(total, trip?.currency) }}</p>
      </div>
      <div class="flex gap-2">
        <button type="button" :class="ghostButtonClass" @click="emit('close')">Cancel</button>
        <button form="sell-ticket" type="submit" :disabled="!complete || saving" :class="primaryButtonClass">
          <Spinner v-if="saving" class="w-4 h-4" />
          {{ settle === 'paid' ? 'Confirm sale' : 'Hold seats' }}
        </button>
      </div>
    </template>
  </SlideOver>
</template>
