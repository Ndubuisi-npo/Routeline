<template>
  <div v-if="!seats.length" class="rounded-[9px] border border-dashed border-[#dfdfdf] p-8 text-center">
    <p class="text-[15px] text-[#666]">Choose a make and model to generate the seat layout.</p>
  </div>

  <div v-else class="rounded-[9px] border border-[#e5e5e5] bg-[#fafafa] p-4">
    <div class="mb-3 flex items-center justify-between border-b border-dashed border-[#e0e0e0] pb-3">
      <span class="text-[11px] font-bold uppercase tracking-[0.08em] text-[#9b9b9b]">Front · driver</span>
      <span class="text-[12px] text-[#666]">{{ seats.length }} seats</span>
    </div>

    <div class="flex flex-col items-center gap-1.5">
      <div v-for="row in rows" :key="row" class="flex items-center gap-1.5">
        <span class="w-4 text-right text-[10px] font-bold text-[#9b9b9b]">{{ row }}</span>
        <template v-for="seat in rowSeats(row)" :key="seat.seat_number">
          <div
            :title="`${seat.seat_number} · ${seat.type}`"
            :class="['flex h-8 w-8 items-center justify-center rounded border text-[10px] font-bold', TYPE_STYLES[seat.type]]"
          >
            {{ seat.seat_number }}
          </div>
          <div
            v-if="rowSeats(row).length === standardWidth && seat.column === aisleAfter && aisleAfter < rowSeats(row).length"
            class="w-4"
            aria-hidden="true"
          />
        </template>
      </div>
    </div>

    <div class="mt-4 flex items-center justify-center gap-3 border-t border-dashed border-[#e0e0e0] pt-3">
      <span v-for="t in SEAT_TYPES" :key="t" class="flex items-center gap-1.5">
        <span :class="['h-2.5 w-2.5 rounded-sm border', TYPE_STYLES[t]]" />
        <span class="text-[11px] capitalize text-[#666]">{{ t }}</span>
      </span>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'

const props = defineProps({
  seats: { type: Array, default: () => [] },
  /** Walkway position for standard rows. Wider rear benches ignore it. */
  aisleAfter: { type: Number, default: 2 }
})

const TYPE_STYLES = {
  window: 'bg-[#d8f7e5] border-[#07843d]/30 text-[#07843d]',
  aisle: 'bg-white border-[#e5e5e5] text-[#666]',
  middle: 'bg-[#ececec] border-[#e5e5e5] text-[#666]'
}
const SEAT_TYPES = ['window', 'aisle', 'middle']

const rows = computed(() => Array.from(new Set(props.seats.map((s) => s.row))).sort((a, b) => a - b))

// The standard row width is whichever width appears most often; any row that
// differs (typically the rear bench) is drawn full-width with no walkway.
const standardWidth = computed(() => {
  const widthCounts = new Map()
  rows.value.forEach((r) => {
    const w = props.seats.filter((s) => s.row === r).length
    widthCounts.set(w, (widthCounts.get(w) ?? 0) + 1)
  })
  return [...widthCounts.entries()].sort((a, b) => b[1] - a[1])[0][0]
})

function rowSeats(row) {
  return props.seats.filter((s) => s.row === row).sort((a, b) => a.column - b.column)
}
</script>
