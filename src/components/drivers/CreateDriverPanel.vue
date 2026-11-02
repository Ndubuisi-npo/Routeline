<script setup>
// Creates a driver profile for an existing staff member (POST /api/drivers) or edits one (PUT).
import { computed, onMounted, ref } from 'vue'
import SlideOver from '../ui/SlideOver.vue'
import Field from '../ui/Field.vue'
import ErrorNotice from '../ui/ErrorNotice.vue'
import Spinner from '../ui/Spinner.vue'
import { createDriver, updateDriver, listAllDrivers } from '../../api/drivers'
import { listAllStaff } from '../../api/staff'
import { DRIVER_STATUSES, hasDriverPermission, validateLicenceDates } from '../../lib/drivers'
import { LICENCE_CLASSES } from '../../lib/licence'
import { fieldClass, fieldErrorClass, ghostButtonClass, accentButtonClass } from '../../utils/styles'

const props = defineProps({ driver: { type: Object, default: null } })
const emit = defineEmits(['close', 'saved'])
const editing = computed(() => Boolean(props.driver))

const d = props.driver
const form = ref({
  user_id: d?.user?.id || '',
  licence_number: d?.licence_number || '',
  licence_class: d?.licence_class || 'd',
  licence_issuing_authority: d?.licence_issuing_authority || '',
  licence_issued_at: String(d?.licence_issued_at || '').slice(0, 10),
  licence_expiry_date: String(d?.licence_expiry_date || '').slice(0, 10),
  status: d?.status || 'active',
  notes: d?.notes || ''
})
const candidates = ref([])
const loadingStaff = ref(!props.driver)
const saving = ref(false)
const error = ref(null)
const touched = ref(false)

// Only staff with the `driver` permission and no profile yet can be picked.
onMounted(async () => {
  if (editing.value) return
  try {
    const [staff, drivers] = await Promise.all([listAllStaff(), listAllDrivers()])
    const taken = new Set(drivers.map((x) => x.user?.id))
    candidates.value = staff.filter((u) => hasDriverPermission(u) && !taken.has(u.id))
  } catch (e) {
    error.value = e
  } finally {
    loadingStaff.value = false
  }
})

const dateErrors = computed(() => validateLicenceDates(form.value.licence_issued_at, form.value.licence_expiry_date))
const fe = (f) => error.value?.fieldError?.(f) || ''
const valid = computed(
  () => (editing.value || form.value.user_id) && form.value.licence_number.trim() && form.value.licence_issuing_authority.trim() && !dateErrors.value.issued && !dateErrors.value.expiry
)

async function submit() {
  touched.value = true
  if (!valid.value) return
  saving.value = true
  error.value = null
  try {
    const f = form.value
    const payload = {
      licence_number: f.licence_number.trim(),
      licence_class: f.licence_class,
      licence_issuing_authority: f.licence_issuing_authority.trim(),
      licence_issued_at: f.licence_issued_at,
      licence_expiry_date: f.licence_expiry_date,
      status: f.status,
      notes: f.notes.trim() || null
    }
    const saved = editing.value ? await updateDriver(props.driver.id, payload) : await createDriver({ user_id: f.user_id, ...payload })
    emit('saved', saved)
  } catch (e) {
    error.value = e
  } finally {
    saving.value = false
  }
}
</script>

<template>
  <SlideOver width="md" :title="editing ? 'Edit driver' : 'Create driver'" :subtitle="editing ? driver.user.name : 'Add a driver profile to an existing staff member'" @close="emit('close')">
    <form id="driver-form" class="px-6 py-6 space-y-4" @submit.prevent="submit">
      <ErrorNotice v-if="error" :error="error" />

      <Field v-if="!editing" label="Staff member" required :error="fe('user_id') || (touched && !form.user_id ? 'Choose a staff member.' : '')" hint="Only staff with the Driver permission and no profile yet are listed.">
        <div v-if="loadingStaff" class="flex items-center gap-2 text-xs text-[#57534E] py-2"><Spinner class="w-4 h-4" />Loading staff...</div>
        <select v-else v-model="form.user_id" :class="fieldClass">
          <option value="" disabled>{{ candidates.length ? 'Select staff member' : 'No eligible staff — add the Driver permission to a staff account first' }}</option>
          <option v-for="u in candidates" :key="u.id" :value="u.id">{{ u.name }} · {{ u.email }}</option>
        </select>
      </Field>

      <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Field label="Licence number" required :error="fe('licence_number')"><input v-model="form.licence_number" :class="[fieldClass, 'font-mono']" placeholder="LAG-12345678" /></Field>
        <Field label="Licence class" required :error="fe('licence_class')">
          <select v-model="form.licence_class" :class="fieldClass"><option v-for="c in LICENCE_CLASSES" :key="c.id" :value="c.id">{{ c.label }} — {{ c.description }}</option></select>
        </Field>
      </div>
      <Field label="Issuing authority" required :error="fe('licence_issuing_authority')"><input v-model="form.licence_issuing_authority" :class="fieldClass" placeholder="FRSC" /></Field>
      <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Field label="Issued on" required :error="fe('licence_issued_at') || (touched ? dateErrors.issued : '')"><input v-model="form.licence_issued_at" type="date" :class="[fieldClass, touched && dateErrors.issued ? fieldErrorClass : '']" /></Field>
        <Field label="Expires on" required :error="fe('licence_expiry_date') || (touched ? dateErrors.expiry : '')"><input v-model="form.licence_expiry_date" type="date" :class="[fieldClass, touched && dateErrors.expiry ? fieldErrorClass : '']" /></Field>
      </div>
      <Field label="Status" :error="fe('status')">
        <select v-model="form.status" :class="fieldClass"><option v-for="s in DRIVER_STATUSES" :key="s.id" :value="s.id">{{ s.label }}</option></select>
      </Field>
      <Field label="Notes"><textarea v-model="form.notes" rows="3" :class="[fieldClass, 'resize-none']" placeholder="Optional" /></Field>
    </form>
    <template #footer>
      <button type="button" :class="ghostButtonClass" @click="emit('close')">Cancel</button>
      <button type="submit" form="driver-form" :class="accentButtonClass" :disabled="saving"><Spinner v-if="saving" class="w-3.5 h-3.5" />{{ saving ? 'Saving...' : editing ? 'Save changes' : 'Create driver' }}</button>
    </template>
  </SlideOver>
</template>
