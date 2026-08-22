<template>
  <div class="space-y-5">
    <div class="grid grid-cols-1 gap-[14px] md:grid-cols-2">
      <label class="space-y-2 text-[16px] font-bold">
        <span>Full name <span class="text-[#0b7f3a]">*</span></span>
        <input v-model="form.contactName" type="text" placeholder="Jane Doe" :class="inputClass" />
      </label>
      <label class="space-y-2 text-[16px] font-bold">
        <span>Job title <span class="text-[#0b7f3a]">*</span></span>
        <input v-model="form.contactTitle" type="text" placeholder="e.g. Operations Director" :class="inputClass" />
      </label>
    </div>

    <div class="grid grid-cols-1 gap-[14px] md:grid-cols-2">
      <label class="space-y-2 text-[16px] font-bold">
        <span>Email <span class="text-[#0b7f3a]">*</span></span>
        <span class="relative block">
          <svg class="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-[#9b9b9b]" viewBox="0 0 20 20" fill="none" aria-hidden="true">
            <path d="M3.5 5.5h13v9h-13v-9Zm1 1 5.5 4 5.5-4" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" />
          </svg>
          <input v-model="form.contactEmail" type="email" placeholder="jane@company.com" :class="iconInputClass" />
        </span>
      </label>
      <label class="space-y-2 text-[16px] font-bold">
        <span>Phone number <span class="text-[#0b7f3a]">*</span></span>
        <span class="relative block">
          <svg class="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-[#9b9b9b]" viewBox="0 0 20 20" fill="none" aria-hidden="true">
            <path d="M7.2 4.2 8.4 7 6.9 8.4c.7 1.5 1.9 2.8 3.5 3.6l1.5-1.5 2.8 1.2-.4 2.6c-.1.6-.6 1-1.2 1A8.8 8.8 0 0 1 4.6 6.8c0-.6.4-1.1 1-1.2l1.6-.4Z" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round" />
          </svg>
          <input v-model="form.contactPhone" type="tel" placeholder="+234 800 000 0000" :class="iconInputClass" />
        </span>
      </label>
    </div>

    <label class="block space-y-2 text-[16px] font-bold">
      <span>Password <span class="text-[#0b7f3a]">*</span></span>
      <span class="relative block">
        <svg class="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-[#9b9b9b]" viewBox="0 0 20 20" fill="none" aria-hidden="true">
          <path d="M5 8h10v8H5V8Zm2 0V6.5a3 3 0 0 1 6 0V8" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" />
        </svg>
        <input v-model="form.password" :type="showPassword ? 'text' : 'password'" placeholder="At least 8 characters" :class="iconInputClass" />
        <button type="button" class="absolute right-4 top-1/2 grid h-6 w-6 -translate-y-1/2 cursor-pointer place-items-center text-[#9b9b9b]" @click="showPassword = !showPassword" aria-label="Toggle password visibility">
          <svg class="h-5 w-5" viewBox="0 0 20 20" fill="none" aria-hidden="true">
            <path d="M2.8 10s2.5-4 7.2-4 7.2 4 7.2 4-2.5 4-7.2 4-7.2-4-7.2-4Z" stroke="currentColor" stroke-width="1.5" />
            <circle cx="10" cy="10" r="1.7" stroke="currentColor" stroke-width="1.5" />
          </svg>
        </button>
      </span>
      <div v-if="form.password" class="space-y-2">
        <div class="flex items-center justify-between text-[14px] font-normal text-[#4b5563]">
          <span>Password strength</span>
          <span class="font-medium" :class="passwordStrength.textClass">{{ passwordStrength.label }}</span>
        </div>
        <div class="h-1 w-full rounded-full bg-[#f1f1f1]">
          <div class="h-1 rounded-full transition-all" :class="passwordStrength.barClass" :style="{ width: passwordStrength.width }"></div>
        </div>
      </div>
    </label>

    <label class="block space-y-2 text-[16px] font-bold">
      <span>Confirm password <span class="text-[#0b7f3a]">*</span></span>
      <span class="relative block">
        <svg class="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-[#9b9b9b]" viewBox="0 0 20 20" fill="none" aria-hidden="true">
          <path d="M5 8h10v8H5V8Zm2 0V6.5a3 3 0 0 1 6 0V8" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" />
        </svg>
        <input v-model="form.confirmPassword" :type="showConfirmPassword ? 'text' : 'password'" placeholder="Re-enter your password" :class="iconInputClass" />
        <button type="button" class="absolute right-4 top-1/2 grid h-6 w-6 -translate-y-1/2 cursor-pointer place-items-center text-[#9b9b9b]" @click="showConfirmPassword = !showConfirmPassword" aria-label="Toggle confirm password visibility">
          <svg class="h-5 w-5" viewBox="0 0 20 20" fill="none" aria-hidden="true">
            <path d="M2.8 10s2.5-4 7.2-4 7.2 4 7.2 4-2.5 4-7.2 4-7.2-4-7.2-4Z" stroke="currentColor" stroke-width="1.5" />
            <circle cx="10" cy="10" r="1.7" stroke="currentColor" stroke-width="1.5" />
          </svg>
        </button>
      </span>
    </label>
  </div>
</template>

<script setup>
import { computed, ref } from 'vue'

const props = defineProps({ form: Object })
const form = props.form
const showPassword = ref(false)
const showConfirmPassword = ref(false)

const inputClass = 'h-[52px] w-full rounded-[9px] border border-[#dfdfdf] bg-white px-4 text-[18px] font-normal outline-none placeholder:text-[#9fa1a8] focus:border-[#138444] focus:ring-1 focus:ring-[#138444]'
const iconInputClass = `${inputClass} pl-[55px] pr-12`

const passwordStrength = computed(() => {
  const password = form.password || ''
  let score = 0

  if (password.length >= 8) score += 1
  if (password.length >= 12) score += 1
  if (/[a-z]/.test(password) && /[A-Z]/.test(password)) score += 1
  if (/\d/.test(password)) score += 1
  if (/[^A-Za-z0-9]/.test(password)) score += 1

  if (score <= 1) {
    return {
      label: 'Weak',
      width: '25%',
      barClass: 'bg-[#ef4444]',
      textClass: 'text-[#b91c1c]'
    }
  }

  if (score <= 3) {
    return {
      label: 'Fair',
      width: '55%',
      barClass: 'bg-[#f59e0b]',
      textClass: 'text-[#bf4c00]'
    }
  }

  if (score === 4) {
    return {
      label: 'Good',
      width: '78%',
      barClass: 'bg-[#22c55e]',
      textClass: 'text-[#15803d]'
    }
  }

  return {
    label: 'Strong',
    width: '100%',
    barClass: 'bg-[#138444]',
    textClass: 'text-[#087c35]'
  }
})
</script>
