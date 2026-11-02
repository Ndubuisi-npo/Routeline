<script setup>
// Company sign-up wizard: identity, address, administrator, plan. Submits POST /api/register (multipart),
// then signs the administrator in. The design's "Operations profile" step is dropped because the API has no fields for it.
import { computed, reactive, ref } from 'vue'
import { useRouter } from 'vue-router'
import { ArrowLeft, ArrowRight, Building2, Check, CreditCard, Globe, Loader2, Mail, MapPin, Phone, Upload, UserCircle2 } from '@lucide/vue'
import AuthBackdrop from '../../components/AuthBackdrop.vue'
import BrandHeader from '../../components/BrandHeader.vue'
import ErrorNotice from '../../components/ui/ErrorNotice.vue'
import PasswordInput from '../../components/auth/PasswordInput.vue'
import PasswordStrengthBar from '../../components/auth/PasswordStrengthBar.vue'
import { useSessionStore } from '../../stores/session'
import { authInputClass, authInputPlainClass, authLabelClass } from '../../utils/styles'

const router = useRouter()
const session = useSessionStore()

const STATES = ['Abia', 'Adamawa', 'Akwa Ibom', 'Anambra', 'Bauchi', 'Bayelsa', 'Benue', 'Borno', 'Cross River', 'Delta', 'Ebonyi', 'Edo', 'Ekiti', 'Enugu', 'FCT', 'Gombe', 'Imo', 'Jigawa', 'Kaduna', 'Kano', 'Katsina', 'Kebbi', 'Kogi', 'Kwara', 'Lagos', 'Nasarawa', 'Niger', 'Ogun', 'Ondo', 'Osun', 'Oyo', 'Plateau', 'Rivers', 'Sokoto', 'Taraba', 'Yobe', 'Zamfara']

const STEPS = [
  { id: 1, title: 'Company identity', subtitle: 'Tell us about your business', blurb: 'Basic information about your transport company.', icon: Building2 },
  { id: 2, title: 'Address & location', subtitle: 'Where you operate from', blurb: 'Where your head office is located.', icon: MapPin },
  { id: 3, title: 'Primary contact', subtitle: 'Account administrator', blurb: 'The primary administrator account for your organisation.', icon: UserCircle2 },
  { id: 4, title: 'Subscription plan', subtitle: 'Choose your plan', blurb: 'Pick the plan that fits your operations.', icon: CreditCard }
]

const PLANS = [
  { id: 'starter', name: 'Starter', price: '₦150,000', period: '/month', description: 'For small operators getting started', features: ['Up to 5 terminals', 'Up to 50 vehicles', 'Core ticketing', 'Email support'] },
  { id: 'growth', name: 'Growth', price: '₦450,000', period: '/month', description: 'For growing fleets and multi-branch ops', features: ['Up to 25 terminals', 'Up to 250 vehicles', 'Advanced reporting', 'Priority support'], recommended: true },
  { id: 'enterprise', name: 'Enterprise', price: 'Custom', period: '', description: 'Tailored for nationwide operators', features: ['Unlimited terminals', 'Unlimited vehicles', 'Dedicated success manager', 'SLA guarantees'] }
]

const step = ref(1)
const loading = ref(false)
const error = ref(null)
const d = reactive({
  company_name: '', brand_name: '', logo: null, logoPreview: '', primary_business_email: '', primary_phone_number: '',
  country: 'Nigeria', state_region: '', city: '', head_office_address: '', postal_code: '',
  full_name: '', job_title: '', contact_email: '', contact_phone_number: '', password: '', password_confirmation: '',
  plan: ''
})

const fe = (f) => error.value?.fieldError?.(f) || ''
const canProceed = computed(() => {
  if (step.value === 1) return d.company_name.trim() && d.primary_business_email.trim() && d.primary_phone_number.trim()
  if (step.value === 2) return d.country && d.state_region && d.city.trim() && d.head_office_address.trim()
  if (step.value === 3) return d.full_name.trim() && d.job_title.trim() && d.contact_email.trim() && d.contact_phone_number.trim() && d.password.length >= 8 && d.password === d.password_confirmation
  return Boolean(d.plan)
})

function pickLogo(e) {
  const file = e.target.files?.[0]
  if (!file) return
  d.logo = file
  const reader = new FileReader()
  reader.onload = () => (d.logoPreview = String(reader.result))
  reader.readAsDataURL(file)
}

function back() {
  if (step.value > 1) step.value -= 1
  else router.push({ name: 'login' })
}

// A 422 names a field; jump back to the step that holds it.
const FIELD_STEP = { company_name: 1, brand_name: 1, company_logo: 1, primary_business_email: 1, primary_phone_number: 1, country: 2, state_region: 2, city: 2, head_office_address: 2, postal_code: 2 }

async function submit() {
  if (!canProceed.value || loading.value) return
  loading.value = true
  error.value = null
  try {
    const values = {
      company_name: d.company_name.trim(),
      brand_name: d.brand_name.trim() || d.company_name.trim(),
      primary_business_email: d.primary_business_email.trim(),
      primary_phone_number: d.primary_phone_number.trim(),
      country: d.country,
      state_region: d.state_region,
      city: d.city.trim(),
      head_office_address: d.head_office_address.trim(),
      postal_code: d.postal_code.trim(),
      full_name: d.full_name.trim(),
      job_title: d.job_title.trim(),
      contact_email: d.contact_email.trim(),
      contact_phone_number: d.contact_phone_number.trim(),
      // The contact person is also the administrator account.
      name: d.full_name.trim(),
      email: d.contact_email.trim(),
      password: d.password,
      password_confirmation: d.password_confirmation
    }
    if (d.logo) values.company_logo = d.logo
    const user = await session.registerCompany(values, { plan: d.plan })
    await router.replace({ name: session.firstAllowedPage || 'dashboard' })
    return user
  } catch (e) {
    error.value = e
    const first = e?.errors ? Object.keys(e.errors)[0] : null
    if (first && FIELD_STEP[first]) step.value = FIELD_STEP[first]
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <AuthBackdrop>
    <BrandHeader />
    <div class="w-full max-w-5xl bg-white rounded-2xl shadow-[0_1px_2px_rgba(12,10,9,0.04),0_8px_32px_-12px_rgba(12,10,9,0.12)] border border-[#E7E5E4] overflow-hidden animate-fadeIn">
      <div class="flex flex-col lg:flex-row">
        <aside class="lg:w-72 bg-[#FAFAF9] border-b lg:border-b-0 lg:border-r border-[#E7E5E4] p-6 lg:p-7">
          <div class="mb-6">
            <p class="text-[10px] uppercase tracking-[0.18em] text-[#57534E] font-semibold mb-1">Set up your company</p>
            <h2 class="text-base font-bold text-[#0C0A09]">Step {{ step }} of {{ STEPS.length }}</h2>
          </div>
          <ol class="space-y-1">
            <li v-for="s in STEPS" :key="s.id">
              <button type="button" :disabled="s.id > step" class="w-full text-left flex items-start gap-3 p-2.5 rounded-lg transition-all" :class="s.id === step ? 'bg-white border border-[#E7E5E4] shadow-[0_1px_2px_rgba(12,10,9,0.04)]' : s.id < step ? 'hover:bg-white cursor-pointer' : 'opacity-50 cursor-not-allowed'" @click="s.id < step && (step = s.id)">
                <div class="mt-0.5 w-6 h-6 rounded-full flex items-center justify-center text-[11px] font-semibold flex-shrink-0" :class="s.id === step ? 'bg-[#0C0A09] text-white' : s.id < step ? 'bg-[#15803D] text-white' : 'bg-white border border-[#E7E5E4] text-[#A8A29E]'"><Check v-if="s.id < step" class="w-3 h-3" /><template v-else>{{ s.id }}</template></div>
                <div class="min-w-0"><p class="text-sm font-semibold text-[#0C0A09]">{{ s.title }}</p><p class="text-[11px] text-[#57534E] mt-0.5">{{ s.subtitle }}</p></div>
              </button>
            </li>
          </ol>
        </aside>

        <div class="flex-1 p-6 sm:p-10">
          <div class="max-w-2xl">
            <button type="button" class="text-[#57534E] hover:text-[#0C0A09] mb-5 text-xs flex items-center gap-1 transition-colors cursor-pointer" @click="back"><ArrowLeft class="w-3.5 h-3.5" />{{ step === 1 ? 'Back to sign in' : 'Previous step' }}</button>
            <div class="mb-7"><h3 class="text-2xl font-bold text-[#0C0A09] mb-1 tracking-tight">{{ STEPS[step - 1].title }}</h3><p class="text-sm text-[#57534E]">{{ STEPS[step - 1].blurb }}</p></div>

            <ErrorNotice v-if="error" :error="error" class="mb-5" />

            <div v-if="step === 1" class="space-y-4">
              <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div><label :class="authLabelClass">Company name <span class="text-[#15803D]">*</span></label><input v-model="d.company_name" :class="authInputPlainClass" placeholder="e.g. GUO Transport Ltd" /><p v-if="fe('company_name')" class="text-[11px] text-[#DC2626] mt-1">{{ fe('company_name') }}</p></div>
                <div><label :class="authLabelClass">Trading / brand name</label><input v-model="d.brand_name" :class="authInputPlainClass" placeholder="e.g. GUO" /></div>
              </div>
              <div>
                <label :class="authLabelClass">Company logo</label>
                <label class="block cursor-pointer">
                  <div class="flex items-center gap-4 p-4 border border-dashed border-[#E7E5E4] rounded-lg bg-[#FAFAF9] hover:bg-white hover:border-[#15803D]/40 transition-all">
                    <div class="w-12 h-12 rounded-lg bg-white border border-[#E7E5E4] flex items-center justify-center overflow-hidden flex-shrink-0"><img v-if="d.logoPreview" :src="d.logoPreview" alt="Logo preview" class="w-full h-full object-contain" /><Upload v-else class="w-4 h-4 text-[#A8A29E]" /></div>
                    <div class="min-w-0 flex-1"><p class="text-sm font-semibold text-[#0C0A09] truncate">{{ d.logo ? d.logo.name : 'Upload your company logo' }}</p><p class="text-[11px] text-[#57534E] mt-0.5">PNG, JPG or SVG. Square images work best.</p></div>
                    <span class="text-xs font-semibold text-[#15803D]">{{ d.logo ? 'Replace' : 'Browse' }}</span>
                  </div>
                  <input type="file" accept="image/*" class="sr-only" @change="pickLogo" />
                </label>
                <p v-if="fe('company_logo')" class="text-[11px] text-[#DC2626] mt-1">{{ fe('company_logo') }}</p>
              </div>
              <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div><label :class="authLabelClass">Primary business email <span class="text-[#15803D]">*</span></label><div class="relative"><Mail class="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#A8A29E]" /><input v-model="d.primary_business_email" type="email" :class="authInputClass" placeholder="hello@company.com" /></div><p v-if="fe('primary_business_email')" class="text-[11px] text-[#DC2626] mt-1">{{ fe('primary_business_email') }}</p></div>
                <div><label :class="authLabelClass">Primary phone number <span class="text-[#15803D]">*</span></label><div class="relative"><Phone class="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#A8A29E]" /><input v-model="d.primary_phone_number" type="tel" :class="authInputClass" placeholder="+234 800 000 0000" /></div><p v-if="fe('primary_phone_number')" class="text-[11px] text-[#DC2626] mt-1">{{ fe('primary_phone_number') }}</p></div>
              </div>
            </div>

            <div v-else-if="step === 2" class="space-y-4">
              <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div><label :class="authLabelClass">Country <span class="text-[#15803D]">*</span></label><div class="relative"><Globe class="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#A8A29E]" /><select v-model="d.country" :class="[authInputClass, 'appearance-none']"><option>Nigeria</option><option>Ghana</option><option>Kenya</option><option>South Africa</option></select></div></div>
                <div><label :class="authLabelClass">State / region <span class="text-[#15803D]">*</span></label><select v-model="d.state_region" :class="[authInputPlainClass, 'appearance-none']"><option value="">Select state</option><option v-for="s in STATES" :key="s">{{ s }}</option></select><p v-if="fe('state_region')" class="text-[11px] text-[#DC2626] mt-1">{{ fe('state_region') }}</p></div>
              </div>
              <div><label :class="authLabelClass">City <span class="text-[#15803D]">*</span></label><input v-model="d.city" :class="authInputPlainClass" placeholder="e.g. Lagos" /></div>
              <div><label :class="authLabelClass">Head office address <span class="text-[#15803D]">*</span></label><input v-model="d.head_office_address" :class="authInputPlainClass" placeholder="Street address" /></div>
              <div class="sm:w-1/2"><label :class="authLabelClass">Postal code</label><input v-model="d.postal_code" :class="authInputPlainClass" placeholder="100001" /></div>
            </div>

            <div v-else-if="step === 3" class="space-y-4">
              <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div><label :class="authLabelClass">Full name <span class="text-[#15803D]">*</span></label><input v-model="d.full_name" :class="authInputPlainClass" placeholder="Ada Okafor" autocomplete="name" /><p v-if="fe('full_name') || fe('name')" class="text-[11px] text-[#DC2626] mt-1">{{ fe('full_name') || fe('name') }}</p></div>
                <div><label :class="authLabelClass">Job title <span class="text-[#15803D]">*</span></label><input v-model="d.job_title" :class="authInputPlainClass" placeholder="Operations Director" /></div>
              </div>
              <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div><label :class="authLabelClass">Email (your sign-in) <span class="text-[#15803D]">*</span></label><input v-model="d.contact_email" type="email" :class="authInputPlainClass" placeholder="you@company.com" autocomplete="email" /><p v-if="fe('contact_email') || fe('email')" class="text-[11px] text-[#DC2626] mt-1">{{ fe('contact_email') || fe('email') }}</p></div>
                <div><label :class="authLabelClass">Phone <span class="text-[#15803D]">*</span></label><input v-model="d.contact_phone_number" type="tel" :class="authInputPlainClass" placeholder="+234 800 000 0000" /></div>
              </div>
              <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div><label :class="authLabelClass">Password <span class="text-[#15803D]">*</span></label><PasswordInput v-model="d.password" autocomplete="new-password" placeholder="At least 8 characters" /><PasswordStrengthBar :password="d.password" /><p v-if="fe('password')" class="text-[11px] text-[#DC2626] mt-1">{{ fe('password') }}</p></div>
                <div><label :class="authLabelClass">Confirm password <span class="text-[#15803D]">*</span></label><PasswordInput v-model="d.password_confirmation" autocomplete="new-password" :invalid="Boolean(d.password_confirmation) && d.password !== d.password_confirmation" /><p v-if="d.password_confirmation && d.password !== d.password_confirmation" class="text-[11px] text-[#DC2626] mt-1">Passwords do not match.</p></div>
              </div>
            </div>

            <div v-else class="space-y-2.5">
              <button v-for="p in PLANS" :key="p.id" type="button" class="w-full text-left p-4 rounded-xl border transition-all cursor-pointer" :class="d.plan === p.id ? 'border-[#15803D] bg-[#DCFCE7]/30 ring-2 ring-[#15803D]/15' : 'border-[#E7E5E4] bg-white hover:border-[#0C0A09]/30'" @click="d.plan = p.id">
                <div class="flex items-start justify-between gap-4">
                  <div class="flex items-start gap-3 min-w-0 flex-1">
                    <div class="mt-0.5 w-4 h-4 rounded-full border flex items-center justify-center flex-shrink-0" :class="d.plan === p.id ? 'border-[#15803D] bg-[#15803D]' : 'border-[#A8A29E] bg-white'"><Check v-if="d.plan === p.id" class="w-2.5 h-2.5 text-white" /></div>
                    <div class="min-w-0">
                      <div class="flex items-center gap-2 flex-wrap"><h4 class="text-sm font-bold text-[#0C0A09]">{{ p.name }}</h4><span v-if="p.recommended" class="text-[9px] uppercase tracking-wider font-bold text-[#15803D] bg-[#DCFCE7] px-1.5 py-0.5 rounded">Recommended</span></div>
                      <p class="text-[11px] text-[#57534E] mt-0.5">{{ p.description }}</p>
                      <ul class="mt-2.5 grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-1"><li v-for="f in p.features" :key="f" class="text-[11px] text-[#0C0A09] flex items-center gap-1.5"><Check class="w-3 h-3 text-[#15803D] flex-shrink-0" />{{ f }}</li></ul>
                    </div>
                  </div>
                  <div class="text-right flex-shrink-0"><p class="text-base font-bold text-[#0C0A09] leading-none">{{ p.price }}</p><p v-if="p.period" class="text-[11px] text-[#57534E] mt-1">{{ p.period }}</p></div>
                </div>
              </button>
              <p class="text-[11px] text-[#A8A29E] pt-1">Your choice is recorded on this device; billing is handled outside the app for now.</p>
            </div>

            <div class="flex items-center justify-between gap-3 mt-9 pt-6 border-t border-[#E7E5E4]">
              <p class="text-[11px] text-[#A8A29E] hidden sm:block">Step {{ step }} of {{ STEPS.length }}</p>
              <div class="ml-auto">
                <button v-if="step < STEPS.length" type="button" :disabled="!canProceed" class="bg-[#15803D] hover:bg-[#166534] text-white font-semibold py-2 px-4 rounded-lg transition-all disabled:opacity-40 disabled:cursor-not-allowed flex items-center gap-1.5 text-sm cursor-pointer" @click="step += 1">Continue<ArrowRight class="w-3.5 h-3.5" /></button>
                <button v-else type="button" :disabled="!canProceed || loading" class="bg-[#15803D] hover:bg-[#166534] text-white font-semibold py-2 px-4 rounded-lg transition-all disabled:opacity-40 disabled:cursor-not-allowed flex items-center gap-1.5 text-sm cursor-pointer" @click="submit"><Loader2 v-if="loading" class="w-3.5 h-3.5 animate-spin" /><template v-if="loading">Creating account...</template><template v-else>Complete setup<Check class="w-3.5 h-3.5" /></template></button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </AuthBackdrop>
</template>
