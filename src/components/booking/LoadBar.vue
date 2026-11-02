<script setup>
import { computed } from 'vue'

/** Thin load-factor bar. `booked` is seats sold plus held (the API reports total minus available). */
const props = defineProps({
  booked: { type: Number, required: true },
  total: { type: Number, required: true },
  wide: { type: Boolean, default: false }
})
const pct = computed(() => (props.total ? Math.min(100, (props.booked / props.total) * 100) : 0))
</script>

<template>
  <div class="flex items-center gap-2" :class="wide ? 'w-full' : 'w-32'">
    <div class="flex-1 h-1.5 bg-[#F5F5F4] rounded-full overflow-hidden">
      <div class="h-full bg-[#0C0A09]" :style="{ width: pct + '%' }" />
    </div>
    <span class="text-[11px] text-[#57534E] tabular-nums whitespace-nowrap">{{ booked }}/{{ total }}</span>
  </div>
</template>
