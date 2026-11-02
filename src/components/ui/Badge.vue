<script setup>
defineProps({
  /** green | amber | red | blue | neutral | dark */
  tone: { type: String, default: 'neutral' }
})

const TONES = {
  green: 'bg-[#DCFCE7] text-[#15803D]',
  amber: 'bg-[#FEF3C7] text-[#B45309]',
  red: 'bg-[#FEE2E2] text-[#DC2626]',
  blue: 'bg-[#DBEAFE] text-[#1D4ED8]',
  neutral: 'bg-[#F5F5F4] text-[#57534E]',
  dark: 'bg-[#0C0A09] text-white'
}
</script>

<template>
  <span
    class="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider whitespace-nowrap"
    :class="TONES[tone] || TONES.neutral"
  >
    <slot />
  </span>
</template>
