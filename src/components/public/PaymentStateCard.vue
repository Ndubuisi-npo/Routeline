<script setup>
defineProps({
  tone: { type: String, default: 'amber' },
  title: { type: String, required: true },
  body: { type: String, required: true }
})
</script>

<template>
  <div class="rounded-xl p-6 border" :class="tone === 'red' ? 'bg-[#FEF2F2] border-[#FECACA]' : 'bg-[#FFFBEB] border-[#FDE68A]'" role="alert">
    <p class="text-base font-bold text-[#0C0A09]">{{ title }}</p>
    <p class="text-sm text-[#57534E] mt-1 mb-4">{{ body }}</p>
    <slot />
  </div>
</template>
