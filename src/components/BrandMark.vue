<script setup>
/** The Routeline logo mark. size: pixel width of the tile. */
defineProps({ size: { type: Number, default: 36 } })
</script>

<template>
  <div class="bg-[#0C0A09] rounded-lg flex items-center justify-center" :style="{ width: size + 'px', height: size + 'px' }">
    <svg :width="Math.round(size * 0.55)" :height="Math.round(size * 0.55)" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M5 7c0 0 3 0 5 5s5 5 9 5" stroke="#15803D" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" />
      <circle cx="5" cy="7" r="2" fill="white" />
      <circle cx="19" cy="17" r="2" fill="white" />
    </svg>
  </div>
</template>
