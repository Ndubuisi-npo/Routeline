<template>
  <div class="space-y-3">
    <p class="text-[16px] font-bold">Subscription plan <span class="text-[#0b7f3a]">*</span></p>

    <label
      v-for="option in plans"
      :key="option.value"
      class="grid min-h-[149px] cursor-pointer grid-cols-[24px_1fr_auto] gap-4 rounded-[14px] border border-[#dfdfdf] bg-white px-5 py-[22px]"
      :class="form.plan === option.value ? 'ring-1 ring-[#138444]' : ''">
      <input class="peer sr-only" type="radio" name="subscription" :value="option.value" v-model="form.plan" />
      <span class="mt-[1px] h-5 w-5 rounded-full border border-[#b6b6b6] bg-white peer-checked:border-[6px] peer-checked:border-[#138444]"></span>

      <span>
        <span class="flex items-center gap-2">
          <strong class="text-[18px] font-bold leading-tight">{{ option.title }}</strong>
          <span v-if="option.recommended" class="rounded bg-[#d8f3e3] px-2 py-1 text-[11px] font-extrabold uppercase tracking-[0.08em] text-[#047a35]">
            Recommended
          </span>
        </span>
        <span class="mt-1 block text-[14px] text-[#414141]">{{ option.subtitle }}</span>
        <span class="mt-4 grid max-w-[520px] grid-cols-1 gap-x-8 gap-y-2 md:grid-cols-2">
          <span v-for="feature in option.features" :key="feature" class="flex items-center gap-2 text-[14px] text-black">
            <svg class="h-4 w-4 shrink-0 text-[#138444]" viewBox="0 0 20 20" fill="none" aria-hidden="true">
              <path d="m5 10.4 3 3 7-7" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" />
            </svg>
            {{ feature }}
          </span>
        </span>
      </span>

      <span class="text-right">
        <strong class="block text-[21px] font-extrabold leading-tight">{{ option.price }}</strong>
        <small v-if="option.fee" class="text-[14px] text-black">{{ option.fee }}</small>
      </span>
    </label>
  </div>
</template>

<script setup>
const props = defineProps({ form: Object })
const form = props.form

const plans = [
  {
    title: 'Starter',
    subtitle: 'For small operators getting started',
    price: '₦150,000',
    fee: '/month',
    value: 'Starter',
    features: ['Up to 5 terminals', 'Up to 50 vehicles', 'Core ticketing & parcels', 'Email support']
  },
  {
    title: 'Growth',
    subtitle: 'For growing fleets and multi-branch ops',
    price: '₦450,000',
    fee: '/month',
    value: 'Growth',
    recommended: true,
    features: ['Up to 25 terminals', 'Up to 250 vehicles', 'Advanced reporting', 'Priority support', 'Audit & finance tools']
  },
  {
    title: 'Enterprise',
    subtitle: 'Tailored for nationwide operators',
    price: 'Custom',
    fee: '',
    value: 'Enterprise',
    features: ['Unlimited terminals', 'Unlimited vehicles', 'Dedicated success manager', 'Custom integrations', 'SLA guarantees']
  }
]
</script>
