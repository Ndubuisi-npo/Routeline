<script setup>
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import { ArrowLeft, Check, Mail, Loader2, AlertCircle } from '@lucide/vue'
import { requestPasswordReset, verifyPasswordResetCode, resetPassword } from '../../api/auth'
import { useToast } from '../../stores/toast'
import ErrorNotice from '../../components/ui/ErrorNotice.vue'
import OtpInput from '../../components/auth/OtpInput.vue'
import PasswordInput from '../../components/auth/PasswordInput.vue'
import PasswordStrengthBar from '../../components/auth/PasswordStrengthBar.vue'
import { useResendTimer } from '../../components/auth/useResendTimer'
import { authInputClass, authLabelClass, authPrimaryButtonClass } from '../../utils/styles'

const router = useRouter()
const toast = useToast()
const { remaining, start } = useResendTimer(60)

const step = ref(1)
const loading = ref(false)
const error = ref(null)
const contact = ref('')
const otp = ref(['', '', '', '', '', ''])
const password = ref('')
const confirmPassword = ref('')
let resetToken = null

const code = computed(() => otp.value.join(''))
const subtitle = computed(
  () => ({ 1: 'Enter your registered email address.', 2: 'Enter the verification code we sent you.', 3: 'Create a new password for your account.' })[step.value]
)

async function run(fn) {
  if (loading.value) return
  loading.value = true
  error.value = null
  try {
    await fn()
  } catch (e) {
    error.value = e
  } finally {
    loading.value = false
  }
}

const sendCode = () =>
  run(async () => {
    await requestPasswordReset({ contact: contact.value.trim() })
    step.value = 2
    start()
  })

const resend = () =>
  run(async () => {
    await requestPasswordReset({ contact: contact.value.trim() })
    start()
  })

const verify = () =>
  run(async () => {
    const res = await verifyPasswordResetCode({ contact: contact.value.trim(), code: code.value })
    resetToken = res?.token || null
    step.value = 3
  })

const reset = () =>
  run(async () => {
    await resetPassword({
      contact: contact.value.trim(),
      code: code.value,
      token: resetToken,
      password: password.value,
      password_confirmation: confirmPassword.value
    })
    toast('Password updated. Sign in with your new password.')
    router.replace({ name: 'login' })
  })

function back() {
  error.value = null
  if (step.value === 1) router.push({ name: 'login' })
  else step.value -= 1
}
</script>

<template>
  <div class="space-y-6 animate-fadeIn">
    <div class="flex items-center justify-between">
      <div v-for="s in 3" :key="s" class="flex items-center" :class="s < 3 ? 'flex-1' : ''">
        <div
          class="w-6 h-6 rounded-full flex items-center justify-center font-semibold text-[11px] transition-all"
          :class="s === step ? 'bg-[#15803D] text-white' : s < step ? 'bg-[#DCFCE7] text-[#15803D]' : 'bg-white text-[#A8A29E] border border-[#E7E5E4]'"
        >
          <Check v-if="s < step" class="w-3 h-3" />
          <template v-else>{{ s }}</template>
        </div>
        <div v-if="s < 3" class="flex-1 h-px mx-2 transition-all" :class="s < step ? 'bg-[#15803D]' : 'bg-[#E7E5E4]'" />
      </div>
    </div>

    <div>
      <button type="button" class="text-[#57534E] hover:text-[#0C0A09] mb-3 text-xs flex items-center gap-1 transition-colors cursor-pointer" @click="back">
        <ArrowLeft class="w-3.5 h-3.5" />
        Back
      </button>
      <h2 class="text-2xl font-bold text-[#0C0A09] mb-1 tracking-tight">Reset password</h2>
      <p class="text-sm text-[#57534E]">{{ subtitle }}</p>
    </div>

    <ErrorNotice :error="error" />

    <form v-if="step === 1" class="space-y-4" @submit.prevent="sendCode">
      <div>
        <label for="fp-contact" :class="authLabelClass">Email address</label>
        <div class="relative">
          <Mail class="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#A8A29E]" />
          <input id="fp-contact" v-model="contact" type="email" :class="authInputClass" placeholder="email@example.com" required />
        </div>
      </div>
      <button type="submit" :disabled="loading || !contact" :class="authPrimaryButtonClass">
        <template v-if="loading"><Loader2 class="w-4 h-4 animate-spin" />Sending code...</template>
        <template v-else>Send verification code</template>
      </button>
    </form>

    <form v-else-if="step === 2" class="space-y-4" @submit.prevent="verify">
      <div>
        <label :class="[authLabelClass, 'text-center']">Verification code</label>
        <OtpInput v-model="otp" />
      </div>
      <div class="text-center">
        <p v-if="remaining > 0" class="text-xs text-[#57534E]">
          Resend code in <span class="text-[#0C0A09] font-semibold">{{ remaining }}s</span>
        </p>
        <button v-else type="button" class="text-xs text-[#15803D] hover:text-[#166534] font-semibold transition-colors cursor-pointer" @click="resend">
          Resend verification code
        </button>
      </div>
      <button type="submit" :disabled="loading || otp.some((d) => !d)" :class="authPrimaryButtonClass">
        <template v-if="loading"><Loader2 class="w-4 h-4 animate-spin" />Verifying...</template>
        <template v-else>Verify code</template>
      </button>
    </form>

    <form v-else class="space-y-4" @submit.prevent="reset">
      <div>
        <label for="fp-new" :class="authLabelClass">New password</label>
        <PasswordInput id="fp-new" v-model="password" placeholder="Enter new password" autocomplete="new-password" />
        <PasswordStrengthBar :password="password" />
      </div>
      <div>
        <label for="fp-confirm" :class="authLabelClass">Confirm password</label>
        <PasswordInput id="fp-confirm" v-model="confirmPassword" placeholder="Confirm new password" autocomplete="new-password" />
        <p v-if="confirmPassword && password !== confirmPassword" class="text-xs text-[#DC2626] mt-1.5 flex items-center gap-1">
          <AlertCircle class="w-3 h-3" />
          Passwords do not match
        </p>
      </div>
      <button type="submit" :disabled="loading || password.length < 8 || password !== confirmPassword" :class="authPrimaryButtonClass">
        <template v-if="loading"><Loader2 class="w-4 h-4 animate-spin" />Resetting password...</template>
        <template v-else>Reset password</template>
      </button>
    </form>
  </div>
</template>
