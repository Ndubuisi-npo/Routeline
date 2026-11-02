<script setup>
// Renders a seat_layout array as a top-down floor plan. Seats from the API may lack row/column,
// so they are derived from the seat number ("3B" -> row 3, column 2).
import { computed } from 'vue'

const props = defineProps({
  seats: { type: Array, default: () => [] },
  /** Walkway position for standard rows. Wider rear benches ignore it. */
  aisleAfter: { type: Number, default: 2 },
  emptyText: { type: String, default: 'Choose a make and model to generate the seat layout.' }
})

const TYPE_STYLES = {
  window: 'bg-[#DCFCE7] border-[#15803D]/30 text-[#15803D]',
  aisle: 'bg-white border-[#E7E5E4] text-[#57534E]',
  middle: 'bg-[#F5F5F4] border-[#E7E5E4] text-[#57534E]'
}

function normalise(s, i) {
  const number = String(s.seat_number ?? s.number ?? s.label ?? i + 1)
  const m = number.match(/^(\d+)([A-Za-z]?)$/)
  const row = Number(s.row) || (m ? Number(m[1]) : 1)
  const column = Number(s.column) || (m && m[2] ? m[2].toUpperCase().charCodeAt(0) - 64 : i + 1)
  return { seat_number: number, row, column, type: TYPE_STYLES[s.type] ? s.type : 'middle' }
}

const normalised = computed(() => props.seats.map(normalise))

const rows = computed(() => {
  const byRow = new Map()
  normalised.value.forEach((s) => {
    if (!byRow.has(s.row)) byRow.set(s.row, [])
    byRow.get(s.row).push(s)
  })
  const list = [...byRow.entries()].sort((a, b) => a[0] - b[0]).map(([row, seats]) => ({ row, seats: seats.sort((a, b) => a.column - b.column) }))
  // Standard width = the most common row width; a differing row (the rear bench) has no walkway.
  const counts = new Map()
  list.forEach((r) => counts.set(r.seats.length, (counts.get(r.seats.length) || 0) + 1))
  const standard = [...counts.entries()].sort((a, b) => b[1] - a[1])[0]?.[0]
  return list.map((r) => ({ ...r, standard: r.seats.length === standard }))
})
</script>

<template>
  <div v-if="!seats.length" class="border border-dashed border-[#E7E5E4] rounded-lg p-8 text-center">
    <p class="text-xs text-[#57534E]">{{ emptyText }}</p>
  </div>
  <div v-else class="border border-[#E7E5E4] rounded-lg bg-[#FAFAF9] p-4">
    <div class="flex items-center justify-between pb-3 mb-3 border-b border-dashed border-[#E7E5E4]">
      <span class="text-[10px] uppercase tracking-wider font-bold text-[#A8A29E]">Front · driver</span>
      <span class="text-[10px] text-[#57534E]">{{ seats.length }} seats</span>
    </div>

    <div class="flex flex-col gap-1.5 items-center">
      <div v-for="r in rows" :key="r.row" class="flex items-center gap-1.5">
        <span class="w-4 text-[9px] font-bold text-[#A8A29E] text-right">{{ r.row }}</span>
        <template v-for="seat in r.seats" :key="seat.seat_number">
          <div
            :title="`${seat.seat_number} · ${seat.type}`"
            class="w-8 h-8 rounded border flex items-center justify-center text-[9px] font-bold"
            :class="TYPE_STYLES[seat.type]"
          >
            {{ seat.seat_number }}
          </div>
          <div v-if="r.standard && seat.column === aisleAfter && aisleAfter < r.seats.length" class="w-4" aria-hidden="true" />
        </template>
      </div>
    </div>

    <div class="flex items-center justify-center gap-3 mt-4 pt-3 border-t border-dashed border-[#E7E5E4]">
      <span v-for="t in ['window', 'aisle', 'middle']" :key="t" class="flex items-center gap-1.5">
        <span class="w-2.5 h-2.5 rounded-sm border" :class="TYPE_STYLES[t]" />
        <span class="text-[10px] text-[#57534E] capitalize">{{ t }}</span>
      </span>
    </div>
  </div>
</template>
