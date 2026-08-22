<template>
  <div class="space-y-5">
    <div class="grid grid-cols-1 gap-[14px] md:grid-cols-2">
      <label class="space-y-2 text-[16px] font-bold">
        <span>Country <span class="text-[#0b7f3a]">*</span></span>
        <span class="relative block">
          <svg class="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-[#9b9b9b]" viewBox="0 0 20 20" fill="none" aria-hidden="true">
            <path d="M10 17a7 7 0 1 0 0-14 7 7 0 0 0 0 14Zm-6.5-7h13M10 3c1.7 1.7 2.6 4 2.6 7s-.9 5.3-2.6 7c-1.7-1.7-2.6-4-2.6-7s.9-5.3 2.6-7Z" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" />
          </svg>
          <input v-model="form.country" type="text" placeholder="Nigeria" :class="iconInputClass" />
        </span>
      </label>
      <label class="space-y-2 text-[16px] font-bold">
        <span>State / region <span class="text-[#0b7f3a]">*</span></span>
        <input v-model="form.region" type="text" placeholder="Select state" :class="inputClass" />
      </label>
    </div>

    <label class="block space-y-2 text-[16px] font-bold">
      <span>City <span class="text-[#0b7f3a]">*</span></span>
      <input v-model="form.city" type="text" placeholder="e.g. Lagos" :class="inputClass" />
    </label>

    <label class="block space-y-2 text-[16px] font-bold">
      <span>Head office address <span class="text-[#0b7f3a]">*</span></span>
      <textarea v-model="form.headOfficeAddress" placeholder="Street, area, landmark" class="min-h-[104px] w-full resize-none rounded-[9px] border border-[#dfdfdf] bg-white px-4 py-3 text-[18px] font-normal outline-none placeholder:text-[#9fa1a8] focus:border-[#138444] focus:ring-1 focus:ring-[#138444]"></textarea>
    </label>

    <label class="block max-w-[400px] space-y-2 pt-2 text-[16px] font-bold">
      <span>Postal code <span class="text-[#0b7f3a]">*</span></span>
      <input v-model="form.postalCode" type="text" placeholder="e.g. 100001" :class="inputClass" />
    </label>
  </div>
</template>

<script setup>
const props = defineProps({ form: Object })
const form = props.form

const inputClass = 'h-[52px] w-full rounded-[9px] border border-[#dfdfdf] bg-white px-4 text-[18px] font-normal outline-none placeholder:text-[#9fa1a8] focus:border-[#138444] focus:ring-1 focus:ring-[#138444]'
const iconInputClass = `${inputClass} pl-[55px]`
</script>
