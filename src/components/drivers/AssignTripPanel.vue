<template>
  <Transition name="fade">
    <div class="fixed inset-0 z-[60] bg-black/40" @click="$emit('close')"></div>
  </Transition>

  <Transition name="slide-panel">
    <aside class="fixed bottom-0 right-0 top-0 z-[70] flex w-full max-w-[640px] flex-col bg-white shadow-[-18px_0_36px_rgba(0,0,0,0.16)]">
      <header class="flex items-start justify-between border-b border-[#e5e5e5] px-[30px] py-8">
        <div>
          <h2 class="text-[24px] font-bold leading-none tracking-[-0.03em]">{{ editing ? 'Reschedule assignment' : 'Assign a trip' }}</h2>
          <p class="mt-2 text-[16px] text-[#555]">{{ driver.user.name }} · {{ licenceLabel(driver.licence_class) }} · {{ driver.licence_number }}</p>
        </div>
        <button type="button" class="grid h-8 w-8 cursor-pointer place-items-center rounded hover:bg-[#f3f3f3]" @click="$emit('close')" aria-label="Close assign trip panel">
          <svg class="h-6 w-6 text-[#555]" viewBox="0 0 20 20" fill="none" aria-hidden="true">
            <path d="m5 5 10 10M15 5 5 15" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" />
          </svg>
        </button>
      </header>

      <div class="flex-1 overflow-y-auto px-[30px] py-8">
        <div class="space-y-6">
          <!-- Vehicle -->
          <label class="block space-y-2 text-[15px] font-bold">
            <span>Vehicle <span class="text-[#0b7f3a]">*</span></span>
            <select v-model="vehicleId" class="h-[47px] w-full appearance-none rounded-[9px] border border-[#dfdfdf] bg-white px-4 text-[17px] outline-none focus:border-[#111]">
              <option value="">Select a vehicle</option>
              <option v-for="v in vehicles" :key="v.id" :value="v.id">{{ v.registration_number }} · {{ v.make }} {{ v.model }} · {{ v.capacity }} seats · needs {{ String(v.required_licence_class || requiredClassForCapacity(v.capacity)).toUpperCase() }} or higher</option>
            </select>
          </label>

          <!-- Route -->
          <label class="block space-y-2 text-[15px] font-bold">
            <span>Route <span class="text-[#0b7f3a]">*</span></span>
            <select v-model="routeId" class="h-[47px] w-full appearance-none rounded-[9px] border border-[#dfdfdf] bg-white px-4 text-[17px] outline-none focus:border-[#111]" @change="handleRouteChange">
              <option value="">Select a route</option>
              <option v-for="r in routes" :key="r.id" :value="r.id">{{ routeLabel(r) }} · {{ r.distance_km }}km · {{ formatDuration(r.estimated_duration_minutes) }}</option>
            </select>
            <span v-if="route" class="block text-[13px] font-normal text-[#666]">
              {{ terminalTitle(route.origin_terminal) }} → {{ terminalTitle(route.destination_terminal) }} · {{ route.stopover_count }} stopover{{ route.stopover_count === 1 ? '' : 's' }} · arrival pre-filled from estimated duration
            </span>
          </label>

          <!-- Schedule -->
          <div class="grid grid-cols-2 gap-3">
            <label class="block space-y-2 text-[15px] font-bold">
              <span>Scheduled departure <span class="text-[#0b7f3a]">*</span></span>
              <input v-model="departure" type="datetime-local" class="h-[47px] w-full rounded-[9px] border border-[#dfdfdf] bg-white px-4 text-[16px] outline-none focus:border-[#111]" @change="handleDepartureChange" />
            </label>
            <label class="block space-y-2 text-[15px] font-bold">
              <span>Scheduled arrival <span class="text-[#0b7f3a]">*</span></span>
              <input v-model="arrival" type="datetime-local" class="h-[47px] w-full rounded-[9px] border border-[#dfdfdf] bg-white px-4 text-[16px] outline-none focus:border-[#111]" />
            </label>
          </div>
          <p v-if="!timesValid" class="-mt-3 text-[13px] font-semibold text-[#c81e1e]">Arrival must be after departure.</p>

          <!-- Status -->
          <div class="space-y-2">
            <p class="text-[15px] font-bold">Status</p>
            <div class="grid grid-cols-4 gap-1.5">
              <button
                v-for="s in ASSIGNMENT_STATUSES"
                :key="s.id"
                type="button"
                class="cursor-pointer rounded-[9px] border py-2 text-[12px] font-bold"
                :class="status === s.id ? 'border-black bg-black text-white' : 'border-[#dfdfdf] bg-white text-[#111] hover:border-[#888]'"
                @click="status = s.id">
                {{ s.label }}
              </button>
            </div>
          </div>

          <!-- Notes -->
          <label class="block space-y-2 text-[15px] font-bold">
            <span>Notes</span>
            <textarea v-model="notes" rows="2" class="w-full resize-none rounded-[9px] border border-[#dfdfdf] bg-white px-4 py-3 text-[16px] outline-none focus:border-[#111]" placeholder="Dispatch instructions or manifest detail"></textarea>
          </label>

          <!-- Pre-flight checks -->
          <section class="overflow-hidden rounded-[9px] border border-[#e0e0e0]">
            <div class="flex items-center gap-1.5 border-b border-[#e0e0e0] bg-[#fafafa] px-4 py-2.5">
              <svg class="h-4 w-4" viewBox="0 0 20 20" fill="none"><path d="M10 3 3 6.5v4c0 4 3 6.7 7 7.5 4-.8 7-3.5 7-7.5v-4L10 3Zm0 5.5v3.2" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" /><circle cx="10" cy="14.2" r=".2" fill="currentColor" /></svg>
              <p class="text-[13px] font-bold">Pre-flight checks</p>
            </div>
            <ul class="divide-y divide-[#e5e5e5]">
              <li v-for="c in validation.checks" :key="c.reason" class="flex items-start gap-2.5 px-4 py-3">
                <span class="mt-0.5 flex-shrink-0">
                  <svg v-if="c.ok === null" class="h-4 w-4 text-[#9b9b9b]" viewBox="0 0 20 20" fill="none"><circle cx="10" cy="10" r="7" stroke="currentColor" stroke-width="1.5" /><path d="M7 10h6" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" /></svg>
                  <svg v-else-if="c.ok" class="h-4 w-4 text-[#07843d]" viewBox="0 0 20 20" fill="none"><path d="m4 10 4 4 8-9" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" /></svg>
                  <svg v-else class="h-4 w-4 text-[#c81e1e]" viewBox="0 0 20 20" fill="none"><path d="M10 3 3 6.5v4c0 4 3 6.7 7 7.5 4-.8 7-3.5 7-7.5v-4L10 3Zm0 5.5v3.2" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" /><circle cx="10" cy="14.2" r=".2" fill="currentColor" /></svg>
                </span>
                <div class="min-w-0">
                  <p class="text-[13px] font-bold" :class="c.ok === false ? 'text-[#c81e1e]' : 'text-[#111]'">{{ c.label }}</p>
                  <p class="mt-0.5 text-[13px] leading-snug text-[#666]">{{ c.message }}</p>
                </div>
              </li>
            </ul>
            <div v-if="validation.reason" class="border-t border-[#f4b6b3] bg-[#fde2e1] px-4 py-2.5">
              <p class="text-[12px] font-bold text-[#c81e1e]">Blocked · {{ validation.reason }}</p>
              <p class="mt-0.5 text-[12px] text-[#c81e1e]">{{ validation.message }}</p>
            </div>
          </section>

          <p v-if="errorMessage" class="text-[13px] font-semibold text-[#c81e1e]">{{ errorMessage }}</p>
        </div>
      </div>

      <footer class="flex min-h-[76px] items-center justify-between gap-3 border-t border-[#e5e5e5] px-[30px] py-4">
        <p class="text-[13px] text-[#666]">
          {{ isLoadingExisting ? 'Loading the driver\'s calendar...' : validation.blocked && detailsComplete ? 'Resolve the blocked check to continue.' : detailsComplete ? 'All checks passed.' : 'Complete the trip details.' }}
        </p>
        <div class="flex items-center gap-3">
          <button type="button" class="h-[44px] rounded-[9px] border border-[#dfdfdf] bg-white px-5 text-[16px] font-bold hover:bg-[#f7f7f7]" @click="$emit('close')">Cancel</button>
          <button type="button" class="h-[44px] rounded-[9px] px-5 text-[16px] font-bold text-white" :class="canSave ? 'bg-black hover:bg-[#202020]' : 'cursor-not-allowed bg-[#9b9b9b]'" :disabled="!canSave" @click="submit">
            {{ isSaving ? 'Saving...' : editing ? 'Reschedule' : 'Assign trip' }}
          </button>
        </div>
      </footer>
    </aside>
  </Transition>
</template>

<script setup>
import { computed, onMounted, ref } from 'vue'
import { createAssignment, updateAssignment, listDriverAssignments } from '../../services/drivers'
import { ASSIGNMENT_STATUSES, validateAssignment, arrivalFromRoute, toLocalInput, transformAssignment } from '../../lib/drivers'
import { licenceLabel, requiredClassForCapacity } from '../../lib/licence'
import { routeLabel, formatDuration } from '../../lib/routes'

const props = defineProps({
  driver: { type: Object, required: true },
  vehicles: { type: Array, default: () => [] },
  routes: { type: Array, default: () => [] },
  editing: { type: Object, default: null }
})
const emit = defineEmits(['close', 'saved'])

const vehicleId = ref(props.editing?.vehicle?.id || props.editing?.vehicle_id || '')
const routeId = ref(props.editing?.route?.id || props.editing?.route_id || '')
const departure = ref(props.editing ? toLocalInput(props.editing.scheduled_departure_at) : '')
const arrival = ref(props.editing ? toLocalInput(props.editing.scheduled_arrival_at) : '')
const status = ref(props.editing?.status || 'scheduled')
const notes = ref(props.editing?.notes || '')
const isSaving = ref(false)
const errorMessage = ref('')

// The driver's full assignment list, fetched here (rather than passed down)
// so the schedule-overlap check always runs against every assignment, not
// just whatever page a parent happened to have loaded.
const existing = ref([])
const isLoadingExisting = ref(true)

onMounted(async () => {
  try {
    const res = await listDriverAssignments(props.driver.id)
    existing.value = (res?.data || []).map(transformAssignment)
  } catch (err) {
    console.error('Failed to load existing assignments', err)
  } finally {
    isLoadingExisting.value = false
  }
})

const vehicle = computed(() => props.vehicles.find((v) => v.id === vehicleId.value) || null)
const route = computed(() => (routeId.value ? props.routes.find((r) => r.id === routeId.value) : undefined))

function terminalTitle(t) {
  return t?.title || t?.name || t?.code || 'Unknown terminal'
}

function handleRouteChange() {
  if (departure.value) arrival.value = arrivalFromRoute(departure.value, route.value)
}

function handleDepartureChange() {
  if (route.value) arrival.value = arrivalFromRoute(departure.value, route.value)
}

const validation = computed(() =>
  validateAssignment({
    driver: props.driver,
    vehicle: vehicle.value,
    departure: departure.value,
    arrival: arrival.value,
    existing: existing.value,
    ignoreAssignmentId: props.editing?.id
  })
)

const detailsComplete = computed(() => Boolean(vehicleId.value && routeId.value && departure.value && arrival.value))
const timesValid = computed(() => !departure.value || !arrival.value || new Date(arrival.value) > new Date(departure.value))
const canSave = computed(() => detailsComplete.value && timesValid.value && !isLoadingExisting.value && !validation.value.blocked && !isSaving.value)

async function submit() {
  if (!canSave.value) return
  isSaving.value = true
  errorMessage.value = ''

  const payload = {
    vehicle_id: vehicleId.value,
    route_id: routeId.value,
    scheduled_departure_at: new Date(departure.value).toISOString(),
    scheduled_arrival_at: new Date(arrival.value).toISOString(),
    status: status.value,
    notes: notes.value.trim()
  }

  try {
    const res = props.editing
      ? await updateAssignment(props.driver.id, props.editing.id, payload)
      : await createAssignment(props.driver.id, payload)
    emit('saved', res)
  } catch (err) {
    errorMessage.value = err.message || 'Failed to save assignment'
  } finally {
    isSaving.value = false
  }
}
</script>

<style scoped>
.fade-enter-active,
.fade-leave-active {
  transition: opacity 180ms ease;
}
.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}
.slide-panel-enter-active,
.slide-panel-leave-active {
  transition: transform 260ms ease;
}
.slide-panel-enter-from,
.slide-panel-leave-to {
  transform: translateX(100%);
}
</style>
