<template>
  <main class="min-h-screen bg-white bg-[radial-gradient(#e8e8e8_1px,transparent_1px)] [background-size:40px_40px] px-4 py-16 text-black">
    <section class="mx-auto flex w-full max-w-[560px] flex-col items-center">
      <header class="flex flex-col items-center">
        <div class="flex items-center gap-3">
          <div class="grid h-[46px] w-[46px] place-items-center rounded-[9px] bg-black">
            <svg class="h-6 w-6" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path d="M7.5 7.5c3.7 0 6.7 3 6.7 6.7" stroke="#fff" stroke-width="2.4" stroke-linecap="round" />
              <path d="M15.7 16.4h.1" stroke="#22c55e" stroke-width="5" stroke-linecap="round" />
            </svg>
          </div>
          <p class="text-[26px] font-bold leading-none tracking-[-0.02em]">Routeline</p>
        </div>
        <p class="mt-4 text-center text-[14px] font-medium uppercase tracking-[0.38em] text-[#2f3a44]">
          Operating system for modern transport
        </p>
      </header>

      <form class="mt-[42px] w-full rounded-[18px] border border-[#dfdfdf] bg-white px-[46px] py-[48px] shadow-[0_18px_36px_rgba(0,0,0,0.06)]" @submit.prevent="signIn">
        <div>
          <h1 class="text-[30px] font-extrabold leading-none tracking-[-0.04em]">Sign in</h1>
          <p class="mt-3 text-[18px] leading-7 text-[#374151]">Welcome back to Routline.</p>
        </div>

        <div class="mt-8 space-y-5">
          <label class="block space-y-2 text-[16px] font-bold">
            <span>Email or staff ID</span>
            <span class="relative block">
              <svg class="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-[#9b9b9b]" viewBox="0 0 20 20" fill="none" aria-hidden="true">
                <path d="M10 10a3 3 0 1 0 0-6 3 3 0 0 0 0 6Zm-5 6a5 5 0 0 1 10 0" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" />
              </svg>
              <input v-model="email" type="text" placeholder="Enter your email or staff ID" :class="inputClass" />
            </span>
          </label>

          <label class="block space-y-2 text-[16px] font-bold">
            <span>Password</span>
            <span class="relative block">
              <svg class="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-[#9b9b9b]" viewBox="0 0 20 20" fill="none" aria-hidden="true">
                <path d="M5 8h10v8H5V8Zm2 0V6.5a3 3 0 0 1 6 0V8" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" />
              </svg>
              <input v-model="password" :type="showPassword ? 'text' : 'password'" placeholder="Enter your password" :class="inputClass" />
              <button type="button" class="absolute right-4 top-1/2 grid h-6 w-6 -translate-y-1/2 cursor-pointer place-items-center text-[#9b9b9b]" @click="showPassword = !showPassword" aria-label="Toggle password visibility">
                <svg class="h-5 w-5" viewBox="0 0 20 20" fill="none" aria-hidden="true">
                  <path d="M2.8 10s2.5-4 7.2-4 7.2 4 7.2 4-2.5 4-7.2 4-7.2-4-7.2-4Z" stroke="currentColor" stroke-width="1.5" />
                  <circle cx="10" cy="10" r="1.7" stroke="currentColor" stroke-width="1.5" />
                </svg>
              </button>
            </span>
          </label>
        </div>

        <div class="mt-5 flex items-center justify-between gap-4">
          <label class="flex items-center gap-2 text-[16px] text-[#374151]">
            <input v-model="rememberDevice" type="checkbox" class="h-[18px] w-[18px] rounded border-[#9b9b9b] accent-[#138444]" />
            <span>Remember this device</span>
          </label>
          <button type="button" class="text-[16px] font-bold text-[#087c35]">Forgot password?</button>
        </div>

        <button
          type="submit"
          class="mt-5 h-[50px] w-full rounded-[9px] text-[18px] font-bold text-white"
          :class="isSubmitting ? 'cursor-not-allowed bg-[#a9cfba]' : 'cursor-pointer bg-[#138444]'"
          :disabled="isSubmitting">
          {{ isSubmitting ? 'Signing in...' : 'Sign in' }}
        </button>

        <p v-if="errorMessage" class="mt-4 rounded-[9px] border border-[#f5b8b8] bg-[#fff5f5] px-4 py-3 text-[14px] font-semibold text-[#b42318]">
          {{ errorMessage }}
        </p>

        <div class="mt-6 text-center">
          <p class="text-[14px] text-[#9ca3af]">Access is restricted to authorised personnel only</p>
          <button
            type="button"
            class="mt-5 cursor-pointer text-[16px] font-bold text-[#087c35]"
            @click="emit('start-onboarding')">
            Onboard company
          </button>
        </div>
      </form>

      <div class="mt-10 flex flex-wrap justify-center gap-x-9 gap-y-3 text-[16px] text-[#374151]">
        <span class="flex items-center gap-2"><span class="h-1 w-1 rounded-full bg-[#138444]"></span>Zero revenue leakage</span>
        <span class="flex items-center gap-2"><span class="h-1 w-1 rounded-full bg-[#138444]"></span>Full visibility</span>
        <span class="flex items-center gap-2"><span class="h-1 w-1 rounded-full bg-[#138444]"></span>Stable operations</span>
      </div>
    </section>
  </main>
</template>

<script setup>
import { ref } from 'vue'
import { login } from './services/auth'

const emit = defineEmits(['start-onboarding', 'signed-in'])

const email = ref('')
const password = ref('')
const rememberDevice = ref(false)
const showPassword = ref(false)
const isSubmitting = ref(false)
const errorMessage = ref('')
const inputClass = 'h-[52px] w-full rounded-[9px] border border-[#dfdfdf] bg-white px-4 pl-[55px] pr-12 text-[18px] font-normal outline-none placeholder:text-[#9fa1a8] focus:border-[#138444] focus:ring-1 focus:ring-[#138444]'

async function signIn() {
  if (isSubmitting.value) return

  errorMessage.value = ''
  isSubmitting.value = true

  try {
    await login({
      email: email.value,
      password: password.value
    })
    emit('signed-in')
  } catch (error) {
    errorMessage.value = error.message
  } finally {
    isSubmitting.value = false
  }
}
</script>
