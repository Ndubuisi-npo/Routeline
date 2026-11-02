<script setup>
// Passenger-facing booking site (no staff login): search, book + pay, manage a booking, customer account.
import { computed, onMounted, ref } from 'vue'
import { UserCircle2 } from '@lucide/vue'
import BrandMark from '../../components/BrandMark.vue'
import TripSearch from '../../components/public/TripSearch.vue'
import BookingFlow from '../../components/public/BookingFlow.vue'
import ManageBooking from '../../components/public/ManageBooking.vue'
import CustomerAccount from '../../components/public/CustomerAccount.vue'
import PaymentCallback from '../../components/public/PaymentCallback.vue'
import { useCustomerStore } from '../../stores/customer'

const props = defineProps({ callback: { type: Boolean, default: false } })
const customer = useCustomerStore()

const view = ref(props.callback ? 'callback' : 'search')
const tripId = ref(null)

onMounted(() => customer.restore())

const nav = [
  { id: 'search', label: 'Book a trip' },
  { id: 'manage', label: 'Manage booking' }
]
const firstName = computed(() => customer.customer?.name?.split(' ')[0] || 'Sign in')

function select(id) {
  tripId.value = id
  view.value = 'book'
}
</script>

<template>
  <div class="min-h-screen w-full bg-[#FAFAF9] pb-24">
    <header class="bg-white border-b border-[#E7E5E4] sticky top-0 z-30 print:hidden">
      <div class="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
        <button class="flex items-center gap-2.5 cursor-pointer" @click="view = 'search'">
          <BrandMark :size="32" />
          <span class="text-base font-bold text-[#0C0A09] tracking-tight">Book a trip</span>
        </button>
        <nav class="flex items-center gap-1" aria-label="Site">
          <button v-for="n in nav" :key="n.id" class="px-3 py-1.5 text-sm font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer" :class="view === n.id || (n.id === 'search' && (view === 'book' || view === 'callback')) ? 'text-[#0C0A09] bg-[#F5F5F4]' : 'text-[#57534E] hover:text-[#0C0A09]'" @click="view = n.id">{{ n.label }}</button>
          <button class="ml-1 inline-flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer" :class="view === 'account' ? 'text-[#0C0A09] bg-[#F5F5F4]' : 'text-[#57534E] hover:text-[#0C0A09]'" @click="view = 'account'">
            <UserCircle2 class="w-4 h-4" /><span class="hidden sm:inline">{{ firstName }}</span>
          </button>
        </nav>
      </div>
    </header>

    <main class="max-w-6xl mx-auto px-4 sm:px-6">
      <TripSearch v-if="view === 'search'" @select="select" />
      <BookingFlow v-else-if="view === 'book' && tripId" :key="tripId" :trip-id="tripId" @exit="view = 'search'" />
      <ManageBooking v-else-if="view === 'manage'" />
      <CustomerAccount v-else-if="view === 'account'" @book="view = 'search'" />
      <PaymentCallback v-else-if="view === 'callback'" @book="view = 'search'" @manage="view = 'manage'" />
    </main>

    <footer class="max-w-6xl mx-auto px-4 sm:px-6 mt-16 text-[11px] text-[#A8A29E] print:hidden">Search covers every operator on the network. Payments are processed by Paystack.</footer>
  </div>
</template>
