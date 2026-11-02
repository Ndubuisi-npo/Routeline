<script setup>
// Publish a departure. base_fare is only sent when the operator typed one (otherwise the API
// snapshots the route's standard fare). GAP: the "no standard fare in effect" warning relies on the
// route's embedded prices; if the API omits them the hint is simply hidden.
import { computed, onMounted, ref } from 'vue'
import { publishTrip } from '../../api/trips'
import { listAllRoutes } from '../../api/routes'
import { listAllVehicles } from '../../api/vehicles'
import { currentFare, routeLabel } from '../../lib/routes'
import { roadReadiness } from '../../lib/fleet'
import { describeError } from '../../utils/reasons'
import { formatMoney, toMoney } from '../../utils/money'
import { addMinutes, formatDuration, localInputToIso, toApiDateTime, toLocalInput } from '../../utils/datetime'
import { useToast } from '../../stores/toast'
import { fieldClass, fieldErrorClass, ghostButtonClass, primaryButtonClass } from '../../utils/styles'
import SlideOver from '../ui/SlideOver.vue'
import Field from '../ui/Field.vue'
import ErrorNotice from '../ui/ErrorNotice.vue'
import Spinner from '../ui/Spinner.vue'

const emit = defineEmits(['close', 'published'])
const toast = useToast()

const CLOSE_OPTIONS = [
  { value: 15, label: '15 minutes before' },
  { value: 30, label: '30 minutes before' },
  { value: 60, label: '1 hour before' },
  { value: 120, label: '2 hours before' }
]

const routes = ref([])
const vehicles = ref([])
const loadError = ref(null)
const routeId = ref('')
const vehicleId = ref('')
const departure = ref('')
const arrival = ref('')
const fare = ref('')
const closesBefore = ref(30)
const status = ref('scheduled')
const error = ref(null)
const saving = ref(false)

onMounted(async () => {
  try {
    ;[routes.value, vehicles.value] = await Promise.all([listAllRoutes(), listAllVehicles()])
  } catch (e) {
    loadError.value = e
  }
})

const sellable = computed(() => routes.value.filter((r) => r.status !== 'suspended'))
const route = computed(() => routes.value.find((r) => r.id === routeId.value))
const on = computed(() => (departure.value ? new Date(departure.value) : new Date()))
const listedFare = computed(() => (route.value ? currentFare(route.value, 'standard', on.value) : undefined))
const vehicleOptions = computed(() =>
  vehicles.value.filter((v) => v.status !== 'retired').map((v) => ({ v, ready: roadReadiness(v, on.value) }))
)
const selected = computed(() => vehicleOptions.value.find((o) => o.v.id === vehicleId.value))

function syncArrival() {
  if (route.value && departure.value) {
    arrival.value = toLocalInput(addMinutes(localInputToIso(departure.value), route.value.estimated_duration_minutes))
  }
}

const arrivalBeforeDeparture = computed(() => departure.value && arrival.value && new Date(arrival.value) <= new Date(departure.value))
const inPast = computed(() => departure.value && new Date(departure.value) < new Date())
const fareInvalid = computed(() => fare.value !== '' && (Number.isNaN(Number(fare.value)) || Number(fare.value) <= 0))
const canSubmit = computed(
  () => route.value && vehicleId.value && departure.value && arrival.value && !arrivalBeforeDeparture.value && !inPast.value && !fareInvalid.value
)
const info = computed(() => (error.value ? describeError(error.value) : null))

async function submit() {
  if (!canSubmit.value || saving.value) return
  saving.value = true
  error.value = null
  try {
    const dep = new Date(departure.value)
    const payload = {
      route_id: routeId.value,
      vehicle_id: vehicleId.value,
      departure_at: toApiDateTime(departure.value),
      arrival_estimate_at: toApiDateTime(arrival.value),
      currency: listedFare.value?.currency || 'NGN',
      booking_closes_at: toApiDateTime(new Date(dep.getTime() - closesBefore.value * 60000)),
      status: status.value
    }
    // Omit base_fare to let the API snapshot the route's standard fare.
    if (fare.value !== '') payload.base_fare = toMoney(fare.value)
    const trip = await publishTrip(payload)
    toast(`${trip?.trip_code || 'Departure'} published and open for booking`)
    emit('published', trip)
  } catch (e) {
    error.value = e
  } finally {
    saving.value = false
  }
}
</script>

<template>
  <SlideOver title="Publish departure" subtitle="Puts a trip on sale at the counter, with agents and online." @close="emit('close')">
    <form id="publish-trip" class="p-6 space-y-5" @submit.prevent="submit">
      <ErrorNotice v-if="loadError" :error="loadError" />
      <ErrorNotice v-if="error" :error="error" />

      <Field label="Route" required>
        <select v-model="routeId" :class="fieldClass" @change="syncArrival">
          <option value="">Select a route</option>
          <option v-for="r in sellable" :key="r.id" :value="r.id">{{ routeLabel(r) }} · {{ formatDuration(r.estimated_duration_minutes) }}</option>
        </select>
      </Field>

      <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Field label="Departure" required :error="inPast ? 'Departure is in the past.' : ''">
          <input v-model="departure" type="datetime-local" :class="[fieldClass, inPast ? fieldErrorClass : '']" @change="syncArrival" />
        </Field>
        <Field
          label="Estimated arrival"
          required
          :hint="route ? `From the route's ${formatDuration(route.estimated_duration_minutes)} estimate` : ''"
          :error="arrivalBeforeDeparture ? 'Arrival must be after departure.' : ''"
        >
          <input v-model="arrival" type="datetime-local" :class="[fieldClass, arrivalBeforeDeparture ? fieldErrorClass : '']" />
        </Field>
      </div>

      <Field
        label="Vehicle"
        required
        :error="info?.field === 'vehicle_id' ? info.message : selected && !selected.ready.ok ? selected.ready.message : ''"
        :hint="selected?.ready.ok ? `${selected.v.capacity} seats · seat map comes from this vehicle` : ''"
      >
        <select v-model="vehicleId" :class="fieldClass" @change="error = null">
          <option value="">Select a vehicle</option>
          <option v-for="{ v, ready } in vehicleOptions" :key="v.id" :value="v.id" :disabled="!ready.ok">
            {{ v.registration_number }} · {{ v.make }} {{ v.model }} · {{ v.capacity }} seats{{ ready.ok ? '' : ' — not road ready' }}
          </option>
        </select>
      </Field>

      <Field
        label="Standard fare (₦)"
        :error="fareInvalid ? 'Enter an amount above zero.' : ''"
        :hint="listedFare ? `Leave blank to use the route fare of ${formatMoney(listedFare.price)}. It is snapshotted on publish.` : route ? 'Leave blank to use the route\'s standard fare. The API rejects the trip if the route has none.' : ''"
      >
        <input
          :value="fare"
          inputmode="decimal"
          :placeholder="listedFare ? listedFare.price : '0.00'"
          :class="fieldClass"
          @input="fare = $event.target.value.replace(/[^\d.]/g, '')"
        />
      </Field>

      <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Field label="Bookings close">
          <select v-model.number="closesBefore" :class="fieldClass">
            <option v-for="o in CLOSE_OPTIONS" :key="o.value" :value="o.value">{{ o.label }}</option>
          </select>
        </Field>
        <Field label="Initial status">
          <select v-model="status" :class="fieldClass">
            <option value="scheduled">Scheduled</option>
            <option value="boarding">Boarding</option>
          </select>
        </Field>
      </div>
    </form>
    <template #footer>
      <button type="button" :class="ghostButtonClass" @click="emit('close')">Cancel</button>
      <button form="publish-trip" type="submit" :disabled="!canSubmit || saving" :class="primaryButtonClass">
        <Spinner v-if="saving" class="w-4 h-4" />
        Publish
      </button>
    </template>
  </SlideOver>
</template>
