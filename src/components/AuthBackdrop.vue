<script setup>
/** Dotted page background and value strip shared by the sign-in and onboarding screens. */
</script>

<template>
  <div class="min-h-screen w-full bg-[#FAFAF9] relative overflow-hidden">
    <div
      aria-hidden="true"
      class="pointer-events-none absolute inset-0 opacity-[0.4]"
      style="background-image: radial-gradient(circle at 1px 1px, #e7e5e4 1px, transparent 0); background-size: 32px 32px"
    />
    <div class="relative min-h-screen flex flex-col items-center justify-center px-4 py-12">
      <slot />
      <div class="mt-8 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs text-[#57534E]">
        <span class="flex items-center gap-1.5"><span class="w-1 h-1 rounded-full bg-[#15803D]" />Zero revenue leakage</span>
        <span class="flex items-center gap-1.5"><span class="w-1 h-1 rounded-full bg-[#15803D]" />Full visibility</span>
        <span class="flex items-center gap-1.5"><span class="w-1 h-1 rounded-full bg-[#15803D]" />Stable operations</span>
      </div>
    </div>
  </div>
</template>
