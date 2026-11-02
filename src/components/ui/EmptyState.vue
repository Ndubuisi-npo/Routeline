<script setup>
defineProps({
  title: { type: String, required: true },
  description: { type: String, default: '' }
})
</script>

<template>
  <div class="flex flex-col items-center justify-center text-center px-6 py-14">
    <div v-if="$slots.icon" class="w-10 h-10 rounded-full bg-[#F5F5F4] text-[#A8A29E] flex items-center justify-center mb-3"><slot name="icon" /></div>
    <p class="text-sm font-semibold text-[#0C0A09]">{{ title }}</p>
    <p v-if="description" class="text-sm text-[#57534E] mt-1 max-w-sm">{{ description }}</p>
    <div v-if="$slots.default" class="mt-4"><slot /></div>
  </div>
</template>
