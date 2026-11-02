<script setup>
// Seats -> passenger details -> hold -> Paystack -> verify -> tickets, all against /api/public/*.
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { AlertTriangle, ArrowLeft, CheckCircle2, Clock, Loader2 } from '@lucide/vue'
import SeatPicker from '../booking/SeatPicker.vue'
import Field from '../ui/Field.vue'
import Spinner from '../ui/Spinner.vue'
import ErrorNotice from '../ui/ErrorNotice.vue'
import TicketCard from './TicketCard.vue'
import PaymentStateCard from './PaymentStateCard.vue'
import { getPublicTrip, getTripSeats, holdSeats } from '../../api/publicApi'
import { confirmPayment, startCheckout } from './paystack'
import { useCustomerStore } from '../../stores/customer'
import { HOLD_MINUTES } from '../../config'
import { formatMoney, sumMoney } from '../../utils/money'
import { formatCountdown, formatDateTime } from '../../utils/datetime'
import { holdRemainingMs } from '../../utils/bookings'
import { describeError, REASONS } from '../../utils/reasons'
import { fieldClass, primaryButtonClass, secondaryButtonClass } from '../../utils/styles'

const props = defineProps({ tripId: { type: String, required: true } })
const emit = defineEmits(['exit'])
const customer = useCustomerStore()

const trip = ref(null)
const seatMap = ref(null)
const loading = ref(true)
const loadError = ref(null)

const step = ref('seats') // seats | details | pay | done
const seats = ref([])
const names = ref({})
const phone = ref(customer.customer?.phone || '')
const email = ref(customer.customer?.email || '')
const notice = ref(null)
const holding = ref(false)
const booking = ref(null)
const pay = ref('idle') // idle | opening | verifying | pending | released | unreachable
const payError = ref(null)
const now = ref(Date.now())
let timer

async function load() {
  loading.value = true
  loadError.value = null
  try {
    const [t, s] = await Promise.all([getPublicTrip(props.tripId), getTripSeats(props.tripId)])
    trip.value = t
    seatMap.value = s
  } catch (e) {
    loadError.value = e
  } finally {
    loading.value = false
  }
}
onMounted(() => {
  load()
  timer = setInterval(() => (now.value = Date.now()), 1000)
})
onBeforeUnmount(() => clearInterval(timer))
watch(() => props.tripId, load)

const taken = computed(() => (seatMap.value?.seats || []).filter((s) => !s.available).map((s) => s.seat_number))
const fare = computed(() => seatMap.value?.fare || trip.value?.fare || '0.00')
const currency = computed(() => seatMap.value?.currency || trip.value?.currency || 'NGN')
const total = computed(() => (booking.value ? booking.value.total_amount : sumMoney(seats.value.map(() => fare.value))))
const remaining = computed(() => (booking.value ? holdRemainingMs(booking.value, now.value) : 0))
const holdLapsed = computed(() => step.value === 'pay' && booking.value?.status === 'pending' && remaining.value === 0 && pay.value !== 'verifying')
const detailsValid = computed(() => seats.value.every((s) => names.value[s]?.name?.trim()) && phone.value.replace(/\D/g, '').length >= 10)
const contact = computed(() => phone.value.trim() || email.value.trim())

function toggle(s) {
  notice.value = null
  if (seats.value.includes(s)) {
    seats.value = seats.value.filter((x) => x !== s)
  } else {
    if (!names.value[s]) names.value[s] = { name: seats.value.length === 0 && customer.customer ? customer.customer.name : '' }
    seats.value = [...seats.value, s]
  }
}

async function hold() {
  if (!detailsValid.value || holding.value) return
  holding.value = true
  notice.value = null
  try {
    booking.value = await holdSeats({
      trip_id: props.tripId,
      contact_name: names.value[seats.value[0]].name.trim(),
      contact_phone: phone.value.trim(),
      contact_email: email.value.trim() || undefined,
      passengers: seats.value.map((s) => ({ seat_number: s, passenger_name: names.value[s].name.trim(), passenger_phone: phone.value.trim(), fare_type: 'standard' }))
    })
    pay.value = 'idle'
    step.value = 'pay'
  } catch (e) {
    const info = describeError(e)
    if (e?.reason === 'seat_taken') {
      notice.value = `${info.message} ${REASONS.seat_taken.action}`
      await load()
      seats.value = seats.value.filter((s) => !taken.value.includes(s))
      step.value = 'seats'
    } else {
      notice.value = info.title ? `${info.title}. ${info.action || info.message}` : info.message
    }
  } finally {
    holding.value = false
  }
}

async function verify(payment_reference) {
  pay.value = 'verifying'
  const res = await confirmPayment(booking.value.booking_reference, contact.value, payment_reference)
  if (res.state === 'confirmed') {
    booking.value = res.booking
    step.value = 'done'
    pay.value = 'idle'
  } else if (res.state === 'failed') {
    pay.value = 'idle'
    notice.value = describeError(res.error).message
  } else {
    if (res.booking) booking.value = res.booking
    pay.value = res.state
  }
}

let lastPaymentReference = ''
async function openCheckout() {
  if (!booking.value) return
  notice.value = null
  pay.value = 'opening'
  try {
    const { outcome, payment } = await startCheckout({ reference: booking.value.booking_reference, contact: contact.value, email: booking.value.contact_email })
    lastPaymentReference = payment.provider_reference
    if (outcome === 'paid') await verify(lastPaymentReference)
    else pay.value = 'idle'
  } catch (e) {
    pay.value = 'idle'
    notice.value = describeError(e).message
  }
}

function printPage() {
  window.print()
}

function restart() {
  booking.value = null
  seats.value = []
  pay.value = 'idle'
  step.value = 'seats'
  load()
}

const lineItems = computed(() =>
  booking.value ? booking.value.tickets.map((t) => ({ s: t.seat_number, f: t.fare })) : seats.value.map((s) => ({ s, f: fare.value }))
)
const routeText = computed(() => (trip.value?.origin && trip.value?.destination ? `${trip.value.origin.city} → ${trip.value.destination.city}` : 'Trip'))
</script>

<template>
  <div class="py-8">
    <div v-if="loading" class="flex justify-center py-24 text-[#A8A29E]"><Spinner class="w-6 h-6" /></div>
    <div v-else-if="loadError || !trip" class="max-w-md">
      <ErrorNotice :error="loadError || 'This trip is no longer available.'" class="mb-4" />
      <button :class="secondaryButtonClass" @click="emit('exit')"><ArrowLeft class="w-3.5 h-3.5" />Back to results</button>
    </div>

    <template v-else>
      <button v-if="step !== 'done'" class="text-xs text-[#57534E] hover:text-[#0C0A09] inline-flex items-center gap-1 mb-4 cursor-pointer" @click="step === 'details' ? (step = 'seats') : emit('exit')">
        <ArrowLeft class="w-3.5 h-3.5" />{{ step === 'details' ? 'Back to seats' : 'Back to results' }}
      </button>

      <div class="grid grid-cols-1 lg:grid-cols-[1fr_320px] gap-8 items-start">
        <div class="min-w-0">
          <div v-if="notice" class="flex gap-2.5 bg-[#FEF2F2] border border-[#FECACA] rounded-lg px-4 py-3 mb-5" role="alert">
            <AlertTriangle class="w-4 h-4 text-[#DC2626] mt-0.5 flex-shrink-0" />
            <p class="text-sm text-[#0C0A09]">{{ notice }}</p>
          </div>

          <template v-if="step === 'seats'">
            <h1 class="text-2xl font-bold text-[#0C0A09] tracking-tight mb-1">Choose your seats</h1>
            <p class="text-sm text-[#57534E] mb-6">Up to 6 seats per booking.</p>
            <div class="flex justify-center sm:justify-start"><SeatPicker :seats="seatMap.seats" :taken="taken" :selected="seats" @toggle="toggle" /></div>
          </template>

          <template v-else-if="step === 'details'">
            <h1 class="text-2xl font-bold text-[#0C0A09] tracking-tight mb-6">Who's travelling?</h1>
            <div class="space-y-3 mb-8">
              <div v-for="s in seats" :key="s" class="grid grid-cols-[56px_1fr] gap-3 items-center">
                <span class="text-sm font-bold text-[#0C0A09]">Seat {{ s }}</span>
                <input v-model="names[s].name" :class="fieldClass" placeholder="Full name as on ID" :aria-label="`Passenger name for seat ${s}`" />
              </div>
            </div>
            <h2 class="text-sm font-bold text-[#0C0A09] mb-3">Contact</h2>
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Field label="Phone number" required hint="Used to find your booking and send updates."><input v-model="phone" inputmode="tel" placeholder="0803 123 4567" :class="fieldClass" /></Field>
              <Field label="Email" hint="Needed to pay online; your e-ticket is sent here."><input v-model="email" type="email" :class="fieldClass" /></Field>
            </div>
          </template>

          <template v-else-if="step === 'pay' && booking">
            <h1 class="text-2xl font-bold text-[#0C0A09] tracking-tight mb-1">Pay to confirm</h1>
            <p class="text-sm text-[#57534E] mb-6">Booking <span class="font-mono font-semibold text-[#0C0A09]">{{ booking.booking_reference }}</span></p>

            <PaymentStateCard v-if="pay === 'released'" tone="red" title="Payment received, but your seats were released" body="The hold ran out before Paystack confirmed. Contact the operator quoting your booking reference so your payment can be refunded.">
              <button :class="primaryButtonClass" @click="restart">Choose seats again</button>
            </PaymentStateCard>
            <PaymentStateCard v-else-if="holdLapsed" tone="red" title="Your hold expired" body="Seats are held for a limited time. Choose your seats again to continue.">
              <button :class="primaryButtonClass" @click="restart">Choose seats again</button>
            </PaymentStateCard>
            <PaymentStateCard v-else-if="pay === 'pending'" tone="amber" title="Waiting for your bank" body="Paystack hasn't confirmed the payment yet. This usually takes under a minute. Don't pay again.">
              <button :class="secondaryButtonClass" @click="verify(lastPaymentReference)">Check again</button>
            </PaymentStateCard>
            <PaymentStateCard v-else-if="pay === 'unreachable'" tone="amber" title="We couldn't confirm your payment" body="Paystack is not responding. If you were charged, your seats stay held while you retry.">
              <button :class="secondaryButtonClass" @click="verify(lastPaymentReference)">Try again</button>
            </PaymentStateCard>
            <div v-else class="bg-white border border-[#E7E5E4] rounded-xl p-6">
              <div class="flex items-center gap-3 mb-5"><Clock class="w-5 h-5 text-[#B45309]" /><p class="text-sm text-[#0C0A09]">Seats held for <span class="font-bold tabular-nums">{{ formatCountdown(remaining) }}</span></p></div>
              <p v-if="!booking.contact_email" class="text-xs text-[#B45309] mb-3">No email is on this booking, so online payment will be refused. Start again and add an email.</p>
              <button :class="[primaryButtonClass, 'w-full py-3']" :disabled="pay === 'opening' || pay === 'verifying'" @click="openCheckout">
                <Loader2 v-if="pay === 'opening' || pay === 'verifying'" class="w-4 h-4 animate-spin" />
                {{ pay === 'verifying' ? 'Confirming payment…' : pay === 'opening' ? 'Opening Paystack…' : `Pay ${formatMoney(booking.total_amount, booking.currency)} with Paystack` }}
              </button>
              <p class="text-[11px] text-[#57534E] mt-3 text-center">Card, bank transfer or USSD. Seats release after about {{ HOLD_MINUTES }} minutes if unpaid.</p>
            </div>
          </template>

          <template v-else-if="step === 'done' && booking">
            <div class="flex items-center gap-3 mb-6">
              <CheckCircle2 class="w-7 h-7 text-[#15803D]" />
              <div><h1 class="text-2xl font-bold text-[#0C0A09] tracking-tight">You're booked</h1>
                <p class="text-sm text-[#57534E]">Reference <span class="font-mono font-semibold text-[#0C0A09]">{{ booking.booking_reference }}</span><template v-if="booking.contact_email"> · tickets sent to {{ booking.contact_email }}</template></p>
                <p class="text-red-600">ALWAYS REMEMBER TO PRINT YOUR TICKET AND SAVE YOUR REFERENCE NUMBER</p>
              </div>
            </div>
            <div class="space-y-3"><TicketCard v-for="t in booking.tickets" :key="t.id" :booking="booking" :ticket="t" /></div>
            <div class="flex gap-2 mt-6 print:hidden"><button :class="secondaryButtonClass" @click="printPage">Print tickets</button><button :class="primaryButtonClass" @click="emit('exit')">Book another trip</button></div>
          </template>
        </div>

        <aside v-if="step !== 'done'" class="bg-white border border-[#E7E5E4] rounded-xl p-5 lg:sticky lg:top-24">
          <p class="text-base font-bold text-[#0C0A09]">{{ routeText }}</p>
          <p class="text-xs text-[#57534E] mt-0.5">{{ formatDateTime(trip.departure_at) }}</p>
          <p class="text-xs text-[#57534E]">{{ trip.origin?.terminal }}</p>
          <div class="border-t border-[#F5F5F4] my-4" />
          <p v-if="!lineItems.length" class="text-sm text-[#57534E]">No seats selected.</p>
          <ul v-else class="space-y-1.5 text-sm"><li v-for="x in lineItems" :key="x.s" class="flex justify-between"><span class="text-[#57534E]">Seat {{ x.s }}</span><span class="tabular-nums text-[#0C0A09]">{{ formatMoney(x.f, currency) }}</span></li></ul>
          <div class="flex justify-between items-baseline border-t border-[#F5F5F4] mt-4 pt-4"><span class="text-sm font-semibold text-[#0C0A09]">Total</span><span class="text-xl font-bold text-[#0C0A09] tabular-nums">{{ formatMoney(total, currency) }}</span></div>
          <button v-if="step === 'seats'" :class="[primaryButtonClass, 'w-full mt-4']" :disabled="!seats.length" @click="step = 'details'">Continue</button>
          <button v-if="step === 'details'" :class="[primaryButtonClass, 'w-full mt-4']" :disabled="!detailsValid || holding" @click="hold"><Loader2 v-if="holding" class="w-4 h-4 animate-spin" />Hold seats &amp; pay</button>
        </aside>
      </div>
    </template>
  </div>
</template>
