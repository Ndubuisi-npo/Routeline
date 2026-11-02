<script setup>
// Driver drawer: licence details and the driver's assignment history (server-paginated) with attendance marking.
import { computed, onMounted, ref, watch } from 'vue'
import { CalendarPlus, CheckCircle2, Clock, IdCard, Pencil, Trash2, XCircle } from '@lucide/vue'
import SlideOver from '../ui/SlideOver.vue'
import Tabs from '../ui/Tabs.vue'
import Badge from '../ui/Badge.vue'
import Pagination from '../ui/Pagination.vue'
import ErrorNotice from '../ui/ErrorNotice.vue'
import ConfirmDialog from '../ui/ConfirmDialog.vue'
import Spinner from '../ui/Spinner.vue'
import SelectFilter from '../ui/SelectFilter.vue'
import DriverStatusPill from './DriverStatusPill.vue'
import LicenceAlertPill from './LicenceAlertPill.vue'
import { deleteDriver, deleteAssignment, listDriverAssignments, markAttendance } from '../../api/drivers'
import { listAllRoutes } from '../../api/routes'
import { ASSIGNMENT_STATUSES, ATTENDANCE_STATUSES, assignmentStatusTone, attendanceTone, daysUntilLicenceExpiry, formatDateTime, labelOf, licenceAlertFor } from '../../lib/drivers'
import { formatDate } from '../../lib/fleet'
import { licenceLabel } from '../../lib/licence'
import { routeLabel } from '../../utils/bookings'
import { normaliseMeta } from '../../utils/paginate'
import { describeError } from '../../utils/reasons'
import { useToast } from '../../stores/toast'
import { primaryButtonClass, secondaryButtonClass, dangerButtonClass } from '../../utils/styles'

const props = defineProps({
  driver: { type: Object, required: true },
  canManage: { type: Boolean, default: false },
  canAssign: { type: Boolean, default: false }
})
const emit = defineEmits(['close', 'assign', 'reschedule', 'edit', 'changed', 'deleted'])
const toast = useToast()

const tab = ref('overview')
const rows = ref([])
const meta = ref(normaliseMeta(null))
const summary = ref(null)
const page = ref(1)
const statusFilter = ref('')
const loading = ref(false)
const error = ref(null)
const routeError = ref(null)
const removing = ref(null)
const deletingDriver = ref(false)
const busy = ref(false)

const tabs = computed(() => [
  { id: 'overview', label: 'Overview' },
  { id: 'assignments', label: 'Assignments', count: summary.value?.total ?? props.driver.assignments_count }
])

let seq = 0
let routesPromise = null
function getRoutes() {
  if (!routesPromise) {
    routesPromise = listAllRoutes().catch((e) => {
      routesPromise = null
      throw e
    })
  }
  return routesPromise
}

async function load() {
  const mine = ++seq
  loading.value = true
  error.value = null
  try {
    const res = await listDriverAssignments(props.driver.id, { status: statusFilter.value, page: page.value })
    if (mine !== seq) return
    rows.value = res.data
    meta.value = normaliseMeta(res.meta, res.data.length)
    summary.value = res.summary || summary.value
    routeError.value = null

    const needsRouteLookup = res.data.some((assignment) =>
      assignment.route_id && (!assignment.route || routeLabel(assignment.route) === 'Unknown → Unknown')
    )
    if (needsRouteLookup) {
      try {
        const routes = await getRoutes()
        if (mine !== seq) return
        const byId = new Map(routes.map((route) => [String(route.id), route]))
        rows.value = res.data.map((assignment) => {
          const route = byId.get(String(assignment.route_id))
          return route ? { ...assignment, route } : assignment
        })
      } catch (routeLoadError) {
        if (mine === seq) routeError.value = routeLoadError
      }
    }
  } catch (e) {
    if (mine === seq) error.value = e
  } finally {
    if (mine === seq) loading.value = false
  }
}
onMounted(load)
watch(statusFilter, () => {
  page.value = 1
  load()
})
defineExpose({ reload: load })

const statusOptions = [{ value: '', label: 'All statuses' }, ...ASSIGNMENT_STATUSES.map((s) => ({ value: s.id, label: s.label }))]
const alert = computed(() => licenceAlertFor(props.driver))
const days = computed(() => daysUntilLicenceExpiry(props.driver))
const rate = computed(() => summary.value?.attendance_rate ?? 0)

async function attend(a, status) {
  busy.value = true
  try {
    await markAttendance(props.driver.id, a, status)
    toast(`Attendance marked as ${status}`)
    await load()
    emit('changed')
  } catch (e) {
    toast(describeError(e).message, 'error')
  } finally {
    busy.value = false
  }
}

async function confirmRemoveAssignment() {
  busy.value = true
  try {
    await deleteAssignment(props.driver.id, removing.value.id)
    toast('Assignment deleted')
    removing.value = null
    if (rows.value.length === 1 && page.value > 1) page.value -= 1
    await load()
    emit('changed')
  } catch (e) {
    toast(describeError(e).message, 'error')
    removing.value = null
  } finally {
    busy.value = false
  }
}

async function confirmDeleteDriver() {
  busy.value = true
  try {
    await deleteDriver(props.driver.id)
    toast(`${props.driver.user.name}'s driver profile deleted`)
    emit('deleted')
  } catch (e) {
    toast(describeError(e).message, 'error')
    deletingDriver.value = false
  } finally {
    busy.value = false
  }
}

const details = computed(() => [
  ['Licence number', props.driver.licence_number, true],
  ['Class', licenceLabel(props.driver.licence_class)],
  ['Issuing authority', props.driver.licence_issuing_authority || '—'],
  ['Issued', formatDate(props.driver.licence_issued_at)],
  ['Expires', formatDate(props.driver.licence_expiry_date)],
  ['Email', props.driver.user.email || '—'],
  ['Phone', props.driver.user.phone || '—']
])
</script>

<template>
  <SlideOver width="xl" :title="driver.user.name" @close="emit('close')">
    <template #title>{{ driver.user.name }} <DriverStatusPill :status="driver.status" class="ml-1 align-middle" /></template>
    <template #subtitle>{{ driver.licence_number }} · {{ licenceLabel(driver.licence_class) }}</template>
    <template #headerExtra><Tabs v-model="tab" :items="tabs" class="border-b-0 -mb-px" /></template>

    <div class="px-6 py-6">
      <div v-if="tab === 'overview'" class="space-y-6">
        <section class="border border-[#E7E5E4] rounded-lg p-4 flex items-center justify-between gap-3" :class="alert !== 'valid' ? 'bg-[#FEF3C7]/50' : ''">
          <div class="flex items-center gap-2.5"><IdCard class="w-4 h-4 text-[#57534E]" /><div><p class="text-xs font-bold text-[#0C0A09]">Licence status</p><p class="text-[11px] text-[#57534E]">Expires {{ formatDate(driver.licence_expiry_date) }}</p></div></div>
          <LicenceAlertPill :alert="alert" :days="days" />
        </section>
        <section>
          <h3 class="text-xs font-bold text-[#0C0A09] mb-2.5">Licence & contact</h3>
          <dl class="border border-[#E7E5E4] rounded-lg divide-y divide-[#E7E5E4]">
            <div v-for="[label, value, mono] in details" :key="label" class="flex items-center justify-between gap-4 px-3.5 py-2.5">
              <dt class="text-xs text-[#57534E] flex-shrink-0">{{ label }}</dt>
              <dd class="text-xs font-semibold text-[#0C0A09] text-right truncate" :class="mono ? 'font-mono' : ''">{{ value }}</dd>
            </div>
          </dl>
        </section>
        <section v-if="driver.notes"><h3 class="text-xs font-bold text-[#0C0A09] mb-2.5">Notes</h3><p class="text-xs text-[#57534E] border border-[#E7E5E4] rounded-lg p-3.5 leading-relaxed">{{ driver.notes }}</p></section>
        <section v-if="summary">
          <h3 class="text-xs font-bold text-[#0C0A09] mb-2.5">Assignment summary</h3>
          <div class="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            <div class="border border-[#E7E5E4] rounded-lg p-3"><p class="text-sm font-bold">{{ summary.total }}</p><p class="text-[10px] text-[#57534E]">Total</p></div>
            <div class="border border-[#E7E5E4] rounded-lg p-3"><p class="text-sm font-bold">{{ summary.by_status?.scheduled || 0 }}</p><p class="text-[10px] text-[#57534E]">Scheduled</p></div>
            <div class="border border-[#E7E5E4] rounded-lg p-3"><p class="text-sm font-bold">{{ summary.by_status?.completed || 0 }}</p><p class="text-[10px] text-[#57534E]">Completed</p></div>
            <div class="border border-[#E7E5E4] rounded-lg p-3"><p class="text-sm font-bold">{{ rate }}%</p><p class="text-[10px] text-[#57534E]">Attendance</p></div>
          </div>
        </section>
        <section v-if="canManage" class="pt-2 border-t border-[#E7E5E4] flex gap-2">
          <button :class="secondaryButtonClass" @click="emit('edit')"><Pencil class="w-3.5 h-3.5" />Edit driver</button>
          <button :class="secondaryButtonClass" class="!text-[#DC2626]" @click="deletingDriver = true"><Trash2 class="w-3.5 h-3.5" />Delete profile</button>
        </section>
      </div>

      <div v-else>
        <div class="flex items-center justify-between gap-2 mb-4">
          <SelectFilter v-model="statusFilter" label="Assignment status" :options="statusOptions" />
          <button v-if="canAssign" :class="primaryButtonClass" @click="emit('assign')"><CalendarPlus class="w-3.5 h-3.5" />Assign trip</button>
        </div>
        <ErrorNotice v-if="error" :error="error" class="mb-3" />
        <ErrorNotice v-if="routeError" :error="routeError" class="mb-3" />
        <div v-if="loading && !rows.length" class="flex justify-center py-12 text-[#A8A29E]"><Spinner class="w-5 h-5" /></div>
        <p v-else-if="!rows.length" class="border border-dashed border-[#E7E5E4] rounded-lg p-10 text-center text-xs text-[#57534E]">No assignments {{ statusFilter ? 'with this status' : 'yet' }}.</p>
        <ol v-else class="space-y-2.5" :class="loading ? 'opacity-60' : ''">
          <li v-for="a in rows" :key="a.id" class="border border-[#E7E5E4] rounded-lg p-3.5">
            <div class="flex items-start justify-between gap-3 mb-1.5">
              <div class="min-w-0">
                <p class="text-xs font-bold text-[#0C0A09]">{{ routeLabel(a.route) }}</p>
                <p class="text-[11px] text-[#57534E] font-mono">{{ a.vehicle?.registration_number || '—' }}</p>
              </div>
              <div class="flex items-center gap-1.5 flex-shrink-0"><Badge :tone="assignmentStatusTone(a.status)">{{ labelOf(ASSIGNMENT_STATUSES, a.status) }}</Badge><Badge :tone="attendanceTone(a.attendance_status)">{{ labelOf(ATTENDANCE_STATUSES, a.attendance_status) }}</Badge></div>
            </div>
            <p class="text-[11px] text-[#57534E] flex items-center gap-1"><Clock class="w-3 h-3" />{{ formatDateTime(a.scheduled_departure_at) }} → {{ formatDateTime(a.scheduled_arrival_at) }}</p>
            <p v-if="a.notes" class="text-[11px] text-[#57534E] mt-1.5">{{ a.notes }}</p>
            <div v-if="canAssign" class="flex flex-wrap items-center gap-x-3 gap-y-1 mt-2.5 pt-2.5 border-t border-[#E7E5E4]">
              <span class="text-[11px] text-[#57534E]">Attendance:</span>
              <button v-for="s in ['present', 'late', 'absent']" :key="s" :disabled="busy || a.attendance_status === s" class="text-[11px] font-semibold cursor-pointer disabled:opacity-40 disabled:cursor-default inline-flex items-center gap-1" :class="a.attendance_status === s ? 'text-[#15803D]' : 'text-[#57534E] hover:text-[#0C0A09]'" @click="attend(a, s)">
                <CheckCircle2 v-if="s !== 'absent'" class="w-3 h-3" /><XCircle v-else class="w-3 h-3" />{{ labelOf(ATTENDANCE_STATUSES, s) }}
              </button>
              <span class="flex-1" />
              <button class="text-[11px] font-semibold text-[#57534E] hover:text-[#0C0A09] cursor-pointer" @click="emit('reschedule', a)">Reschedule</button>
              <button class="text-[11px] font-semibold text-[#DC2626] cursor-pointer" @click="removing = a">Delete</button>
            </div>
          </li>
        </ol>
        <Pagination :meta="meta" class="mt-3" @page="(p) => { page = p; load() }" />
      </div>
    </div>

    <ConfirmDialog v-if="removing" tone="danger" title="Delete assignment?" confirm-label="Delete" :busy="busy" @confirm="confirmRemoveAssignment" @cancel="removing = null">
      The {{ routeLabel(removing.route) }} assignment on {{ formatDateTime(removing.scheduled_departure_at) }} will be removed.
    </ConfirmDialog>
    <ConfirmDialog v-if="deletingDriver" tone="danger" title="Delete driver profile?" confirm-label="Delete profile" :busy="busy" @confirm="confirmDeleteDriver" @cancel="deletingDriver = false">
      {{ driver.user.name }}'s driver profile and licence record will be deleted. Their staff account is not affected.
    </ConfirmDialog>
  </SlideOver>
</template>
