<script setup>
import { AlertTriangle } from '@lucide/vue'
import { dangerButtonClass, ghostButtonClass, primaryButtonClass } from '../../utils/styles'

defineProps({
  title: { type: String, required: true },
  confirmLabel: { type: String, required: true },
  cancelLabel: { type: String, default: 'Keep it' },
  /** 'danger' | 'default' */
  tone: { type: String, default: 'default' },
  busy: { type: Boolean, default: false }
})
defineEmits(['confirm', 'cancel'])
</script>

<template>
  <div class="fixed inset-0 z-[80] flex items-center justify-center p-4">
    <div class="absolute inset-0 bg-[#0C0A09]/50 animate-fadeIn" @click="$emit('cancel')" />
    <div
      role="alertdialog"
      aria-modal="true"
      class="relative w-full max-w-md bg-white rounded-xl shadow-2xl border border-[#E7E5E4] p-6 animate-fadeIn"
    >
      <div class="flex items-start gap-3">
        <div v-if="tone === 'danger'" class="w-9 h-9 rounded-full bg-[#FEE2E2] text-[#DC2626] flex items-center justify-center flex-shrink-0">
          <AlertTriangle class="w-4 h-4" />
        </div>
        <div class="min-w-0">
          <h2 class="text-base font-bold text-[#0C0A09]">{{ title }}</h2>
          <div class="text-sm text-[#57534E] mt-1.5 leading-relaxed"><slot /></div>
        </div>
      </div>
      <div v-if="$slots.extra" class="mt-4"><slot name="extra" /></div>
      <div class="flex items-center justify-end gap-2 mt-6">
        <button :class="ghostButtonClass" :disabled="busy" @click="$emit('cancel')">{{ cancelLabel }}</button>
        <button :class="tone === 'danger' ? dangerButtonClass : primaryButtonClass" :disabled="busy" @click="$emit('confirm')">
          {{ confirmLabel }}
        </button>
      </div>
    </div>
  </div>
</template>
