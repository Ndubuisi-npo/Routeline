<script setup>
import { ChevronLeft, ChevronRight } from '@lucide/vue'

/** meta: { current_page, last_page, total, from, to }, the Laravel paginator block. */
defineProps({ meta: { type: Object, required: true } })
defineEmits(['page'])
</script>

<template>
  <div v-if="meta.total > 0" class="flex items-center justify-between gap-3 px-5 py-3 border-t border-[#E7E5E4] bg-white">
    <p class="text-xs text-[#57534E]">
      <span class="font-semibold text-[#0C0A09]">{{ meta.from }}–{{ meta.to }}</span> of {{ meta.total }}
    </p>
    <div class="flex items-center gap-1">
      <button
        class="p-1.5 rounded-md border border-[#E7E5E4] text-[#0C0A09] hover:bg-[#FAFAF9] disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
        :disabled="meta.current_page <= 1"
        aria-label="Previous page"
        @click="$emit('page', meta.current_page - 1)"
      >
        <ChevronLeft class="w-4 h-4" />
      </button>
      <span class="text-xs text-[#57534E] px-2 tabular-nums">{{ meta.current_page }} / {{ meta.last_page }}</span>
      <button
        class="p-1.5 rounded-md border border-[#E7E5E4] text-[#0C0A09] hover:bg-[#FAFAF9] disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
        :disabled="meta.current_page >= meta.last_page"
        aria-label="Next page"
        @click="$emit('page', meta.current_page + 1)"
      >
        <ChevronRight class="w-4 h-4" />
      </button>
    </div>
  </div>
</template>
