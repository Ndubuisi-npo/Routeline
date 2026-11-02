<script setup>
// Assigns a driver to a vehicle + route + time window. Runs the three server checks locally first
// (licence valid, vehicle compatible, no overlap); the API still has the final say and its 422 reason is shown.
import { computed, onMounted, ref, watch } from 'vue'
import { CheckCircle2, CircleDashed, XCircle } from '@lucide/vue'
import SlideOver from '../ui/SlideOver.vue'
import Field from '../ui/Field.vue'
import ErrorNotice from '../ui/ErrorNotice.vue'
import Spinner from '../ui/Spinner.vue'
import { createAssignment, updateAssignment, listAllDriverAssignments } from '../../api/drivers'
import { listAllVehicles } from '../../api/vehicles'
import { listAllRoutes } from '../../api/routes'
import { ASSIGNMENT_STATUSES, arrivalFromRoute, validateAssignment } from '../../lib/drivers'
import { toApiDateTime, toLocalInput } from '../../utils/datetime'
import { routeLabel } from '../../utils/bookings'
import { fieldClass, ghostButtonClass, accentButtonClass } from '../../utils/styles'

const props = defineProps({
  driver: { type: Object, required: true },
  /** Assignment being rescheduled, or null for a new one. */
  editing: { type: Object, default: null }
})
const emit = defineEmits(['close', 'saved'])

const e = props.editing
const form = ref({
  vehicle_id: e?.vehicle_id || '',
  route_id: e?.route_id || '',
  departure: toLocalInput(e?.scheduled_departure_at),
  arrival: toLocalInput(e?.scheduled_arrival_at),
  status: e?.status || 'scheduled',
  notes: e?.notes || ''
})
const vehicles = ref([])
const routes = ref([])
const existing = ref([])
const loading = ref(true)
const saving = ref(false)
const error = ref(null)
const arrivalTouched = ref(Boolean(e))

onMounted(async () => {
  try {
    const [v, r, a] = await Promise.all([listAllVehicles(), listAllRoutes({ status: 'active' }), listAllDriverAssignments(props.driver.id)])
    vehicles.value = v
    routes.value = r
    existing.value = a
  } catch (err) {
    error.value = err
  } finally {
    loading.value = false
  }
})

const vehicle = computed(() => vehicles.value.find((v) => v.id === form.value.vehicle_id) || null)
const route = computed(() => routes.value.find((r) => r.id === form.value.route_id) || null)

// Suggest an arrival from the route's estimated duration until the operator edits it.
watch([() => form.value.departure, route], () => {
  if (!arrivalTouched.value && form.value.departure && route.value) form.value.arrival = arrivalFromRoute(form.value.departure, route.value)
})

const result = computed(() =>
  validateAssignment({ driver: props.driver, vehicle: vehicle.value, departure: form.value.departure, arrival: form.value.arrival, existing: existing.value, ignoreAssignmentId: e?.id })
)
const ready = computed(() => form.value.vehicle_id && form.value.route_id && form.value.departure && form.value.arrival && !result.value.blocked)
const fe = (f) => error.value?.fieldError?.(f) || ''

async function submit() {
  if (!ready.value) return
  saving.value = true
  error.value = null
  try {
    const f = form.value
    const payload = {
      vehicle_id: f.vehicle_id,
      route_id: f.route_id,
      scheduled_departure_at: toApiDateTime(f.departure),
      scheduled_arrival_at: toApiDateTime(f.arrival),
      status: f.status,
      notes: f.notes.trim() || null
    }
    const saved = e ? await updateAssignment(props.driver.id, e.id, { ...payload, attendance_status: e.attendance_status }) : await createAssignment(props.driver.id, payload)
    emit('saved', saved, Boolean(e))
  } catch (err) {
    error.value = err
  } finally {
    saving.value = false
  }
}
</script>

<template>
  <SlideOver elevated width="md" :title="editing ? 'Reschedule assignment' : 'Assign trip'" :subtitle="driver.user.name" @close="emit('close')">
    <div v-if="loading" class="flex items-center justify-center py-16 text-[#A8A29E]"><Spinner class="w-5 h-5" /></div>
    <form v-else id="assign-form" class="px-6 py-6 space-y-4" @submit.prevent="submit">
      <ErrorNotice v-if="error" :error="error" />
      <Field label="Vehicle" required :error="fe('vehicle_id')">
        <select v-model="form.vehicle_id" :class="fieldClass">
          <option value="" disabled>Select vehicle</option>
          <option v-for="v in vehicles" :key="v.id" :value="v.id">{{ v.registration_number }} · {{ v.make }} {{ v.model }} ({{ v.capacity }} seats){{ v.status !== 'active' ? ` — ${v.status.replace('_', ' ')}` : '' }}</option>
        </select>
      </Field>
      <Field label="Route" required :error="fe('route_id')">
        <select v-model="form.route_id" :class="fieldClass">
          <option value="" disabled>Select route</option>
          <option v-for="r in routes" :key="r.id" :value="r.id">{{ routeLabel(r) }}</option>
        </select>
      </Field>
      <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Field label="Departure" required :error="fe('scheduled_departure_at')"><input v-model="form.departure" type="datetime-local" :class="fieldClass" /></Field>
        <Field label="Arrival" required :error="fe('scheduled_arrival_at')" hint="Suggested from the route; editable."><input v-model="form.arrival" type="datetime-local" :class="fieldClass" @input="arrivalTouched = true" /></Field>
      </div>
      <Field v-if="editing" label="Status">
        <select v-model="form.status" :class="fieldClass"><option v-for="s in ASSIGNMENT_STATUSES" :key="s.id" :value="s.id">{{ s.label }}</option></select>
      </Field>
      <Field label="Notes"><textarea v-model="form.notes" rows="2" :class="[fieldClass, 'resize-none']" placeholder="Optional" /></Field>

      <section class="border border-[#E7E5E4] rounded-lg divide-y divide-[#E7E5E4]">
        <div v-for="c in result.checks" :key="c.reason" class="flex items-start gap-2.5 px-3.5 py-2.5">
          <CheckCircle2 v-if="c.ok === true" class="w-4 h-4 text-[#15803D] mt-0.5 flex-shrink-0" />
          <XCircle v-else-if="c.ok === false" class="w-4 h-4 text-[#DC2626] mt-0.5 flex-shrink-0" />
          <CircleDashed v-else class="w-4 h-4 text-[#A8A29E] mt-0.5 flex-shrink-0" />
          <div class="min-w-0">
            <p class="text-xs font-semibold text-[#0C0A09]">{{ c.label }}</p>
            <p class="text-[11px] text-[#57534E]">{{ c.message }}</p>
          </div>
        </div>
      </section>
    </form>
    <template #footer>
      <button type="button" :class="ghostButtonClass" @click="emit('close')">Cancel</button>
      <button type="submit" form="assign-form" :class="accentButtonClass" :disabled="!ready || saving"><Spinner v-if="saving" class="w-3.5 h-3.5" />{{ saving ? 'Saving...' : editing ? 'Save changes' : 'Assign trip' }}</button>
    </template>
  </SlideOver>
</template>
