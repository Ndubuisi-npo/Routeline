<script setup>
import { ChevronDown } from '@lucide/vue'

defineProps({
  modelValue: { type: String, default: '' },
  /** [{ value, label }] */
  options: { type: Array, required: true },
  label: { type: String, required: true }
})
defineEmits(['update:modelValue'])
</script>

<template>
  <div class="relative">
    <select
      :aria-label="label"
      :value="modelValue"
      class="appearance-none bg-white border border-[#E7E5E4] rounded-lg pl-3 pr-8 py-2 text-sm text-[#0C0A09] focus:outline-none focus:border-[#15803D] focus:ring-2 focus:ring-[#15803D]/15 transition-all cursor-pointer"
      @change="$emit('update:modelValue', $event.target.value)"
    >
      <option v-for="o in options" :key="o.value" :value="o.value">{{ o.label }}</option>
    </select>
    <ChevronDown class="absolute right-2.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#A8A29E] pointer-events-none" />
  </div>
</template>
