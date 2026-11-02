<script setup>
import { AlertCircle } from '@lucide/vue'

defineProps({
  label: { type: String, required: true },
  required: { type: Boolean, default: false },
  hint: { type: String, default: '' },
  error: { type: String, default: '' },
  htmlFor: { type: String, default: undefined }
})
</script>

<template>
  <div>
    <label :for="htmlFor" class="block text-xs font-semibold text-[#0C0A09] mb-1.5">
      {{ label }} <span v-if="required" class="text-[#15803D]">*</span>
    </label>
    <slot />
    <p v-if="error" class="text-[11px] text-[#DC2626] mt-1.5 flex items-start gap-1">
      <AlertCircle class="w-3 h-3 mt-0.5 flex-shrink-0" />
      {{ error }}
    </p>
    <p v-else-if="hint || $slots.hint" class="text-[11px] text-[#57534E] mt-1.5">
      <slot name="hint">{{ hint }}</slot>
    </p>
  </div>
</template>
