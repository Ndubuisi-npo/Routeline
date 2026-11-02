<script setup>
import { ref, computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { CheckCircle2, Phone, Loader2, AlertCircle } from '@lucide/vue'
import { activateStaffAccount } from '../../api/auth'
import { useToast } from '../../stores/toast'
import ErrorNotice from '../../components/ui/ErrorNotice.vue'
import PasswordInput from '../../components/auth/PasswordInput.vue'
import PasswordStrengthBar from '../../components/auth/PasswordStrengthBar.vue'
import { authInputClass, authInputPlainClass, authLabelClass, authPrimaryButtonClass } from '../../utils/styles'

const route = useRoute()
const router = useRouter()
const toast = useToast()

/** Invitation details are read from the link's query string (token, company, staff_id, role, branch) once the backend supports it. */
const q = (key) => (typeof route.query[key] === 'string' ? route.query[key] : '')
const invitation = computed(() => ({
  token: q('token'),
  company: q('company'),
  staffId: q('staff_id'),
  role: q('role'),
  branch: q('branch')
}))

const fullName = ref('')
const phone = ref('')
const password = ref('')
const confirmPassword = ref('')
const accepted = ref(false)
const loading = ref(false)
const error = ref(null)

const readOnlyClass =
  'w-full bg-[#F5F5F4] border border-[#E7E5E4] rounded-lg px-3.5 py-2.5 text-[#57534E] text-sm cursor-not-allowed'

async function submit() {
  if (loading.value) return
  loading.value = true
  error.value = null
  try {
    await activateStaffAccount({
      token: invitation.value.token,
      name: fullName.value.trim(),
      phone: phone.value.trim(),
      password: password.value,
      password_confirmation: confirmPassword.value
    })
    toast('Account activated. You can sign in now.')
    router.replace({ name: 'login' })
  } catch (e) {
    error.value = e
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <div class="space-y-6 animate-fadeIn">
    <div>
      <div class="inline-flex items-center gap-1.5 px-2.5 py-1 bg-[#DCFCE7] border border-[#15803D]/20 rounded-full mb-3">
        <CheckCircle2 class="w-3 h-3 text-[#15803D]" />
        <p class="text-[11px] text-[#15803D] font-semibold">
          {{ invitation.company ? `Invitation from ${invitation.company}` : 'You have been invited' }}
        </p>
      </div>
      <h2 class="text-2xl font-bold text-[#0C0A09] mb-1 tracking-tight">Activate your account</h2>
      <p class="text-sm text-[#57534E]">Set up your Routeline account to get started.</p>
    </div>

    <form class="space-y-4" @submit.prevent="submit">
      <ErrorNotice :error="error" />

      <div>
        <label for="act-name" :class="authLabelClass">Full name</label>
        <input id="act-name" v-model="fullName" type="text" :class="authInputPlainClass" placeholder="Enter your full name" required />
      </div>

      <div class="grid grid-cols-2 gap-3">
        <div>
          <label :class="authLabelClass">Staff ID</label>
          <input type="text" :value="invitation.staffId || '—'" :class="readOnlyClass" disabled />
        </div>
        <div>
          <label :class="authLabelClass">Role</label>
          <div class="flex items-center h-[42px] bg-[#F5F5F4] border border-[#E7E5E4] rounded-lg px-3">
            <span v-if="invitation.role" class="inline-block px-2 py-0.5 bg-[#DCFCE7] text-[#15803D] text-[11px] font-semibold rounded">{{ invitation.role }}</span>
            <span v-else class="text-sm text-[#57534E]">—</span>
          </div>
        </div>
      </div>

      <div>
        <label :class="authLabelClass">Branch / Terminal</label>
        <input type="text" :value="invitation.branch || '—'" :class="readOnlyClass" disabled />
      </div>

      <div>
        <label for="act-phone" :class="authLabelClass">Phone number</label>
        <div class="relative">
          <Phone class="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#A8A29E]" />
          <input id="act-phone" v-model="phone" type="tel" :class="authInputClass" placeholder="+234 800 000 0000" required />
        </div>
      </div>

      <div>
        <label for="act-pw" :class="authLabelClass">Create password</label>
        <PasswordInput id="act-pw" v-model="password" placeholder="Create a strong password" autocomplete="new-password" />
        <PasswordStrengthBar :password="password" />
      </div>

      <div>
        <label for="act-pw2" :class="authLabelClass">Confirm password</label>
        <PasswordInput id="act-pw2" v-model="confirmPassword" placeholder="Confirm your password" autocomplete="new-password" />
        <p v-if="confirmPassword && password !== confirmPassword" class="text-xs text-[#DC2626] mt-1.5 flex items-center gap-1">
          <AlertCircle class="w-3 h-3" />
          Passwords do not match
        </p>
      </div>

      <label class="flex items-start gap-2.5 cursor-pointer pt-1">
        <input v-model="accepted" type="checkbox" class="w-3.5 h-3.5 mt-0.5 rounded border-[#E7E5E4] bg-white accent-[#15803D]" required />
        <span class="text-xs text-[#57534E]">
          I agree to the <span class="text-[#15803D] font-semibold">Terms of Service</span> and <span class="text-[#15803D] font-semibold">Privacy Policy</span>
        </span>
      </label>

      <button type="submit" :disabled="loading || !accepted || password.length < 8 || password !== confirmPassword" :class="authPrimaryButtonClass">
        <template v-if="loading"><Loader2 class="w-4 h-4 animate-spin" />Activating account...</template>
        <template v-else>Activate my account</template>
      </button>
    </form>
  </div>
</template>
