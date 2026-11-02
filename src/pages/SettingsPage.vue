<script setup>
import { computed, ref } from 'vue'
import { useRouter } from 'vue-router'
import { Lock, LogOut } from '@lucide/vue'
import PageHeader from '../components/ui/PageHeader.vue'
import { useSessionStore } from '../stores/session'
import { formatDay } from '../utils/datetime'
import { secondaryButtonClass } from '../utils/styles'

const session = useSessionStore()
const router = useRouter()
const signingOut = ref(false)

const user = computed(() => session.user || {})
const company = computed(() => session.company || {})
const address = computed(() => [company.value.head_office_address, company.value.city, company.value.state_region, company.value.postal_code].filter(Boolean).join(', '))

const profile = computed(() => [
  ['Name', user.value.name],
  ['Email', user.value.email],
  ['Phone', user.value.phone],
  ['Role', session.roleLabel]
])
const companyRows = computed(() => [
  ['Registered name', company.value.company_name],
  ['Brand name', company.value.brand_name],
  ['Business email', company.value.primary_business_email],
  ['Phone', company.value.primary_phone_number],
  ['Head office', address.value],
  ['Member since', company.value.created_at ? formatDay(company.value.created_at) : '']
])

async function signOut() {
  signingOut.value = true
  await session.signOut()
  router.replace({ name: 'login' })
}
</script>

<template>
  <div class="max-w-[1600px] mx-auto">
    <PageHeader title="Settings" description="Your profile and your company's record." />


    <section class="mb-8">
      <h2 class="text-sm font-bold text-[#0C0A09] mb-2">Your profile</h2>
      <dl class="bg-white border border-[#E7E5E4] rounded-xl divide-y divide-[#F5F5F4]">
        <div v-for="[label, value] in profile" :key="label" class="grid grid-cols-1 sm:grid-cols-[200px_1fr] gap-1 sm:gap-4 px-5 py-3"><dt class="text-xs font-medium text-[#57534E]">{{ label }}</dt><dd class="text-sm text-[#0C0A09]">{{ value || '—' }}</dd></div>
      </dl>
    </section>

    <section class="mb-8">
      <h2 class="text-sm font-bold text-[#0C0A09] mb-2">Company</h2>
      <dl class="bg-white border border-[#E7E5E4] rounded-xl divide-y divide-[#F5F5F4]">
        <div v-for="[label, value] in companyRows" :key="label" class="grid grid-cols-1 sm:grid-cols-[200px_1fr] gap-1 sm:gap-4 px-5 py-3"><dt class="text-xs font-medium text-[#57534E]">{{ label }}</dt><dd class="text-sm text-[#0C0A09]">{{ value || '—' }}</dd></div>
      </dl>
    </section>

    <section v-if="session.plan" class="mb-8">
      <h2 class="text-sm font-bold text-[#0C0A09] mb-2">Subscription</h2>
      <dl class="bg-white border border-[#E7E5E4] rounded-xl"><div class="grid grid-cols-1 sm:grid-cols-[200px_1fr] gap-1 sm:gap-4 px-5 py-3"><dt class="text-xs font-medium text-[#57534E]">Plan chosen at sign-up</dt><dd class="text-sm text-[#0C0A09] capitalize">{{ session.plan }}</dd></div></dl>
      <p class="text-[11px] text-[#A8A29E] mt-1.5 px-1">Stored on this device only; billing is not connected to the API.</p>
    </section>

    <button :class="[secondaryButtonClass, 'mt-2']" :disabled="signingOut" @click="signOut"><LogOut class="w-4 h-4" />Sign out</button>
  </div>
</template>
