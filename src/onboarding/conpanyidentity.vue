<template>
  <div class="space-y-5">
    <div class="grid grid-cols-1 gap-[14px] md:grid-cols-2">
      <label class="space-y-2 text-[16px] font-bold">
        <span>Company name <span class="text-[#0b7f3a]">*</span></span>
        <input v-model="form.companyName" type="text" placeholder="e.g. GUO Transport Ltd" :class="inputClass" />
      </label>
      <label class="space-y-2 text-[16px] font-bold">
        <span>Trading / brand name <span class="text-[#0b7f3a]">*</span></span>
        <input v-model="form.tradingName" type="text" placeholder="e.g. GUO" :class="inputClass" />
      </label>
    </div>

    <label class="block space-y-2 text-[16px] font-bold">
      <span>Company logo <span class="text-[#0b7f3a]">*</span></span>
      <div class="flex min-h-[102px] items-center gap-5 rounded-[9px] border border-dashed border-[#dedede] px-5 py-4">
        <div class="grid h-[60px] w-[60px] shrink-0 place-items-center rounded-[9px] border border-[#e2e2e2] bg-white">
          <svg class="h-5 w-5 text-[#9b9b9b]" viewBox="0 0 20 20" fill="none" aria-hidden="true">
            <path d="M10 13V4m0 0L6.5 7.5M10 4l3.5 3.5M5 13.5V15a1 1 0 0 0 1 1h8a1 1 0 0 0 1-1v-1.5" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" />
          </svg>
        </div>
        <div class="min-w-0 flex-1">
          <p class="text-[18px] font-bold leading-tight">Upload your company logo</p>
          <p class="mt-1 text-[15px] font-normal text-[#2f2f2f]">
            {{ form.logoName || 'PNG, JPG, or GIF up to 2MB. Square images work best.' }}
          </p>
        </div>
        <span class="relative cursor-pointer text-[16px] font-bold text-[#087c35]">
          Browse
          <input class="absolute inset-0 cursor-pointer opacity-0" type="file" accept="image/png,image/jpeg,image/jpg,image/gif" @change="handleUpload" />
        </span>
      </div>
    </label>

    <div class="grid grid-cols-1 gap-[14px] md:grid-cols-2">
      <label class="space-y-2 text-[16px] font-bold">
        <span>Primary business email <span class="text-[#0b7f3a]">*</span></span>
        <span class="relative block">
          <svg class="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-[#9b9b9b]" viewBox="0 0 20 20" fill="none" aria-hidden="true">
            <path d="M3.5 5.5h13v9h-13v-9Zm1 1 5.5 4 5.5-4" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" />
          </svg>
          <input v-model="form.businessEmail" type="email" placeholder="hello@company.com" :class="iconInputClass" />
        </span>
      </label>
      <label class="space-y-2 text-[16px] font-bold">
        <span>Primary phone number <span class="text-[#0b7f3a]">*</span></span>
        <span class="relative block">
          <svg class="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-[#9b9b9b]" viewBox="0 0 20 20" fill="none" aria-hidden="true">
            <path d="M7.2 4.2 8.4 7 6.9 8.4c.7 1.5 1.9 2.8 3.5 3.6l1.5-1.5 2.8 1.2-.4 2.6c-.1.6-.6 1-1.2 1A8.8 8.8 0 0 1 4.6 6.8c0-.6.4-1.1 1-1.2l1.6-.4Z" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round" />
          </svg>
          <input v-model="form.phoneNumber" type="tel" placeholder="+234 800 000 0000" :class="iconInputClass" />
        </span>
      </label>
    </div>
  </div>
</template>

<script setup>
const props = defineProps({ form: Object })
const form = props.form

const inputClass = 'h-[52px] w-full rounded-[9px] border border-[#dfdfdf] bg-white px-4 text-[18px] font-normal outline-none placeholder:text-[#9fa1a8] focus:border-[#138444] focus:ring-1 focus:ring-[#138444]'
const iconInputClass = `${inputClass} pl-[55px]`

function handleUpload(event) {
  const file = event.target.files?.[0]
  if (file) {
    form.logoName = file.name
    form.logoFile = file
  }
}
</script>
