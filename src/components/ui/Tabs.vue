<script setup>
/** items: [{ id, label, count? }] */
defineProps({
  items: { type: Array, required: true },
  modelValue: { type: String, required: true }
})
defineEmits(['update:modelValue'])
</script>

<template>
  <nav class="flex gap-1 border-b border-[#E7E5E4] overflow-x-auto" role="tablist">
    <button
      v-for="t in items"
      :key="t.id"
      role="tab"
      :aria-selected="modelValue === t.id"
      class="px-3 py-2 text-sm font-semibold border-b-2 -mb-px transition-colors whitespace-nowrap cursor-pointer"
      :class="modelValue === t.id ? 'border-[#0C0A09] text-[#0C0A09]' : 'border-transparent text-[#57534E] hover:text-[#0C0A09]'"
      @click="$emit('update:modelValue', t.id)"
    >
      {{ t.label }}
      <span v-if="t.count !== undefined" class="ml-1.5 text-[11px] text-[#A8A29E] tabular-nums">{{ t.count }}</span>
    </button>
  </nav>
</template>
