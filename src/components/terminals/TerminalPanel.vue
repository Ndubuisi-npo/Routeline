<script setup>
import { computed, reactive, ref } from 'vue'
import { RefreshCw, Plus } from '@lucide/vue'
import SlideOver from '../ui/SlideOver.vue'
import Field from '../ui/Field.vue'
import ErrorNotice from '../ui/ErrorNotice.vue'
import { createTerminal, updateTerminal } from '../../api/terminals'
import { ApiError } from '../../api/http'
import { useToast } from '../../stores/toast'
import { fieldClass, fieldErrorClass, primaryButtonClass, ghostButtonClass } from '../../utils/styles'

/** Create (no `terminal` prop) or edit a terminal. */
const props = defineProps({ terminal: { type: Object, default: null } })
const emit = defineEmits(['close', 'saved'])
const toast = useToast()
const editing = computed(() => Boolean(props.terminal))

const form = reactive({
  title: props.terminal?.title || '',
  code: props.terminal?.code || '',
  country: props.terminal?.country || 'NG',
  state: props.terminal?.state || '',
  city: props.terminal?.city || '',
  address: props.terminal?.address || '',
  status: props.terminal?.status || 'active'
})
const busy = ref(false)
const error = ref(null)
const local = reactive({})

const fe = (name) => local[name] || (error.value instanceof ApiError ? error.value.fieldError(name) : null) || ''
const cls = (name) => [fieldClass, fe(name) ? fieldErrorClass : '']

function validate() {
  Object.keys(local).forEach((k) => delete local[k])
  if (!form.title.trim()) local.title = 'Enter the terminal name.'
  if (!form.code.trim()) local.code = 'Enter a terminal code.'
  if (!form.country.trim()) local.country = 'Enter the country.'
  if (!form.state.trim()) local.state = 'Enter the state.'
  if (!form.city.trim()) local.city = 'Enter the city.'
  if (!form.address.trim()) local.address = 'Enter the street address.'
  return Object.keys(local).length === 0
}

async function submit() {
  error.value = null
  if (!validate()) return
  busy.value = true
  try {
    const payload = {
      title: form.title.trim(),
      code: form.code.trim().toUpperCase(),
      country: form.country.trim(),
      state: form.state.trim(),
      city: form.city.trim(),
      address: form.address.trim(),
      status: form.status
    }
    const saved = editing.value ? await updateTerminal(props.terminal.id, payload) : await createTerminal(payload)
    toast(editing.value ? `${payload.title} updated` : `${payload.title} added`)
    emit('saved', saved)
  } catch (e) {
    error.value = e
  } finally {
    busy.value = false
  }
}
</script>

<template>
  <SlideOver :title="editing ? 'Edit terminal' : 'Add a terminal'" :subtitle="editing ? terminal.code : 'A boarding point on your network.'" width="md" @close="emit('close')">
    <form id="terminal-form" class="px-6 py-6 space-y-4" @submit.prevent="submit">
      <ErrorNotice v-if="error && !(error.status === 422 && error.errors)" :error="error" />
      <Field label="Terminal name" required :error="fe('title')">
        <input v-model="form.title" type="text" placeholder="e.g. Lagos Main Terminal" :class="cls('title')" />
      </Field>
      <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <Field label="Code" required :error="fe('code')">
          <input v-model="form.code" type="text" placeholder="LOS-001" :class="[cls('code'), 'font-mono uppercase']" />
        </Field>
        <Field label="Status" :error="fe('status')">
          <select v-model="form.status" :class="cls('status')">
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
          </select>
        </Field>
      </div>
      <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <Field label="Country" required :error="fe('country')">
          <input v-model="form.country" type="text" placeholder="NG" :class="cls('country')" />
        </Field>
        <Field label="State" required :error="fe('state')">
          <input v-model="form.state" type="text" placeholder="Lagos" :class="cls('state')" />
        </Field>
        <Field label="City" required :error="fe('city')">
          <input v-model="form.city" type="text" placeholder="Ikeja" :class="cls('city')" />
        </Field>
      </div>
      <Field label="Address" required :error="fe('address')">
        <input v-model="form.address" type="text" placeholder="12 Airport Road" :class="cls('address')" />
      </Field>
    </form>
    <template #footer>
      <span />
      <div class="flex items-center gap-2">
        <button type="button" :class="ghostButtonClass" @click="emit('close')">Cancel</button>
        <button type="submit" form="terminal-form" :class="primaryButtonClass" :disabled="busy">
          <RefreshCw v-if="busy" class="w-3.5 h-3.5 animate-spin" />
          <Plus v-else-if="!editing" class="w-3.5 h-3.5" />
          {{ busy ? 'Saving...' : editing ? 'Save changes' : 'Add terminal' }}
        </button>
      </div>
    </template>
  </SlideOver>
</template>
