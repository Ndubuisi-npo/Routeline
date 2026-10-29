<template>
  <Transition name="slide-panel">
    <aside v-if="driver" class="fixed bottom-0 right-0 top-0 z-50 flex w-full max-w-[720px] flex-col bg-white shadow-[-18px_0_36px_rgba(0,0,0,0.16)]">
      <header class="border-b border-[#e5e5e5] px-[30px] pb-0 pt-8">
        <div class="mb-5 flex items-start justify-between">
          <div class="flex items-start gap-3">
            <span class="grid h-[44px] w-[44px] flex-shrink-0 place-items-center rounded-full bg-black text-[14px] font-bold text-white">{{ initials(driver.user.name) }}</span>
            <div>
              <div class="flex items-center gap-2.5">
                <h2 class="text-[22px] font-bold leading-none tracking-[-0.02em]">{{ driver.user.name }}</h2>
                <span class="inline-flex h-[26px] items-center rounded-[5px] px-[10px] text-[11px] font-bold uppercase tracking-[0.04em]" :class="driverStatusClasses(form.status)">{{ form.status.replace('_', ' ') }}</span>
              </div>
              <p class="mt-2 text-[15px] text-[#555]">{{ driver.user.email }} · {{ driver.user.phone }}</p>
            </div>
          </div>
          <div class="flex items-center gap-3">
            <button v-if="!editMode && tab === 'profile'" type="button" class="grid h-8 w-8 cursor-pointer place-items-center rounded hover:bg-[#f3f3f3]" @click="editMode = true" aria-label="Edit driver">
              <svg class="h-5 w-5 text-[#555]" viewBox="0 0 20 20" fill="none"><path d="M5.75 13.25 13.75 5.25" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" /><path d="M14.75 4.25a1 1 0 0 1 1.5 1.5L7.75 14.25H5.25v-2.5L14.75 4.25Z" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" /></svg>
            </button>
            <button type="button" class="grid h-8 w-8 cursor-pointer place-items-center rounded hover:bg-[#f3f3f3]" @click="$emit('close')" aria-label="Close">
              <svg class="h-6 w-6 text-[#555]" viewBox="0 0 20 20" fill="none"><path d="m5 5 10 10M15 5 5 15" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" /></svg>
            </button>
          </div>
        </div>

        <nav class="flex gap-5">
          <button
            v-for="t in tabs"
            :key="t.id"
            type="button"
            class="-mb-px border-b-2 px-0.5 pb-3 text-[14px] font-bold"
            :class="tab === t.id ? 'border-black text-[#111]' : 'border-transparent text-[#888] hover:text-[#111]'"
            @click="tab = t.id; editMode = false">
            {{ t.label }}
            <span v-if="t.count !== undefined" class="ml-1 text-[12px] font-semibold text-[#a0a0a0]">{{ t.count }}</span>
          </button>
        </nav>
      </header>

      <div class="flex-1 overflow-y-auto px-[30px] py-8">
        <!-- Licence & profile -->
        <div v-if="tab === 'profile'" class="space-y-8">
          <p v-if="errorMessage" class="rounded-[9px] border border-[#f4b6b3] bg-[#fde2e1] px-4 py-3 text-[14px] font-semibold text-[#c81e1e]">{{ errorMessage }}</p>

          <template v-if="!editMode">
            <!-- Licence banner -->
            <div class="rounded-[9px] border p-4" :class="bannerClasses">
              <div class="flex items-start justify-between gap-3">
                <div class="flex items-start gap-2.5">
                  <svg v-if="alert === 'valid'" class="mt-0.5 h-4 w-4 flex-shrink-0 text-[#07843d]" viewBox="0 0 20 20" fill="none"><path d="m4 10 4 4 8-9" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" /></svg>
                  <svg v-else class="mt-0.5 h-4 w-4 flex-shrink-0" :class="alert === 'expired' ? 'text-[#c81e1e]' : 'text-[#b45a00]'" viewBox="0 0 20 20" fill="none"><path d="M10 3 3 6.5v4c0 4 3 6.7 7 7.5 4-.8 7-3.5 7-7.5v-4L10 3Zm0 5.5v3.2" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" /><circle cx="10" cy="14.2" r=".2" fill="currentColor" /></svg>
                  <div>
                    <p class="text-[14px] font-bold">{{ alert === 'expired' ? 'Licence has expired' : alert === 'expiring_soon' ? 'Licence expiring soon' : 'Licence valid' }}</p>
                    <p class="mt-0.5 text-[13px] text-[#555]">
                      {{ alert === 'expired' ? `Expired ${formatDate(driver.licence_expiry_date)}. Assignments departing after this date will be blocked.` : `Expires ${formatDate(driver.licence_expiry_date)}.` }}
                    </p>
                  </div>
                </div>
                <span class="inline-flex h-[26px] flex-shrink-0 items-center rounded-[5px] px-[10px] text-[11px] font-bold uppercase tracking-[0.04em]" :class="licenceAlertClasses(alert)">{{ licenceAlertLabel(alert, days) }}</span>
              </div>
            </div>

            <!-- Licence detail -->
            <section>
              <h3 class="mb-2.5 text-[14px] font-bold">Licence</h3>
              <dl class="divide-y divide-[#e5e5e5] rounded-[9px] border border-[#e0e0e0]">
                <Row label="Driver ID" :value="driver.id" mono />
                <Row label="Licence number" :value="driver.licence_number" mono />
                <Row label="Class" :value="`${licenceLabel(driver.licence_class)} (${String(driver.licence_class).toUpperCase()})`" />
                <Row label="Issuing authority" :value="driver.licence_issuing_authority" />
                <Row label="Issued" :value="formatDate(driver.licence_issued_at)" />
                <Row label="Expires" :value="formatDate(driver.licence_expiry_date)" />
                <Row label="Days until expiry" :value="days < 0 ? `${Math.abs(days)} days overdue` : `${days} days`" />
              </dl>
            </section>

            <section v-if="driver.notes">
              <h3 class="mb-2.5 text-[14px] font-bold">Notes</h3>
              <p class="rounded-[9px] border border-[#e0e0e0] p-3.5 text-[14px] leading-relaxed text-[#555]">{{ driver.notes }}</p>
            </section>

            <button type="button" class="text-[13px] font-bold text-[#c81e1e] hover:underline" @click="confirmingDelete = true">Delete driver profile</button>

            <div v-if="confirmingDelete" class="rounded-[9px] border border-[#f4b6b3] bg-[#fde2e1] p-4">
              <p class="text-[14px] font-semibold text-[#c81e1e]">Delete {{ driver.user.name }}'s driver profile? This cannot be undone.</p>
              <div class="mt-3 flex gap-2">
                <button type="button" class="h-[38px] rounded-[8px] bg-[#c81e1e] px-4 text-[14px] font-bold text-white hover:bg-[#a91717]" :disabled="isDeleting" @click="remove">{{ isDeleting ? 'Deleting...' : 'Delete' }}</button>
                <button type="button" class="h-[38px] rounded-[8px] border border-[#dfdfdf] bg-white px-4 text-[14px] font-bold hover:bg-[#f7f7f7]" @click="confirmingDelete = false">Cancel</button>
              </div>
            </div>
          </template>

          <!-- Edit form -->
          <template v-else>
            <div class="space-y-4">
              <div class="grid grid-cols-2 gap-3">
                <label class="block space-y-2 text-[14px] font-bold">
                  <span>Licence number</span>
                  <input v-model="form.licence_number" class="h-[44px] w-full rounded-[9px] border border-[#dfdfdf] bg-white px-3 font-mono text-[15px] uppercase outline-none focus:border-[#111]" />
                </label>
                <label class="block space-y-2 text-[14px] font-bold">
                  <span>Class</span>
                  <select v-model="form.licence_class" class="h-[44px] w-full appearance-none rounded-[9px] border border-[#dfdfdf] bg-white px-3 text-[15px] outline-none focus:border-[#111]">
                    <option v-for="c in LICENCE_CLASSES" :key="c.id" :value="c.id">{{ c.label }}</option>
                  </select>
                </label>
              </div>
              <label class="block space-y-2 text-[14px] font-bold">
                <span>Issuing authority</span>
                <input v-model="form.licence_issuing_authority" class="h-[44px] w-full rounded-[9px] border border-[#dfdfdf] bg-white px-3 text-[15px] outline-none focus:border-[#111]" />
              </label>
              <div class="grid grid-cols-2 gap-3">
                <label class="block space-y-2 text-[14px] font-bold">
                  <span>Issued on</span>
                  <input v-model="form.licence_issued_at" type="date" class="h-[44px] w-full rounded-[9px] border border-[#dfdfdf] bg-white px-3 text-[15px] outline-none focus:border-[#111]" />
                </label>
                <label class="block space-y-2 text-[14px] font-bold">
                  <span>Expires on</span>
                  <input v-model="form.licence_expiry_date" type="date" class="h-[44px] w-full rounded-[9px] border border-[#dfdfdf] bg-white px-3 text-[15px] outline-none focus:border-[#111]" />
                </label>
              </div>
              <div class="space-y-2">
                <p class="text-[14px] font-bold">Status</p>
                <div class="grid grid-cols-4 gap-1.5">
                  <button v-for="s in DRIVER_STATUSES" :key="s.id" type="button" class="cursor-pointer rounded-[8px] border py-1.5 text-[11px] font-bold" :class="form.status === s.id ? 'border-black bg-black text-white' : 'border-[#dfdfdf] bg-white hover:border-[#888]'" @click="form.status = s.id">{{ s.label }}</button>
                </div>
              </div>
              <label class="block space-y-2 text-[14px] font-bold">
                <span>Notes</span>
                <textarea v-model="form.notes" rows="3" class="w-full resize-none rounded-[9px] border border-[#dfdfdf] bg-white px-3 py-2 text-[15px] outline-none focus:border-[#111]"></textarea>
              </label>
            </div>

            <div class="mt-6 flex gap-2">
              <button type="button" class="h-[42px] rounded-[9px] bg-black px-5 text-[14px] font-bold text-white hover:bg-[#202020]" :disabled="isSaving" @click="save">{{ isSaving ? 'Saving...' : 'Save changes' }}</button>
              <button type="button" class="h-[42px] rounded-[9px] border border-[#dfdfdf] bg-white px-5 text-[14px] font-bold hover:bg-[#f7f7f7]" @click="cancelEdit">Cancel</button>
            </div>
          </template>
        </div>

        <!-- Assignments -->
        <div v-else>
          <div class="mb-4 flex items-center justify-between">
            <div>
              <h3 class="text-[14px] font-bold">Assignment history</h3>
              <p class="mt-0.5 text-[13px] text-[#666]">Most recent departure first</p>
            </div>
            <button type="button" class="flex h-[36px] cursor-pointer items-center gap-1.5 rounded-[9px] bg-black px-3.5 text-[13px] font-bold text-white hover:bg-[#202020]" @click="$emit('assign-trip', driver)">
              <svg class="h-3.5 w-3.5" viewBox="0 0 20 20" fill="none"><path d="M10 4v12M4 10h12" stroke="currentColor" stroke-width="2" stroke-linecap="round" /></svg>
              Assign trip
            </button>
          </div>

          <!-- Summary (server-computed, covers every assignment matching the filters) -->
          <div class="mb-4 grid grid-cols-4 gap-2">
            <div class="rounded-[9px] border border-[#e0e0e0] p-3">
              <p class="text-[15px] font-bold tracking-[-0.02em]">{{ summary.total }}</p>
              <p class="mt-0.5 text-[11px] text-[#666]">Total</p>
            </div>
            <div class="rounded-[9px] border border-[#e0e0e0] p-3">
              <p class="text-[15px] font-bold tracking-[-0.02em]">{{ summary.by_status.completed || 0 }}</p>
              <p class="mt-0.5 text-[11px] text-[#666]">Completed</p>
            </div>
            <div class="rounded-[9px] border border-[#e0e0e0] p-3">
              <p class="text-[15px] font-bold tracking-[-0.02em]">{{ summary.by_status.scheduled || 0 }}</p>
              <p class="mt-0.5 text-[11px] text-[#666]">Scheduled</p>
            </div>
            <div class="rounded-[9px] border border-[#d8f7e5] bg-[#f2fdf7] p-3">
              <p class="text-[15px] font-bold tracking-[-0.02em]">{{ summary.attendance_rate }}%</p>
              <p class="mt-0.5 text-[11px] text-[#666]">Attendance rate</p>
            </div>
          </div>

          <!-- Attendance breakdown -->
          <div class="mb-4 flex flex-wrap items-center gap-x-4 gap-y-1 rounded-[9px] border border-[#e0e0e0] bg-[#fafafa] px-3.5 py-2.5">
            <span class="text-[12px] font-bold">Attendance</span>
            <span v-for="s in ATTENDANCE_STATUSES" :key="s.id" class="text-[12px] text-[#666]">{{ s.label }}: <span class="font-bold text-[#111]">{{ summary.attendance[s.id] || 0 }}</span></span>
          </div>

          <!-- Filters (sent to the API — the list and summary above reflect these) -->
          <div class="mb-4 grid grid-cols-2 gap-2">
            <select v-model="statusFilter" class="h-[38px] w-full appearance-none rounded-[9px] border border-[#dfdfdf] bg-white px-3 text-[13px] outline-none focus:border-[#111]">
              <option value="All">All statuses</option>
              <option v-for="s in ASSIGNMENT_STATUSES" :key="s.id" :value="s.id">{{ s.label }}</option>
            </select>
            <select v-model="attendanceFilter" class="h-[38px] w-full appearance-none rounded-[9px] border border-[#dfdfdf] bg-white px-3 text-[13px] outline-none focus:border-[#111]">
              <option value="All">All attendance</option>
              <option v-for="s in ATTENDANCE_STATUSES" :key="s.id" :value="s.id">{{ s.label }}</option>
            </select>
          </div>

          <p v-if="assignmentsError" class="mb-3 text-[13px] font-semibold text-[#c81e1e]">{{ assignmentsError }}</p>

          <!-- List -->
          <div v-if="isLoadingAssignments" class="space-y-2.5">
            <div v-for="n in 3" :key="'skeleton-' + n" class="h-[92px] animate-pulse rounded-[9px] bg-[#f2f2f2]"></div>
          </div>
          <div v-else-if="assignments.length === 0" class="rounded-[9px] border border-dashed border-[#dfdfdf] p-10 text-center">
            <p class="text-[13px] text-[#666]">No assignments match these filters.</p>
          </div>
          <ol v-else class="space-y-2.5">
            <li v-for="a in assignments" :key="a.id" class="rounded-[9px] border border-[#e0e0e0] p-3.5">
              <div class="mb-2 flex items-start justify-between gap-3">
                <div>
                  <p class="text-[13px] font-bold">{{ a.route ? assignmentRouteLabel(a.route) : 'Unknown route' }}</p>
                  <p class="mt-0.5 text-[12px] text-[#666]">{{ a.vehicle ? `${a.vehicle.registration_number} · ${a.vehicle.make} ${a.vehicle.model}` : 'Vehicle unavailable' }}</p>
                </div>
                <div class="flex flex-shrink-0 flex-col items-end gap-1">
                  <span class="inline-flex h-[22px] items-center rounded-[5px] px-[8px] text-[10px] font-bold uppercase tracking-[0.04em]" :class="assignmentStatusClasses(a.status)">{{ a.status.replace('_', ' ') }}</span>
                  <span class="inline-flex h-[22px] items-center rounded-[5px] px-[8px] text-[10px] font-bold uppercase tracking-[0.04em]" :class="attendanceClasses(a.attendance_status)">{{ a.attendance_status }}</span>
                </div>
              </div>
              <div class="flex flex-wrap items-center gap-x-3 gap-y-1 text-[12px] text-[#666]">
                <span>{{ formatDateTime(a.scheduled_departure_at) }}</span>
                <span>arrives {{ formatDateTime(a.scheduled_arrival_at) }}</span>
                <span v-if="a.checked_in_at" class="font-semibold text-[#07843d]">checked in {{ formatDateTime(a.checked_in_at) }}</span>
              </div>
              <p v-if="a.notes" class="mt-2 border-t border-[#e5e5e5] pt-2 text-[12px] leading-snug text-[#666]">{{ a.notes }}</p>
              <div class="mt-2.5 flex flex-wrap items-center justify-between gap-2 border-t border-[#e5e5e5] pt-2.5">
                <div class="flex items-center gap-1">
                  <span class="mr-1 text-[10px] font-bold uppercase tracking-wider text-[#a0a0a0]">Mark</span>
                  <button v-for="s in ['present', 'late', 'absent']" :key="s" type="button" class="cursor-pointer rounded border border-[#e0e0e0] px-2 py-0.5 text-[10px] font-semibold capitalize hover:bg-[#fafafa] disabled:cursor-not-allowed disabled:opacity-40" :disabled="a.attendance_status === s || markingId === a.id" @click="mark(a, s)">{{ s }}</button>
                </div>
                <div class="flex items-center gap-1">
                  <button type="button" class="cursor-pointer rounded px-2 py-0.5 text-[10px] font-semibold hover:bg-[#fafafa]" @click="$emit('reschedule', a)">Reschedule</button>
                  <button type="button" class="cursor-pointer rounded px-2 py-0.5 text-[10px] font-semibold text-[#c81e1e] hover:bg-[#fde2e1]" :disabled="removingId === a.id" @click="removeAssignment(a)">Delete</button>
                </div>
              </div>
            </li>
          </ol>
        </div>
      </div>
    </aside>
  </Transition>
</template>

<script setup>
import { computed, h, ref, watch } from 'vue'
import { updateDriver, deleteDriver, listDriverAssignments, deleteAssignment, markAttendance } from '../services/drivers'
import {
  DRIVER_STATUSES,
  ASSIGNMENT_STATUSES,
  ATTENDANCE_STATUSES,
  licenceAlertFor,
  daysUntilLicenceExpiry,
  summariseAssignments,
  transformAssignment,
  driverStatusClasses,
  assignmentStatusClasses,
  attendanceClasses,
  licenceAlertClasses,
  licenceAlertLabel,
  formatDateTime
} from '../lib/drivers'
import { LICENCE_CLASSES, licenceLabel } from '../lib/licence'
import { formatDate } from '../lib/fleet'
import { routeLabel } from '../lib/routes'

const props = defineProps({
  driver: { type: Object, default: null },
  routes: { type: Array, default: () => [] }
})
const emit = defineEmits(['close', 'updated', 'deleted', 'assign-trip', 'reschedule', 'assignments-changed'])

const tabs = computed(() => [
  { id: 'profile', label: 'Licence & profile' },
  { id: 'assignments', label: 'Assignments', count: props.driver?.assignments_count ?? assignments.value.length }
])
const tab = ref('profile')
const editMode = ref(false)
const confirmingDelete = ref(false)
const isSaving = ref(false)
const isDeleting = ref(false)
const errorMessage = ref('')

function emptyForm(d) {
  return {
    licence_number: d?.licence_number || '',
    licence_class: d?.licence_class || 'd',
    licence_issuing_authority: d?.licence_issuing_authority || '',
    licence_issued_at: d?.licence_issued_at || '',
    licence_expiry_date: d?.licence_expiry_date || '',
    status: d?.status || 'active',
    notes: d?.notes || ''
  }
}

const form = ref(emptyForm(props.driver))

watch(
  () => props.driver,
  (d) => {
    form.value = emptyForm(d)
    editMode.value = false
    confirmingDelete.value = false
    errorMessage.value = ''
    tab.value = 'profile'
    if (d) loadAssignments()
  }
)

function cancelEdit() {
  form.value = emptyForm(props.driver)
  editMode.value = false
  errorMessage.value = ''
}

const alert = computed(() => (props.driver ? licenceAlertFor(props.driver) : 'valid'))
const days = computed(() => (props.driver ? daysUntilLicenceExpiry(props.driver) : 0))
const bannerClasses = computed(() => {
  if (alert.value === 'expired') return 'border-[#f4b6b3] bg-[#fde2e1]'
  if (alert.value === 'expiring_soon') return 'border-[#f3d38a] bg-[#fff7e6]'
  return 'border-[#c7ecd7] bg-[#f2fdf7]'
})

async function save() {
  if (!props.driver) return
  isSaving.value = true
  errorMessage.value = ''
  try {
    const payload = {
      licence_number: form.value.licence_number.trim().toUpperCase(),
      licence_class: form.value.licence_class,
      licence_issuing_authority: form.value.licence_issuing_authority.trim(),
      licence_issued_at: form.value.licence_issued_at,
      licence_expiry_date: form.value.licence_expiry_date,
      status: form.value.status,
      notes: form.value.notes.trim()
    }
    const res = await updateDriver(props.driver.id, payload)
    emit('updated', res.driver || res)
    editMode.value = false
  } catch (err) {
    errorMessage.value = err.message || 'Failed to update driver'
  } finally {
    isSaving.value = false
  }
}

async function remove() {
  if (!props.driver) return
  isDeleting.value = true
  errorMessage.value = ''
  try {
    await deleteDriver(props.driver.id)
    emit('deleted', props.driver.id)
  } catch (err) {
    errorMessage.value = err.message || 'Failed to delete driver'
    confirmingDelete.value = false
  } finally {
    isDeleting.value = false
  }
}

// --- Assignments tab ---------------------------------------------------
// Fetched here (rather than passed down) since the API paginates per driver
// and returns a summary scoped to whatever filters are sent.

const statusFilter = ref('All')
const attendanceFilter = ref('All')
const assignments = ref([])
const summary = ref({ total: 0, by_status: {}, attendance: {}, attendance_rate: 0 })
const isLoadingAssignments = ref(false)
const markingId = ref(null)
const removingId = ref(null)
const assignmentsError = ref('')

function assignmentRouteLabel(route) {
  const routeId = route.id || route.route_id
  const knownRoute = props.routes.find((item) => String(item.id) === String(routeId))
  return routeLabel(knownRoute ? { ...knownRoute, ...route } : route)
}

async function loadAssignments() {
  if (!props.driver) return
  isLoadingAssignments.value = true
  assignmentsError.value = ''
  try {
    const res = await listDriverAssignments(props.driver.id, {
      status: statusFilter.value !== 'All' ? statusFilter.value : undefined,
      attendance_status: attendanceFilter.value !== 'All' ? attendanceFilter.value : undefined
    })
    const items = (res?.data || []).map(transformAssignment)
    assignments.value = items
    // Prefer the API's own summary (covers every match, not just this page);
    // fall back to a local tally if it's ever missing.
    summary.value = res?.summary || summariseAssignments(items)
  } catch (err) {
    assignmentsError.value = err.message || 'Failed to load assignments'
  } finally {
    isLoadingAssignments.value = false
  }
}

watch([statusFilter, attendanceFilter], loadAssignments)

defineExpose({ reload: loadAssignments })

async function mark(a, status) {
  if (!props.driver) return
  markingId.value = a.id
  assignmentsError.value = ''
  try {
    await markAttendance(props.driver.id, a.id, a, status)
    await loadAssignments()
    emit('assignments-changed')
  } catch (err) {
    assignmentsError.value = err.message || 'Failed to update attendance'
  } finally {
    markingId.value = null
  }
}

async function removeAssignment(a) {
  if (!props.driver) return
  removingId.value = a.id
  assignmentsError.value = ''
  try {
    await deleteAssignment(props.driver.id, a.id)
    await loadAssignments()
    emit('assignments-changed')
  } catch (err) {
    assignmentsError.value = err.message || 'Failed to delete assignment'
  } finally {
    removingId.value = null
  }
}

function initials(name) {
  return String(name || '')
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((n) => n[0])
    .join('')
    .toUpperCase()
}

const Row = (props) => h('div', { class: 'flex items-center justify-between gap-4 px-3.5 py-2.5' }, [
  h('dt', { class: 'flex-shrink-0 text-[13px] text-[#666]' }, props.label),
  h('dd', { class: `truncate text-right text-[13px] font-bold ${props.mono ? 'font-mono' : ''}` }, props.value)
])
</script>

<style scoped>
.slide-panel-enter-active,
.slide-panel-leave-active {
  transition: transform 260ms ease;
}
.slide-panel-enter-from,
.slide-panel-leave-to {
  transform: translateX(100%);
}
</style>
