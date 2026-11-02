<script setup>
// Look a booking up by reference + the phone or email it was made with; pay a held booking or cancel it.
import { computed, ref } from 'vue'
import { Loader2 } from '@lucide/vue'
import Field from '../ui/Field.vue'
import ErrorNotice from '../ui/ErrorNotice.vue'
import ConfirmDialog from '../ui/ConfirmDialog.vue'
import BookingStatusPill from '../booking/BookingStatusPill.vue'
import PaymentStateCard from './PaymentStateCard.vue'
import TicketCard from './TicketCard.vue'
import { cancelPublicBooking, lookupBooking } from '../../api/publicApi'
import { confirmPayment, startCheckout } from './paystack'
import { useToast } from '../../stores/toast'
import { formatMoney } from '../../utils/money'
import { describeError } from '../../utils/reasons'
import { fieldClass, primaryButtonClass, secondaryButtonClass } from '../../utils/styles'

const props = defineProps({ initialReference: { type: String, default: '' } })
const toast = useToast()

const reference = ref(props.initialReference)
const contact = ref('')
const found = ref(null)
const error = ref(null)
const loading = ref(false)
const cancelling = ref(false)
const confirmCancel = ref(false)
const pay = ref('idle')
const payNotice = ref('')
let paymentReference = ''

async function find() {
  loading.value = true
  error.value = null
  try {
    found.value = await lookupBooking(reference.value.trim(), contact.value.trim())
    pay.value = 'idle'
  } catch (e) {
    found.value = null
    error.value = e
  } finally {
    loading.value = false
  }
}

async function verify() {
  pay.value = 'verifying'
  const res = await confirmPayment(found.value.booking_reference, contact.value.trim(), paymentReference)
  if (res.state === 'confirmed') {
    found.value = res.booking
    pay.value = 'idle'
    toast('Payment confirmed')
  } else if (res.state === 'failed') {
    pay.value = 'idle'
    payNotice.value = describeError(res.error).message
  } else {
    if (res.booking) found.value = res.booking
    pay.value = res.state
  }
}

async function payNow() {
  payNotice.value = ''
  pay.value = 'opening'
  try {
    const { outcome, payment } = await startCheckout({ reference: found.value.booking_reference, contact: contact.value.trim(), email: found.value.contact_email })
    paymentReference = payment.provider_reference
    if (outcome === 'paid') await verify()
    else pay.value = 'idle'
  } catch (e) {
    pay.value = 'idle'
    payNotice.value = describeError(e).message
  }
}

async function cancel() {
  cancelling.value = true
  try {
    found.value = await cancelPublicBooking(found.value.booking_reference, { contact: contact.value.trim() })
    toast('Booking cancelled')
  } catch (e) {
    toast(describeError(e).message, 'error')
  } finally {
    cancelling.value = false
    confirmCancel.value = false
  }
}

const canCancel = computed(() => found.value && ['pending', 'confirmed'].includes(found.value.status))
</script>

<template>
  <div class="py-10 max-w-3xl">
    <h1 class="text-3xl font-bold text-[#0C0A09] tracking-tight">Find your booking</h1>
    <p class="text-sm text-[#57534E] mt-2 mb-8">Use the reference from your confirmation and the phone number or email you booked with.</p>

    <form class="grid grid-cols-1 sm:grid-cols-[180px_1fr_auto] gap-3 items-end" @submit.prevent="find">
      <Field label="Booking reference"><input v-model="reference" :class="[fieldClass, 'font-mono']" placeholder="Reference" @input="reference = reference.toUpperCase()" /></Field>
      <Field label="Phone or email"><input v-model="contact" :class="fieldClass" /></Field>
      <button type="submit" :class="[primaryButtonClass, 'h-[38px]']" :disabled="!reference.trim() || !contact.trim() || loading"><Loader2 v-if="loading" class="w-4 h-4 animate-spin" />Find booking</button>
    </form>
    <ErrorNotice v-if="error" :error="error" class="mt-4" />

    <section v-if="found" class="mt-10">
      <div class="flex items-center justify-between mb-4">
        <div><p class="text-sm text-[#57534E]">Booking <span class="font-mono font-semibold text-[#0C0A09]">{{ found.booking_reference }}</span></p><p class="text-lg font-bold text-[#0C0A09]">{{ formatMoney(found.total_amount, found.currency) }}</p></div>
        <BookingStatusPill :status="found.status" />
      </div>

      <div v-if="found.status === 'pending'" class="mb-5">
        <PaymentStateCard v-if="pay === 'pending'" tone="amber" title="Waiting for your bank" body="Paystack hasn't confirmed the payment yet. Don't pay again.">
          <button :class="secondaryButtonClass" @click="verify">Check again</button>
        </PaymentStateCard>
        <PaymentStateCard v-else-if="pay === 'released'" tone="red" title="Payment received, but your seats were released" body="Contact the operator quoting your booking reference so your payment can be refunded." />
        <PaymentStateCard v-else-if="pay === 'unreachable'" tone="amber" title="We couldn't confirm your payment" body="Paystack is not responding. Try again shortly.">
          <button :class="secondaryButtonClass" @click="verify">Try again</button>
        </PaymentStateCard>
        <div v-else class="bg-white border border-[#E7E5E4] rounded-xl p-5">
          <p class="text-sm text-[#57534E] mb-3">This booking is waiting for payment.</p>
          <p v-if="payNotice" class="text-sm text-[#DC2626] mb-3" role="alert">{{ payNotice }}</p>
          <button :class="primaryButtonClass" :disabled="pay === 'opening' || pay === 'verifying'" @click="payNow"><Loader2 v-if="pay === 'opening' || pay === 'verifying'" class="w-4 h-4 animate-spin" />Pay {{ formatMoney(found.total_amount, found.currency) }}</button>
        </div>
      </div>

      <div class="space-y-3"><TicketCard v-for="t in found.tickets" :key="t.id" :booking="found" :ticket="t" /></div>
      <button v-if="canCancel" :class="[secondaryButtonClass, 'mt-5 !text-[#DC2626]']" @click="confirmCancel = true">Cancel booking</button>
    </section>

    <ConfirmDialog v-if="confirmCancel" tone="danger" title="Cancel this booking?" confirm-label="Cancel booking" cancel-label="Keep booking" :busy="cancelling" @confirm="cancel" @cancel="confirmCancel = false">
      Your seats will be released. Refunds for paid bookings follow the operator's policy.
    </ConfirmDialog>
  </div>
</template>
