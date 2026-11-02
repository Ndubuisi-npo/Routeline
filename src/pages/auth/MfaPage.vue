<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { Lock, Loader2 } from '@lucide/vue'
import { verifySecondFactor } from '../../api/auth'
import { useSessionStore } from '../../stores/session'
import ErrorNotice from '../../components/ui/ErrorNotice.vue'
import OtpInput from '../../components/auth/OtpInput.vue'
import { useResendTimer } from '../../components/auth/useResendTimer'
import { authPrimaryButtonClass } from '../../utils/styles'

const route = useRoute()
const router = useRouter()
const session = useSessionStore()
const { remaining, start } = useResendTimer(60)

const otp = ref(['', '', '', '', '', ''])
const loading = ref(false)
const error = ref(null)

onMounted(start)

/** "+234 *** *** 7823" style hint; falls back to the email when the account has no phone. */
const destination = computed(() => {
  const phone = String(session.user?.phone || '').replace(/\s+/g, '')
  if (phone.length >= 4) return `${phone.slice(0, 4)} *** *** ${phone.slice(-4)}`
  return session.user?.email || 'your registered contact'
})

async function submit() {
  if (loading.value) return
  loading.value = true
  error.value = null
  try {
    await verifySecondFactor({ code: otp.value.join('') })
    const redirect = typeof route.query.redirect === 'string' && route.query.redirect.startsWith('/') && !route.query.redirect.startsWith('//')
      ? route.query.redirect
      : null
    await router.replace(redirect || { name: session.firstAllowedPage })
  } catch (e) {
    error.value = e
  } finally {
    loading.value = false
  }
}

function resend() {
  // No resend endpoint exists yet; restart the countdown so the screen behaves like the design.
  start()
}
</script>

<template>
  <div class="space-y-6 animate-fadeIn">
    <div class="text-center">
      <div class="w-12 h-12 bg-[#DCFCE7] rounded-full flex items-center justify-center mx-auto mb-4">
        <Lock class="w-5 h-5 text-[#15803D]" />
      </div>
      <h2 class="text-2xl font-bold text-[#0C0A09] mb-1 tracking-tight">Two-factor verification</h2>
      <p class="text-sm text-[#57534E]">
        Enter the 6-digit code sent to
        <br />
        <span class="text-[#0C0A09] font-semibold">{{ destination }}</span>
      </p>
    </div>

    <form class="space-y-4" @submit.prevent="submit">
      <ErrorNotice :error="error" />
      <OtpInput v-model="otp" />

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
        <template v-else>Verify &amp; continue</template>
      </button>

      <div class="text-center text-xs text-[#57534E]">Having trouble? Contact your administrator</div>
    </form>
  </div>
</template>
