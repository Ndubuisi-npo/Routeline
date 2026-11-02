<script setup>
// Departure detail. Status moves, reschedule / vehicle swap, cancel and delete all go through PUT/DELETE /api/trips/{id}.
// base_fare is only sent when the operator edits the fare field to a different value.
// GAPS: there is no API to read which driver is assigned to a trip (assignments hang off a driver),
// so driver assignment stays on the Drivers page. Cancelling a trip is a status change; the API
// decides what happens to existing bookings, so the dialog copy does not promise refunds.
import { computed, onMounted, ref } from 'vue'
import { ArrowRight } from '@lucide/vue'
import { useSessionStore } from '../../stores/session'
import { useToast } from '../../stores/toast'
import { updateTrip, updateTripStatus, deleteTrip, getManifest } from '../../api/trips'
import { listBookings } from '../../api/bookings'
import { listAllVehicles } from '../../api/vehicles'
import { roadReadiness } from '../../lib/fleet'
import { routeLabel } from '../../utils/bookings'
import { describeError } from '../../utils/reasons'
import { formatMoney, toMoney } from '../../utils/money'
import { formatDateTime, toApiDateTime, toLocalInput } from '../../utils/datetime'
import { fieldClass, ghostButtonClass, primaryButtonClass } from '../../utils/styles'
import SlideOver from '../ui/SlideOver.vue'
import ConfirmDialog from '../ui/ConfirmDialog.vue'
import Field from '../ui/Field.vue'
import ErrorNotice from '../ui/ErrorNotice.vue'
import Spinner from '../ui/Spinner.vue'
import TripStatusPill from '../booking/TripStatusPill.vue'
import LoadBar from '../booking/LoadBar.vue'

const props = defineProps({ trip: { type: Object, required: true } })
const emit = defineEmits(['close', 'changed', 'deleted'])

const session = useSessionStore()
const toast = useToast()

const NEXT = {
  scheduled: { to: 'boarding', label: 'Open boarding' },
  boarding: { to: 'departed', label: 'Mark departed' },
  departed: { to: 'arrived', label: 'Mark arrived' }
}

const vehicles = ref([])
const bookingSummary = ref(null)
const checkedIn = ref(null)
const editing = ref(false)
const form = ref({ vehicle_id: '', departure: '', arrival: '', fare: '' })
const error = ref(null)
const actionError = ref(null)
const saving = ref(false)
const confirm = ref(null)

const manage = computed(() => session.can('trips.manage'))
const closed = computed(() => props.trip.status === 'cancelled' || props.trip.status === 'arrived')
const next = computed(() => NEXT[props.trip.status])
const live = computed(() => (bookingSummary.value ? bookingSummary.value.by_status.pending + bookingSummary.value.by_status.confirmed : 0))
const hasBookings = computed(() => (bookingSummary.value ? bookingSummary.value.total > 0 : props.trip.seats_booked > 0))
const vehicleLabel = computed(() => {
  const v = props.trip.vehicle
  return v ? `${v.registration_number} · ${v.make} ${v.model}`.trim() : '—'
})

async function loadExtras() {
  try {
    const res = await listBookings({ trip_id: props.trip.id })
    bookingSummary.value = res.summary
  } catch (e) {
    /* counts are decoration; the panel still works without them */
  }
  try {
    checkedIn.value = (await getManifest(props.trip.id)).summary.checked_in
  } catch (e) {
    /* the manifest may be forbidden for this role */
  }
}
onMounted(loadExtras)

async function startEdit() {
  form.value = {
    vehicle_id: props.trip.vehicle_id,
    departure: toLocalInput(props.trip.departure_at),
    arrival: toLocalInput(props.trip.arrival_estimate_at),
    fare: props.trip.base_fare
  }
  error.value = null
  editing.value = true
  if (vehicles.value.length === 0) {
    try {
      vehicles.value = await listAllVehicles()
    } catch (e) {
      error.value = e
    }
  }
}

const vehicleOptions = computed(() =>
  vehicles.value
    .filter((v) => v.status !== 'retired')
    .map((v) => ({ v, ready: roadReadiness(v, new Date(form.value.departure || Date.now())) }))
)
const info = computed(() => (error.value ? describeError(error.value) : null))

async function saveEdit() {
  if (saving.value) return
  saving.value = true
  error.value = null
  try {
    const payload = {
      route_id: props.trip.route_id || props.trip.route?.id,
      vehicle_id: form.value.vehicle_id,
      departure_at: toApiDateTime(form.value.departure),
      arrival_estimate_at: toApiDateTime(form.value.arrival)
    }
    // Only reprice when the operator changed the fare on purpose.
    if (form.value.fare !== '' && toMoney(form.value.fare) !== toMoney(props.trip.base_fare)) payload.base_fare = toMoney(form.value.fare)
    const updated = await updateTrip(props.trip.id, payload)
    editing.value = false
    toast(`${props.trip.trip_code} updated`)
    emit('changed', updated)
  } catch (e) {
    error.value = e
  } finally {
    saving.value = false
  }
}

async function setStatus(status, message) {
  saving.value = true
  actionError.value = null
  try {
    const updated = await updateTripStatus(props.trip, status)
    toast(message)
    emit('changed', updated)
  } catch (e) {
    actionError.value = e
  } finally {
    saving.value = false
    confirm.value = null
  }
}

async function remove() {
  saving.value = true
  try {
    await deleteTrip(props.trip.id)
    toast(`${props.trip.trip_code} deleted`)
    emit('deleted')
  } catch (e) {
    confirm.value = null
    actionError.value = e
    toast(describeError(e).message, 'error')
  } finally {
    saving.value = false
  }
}
</script>

<template>
  <SlideOver :title="trip.route ? routeLabel(trip.route) : trip.trip_code" @close="emit('close')">
    <template #subtitle><span class="font-mono">{{ trip.trip_code }}</span></template>

    <div class="p-6 space-y-8">
      <ErrorNotice v-if="actionError" :error="actionError" />

      <section class="flex items-start justify-between gap-4">
        <div>
          <p class="text-2xl font-bold text-[#0C0A09] tracking-tight">{{ formatDateTime(trip.departure_at) }}</p>
          <p class="text-xs text-[#57534E] mt-1">Arrives about {{ formatDateTime(trip.arrival_estimate_at) }}</p>
        </div>
        <TripStatusPill :status="trip.status" />
      </section>

      <section>
        <div class="flex items-baseline justify-between mb-2">
          <h3 class="text-sm font-bold text-[#0C0A09]">Seats</h3>
          <span class="text-xs text-[#57534E]">{{ trip.seats_available }} available</span>
        </div>
        <LoadBar :booked="trip.seats_booked" :total="trip.seats_total" wide />
        <dl class="grid grid-cols-3 gap-4 mt-4">
          <div>
            <dt class="text-[11px] text-[#57534E]">Sold or held</dt>
            <dd class="text-lg font-bold text-[#0C0A09] tabular-nums">{{ trip.seats_booked }}</dd>
          </div>
          <div>
            <dt class="text-[11px] text-[#57534E]">Live bookings</dt>
            <dd class="text-lg font-bold text-[#0C0A09] tabular-nums">{{ bookingSummary ? live : '—' }}</dd>
          </div>
          <div>
            <dt class="text-[11px] text-[#57534E]">Boarded</dt>
            <dd class="text-lg font-bold text-[#0C0A09] tabular-nums">{{ checkedIn ?? '—' }}</dd>
          </div>
        </dl>
      </section>

      <section>
        <div class="flex items-center justify-between mb-2">
          <h3 class="text-sm font-bold text-[#0C0A09]">Trip details</h3>
          <button v-if="manage && !closed && !editing" class="text-xs font-semibold text-[#15803D] hover:text-[#166534] cursor-pointer" @click="startEdit">
            Reschedule or swap vehicle
          </button>
        </div>
        <div v-if="editing" class="border border-[#E7E5E4] rounded-lg p-4 bg-[#FAFAF9] space-y-4">
          <ErrorNotice v-if="error" :error="error" />
          <Field label="Vehicle" :error="info?.field === 'vehicle_id' ? info.message : ''">
            <select v-model="form.vehicle_id" :class="fieldClass">
              <option v-if="!vehicleOptions.some((o) => o.v.id === form.vehicle_id)" :value="form.vehicle_id">{{ vehicleLabel }}</option>
              <option v-for="{ v, ready } in vehicleOptions" :key="v.id" :value="v.id" :disabled="!ready.ok && v.id !== trip.vehicle_id">
                {{ v.registration_number }} · {{ v.capacity }} seats{{ ready.ok ? '' : ' — not road ready' }}
              </option>
            </select>
          </Field>
          <div class="grid grid-cols-2 gap-3">
            <Field label="Departure"><input v-model="form.departure" type="datetime-local" :class="fieldClass" /></Field>
            <Field label="Arrival"><input v-model="form.arrival" type="datetime-local" :class="fieldClass" /></Field>
          </div>
          <Field label="Standard fare" :hint="hasBookings ? 'Changing this reprices the fare snapshot. Leave it alone to keep sold seats as they are.' : 'Only sent if you change it.'">
            <input v-model="form.fare" inputmode="decimal" :class="fieldClass" />
          </Field>
          <div class="flex justify-end gap-2">
            <button :class="ghostButtonClass" @click="editing = false">Discard</button>
            <button :class="primaryButtonClass" :disabled="saving" @click="saveEdit">
              <Spinner v-if="saving" class="w-4 h-4" />
              Save changes
            </button>
          </div>
        </div>
        <dl v-else class="divide-y divide-[#F5F5F4] border-y border-[#F5F5F4]">
          <div v-for="[label, value] in [['Vehicle', vehicleLabel], ['Standard fare', formatMoney(trip.base_fare, trip.currency)], ['Bookings close', formatDateTime(trip.booking_closes_at)], ['Accepting bookings', trip.accepts_bookings ? 'Yes' : 'No']]" :key="label" class="flex justify-between gap-4 py-2.5">
            <dt class="text-xs text-[#57534E]">{{ label }}</dt>
            <dd class="text-sm text-[#0C0A09] text-right">{{ value }}</dd>
          </div>
        </dl>
      </section>
    </div>

    <template v-if="manage && !closed" #footer>
      <div class="flex gap-1">
        <button :class="[ghostButtonClass, 'text-[#DC2626] hover:bg-[#FEF2F2]']" @click="confirm = 'cancel'">Cancel trip</button>
        <button v-if="!hasBookings" :class="ghostButtonClass" @click="confirm = 'delete'">Delete</button>
      </div>
      <button v-if="next" :class="primaryButtonClass" :disabled="saving" @click="setStatus(next.to, `${trip.trip_code} is now ${next.to}`)">
        {{ next.label }}
        <ArrowRight class="w-4 h-4" />
      </button>
    </template>
  </SlideOver>

  <ConfirmDialog
    v-if="confirm === 'cancel'"
    tone="danger"
    :title="`Cancel ${trip.trip_code}?`"
    confirm-label="Cancel trip"
    :busy="saving"
    @cancel="confirm = null"
    @confirm="setStatus('cancelled', `${trip.trip_code} cancelled`)"
  >
    {{ live > 0 ? `${live} live booking${live === 1 ? '' : 's'} exist on this departure.` : 'The departure will be taken off sale.' }}
    Bookings are preserved; handle refunds from the Bookings tab.
  </ConfirmDialog>
  <ConfirmDialog
    v-if="confirm === 'delete'"
    tone="danger"
    :title="`Delete ${trip.trip_code}?`"
    confirm-label="Delete departure"
    :busy="saving"
    @cancel="confirm = null"
    @confirm="remove"
  >
    This departure has no sold seats, so it can be removed entirely. The API refuses if seats have been sold.
  </ConfirmDialog>
</template>
