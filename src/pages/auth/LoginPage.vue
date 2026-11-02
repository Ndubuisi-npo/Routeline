<script setup>
import { ref, computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { Mail, Loader2, Info } from '@lucide/vue'
import { useSessionStore } from '../../stores/session'
import { FEATURES } from '../../config'
import ErrorNotice from '../../components/ui/ErrorNotice.vue'
import PasswordInput from '../../components/auth/PasswordInput.vue'
import { authInputClass, authLabelClass, authPrimaryButtonClass } from '../../utils/styles'

const session = useSessionStore()
const route = useRoute()
const router = useRouter()

const email = ref('')
const password = ref('')
const remember = ref(false)
const loading = ref(false)
const error = ref(null)

const expired = computed(() => route.query.expired === '1' || route.query.expired === 'true')

/** Only same-app paths the signed-in role may open; anything else falls back to the first allowed page. */
function safeRedirect() {
  const target = route.query.redirect
  if (typeof target !== 'string' || !target.startsWith('/') || target.startsWith('//')) return null
  const resolved = router.resolve(target)
  const matched = resolved.matched[resolved.matched.length - 1]
  if (!matched || resolved.name === 'login' || resolved.name === 'onboard') return null
  const pageId = resolved.meta?.page
  if (pageId && !session.canSee(pageId)) return null
  return resolved.fullPath
}

async function submit() {
  if (loading.value) return
  error.value = null
  loading.value = true
  try {
    await session.signIn({ email: email.value.trim(), password: password.value, remember: remember.value })
    const redirect = safeRedirect()
    if (FEATURES.mfa) {
      await router.replace({ name: 'mfa', query: redirect ? { redirect } : undefined })
    } else if (redirect) {
      await router.replace(redirect)
    } else {
      await router.replace({ name: session.firstAllowedPage })
    }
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
      <h2 class="text-2xl font-bold text-[#0C0A09] mb-1 tracking-tight">Sign in</h2>
      <p class="text-sm text-[#57534E]">Welcome back to Routeline.</p>
    </div>

    <div v-if="expired" class="flex items-start gap-2.5 rounded-lg border border-[#FDE68A] bg-[#FFFBEB] px-3.5 py-3 text-sm text-[#92400E]" role="status">
      <Info class="w-4 h-4 mt-0.5 flex-shrink-0" />
      Your session expired, please sign in again
    </div>

    <form class="space-y-4" @submit.prevent="submit">
      <ErrorNotice :error="error" />

      <div>
        <label for="login-email" :class="authLabelClass">Email address</label>
        <div class="relative">
          <Mail class="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#A8A29E]" />
          <input
            id="login-email"
            v-model="email"
            type="email"
            autocomplete="username"
            :class="authInputClass"
            placeholder="Enter your email address"
            required
          />
        </div>
      </div>

      <div>
        <label for="login-password" :class="authLabelClass">Password</label>
        <PasswordInput id="login-password" v-model="password" placeholder="Enter your password" />
      </div>

      <div class="flex items-center justify-between">
        <label class="flex items-center gap-2 cursor-pointer">
          <input v-model="remember" type="checkbox" class="w-3.5 h-3.5 rounded border-[#E7E5E4] bg-white accent-[#15803D]" />
          <span class="text-xs text-[#57534E]">Remember this device</span>
        </label>
        <router-link v-if="FEATURES.passwordReset" to="/forgot-password" class="text-xs text-[#15803D] hover:text-[#166534] font-semibold transition-colors">
          Forgot password?
        </router-link>
      </div>

      <button type="submit" :disabled="loading || !email || !password" :class="authPrimaryButtonClass">
        <template v-if="loading"><Loader2 class="w-4 h-4 animate-spin" />Signing in...</template>
        <template v-else>Sign in</template>
      </button>

      <p class="text-[11px] text-[#A8A29E] text-center">Access is restricted to authorised personnel only</p>
    </form>

    <div class="border-t border-[#E7E5E4] pt-5 text-center text-xs text-[#57534E]">
      New operator?
      <router-link to="/onboard" class="text-[#15803D] hover:text-[#166534] font-semibold transition-colors">Set up your company</router-link>
    </div>
  </div>
</template>
