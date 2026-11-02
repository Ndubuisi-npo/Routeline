<script setup>
// Passenger sign-in / sign-up (phone + password) and their trips (/api/customer/bookings).
import { computed, onMounted, ref, watch } from 'vue'
import Field from '../ui/Field.vue'
import ErrorNotice from '../ui/ErrorNotice.vue'
import Pagination from '../ui/Pagination.vue'
import Spinner from '../ui/Spinner.vue'
import BookingStatusPill from '../booking/BookingStatusPill.vue'
import { listMyBookings } from '../../api/customer'
import { useCustomerStore } from '../../stores/customer'
import { useToast } from '../../stores/toast'
import { formatMoney } from '../../utils/money'
import { formatDateTime } from '../../utils/datetime'
import { normaliseMeta } from '../../utils/paginate'
import { fieldClass, primaryButtonClass, secondaryButtonClass } from '../../utils/styles'

const emit = defineEmits(['book'])
const store = useCustomerStore()
const toast = useToast()

const mode = ref('signin')
const form = ref({ name: '', phone: '', email: '', password: '' })
const error = ref(null)
const busy = ref(false)

async function submit() {
  error.value = null
  if (mode.value === 'signup' && form.value.password.length < 8) {
    error.value = 'Use at least 8 characters for your password.'
    return
  }
  busy.value = true
  try {
    if (mode.value === 'signin') await store.signIn({ phone: form.value.phone.trim(), password: form.value.password })
    else {
      await store.signUp({ name: form.value.name.trim(), phone: form.value.phone.trim(), email: form.value.email.trim(), password: form.value.password })
      toast('Account created. Earlier bookings made with your phone number are added automatically.')
    }
  } catch (e) {
    error.value = e
  } finally {
    busy.value = false
  }
}

const tab = ref('upcoming')
const rows = ref([])
const meta = ref(normaliseMeta(null))
const page = ref(1)
const loading = ref(false)
const listError = ref(null)

async function load() {
  if (!store.customer) return
  loading.value = true
  listError.value = null
  try {
    const res = await listMyBookings({ upcoming: tab.value === 'upcoming', page: page.value })
    rows.value = res.data
    meta.value = normaliseMeta(res.meta, res.data.length)
  } catch (e) {
    listError.value = e
  } finally {
    loading.value = false
  }
}
onMounted(load)
watch(() => store.customer, load)
watch(tab, () => {
  page.value = 1
  load()
})

const routeText = (b) => (b.trip?.origin && b.trip?.destination ? `${b.trip.origin.city} → ${b.trip.destination.city}` : '—')
const title = computed(() => (mode.value === 'signin' ? 'Sign in' : 'Create an account'))
</script>

<template>
  <div v-if="!store.customer" class="py-10 max-w-sm">
    <h1 class="text-3xl font-bold text-[#0C0A09] tracking-tight">{{ title }}</h1>
    <p class="text-sm text-[#57534E] mt-2 mb-8">{{ mode === 'signin' ? 'See your trips and rebook faster.' : 'Bookings made with your phone number are added automatically.' }}</p>
    <form class="space-y-4" @submit.prevent="submit">
      <Field v-if="mode === 'signup'" label="Full name" required :error="error?.fieldError?.('name') || ''"><input v-model="form.name" :class="fieldClass" required /></Field>
      <Field label="Phone number" required :error="error?.fieldError?.('phone') || ''"><input v-model="form.phone" inputmode="tel" placeholder="0803 123 4567" :class="fieldClass" required /></Field>
      <Field v-if="mode === 'signup'" label="Email" :error="error?.fieldError?.('email') || ''"><input v-model="form.email" type="email" :class="fieldClass" /></Field>
      <Field label="Password" required :error="error?.fieldError?.('password') || ''"><input v-model="form.password" type="password" :class="fieldClass" required :autocomplete="mode === 'signin' ? 'current-password' : 'new-password'" /></Field>
      <ErrorNotice v-if="error" :error="error" />
      <button type="submit" :class="[primaryButtonClass, 'w-full py-2.5']" :disabled="busy">{{ busy ? 'Please wait…' : mode === 'signin' ? 'Sign in' : 'Create account' }}</button>
    </form>
    <p class="text-sm text-[#57534E] mt-6">{{ mode === 'signin' ? 'New here? ' : 'Already have an account? ' }}<button class="font-semibold text-[#15803D] hover:text-[#166534] cursor-pointer" @click="mode = mode === 'signin' ? 'signup' : 'signin'; error = null">{{ mode === 'signin' ? 'Create an account' : 'Sign in' }}</button></p>
  </div>

  <div v-else class="py-10 max-w-3xl">
    <div class="flex items-start justify-between gap-4 mb-8">
      <div><h1 class="text-3xl font-bold text-[#0C0A09] tracking-tight">Your trips</h1><p class="text-sm text-[#57534E] mt-1">{{ store.customer.name }} · {{ store.customer.phone }}</p></div>
      <button :class="secondaryButtonClass" @click="store.signOut()">Sign out</button>
    </div>
    <div class="inline-flex bg-white border border-[#E7E5E4] rounded-lg p-0.5 mb-5" role="group">
      <button v-for="t in [['upcoming', 'Upcoming'], ['past', 'Past']]" :key="t[0]" class="px-3 py-1.5 text-xs font-semibold rounded-md cursor-pointer" :class="tab === t[0] ? 'bg-[#0C0A09] text-white' : 'text-[#57534E] hover:text-[#0C0A09]'" @click="tab = t[0]">{{ t[1] }}</button>
    </div>
    <ErrorNotice v-if="listError" :error="listError" class="mb-4" />
    <div v-if="loading && !rows.length" class="flex justify-center py-12 text-[#A8A29E]"><Spinner class="w-5 h-5" /></div>
    <div v-else-if="!rows.length" class="bg-white border border-[#E7E5E4] rounded-xl px-6 py-10 text-center">
      <p class="text-sm font-semibold text-[#0C0A09]">No {{ tab }} trips</p>
      <button :class="[primaryButtonClass, 'mt-4']" @click="emit('book')">Book a trip</button>
    </div>
    <template v-else>
      <ul class="bg-white border border-[#E7E5E4] rounded-xl divide-y divide-[#F5F5F4]" :class="loading ? 'opacity-60' : ''">
        <li v-for="b in rows" :key="b.id" class="px-5 py-4 grid grid-cols-[1fr_auto] gap-4 items-center">
          <div class="min-w-0">
            <p class="text-sm font-semibold text-[#0C0A09]">{{ routeText(b) }}</p>
            <p class="text-xs text-[#57534E]">{{ b.trip ? formatDateTime(b.trip.departure_at) : '' }} · Seat {{ b.tickets.map((t) => t.seat_number).join(', ') }} · <span class="font-mono">{{ b.booking_reference }}</span></p>
            <p v-if="b.status === 'confirmed' && tab === 'upcoming'" class="text-xs text-[#0C0A09] mt-1">Check-in code{{ b.tickets.length > 1 ? 's' : '' }}: <span class="font-mono font-bold tracking-wider">{{ b.tickets.map((t) => t.checkin_code).join(', ') }}</span></p>
          </div>
          <div class="text-right space-y-1"><BookingStatusPill :status="b.status" /><p class="text-xs text-[#57534E] tabular-nums">{{ formatMoney(b.total_amount, b.currency) }}</p></div>
        </li>
      </ul>
      <Pagination :meta="meta" @page="(p) => { page = p; load() }" />
    </template>
  </div>
</template>
