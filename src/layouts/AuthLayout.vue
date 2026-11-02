<script setup>
import AuthBackdrop from '../components/AuthBackdrop.vue'
import BrandHeader from '../components/BrandHeader.vue'
</script>

<template>
  <AuthBackdrop>
    <BrandHeader />
    <div class="w-full max-w-md bg-white rounded-2xl shadow-[0_1px_2px_rgba(12,10,9,0.04),0_8px_32px_-12px_rgba(12,10,9,0.12)] border border-[#E7E5E4] p-7 sm:p-9">
      <router-view />
    </div>
  </AuthBackdrop>
</template>
