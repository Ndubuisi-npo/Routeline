<script setup>
import { onMounted, onUnmounted, computed } from 'vue'
import { X } from '@lucide/vue'

const props = defineProps({
  title: { type: String, required: true },
  subtitle: { type: String, default: '' },
  /** 'md' | 'lg' | 'xl' */
  width: { type: String, default: 'lg' },
  /** Stack above another open panel. */
  elevated: { type: Boolean, default: false }
})
const emit = defineEmits(['close'])

const WIDTHS = { md: 'sm:max-w-lg', lg: 'sm:max-w-xl', xl: 'sm:max-w-2xl' }
const z = computed(() => (props.elevated ? 'z-[60]' : 'z-50'))

function onKey(e) {
  if (e.key === 'Escape') emit('close')
}
onMounted(() => window.addEventListener('keydown', onKey))
onUnmounted(() => window.removeEventListener('keydown', onKey))
</script>

<template>
  <Teleport to="body">
    <div class="fixed inset-0 bg-[#0C0A09]/40 animate-fadeIn print:hidden" :class="z" @click="$emit('close')" />
    <aside
      role="dialog"
      aria-modal="true"
      class="fixed right-0 top-0 bottom-0 w-full bg-white shadow-2xl flex flex-col animate-slideInRight print:static print:shadow-none print:max-w-none"
      :class="[WIDTHS[width] || WIDTHS.lg, z]"
    >
      <header class="px-6 pt-5 border-b border-[#E7E5E4] print:hidden" :class="$slots.headerExtra ? '' : 'pb-5'">
        <div class="flex items-start justify-between gap-4">
          <div class="min-w-0">
            <h2 class="text-lg font-bold text-[#0C0A09] tracking-tight">
              <slot name="title">{{ title }}</slot>
            </h2>
            <div v-if="subtitle || $slots.subtitle" class="text-xs text-[#57534E] mt-0.5">
              <slot name="subtitle">{{ subtitle }}</slot>
            </div>
          </div>
          <button
            class="p-1 rounded-md hover:bg-[#F5F5F4] text-[#57534E] hover:text-[#0C0A09] transition-colors flex-shrink-0 cursor-pointer"
            aria-label="Close"
            @click="$emit('close')"
          >
            <X class="w-5 h-5" />
          </button>
        </div>
        <div v-if="$slots.headerExtra" class="mt-4"><slot name="headerExtra" /></div>
      </header>
      <div class="flex-1 overflow-y-auto"><slot /></div>
      <div v-if="$slots.footer" class="border-t border-[#E7E5E4] px-6 py-3 flex items-center justify-between gap-2 bg-white print:hidden">
        <slot name="footer" />
      </div>
    </aside>
  </Teleport>
</template>
