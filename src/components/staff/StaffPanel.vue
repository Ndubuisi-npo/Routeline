<script setup>
import { computed, reactive, ref } from 'vue'
import { Mail, Phone, User, Copy, RefreshCw, Eye, EyeOff, Check, Plus } from '@lucide/vue'
import SlideOver from '../ui/SlideOver.vue'
import Field from '../ui/Field.vue'
import ErrorNotice from '../ui/ErrorNotice.vue'
import RolePicker from './RolePicker.vue'
import { createStaff, updateStaff } from '../../api/staff'
import { ApiError } from '../../api/http'
import { FEATURES } from '../../config'
import { useToast } from '../../stores/toast'
import { fieldClass, fieldErrorClass, primaryButtonClass, ghostButtonClass } from '../../utils/styles'

/** Create (no `staff` prop) or edit a staff member. */
const props = defineProps({ staff: { type: Object, default: null } })
const emit = defineEmits(['close', 'saved'])
const toast = useToast()
const editing = computed(() => Boolean(props.staff))

function generatePassword() {
  const pick = (c) => c[Math.floor(Math.random() * c.length)]
  const upper = 'ABCDEFGHJKLMNPQRSTUVWXYZ'
  const lower = 'abcdefghijkmnpqrstuvwxyz'
  const nums = '23456789'
  const syms = '!@#$%*?'
  let pw = pick(upper) + pick(lower) + pick(nums) + pick(syms)
  for (let i = 0; i < 8; i++) pw += pick(upper + lower + nums + syms)
  return pw.split('').sort(() => Math.random() - 0.5).join('')
}

const form = reactive({
  name: props.staff?.name || '',
  email: props.staff?.email || '',
  phone: props.staff?.phone || '',
  permissions: [...(props.staff?.permissions || [])],
  status: props.staff?.status || 'active'
})
const password = ref(editing.value ? '' : 'Routeline@123')
const showPassword = ref(false)
const copied = ref(false)
const sendInvite = ref(true)
const busy = ref(false)
const error = ref(null)
const local = reactive({})

const fe = (name) => local[name] || (error.value instanceof ApiError ? error.value.fieldError(name) : null) || ''
const cls = (name) => [fieldClass, fe(name) ? fieldErrorClass : '']

function validate() {
  Object.keys(local).forEach((k) => delete local[k])
  if (!form.name.trim()) local.name = 'Enter the full name.'
  if (!form.email.trim()) local.email = 'Enter an email address.'
  if (!form.phone.trim()) local.phone = 'Enter a phone number.'
  if (form.permissions.length === 0) local.permissions = 'Choose at least one role.'
  if (!editing.value && password.value.length < 8) local.password = 'Password must be at least 8 characters.'
  return Object.keys(local).length === 0
}

async function copyPassword() {
  try {
    await navigator.clipboard.writeText(password.value)
    copied.value = true
    setTimeout(() => (copied.value = false), 2000)
  } catch {
    /* clipboard unavailable */
  }
}

async function submit() {
  error.value = null
  if (!validate()) return
  busy.value = true
  try {
    const base = { name: form.name.trim(), email: form.email.trim(), phone: form.phone.trim(), permissions: form.permissions }
    const saved = editing.value
      ? await updateStaff(props.staff.id, { ...base, status: form.status })
      : await createStaff({ ...base, password: password.value, password_confirmation: password.value })
    toast(editing.value ? `${base.name} updated` : `${base.name} has been added`)
    emit('saved', saved)
  } catch (e) {
    error.value = e
  } finally {
    busy.value = false
  }
}
</script>

<template>
  <SlideOver
    :title="editing ? 'Edit staff member' : 'Add a new staff member'"
    :subtitle="editing ? staff.email : 'They can sign in as soon as you share their credentials.'"
    @close="emit('close')"
  >
    <form id="staff-form" class="px-6 py-6 space-y-7" @submit.prevent="submit">
      <ErrorNotice v-if="error && !(error.status === 422 && error.errors)" :error="error" />

      <section>
        <div class="flex items-start gap-2.5 mb-3">
          <div class="w-5 h-5 rounded-full bg-[#0C0A09] text-white text-[10px] font-bold flex items-center justify-center flex-shrink-0 mt-0.5">1</div>
          <div>
            <h3 class="text-sm font-bold text-[#0C0A09]">Personal information</h3>
            <p class="text-[11px] text-[#57534E] mt-0.5">Who is this staff member?</p>
          </div>
        </div>
        <div class="space-y-3">
          <Field label="Full name" required :error="fe('name')">
            <div class="relative">
              <User class="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#A8A29E]" />
              <input v-model="form.name" type="text" placeholder="e.g. Adebayo Ogundimu" :class="[cls('name'), 'pl-9']" />
            </div>
          </Field>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Field label="Email" required :error="fe('email')">
              <div class="relative">
                <Mail class="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#A8A29E]" />
                <input v-model="form.email" type="email" placeholder="name@company.com" :class="[cls('email'), 'pl-9']" />
              </div>
            </Field>
            <Field label="Phone number" required :error="fe('phone')">
              <div class="relative">
                <Phone class="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#A8A29E]" />
                <input v-model="form.phone" type="tel" placeholder="+234 800 000 0000" :class="[cls('phone'), 'pl-9']" />
              </div>
            </Field>
          </div>
          <Field v-if="editing" label="Status" :error="fe('status')">
            <select v-model="form.status" :class="cls('status')">
              <option value="active">Active</option>
              <option value="suspended">Suspended</option>
            </select>
          </Field>
        </div>
      </section>

      <section>
        <div class="flex items-start gap-2.5 mb-3">
          <div class="w-5 h-5 rounded-full bg-[#0C0A09] text-white text-[10px] font-bold flex items-center justify-center flex-shrink-0 mt-0.5">2</div>
          <div>
            <h3 class="text-sm font-bold text-[#0C0A09]">Role &amp; permissions</h3>
            <p class="text-[11px] text-[#57534E] mt-0.5">Pick one or more roles. Access is granted from the permission slugs.</p>
          </div>
        </div>
        <RolePicker v-model="form.permissions" />
        <p v-if="fe('permissions')" class="text-[11px] text-[#DC2626] mt-1.5">{{ fe('permissions') }}</p>
      </section>

      <section v-if="!editing">
        <div class="flex items-start gap-2.5 mb-3">
          <div class="w-5 h-5 rounded-full bg-[#0C0A09] text-white text-[10px] font-bold flex items-center justify-center flex-shrink-0 mt-0.5">3</div>
          <div>
            <h3 class="text-sm font-bold text-[#0C0A09]">Sign-in credentials</h3>
            <p class="text-[11px] text-[#57534E] mt-0.5">A temporary password your staff will use for first sign-in.</p>
          </div>
        </div>
        <Field label="Temporary password" required :error="fe('password') || fe('password_confirmation')">
          <div class="flex gap-2">
            <div class="relative flex-1">
              <input v-model="password" :type="showPassword ? 'text' : 'password'" :class="[cls('password'), 'pr-20 font-mono']" autocomplete="new-password" />
              <div class="absolute right-2 top-1/2 -translate-y-1/2 flex items-center gap-0.5">
                <button type="button" class="p-1 rounded hover:bg-[#F5F5F4] text-[#A8A29E] hover:text-[#0C0A09] transition-colors cursor-pointer" :aria-label="showPassword ? 'Hide' : 'Show'" @click="showPassword = !showPassword">
                  <EyeOff v-if="showPassword" class="w-3.5 h-3.5" />
                  <Eye v-else class="w-3.5 h-3.5" />
                </button>
                <button type="button" class="p-1 rounded hover:bg-[#F5F5F4] text-[#A8A29E] hover:text-[#0C0A09] transition-colors cursor-pointer" aria-label="Copy password" @click="copyPassword">
                  <Check v-if="copied" class="w-3.5 h-3.5 text-[#15803D]" />
                  <Copy v-else class="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
            <button type="button" class="px-3 rounded-lg bg-white border border-[#E7E5E4] text-[#0C0A09] hover:bg-[#FAFAF9] transition-colors flex items-center gap-1.5 text-xs font-semibold cursor-pointer" @click="(password = generatePassword()), (copied = false)">
              <RefreshCw class="w-3.5 h-3.5" />
              Generate
            </button>
          </div>
          <template #hint>Copy it now and share it securely: it is not shown again after you create the account.</template>
        </Field>

        <!-- Invite emails need an activation endpoint the API does not have yet. -->
        <label v-if="FEATURES.staffActivation" class="flex items-start gap-2.5 cursor-pointer mt-4 p-3 rounded-lg bg-[#FAFAF9] border border-[#E7E5E4]">
          <input v-model="sendInvite" type="checkbox" class="w-3.5 h-3.5 mt-0.5 rounded border-[#E7E5E4] bg-white text-[#15803D]" />
          <div class="min-w-0">
            <p class="text-xs font-semibold text-[#0C0A09]">Send invite email with sign-in instructions</p>
            <p class="text-[11px] text-[#57534E] mt-0.5 leading-snug">The staff member will receive their email and temporary password at {{ form.email || 'their email address' }}.</p>
          </div>
        </label>
      </section>
    </form>

    <template #footer>
      <span />
      <div class="flex items-center gap-2">
        <button type="button" :class="ghostButtonClass" @click="emit('close')">Cancel</button>
        <button type="submit" form="staff-form" :class="primaryButtonClass" :disabled="busy">
          <RefreshCw v-if="busy" class="w-3.5 h-3.5 animate-spin" />
          <Plus v-else-if="!editing" class="w-3.5 h-3.5" />
          {{ busy ? (editing ? 'Saving...' : 'Creating...') : editing ? 'Save changes' : 'Create staff' }}
        </button>
      </div>
    </template>
  </SlideOver>
</template>
