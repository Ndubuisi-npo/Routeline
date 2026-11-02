<script setup>
defineProps({
  title: { type: String, required: true },
  description: { type: String, default: '' }
})
</script>

<template>
  <div class="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3 mb-6">
    <div>
      <h1 class="text-2xl font-bold text-[#0C0A09] tracking-tight">{{ title }}</h1>
      <p v-if="description || $slots.description" class="text-sm text-[#57534E] mt-1">
        <slot name="description">{{ description }}</slot>
      </p>
    </div>
    <div v-if="$slots.default" class="flex items-center gap-2 flex-shrink-0"><slot /></div>
  </div>
</template>
