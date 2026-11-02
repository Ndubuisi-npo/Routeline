<script setup>
import { computed } from 'vue'
import TicketStatusPill from '../booking/TicketStatusPill.vue'
import { formatMoney } from '../../utils/money'
import { formatDateTime } from '../../utils/datetime'
import { fareTypeLabel } from '../../utils/labels'

/** Boarding-pass style ticket for passengers. */
const props = defineProps({
  booking: { type: Object, required: true },
  ticket: { type: Object, required: true }
})

const trip = computed(() => props.booking.trip)
const usable = computed(() => props.booking.status === 'confirmed')
const label = computed(() => (trip.value?.origin && trip.value?.destination ? `${trip.value.origin.city} → ${trip.value.destination.city}` : 'Trip'))
</script>

<template>
  <article class="bg-white border border-[#E7E5E4] rounded-xl overflow-hidden grid grid-cols-1 sm:grid-cols-[1fr_168px]">
    <div class="p-5">
      <div class="flex items-start justify-between gap-3">
        <div>
          <p class="text-base font-bold text-[#0C0A09]">{{ label }}</p>
          <p class="text-xs text-[#57534E] mt-0.5">
            {{ trip ? formatDateTime(trip.departure_at) : '' }}<template v-if="trip?.operator?.name"> · {{ trip.operator.name }}</template>
          </p>
        </div>
        <TicketStatusPill :status="ticket.status" />
      </div>
      <dl class="grid grid-cols-3 gap-4 mt-5">
        <div class="min-w-0">
          <dt class="text-[11px] text-[#57534E]">Passenger</dt>
          <dd class="text-sm font-semibold text-[#0C0A09] truncate">{{ ticket.passenger_name }}</dd>
        </div>
        <div class="min-w-0">
          <dt class="text-[11px] text-[#57534E]">Seat</dt>
          <dd class="text-sm font-semibold text-[#0C0A09] truncate">{{ ticket.seat_number }}</dd>
        </div>
        <div class="min-w-0">
          <dt class="text-[11px] text-[#57534E]">Fare</dt>
          <dd class="text-sm font-semibold text-[#0C0A09] truncate">{{ formatMoney(ticket.fare, booking.currency) }} · {{ fareTypeLabel(ticket.fare_type) }}</dd>
        </div>
      </dl>
      <p v-if="trip?.origin?.terminal" class="text-[11px] text-[#57534E] mt-4">
        Board at {{ trip.origin.terminal }}<template v-if="trip.origin.city">, {{ trip.origin.city }}</template>. Arrive 30 minutes before departure.
      </p>
    </div>
    <div class="border-t sm:border-t-0 sm:border-l border-dashed border-[#D6D3D1] bg-[#FAFAF9] p-5 flex flex-col justify-center items-center text-center">
      <p class="text-[11px] text-[#57534E]">Check-in code</p>
      <p v-if="ticket.checkin_code" class="text-2xl font-mono font-bold tracking-[0.2em] mt-1" :class="usable ? 'text-[#0C0A09]' : 'text-[#A8A29E] line-through'">
        {{ ticket.checkin_code }}
      </p>
      <p v-else class="text-sm text-[#A8A29E] mt-2">Issued after payment</p>
      <p class="text-[11px] text-[#57534E] font-mono mt-2">{{ ticket.ticket_number }}</p>
      <p class="text-[11px] text-[#57534E] font-mono">Ref {{ booking.booking_reference }}</p>
    </div>
  </article>
</template>
