<script setup>
// Booking detail with confirm (mark paid) and cancel (optional refund flag).
// GAPS: the API records no "created by" on a booking and no Paystack reference on the staff payload,
// so neither is shown. Cancel with refund=true is sent as the API's refund flag; the actual
// money return happens outside CTOS.
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { Clock, Printer } from '@lucide/vue'
import { useSessionStore } from '../../stores/session'
import { useToast } from '../../stores/toast'
import { confirmBooking, cancelBooking } from '../../api/bookings'
import { CHANNEL_LABELS, fareTypeLabel } from '../../utils/labels'
import { holdRemainingMs } from '../../utils/bookings'
import { describeError } from '../../utils/reasons'
import { formatMoney } from '../../utils/money'
import { formatCountdown, formatDateTime } from '../../utils/datetime'
import { accentButtonClass, ghostButtonClass, secondaryButtonClass } from '../../utils/styles'
import SlideOver from '../ui/SlideOver.vue'
import ConfirmDialog from '../ui/ConfirmDialog.vue'
import ErrorNotice from '../ui/ErrorNotice.vue'
import Spinner from '../ui/Spinner.vue'
import BookingStatusPill from '../booking/BookingStatusPill.vue'
import TicketStatusPill from '../booking/TicketStatusPill.vue'

const props = defineProps({ booking: { type: Object, required: true } })
const emit = defineEmits(['close', 'changed'])
const session = useSessionStore()
const toast = useToast()

const now = ref(Date.now())
let timer
onMounted(() => {
  timer = setInterval(() => (now.value = Date.now()), 1000)
})
onBeforeUnmount(() => clearInterval(timer))

const cancelling = ref(false)
const refund = ref(true)
const busy = ref(false)
const error = ref(null)

const b = computed(() => props.booking)
const remaining = computed(() => holdRemainingMs(b.value, now.value))
const live = computed(() => b.value.status === 'pending' || b.value.status === 'confirmed')
const trip = computed(() => b.value.trip)

async function markPaid() {
  busy.value = true
  error.value = null
  try {
    const updated = await confirmBooking(b.value.booking_reference)
    toast(`${b.value.booking_reference} confirmed. Tickets issued.`)
    emit('changed', updated || { status: 'confirmed' })
  } catch (e) {
    error.value = e
    toast(describeError(e).title || describeError(e).message, 'error')
  } finally {
    busy.value = false
  }
}

function print() {
  window.print()
}

async function doCancel() {
  busy.value = true
  error.value = null
  try {
    const updated = await cancelBooking(b.value.booking_reference, { refund: b.value.status === 'confirmed' && refund.value })
    toast(`${b.value.booking_reference} ${updated?.status || 'cancelled'}`)
    cancelling.value = false
    emit('changed', updated || { status: 'cancelled' })
  } catch (e) {
    cancelling.value = false
    error.value = e
    toast(describeError(e).message, 'error')
  } finally {
    busy.value = false
  }
}
</script>

<template>
  <SlideOver :title="b.booking_reference" :subtitle="`${CHANNEL_LABELS[b.channel] || b.channel} · created ${formatDateTime(b.created_at)}`" @close="emit('close')">
    <template #title><span class="font-mono">{{ b.booking_reference }}</span></template>

    <div class="p-6 space-y-7">
      <ErrorNotice v-if="error" :error="error" />

      <section class="flex items-start justify-between gap-4">
        <div>
          <p class="text-2xl font-bold text-[#0C0A09] tabular-nums tracking-tight">{{ formatMoney(b.total_amount, b.currency) }}</p>
          <p class="text-xs text-[#57534E] mt-1">{{ b.seat_count }} ticket{{ b.seat_count === 1 ? '' : 's' }}</p>
        </div>
        <BookingStatusPill :status="b.status" />
      </section>

      <div v-if="b.status === 'pending'" class="flex items-center gap-3 bg-[#FFFBEB] border border-[#FDE68A] rounded-lg px-4 py-3">
        <Clock class="w-4 h-4 text-[#B45309] flex-shrink-0" />
        <p class="text-sm text-[#0C0A09]">
          <template v-if="b.expires_at && remaining > 0">Seats held for <span class="font-bold tabular-nums">{{ formatCountdown(remaining) }}</span>. Take payment before the hold lapses.</template>
          <template v-else>The hold window has lapsed or is unknown. The API will refuse payment if the seats were released.</template>
        </p>
      </div>

      <section v-if="trip">
        <h3 class="text-sm font-bold text-[#0C0A09] mb-2">Departure</h3>
        <dl class="divide-y divide-[#F5F5F4] border-y border-[#F5F5F4]">
          <div v-for="[label, value, mono] in [['Route', trip.origin ? `${trip.origin.city} → ${trip.destination?.city}` : '—', false], ['Departs', formatDateTime(trip.departure_at), false], ['Trip', trip.trip_code || '—', true], ['Vehicle', trip.vehicle?.registration_number || '—', true]]" :key="label" class="flex justify-between gap-4 py-2.5">
            <dt class="text-xs text-[#57534E]">{{ label }}</dt>
            <dd class="text-sm text-[#0C0A09] text-right" :class="mono ? 'font-mono' : ''">{{ value }}</dd>
          </div>
        </dl>
      </section>

      <section>
        <h3 class="text-sm font-bold text-[#0C0A09] mb-2">Contact</h3>
        <p class="text-sm text-[#0C0A09]">{{ b.contact_name }}</p>
        <p class="text-xs text-[#57534E]">{{ b.contact_phone }}<template v-if="b.contact_email"> · {{ b.contact_email }}</template></p>
      </section>

      <section>
        <h3 class="text-sm font-bold text-[#0C0A09] mb-2">Tickets</h3>
        <p v-if="b.tickets.length === 0" class="text-sm text-[#57534E]">No ticket detail on this booking{{ b.seats.length ? `. Seats: ${b.seats.map((s) => s.seat_number || s).join(', ')}` : '.' }}</p>
        <ul class="space-y-2">
          <li v-for="t in b.tickets" :key="t.id" class="border border-[#E7E5E4] rounded-lg p-3 grid grid-cols-[44px_1fr_auto] gap-3 items-center">
            <span class="w-11 h-11 rounded-md bg-[#0C0A09] text-white flex items-center justify-center text-sm font-bold">{{ t.seat_number }}</span>
            <div class="min-w-0">
              <p class="text-sm font-semibold text-[#0C0A09] truncate">{{ t.passenger_name }}</p>
              <p class="text-[11px] text-[#57534E]"><span class="font-mono">{{ t.ticket_number }}</span> · {{ fareTypeLabel(t.fare_type) }} · {{ formatMoney(t.fare) }}</p>
            </div>
            <div class="text-right space-y-1">
              <TicketStatusPill :status="t.status" />
              <p v-if="b.status === 'confirmed' && t.checkin_code" class="text-[11px] text-[#57534E]">Code <span class="font-mono font-bold text-[#0C0A09]">{{ t.checkin_code }}</span></p>
            </div>
          </li>
        </ul>
      </section>
    </div>

    <template #footer>
      <div class="flex gap-1">
        <button v-if="live && session.can('bookings.cancel')" :class="[ghostButtonClass, 'text-[#DC2626] hover:bg-[#FEF2F2]']" @click="cancelling = true">Cancel booking</button>
      </div>
      <div class="flex gap-2">
        <button v-if="b.status === 'confirmed'" :class="secondaryButtonClass" @click="print">
          <Printer class="w-4 h-4" />
          Print tickets
        </button>
        <button v-if="b.status === 'pending' && session.can('bookings.confirm')" :class="accentButtonClass" :disabled="busy" @click="markPaid">
          <Spinner v-if="busy" class="w-4 h-4" />
          Mark as paid
        </button>
      </div>
    </template>
  </SlideOver>

  <ConfirmDialog v-if="cancelling" tone="danger" :title="`Cancel ${b.booking_reference}?`" confirm-label="Cancel booking" :busy="busy" @cancel="cancelling = false" @confirm="doCancel">
    All {{ b.seat_count }} seat{{ b.seat_count === 1 ? '' : 's' }} go back on sale. This cannot be undone.
    <template v-if="b.status === 'confirmed'" #extra>
      <label class="flex items-center gap-2 text-sm text-[#0C0A09]">
        <input v-model="refund" type="checkbox" class="accent-[#15803D]" />
        Refund {{ formatMoney(b.total_amount, b.currency) }} to the passenger
      </label>
    </template>
  </ConfirmDialog>
</template>
