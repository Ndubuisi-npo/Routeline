<script setup>
import { CheckCircle2, AlertTriangle, Info, X } from '@lucide/vue'
import { useToastStore } from '../../stores/toast'

const store = useToastStore()
const ICONS = { success: CheckCircle2, error: AlertTriangle, info: Info }
const TONE = { success: 'text-[#4ADE80]', error: 'text-[#F87171]', info: 'text-[#A8A29E]' }
</script>

<template>
  <div class="fixed bottom-4 right-4 sm:right-6 z-[110] flex flex-col gap-2 items-end pointer-events-none print:hidden" role="status" aria-live="polite">
    <div
      v-for="t in store.items"
      :key="t.id"
      class="pointer-events-auto bg-[#0C0A09] text-white text-sm pl-3.5 pr-2 py-2.5 rounded-lg shadow-lg flex items-center gap-2.5 max-w-sm animate-fadeIn"
    >
      <component :is="ICONS[t.tone] || Info" class="w-4 h-4 flex-shrink-0" :class="TONE[t.tone]" />
      <span class="leading-snug">{{ t.message }}</span>
      <button class="ml-1 p-1 rounded text-[#A8A29E] hover:text-white transition-colors cursor-pointer" aria-label="Dismiss" @click="store.dismiss(t.id)">
        <X class="w-3.5 h-3.5" />
      </button>
    </div>
  </div>
</template>
