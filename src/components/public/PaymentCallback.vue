<script setup>
// Landing page after Paystack redirects back (only used when the inline popup could not load).
import { onMounted, ref } from 'vue'
import { useRoute } from 'vue-router'
import { CheckCircle2 } from '@lucide/vue'
import Field from '../ui/Field.vue'
import Spinner from '../ui/Spinner.vue'
import PaymentStateCard from './PaymentStateCard.vue'
import TicketCard from './TicketCard.vue'
import { clearPending, confirmPayment, readPending } from './paystack'
import { describeError } from '../../utils/reasons'
import { fieldClass, primaryButtonClass, secondaryButtonClass } from '../../utils/styles'

const emit = defineEmits(['book', 'manage'])
const route = useRoute()

const pending = readPending()
const state = ref('verifying') // verifying | confirmed | pending | released | unreachable | failed | missing
const booking = ref(null)
const message = ref('')

async function verify() {
  if (!pending?.reference) {
    state.value = 'missing'
    return
  }
  state.value = 'verifying'
  const paymentRef = String(route.query.reference || route.query.trxref || pending.payment_reference || '')
  const res = await confirmPayment(pending.reference, pending.contact, paymentRef)
  booking.value = res.booking || booking.value
  message.value = res.error ? describeError(res.error).message : ''
  state.value = res.state
}
onMounted(verify)
</script>

<template>
  <div class="py-10 max-w-2xl">
    <div v-if="state === 'verifying'" class="flex items-center gap-3 text-[#57534E]"><Spinner class="w-5 h-5" />Confirming your payment…</div>

    <template v-else-if="state === 'confirmed' && booking">
      <div class="flex items-center gap-3 mb-6"><CheckCircle2 class="w-7 h-7 text-[#15803D]" /><div><h1 class="text-2xl font-bold text-[#0C0A09] tracking-tight">You're booked</h1><p class="text-sm text-[#57534E]">Reference <span class="font-mono font-semibold text-[#0C0A09]">{{ booking.booking_reference }}</span></p></div></div>
      <div class="space-y-3"><TicketCard v-for="t in booking.tickets" :key="t.id" :booking="booking" :ticket="t" /></div>
      <button :class="[primaryButtonClass, 'mt-6']" @click="emit('book')">Book another trip</button>
    </template>

    <PaymentStateCard v-else-if="state === 'pending'" tone="amber" title="Waiting for your bank" body="Paystack hasn't confirmed the payment yet. Don't pay again.">
      <button :class="secondaryButtonClass" @click="verify">Check again</button>
    </PaymentStateCard>
    <PaymentStateCard v-else-if="state === 'released'" tone="red" title="Payment received, but your seats were released" body="Contact the operator quoting your booking reference so your payment can be refunded." />
    <PaymentStateCard v-else-if="state === 'unreachable'" tone="amber" title="We couldn't confirm your payment" body="Paystack is not responding. If you were charged, your seats stay held while you retry.">
      <button :class="secondaryButtonClass" @click="verify">Try again</button>
    </PaymentStateCard>
    <PaymentStateCard v-else tone="amber" :title="state === 'failed' ? 'We could not confirm this payment' : 'We lost track of this booking'" :body="message || 'Look your booking up with its reference to see where it stands.'">
      <button :class="primaryButtonClass" @click="emit('manage')">Find my booking</button>
    </PaymentStateCard>
  </div>
</template>
