<template>
  <div class="min-h-screen bg-white bg-[radial-gradient(#e8e8e8_1px,transparent_1px)] [background-size:40px_40px] px-4 py-10 text-black sm:px-6">
    <header v-if="step === 1" class="mb-11 flex flex-col items-center">
      <div class="flex items-center gap-3">
        <div class="grid h-11 w-11 place-items-center rounded-lg bg-black">
          <svg class="h-6 w-6" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path d="M7.5 7.5c3.7 0 6.7 3 6.7 6.7" stroke="#fff" stroke-width="2.4" stroke-linecap="round" />
            <path d="M15.7 16.4h.1" stroke="#22c55e" stroke-width="5" stroke-linecap="round" />
          </svg>
        </div>
        <p class="text-[26px] font-bold leading-none tracking-[-0.02em]">Routeline</p>
      </div>
      <p class="mt-4 text-[14px] font-medium uppercase tracking-[0.38em] text-[#2f3a44]">
        Operating system for modern transport
      </p>
    </header>

    <main class="mx-auto grid min-h-[704px] w-full max-w-[1280px] overflow-hidden rounded-[18px] border border-[#dfdfdf] bg-white shadow-[0_18px_36px_rgba(0,0,0,0.06)] lg:grid-cols-[360px_1fr]">
      <aside class="border-r border-[#e1e1e1] px-9 py-9">
        <p class="text-[13px] font-semibold uppercase tracking-[0.31em] text-[#463322]">Set up your company</p>
        <h2 class="mt-2 text-[22px] font-bold leading-tight">Step {{ step }} of {{ totalSteps }}</h2>

        <nav class="mt-11 space-y-[18px]">
          <button
            v-for="(item, index) in steps"
            :key="item.title"
            type="button"
            class="flex w-full items-center gap-4 rounded-[9px] border px-3 py-4 text-left transition"
            :class="step === index + 1 ? 'border-[#dfdfdf] bg-white shadow-[0_2px_8px_rgba(0,0,0,0.05)]' : 'border-transparent bg-transparent'"
            @click="goToStep(index + 1)">
            <span
              class="grid h-[30px] w-[30px] shrink-0 place-items-center rounded-full text-sm font-bold"
              :class="step > index + 1
                ? 'bg-[#138444] text-white'
                : step === index + 1
                  ? 'bg-black text-white'
                  : 'border border-[#ececec] bg-white text-[#cfcfcf]'">
              <template v-if="step > index + 1">
                <svg class="h-4 w-4" viewBox="0 0 20 20" fill="none" aria-hidden="true">
                  <path d="m5 10.4 3 3 7-7" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
                </svg>
              </template>
              <template v-else>{{ index + 1 }}</template>
            </span>
            <span>
              <strong class="block text-[18px] font-bold leading-tight" :class="step < index + 1 ? 'text-[#909090]' : 'text-black'">
                {{ item.title }}
              </strong>
              <span class="mt-1 block text-[15px] leading-tight" :class="step < index + 1 ? 'text-[#aaa]' : 'text-[#333]'">
                {{ item.description }}
              </span>
            </span>
          </button>
        </nav>
      </aside>

      <section class="flex min-h-[704px] flex-col px-[50px] py-[50px]">
        <button type="button" class="mb-8 flex w-fit cursor-pointer items-center gap-2 text-[16px] text-[#374151]" @click="handleBack">
          <svg class="h-4 w-4" viewBox="0 0 20 20" fill="none" aria-hidden="true">
            <path d="M12.5 4.5 7 10l5.5 5.5M7.5 10H17" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" />
          </svg>
          {{ step === 1 ? 'Back to sign in' : 'Previous step' }}
        </button>

        <div class="mb-9">
          <h1 class="text-[30px] font-extrabold leading-none tracking-[-0.04em]">{{ steps[step - 1].title }}</h1>
          <p class="mt-2 text-[19px] leading-7 text-[#374151]">{{ panelDescriptions[step - 1] }}</p>
        </div>

        <component :is="stepComponents[step - 1]" :form="form" :states="stateOptions" class="flex-1" />

        <div class="mt-11 flex items-center justify-end gap-4 border-t border-[#e5e5e5] pt-[30px]">
          <div class="flex items-center gap-4">
            <span class="text-[14px] text-[#9ca3af]">Step {{ step }} of {{ totalSteps }}</span>
            <button
              type="button"
              class="inline-flex h-[45px] items-center gap-3 rounded-[9px] px-5 text-[18px] font-bold text-white"
              :class="canContinue && !isSubmitting ? 'cursor-pointer bg-[#138444]' : 'cursor-not-allowed bg-[#a9cfba]'"
              :disabled="!canContinue || isSubmitting"
              @click="nextStep">
              {{ step < totalSteps ? 'Continue' : isSubmitting ? 'Completing...' : 'Complete setup' }}
              <svg v-if="step < totalSteps" class="h-5 w-5" viewBox="0 0 20 20" fill="none" aria-hidden="true">
                <path d="M4 10h12m-5-5 5 5-5 5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" />
              </svg>
              <svg v-else class="h-5 w-5" viewBox="0 0 20 20" fill="none" aria-hidden="true">
                <path d="m5 10.5 3 3 7-7" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" />
              </svg>
            </button>
          </div>
        </div>

        <p v-if="errorMessage" class="mt-4 rounded-[9px] border border-[#f5b8b8] bg-[#fff5f5] px-4 py-3 text-[14px] font-semibold text-[#b42318]">
          {{ errorMessage }}
        </p>
      </section>
    </main>
  </div>
</template>

<script setup>
import { computed, reactive, ref } from 'vue'
import CompanyIdentity from './conpanyidentity.vue'
import AddressStep from './address.vue'
import PrimaryContact from './contact.vue'
import PlanStep from './plan.vue'
import { registerCompany } from '../services/auth'

const emit = defineEmits(['back-to-login', 'setup-complete'])
const step = ref(1)
const isSubmitting = ref(false)
const errorMessage = ref('')
const totalSteps = 4

const form = reactive({
  companyName: '',
  tradingName: '',
  logoName: '',
  logoFile: null,
  businessEmail: '',
  phoneNumber: '',
  country: 'Nigeria',
  region: '',
  city: '',
  headOfficeAddress: '',
  postalCode: '',
  branches: [],
  operationsType: '',
  terminals: '',
  vehicles: '',
  departmentHierarchy: [],
  states: [],
  contactName: '',
  contactTitle: '',
  contactEmail: '',
  contactPhone: '',
  password: '',
  confirmPassword: '',
  plan: ''
})

const stateOptions = [
  'Abia', 'Adamawa', 'Akwa Ibom', 'Anambra', 'Bauchi', 'Bayelsa', 'Benue', 'Borno',
  'Cross River', 'Delta', 'Ebonyi', 'Edo', 'Ekiti', 'Enugu', 'FCT', 'Gombe', 'Imo',
  'Jigawa', 'Kaduna', 'Kano', 'Katsina', 'Kebbi', 'Kogi', 'Kwara', 'Lagos',
  'Nasarawa', 'Niger', 'Ogun', 'Ondo', 'Osun', 'Oyo', 'Plateau', 'Rivers',
  'Sokoto', 'Taraba', 'Yobe', 'Zamfara'
]

const steps = [
  { title: 'Company identity', description: 'Tell us about your business' },
  { title: 'Address & location', description: 'Where you operate from' },
  { title: 'Primary contact', description: 'Account administrator' },
  { title: 'Subscription plan', description: 'Choose your plan' }
]

const panelDescriptions = [
  'Basic information about your transport company.',
  'Where your head office is located.',
  'The primary administrator account for your organisation.',
  'Pick the plan that fits your operations. You can change this later.'
]

const stepComponents = [CompanyIdentity, AddressStep, PrimaryContact, PlanStep]

const canContinue = computed(() => {
  if (step.value === 1) {
    return hasText(form.companyName)
      && hasText(form.tradingName)
      && isValidLogo(form.logoFile)
      && isValidEmail(form.businessEmail)
      && hasText(form.phoneNumber)
  }

  if (step.value === 2) {
    return hasText(form.country)
      && hasText(form.region)
      && hasText(form.city)
      && hasText(form.headOfficeAddress)
      && hasText(form.postalCode)
  }

  if (step.value === 3) {
    return hasText(form.contactName)
      && hasText(form.contactTitle)
      && isValidEmail(form.contactEmail)
      && hasText(form.contactPhone)
      && form.password.length >= 8
      && form.password === form.confirmPassword
  }

  return hasText(form.plan)
})

function hasText(value) {
  return String(value || '').trim().length > 0
}

function isValidEmail(value) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(value || '').trim())
}

function isValidLogo(file) {
  if (!file) return false

  const validTypes = ['image/jpeg', 'image/png', 'image/jpg', 'image/gif']
  return validTypes.includes(file.type) && file.size <= 2 * 1024 * 1024
}

function nextStep() {
  errorMessage.value = ''

  if (!canContinue.value) return

  if (step.value < totalSteps) {
    step.value += 1
  } else {
    completeSetup()
  }
}

function prevStep() {
  if (step.value > 1) {
    step.value -= 1
  }
}

function handleBack() {
  if (step.value === 1) {
    emit('back-to-login')
  } else {
    prevStep()
  }
}

function goToStep(value) {
  if (value <= step.value) {
    step.value = value
  }
}

async function completeSetup() {
  if (isSubmitting.value) return

  errorMessage.value = ''
  isSubmitting.value = true

  try {
    await registerCompany(form)
    emit('setup-complete')
  } catch (error) {
    errorMessage.value = error.message
  } finally {
    isSubmitting.value = false
  }
}
</script>
