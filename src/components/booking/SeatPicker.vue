<script setup>
import { computed } from 'vue'

/**
 * Interactive floor plan for choosing seats on a departure.
 * seats: [{ seat_number, row, column, type }]   taken: array of seat numbers already sold or held
 * selected: array of chosen seat numbers        Emits `toggle` with the seat number.
 */
const props = defineProps({
  seats: { type: Array, required: true },
  taken: { type: Array, default: () => [] },
  selected: { type: Array, default: () => [] },
  maxSelectable: { type: Number, default: 6 },
  /** Walkway after this column. Inferred from the row width when omitted. */
  aisleAfter: { type: Number, default: undefined }
})
defineEmits(['toggle'])

const takenSet = computed(() => new Set(props.taken))
const rows = computed(() => [...new Set(props.seats.map((s) => s.row))].sort((a, b) => a - b))
const rowSeats = (row) => props.seats.filter((s) => s.row === row).sort((a, b) => a.column - b.column)

const standardWidth = computed(() => {
  const counts = new Map()
  rows.value.forEach((r) => {
    const w = rowSeats(r).length
    counts.set(w, (counts.get(w) || 0) + 1)
  })
  return [...counts.entries()].sort((a, b) => b[1] - a[1])[0]?.[0] ?? 4
})

const aisle = computed(() => props.aisleAfter ?? (standardWidth.value === 3 ? 1 : Math.floor(standardWidth.value / 2)))
const atLimit = computed(() => props.selected.length >= props.maxSelectable)
const freeCount = computed(() => props.seats.length - props.seats.filter((s) => takenSet.value.has(s.seat_number)).length)

function stateClass(seat) {
  const isSelected = props.selected.includes(seat.seat_number)
  const isTaken = takenSet.value.has(seat.seat_number)
  if (isSelected) return 'bg-[#15803D] border-[#15803D] text-white'
  if (isTaken) return 'bg-[#E7E5E4] border-[#E7E5E4] text-[#A8A29E] cursor-not-allowed line-through'
  if (atLimit.value) return 'bg-white border-[#E7E5E4] text-[#A8A29E] cursor-not-allowed'
  return 'bg-white border-[#D6D3D1] text-[#0C0A09] hover:border-[#15803D] hover:bg-[#DCFCE7] cursor-pointer'
}

const isDisabled = (seat) => takenSet.value.has(seat.seat_number) || (!props.selected.includes(seat.seat_number) && atLimit.value)
</script>

<template>
  <div class="border border-[#E7E5E4] rounded-xl bg-[#FAFAF9] p-4">
    <div class="flex items-center justify-between pb-3 mb-3 border-b border-dashed border-[#E7E5E4]">
      <span class="text-[11px] font-semibold text-[#A8A29E]">Front</span>
      <span class="text-[11px] text-[#57534E] tabular-nums">{{ freeCount }} of {{ seats.length }} free</span>
    </div>
    <div class="flex flex-col gap-1.5 items-center" role="group" aria-label="Seat map">
      <div v-for="row in rows" :key="row" class="flex items-center gap-1.5">
        <template v-for="seat in rowSeats(row)" :key="seat.seat_number">
          <button
            type="button"
            :disabled="isDisabled(seat)"
            :aria-pressed="selected.includes(seat.seat_number)"
            :aria-label="`Seat ${seat.seat_number}${takenSet.has(seat.seat_number) ? ', taken' : ''}`"
            class="w-9 h-9 rounded-md border text-[10px] font-bold transition-colors"
            :class="stateClass(seat)"
            @click="$emit('toggle', seat.seat_number)"
          >
            {{ seat.seat_number }}
          </button>
          <div v-if="rowSeats(row).length === standardWidth && seat.column === aisle && aisle < rowSeats(row).length" class="w-4" aria-hidden="true" />
        </template>
      </div>
    </div>
    <div class="flex items-center justify-center gap-4 mt-4 pt-3 border-t border-dashed border-[#E7E5E4]">
      <span class="flex items-center gap-1.5"><span class="w-3 h-3 rounded-sm border bg-white border-[#D6D3D1]" /><span class="text-[11px] text-[#57534E]">Free</span></span>
      <span class="flex items-center gap-1.5"><span class="w-3 h-3 rounded-sm border bg-[#15803D] border-[#15803D]" /><span class="text-[11px] text-[#57534E]">Selected</span></span>
      <span class="flex items-center gap-1.5"><span class="w-3 h-3 rounded-sm border bg-[#E7E5E4] border-[#E7E5E4]" /><span class="text-[11px] text-[#57534E]">Taken</span></span>
    </div>
  </div>
</template>
