<script setup>
import { computed, ref, watchEffect } from 'vue'
import { useSessionStore } from '../stores/session'
import Tabs from '../components/ui/Tabs.vue'
import EmptyState from '../components/ui/EmptyState.vue'
import DeparturesTab from '../components/tickets/DeparturesTab.vue'
import BookingsTab from '../components/tickets/BookingsTab.vue'
import BoardingTab from '../components/tickets/BoardingTab.vue'

const session = useSessionStore()
const LABELS = { departures: 'Departures', bookings: 'Bookings', boarding: 'Boarding' }
const ORDER = ['departures', 'bookings', 'boarding']

const visible = computed(() => ORDER.filter((t) => session.canSeeTab(t)))
const tab = ref('')
watchEffect(() => {
  if (!visible.value.includes(tab.value)) tab.value = visible.value[0] || ''
})
</script>

<template>
  <div class="max-w-[1600px] mx-auto">
    <h1 class="text-2xl font-bold text-[#0C0A09] tracking-tight mb-4">Tickets</h1>
    <EmptyState v-if="visible.length === 0" title="No ticketing access" description="Your role cannot open any Tickets tab." />
    <template v-else>
      <div v-if="visible.length > 1" class="mb-6">
        <Tabs v-model="tab" :items="visible.map((id) => ({ id, label: LABELS[id] }))" />
      </div>
      <DeparturesTab v-if="tab === 'departures'" />
      <BookingsTab v-else-if="tab === 'bookings'" />
      <BoardingTab v-else-if="tab === 'boarding'" />
    </template>
  </div>
</template>
