<script setup>
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { AlertTriangle, CalendarCheck, CheckCircle2, ChevronRight, IdCard, Plus, Search, ShieldAlert, Users } from '@lucide/vue'
import PageHeader from '../components/ui/PageHeader.vue'
import Pagination from '../components/ui/Pagination.vue'
import EmptyState from '../components/ui/EmptyState.vue'
import ErrorNotice from '../components/ui/ErrorNotice.vue'
import Spinner from '../components/ui/Spinner.vue'
import SelectFilter from '../components/ui/SelectFilter.vue'
import DriverStatusPill from '../components/drivers/DriverStatusPill.vue'
import LicenceAlertPill from '../components/drivers/LicenceAlertPill.vue'
import CreateDriverPanel from '../components/drivers/CreateDriverPanel.vue'
import DriverDetailPanel from '../components/drivers/DriverDetailPanel.vue'
import AssignTripPanel from '../components/drivers/AssignTripPanel.vue'
import { listDrivers, listLicenceAlerts } from '../api/drivers'
import { DRIVER_STATUSES, daysUntilLicenceExpiry, licenceAlertFor } from '../lib/drivers'
import { formatDate } from '../lib/fleet'
import { LICENCE_CLASSES, licenceLabel } from '../lib/licence'
import { useSessionStore } from '../stores/session'
import { useToast } from '../stores/toast'
import { initials } from '../utils/bookings'
import { normaliseMeta } from '../utils/paginate'
import { primaryButtonClass } from '../utils/styles'

const session = useSessionStore()
const toast = useToast()
const canManage = computed(() => session.can('drivers.manage'))
const canAssign = computed(() => session.can('drivers.assign') || session.can('drivers.manage'))

const rows = ref([])
const meta = ref(normaliseMeta(null))
const page = ref(1)
const search = ref('')
const status = ref('')
const alertFilter = ref('')
const classFilter = ref('')
const loading = ref(true)
const error = ref(null)

const windowDays = ref(30)
const alerts = ref({ counts: { expired: 0, expiring_soon: 0, total: 0 }, data: [] })

const creating = ref(false)
const editing = ref(null)
const selected = ref(null)
const assigning = ref(null) // { driver, assignment }
const detailRef = ref(null)

const statusOptions = [{ value: '', label: 'All statuses' }, ...DRIVER_STATUSES.map((s) => ({ value: s.id, label: s.label }))]
const alertOptions = [
  { value: '', label: 'All licences' },
  { value: 'valid', label: 'Valid' },
  { value: 'expiring_soon', label: 'Expiring soon' },
  { value: 'expired', label: 'Expired' }
]
const classOptions = [{ value: '', label: 'All classes' }, ...LICENCE_CLASSES.map((c) => ({ value: c.id, label: c.label }))]
const windowOptions = [7, 14, 30, 60, 90].map((d) => ({ value: String(d), label: `${d} days` }))

let seq = 0
async function load() {
  const mine = ++seq
  loading.value = true
  error.value = null
  try {
    const res = await listDrivers({ search: search.value, status: status.value, licence_alert: alertFilter.value, licence_class: classFilter.value, days: windowDays.value, page: page.value })
    if (mine !== seq) return
    rows.value = res.data
    meta.value = normaliseMeta(res.meta, res.data.length)
  } catch (e) {
    if (mine === seq) error.value = e
  } finally {
    if (mine === seq) loading.value = false
  }
}

async function loadAlerts() {
  try {
    alerts.value = await listLicenceAlerts(windowDays.value)
  } catch {
    /* the banner is optional; the list itself shows the error */
  }
}

let timer
watch(search, () => {
  clearTimeout(timer)
  timer = setTimeout(() => {
    page.value = 1
    load()
  }, 350)
})
watch([status, alertFilter, classFilter], () => {
  page.value = 1
  load()
})
watch(windowDays, () => {
  load()
  loadAlerts()
})
onBeforeUnmount(() => clearTimeout(timer))
onMounted(() => {
  load()
  loadAlerts()
})

const onTrip = computed(() => rows.value.filter((d) => d.status === 'on_trip').length)
const needAction = computed(() => alerts.value.counts.expired + alerts.value.counts.expiring_soon)

function goTo(p) {
  page.value = p
  load()
}

function refresh() {
  load()
  loadAlerts()
}

function created(d) {
  creating.value = false
  toast(`${d?.user?.name || 'Driver'} added as a driver`)
  refresh()
}

function edited(d) {
  editing.value = null
  selected.value = d || null
  toast('Driver updated')
  refresh()
}

function assignmentSaved(_a, wasEditing) {
  assigning.value = null
  toast(wasEditing ? 'Assignment rescheduled' : 'Trip assigned')
  detailRef.value?.reload?.()
  refresh()
}

function driverDeleted() {
  selected.value = null
  refresh()
}
</script>

<template>
  <div class="max-w-[1600px] mx-auto">
    <PageHeader title="Drivers" :description="`${meta.total} driver profile${meta.total === 1 ? '' : 's'} · licence compliance and trip assignments`">
      <button v-if="canManage" :class="primaryButtonClass" @click="creating = true"><Plus class="w-4 h-4" />Create driver</button>
    </PageHeader>

    <div class="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-6">
      <div v-for="s in [
        { icon: Users, label: 'Total drivers', value: meta.total },
        { icon: CalendarCheck, label: 'On trip (this page)', value: onTrip },
        { icon: CheckCircle2, label: 'Expired licences', value: alerts.counts.expired },
        { icon: ShieldAlert, label: 'Licences needing action', value: needAction, alert: needAction > 0 }
      ]" :key="s.label" class="bg-white border border-[#E7E5E4] rounded-xl p-4">
        <div class="w-8 h-8 rounded-md flex items-center justify-center mb-3" :class="s.alert ? 'bg-[#FEF3C7] text-[#B45309]' : 'bg-[#FAFAF9] text-[#0C0A09]'"><component :is="s.icon" class="w-4 h-4" /></div>
        <p class="text-2xl font-bold text-[#0C0A09] tracking-tight">{{ s.value }}</p>
        <p class="text-[11px] text-[#57534E] mt-0.5">{{ s.label }}</p>
      </div>
    </div>

    <section v-if="alerts.data.length" class="mb-6 border border-[#B45309]/25 rounded-xl overflow-hidden">
      <div class="flex flex-wrap items-center justify-between gap-2 px-4 py-3 bg-[#FEF3C7] border-b border-[#B45309]/20">
        <div class="flex items-center gap-2 min-w-0">
          <AlertTriangle class="w-4 h-4 text-[#B45309] flex-shrink-0" />
          <div>
            <p class="text-xs font-bold text-[#0C0A09]">Licence attention required</p>
            <p class="text-[11px] text-[#57534E] mt-0.5">{{ alerts.counts.expired }} expired · {{ alerts.counts.expiring_soon }} expiring within {{ windowDays }} days</p>
          </div>
        </div>
        <SelectFilter :model-value="String(windowDays)" label="Window" :options="windowOptions" @update:model-value="(v) => (windowDays = Number(v))" />
      </div>
      <ul class="divide-y divide-[#E7E5E4] bg-white">
        <li v-for="d in alerts.data" :key="d.id">
          <button class="w-full text-left px-4 py-2.5 flex items-center justify-between gap-3 hover:bg-[#FAFAF9] transition-colors cursor-pointer" @click="selected = d">
            <div class="flex items-center gap-2.5 min-w-0">
              <IdCard class="w-3.5 h-3.5 text-[#A8A29E] flex-shrink-0" />
              <div class="min-w-0">
                <p class="text-xs font-bold text-[#0C0A09] truncate">{{ d.user.name }}</p>
                <p class="text-[11px] text-[#57534E] truncate">{{ d.licence_number }} · {{ licenceLabel(d.licence_class) }} · expires {{ formatDate(d.licence_expiry_date) }}</p>
              </div>
            </div>
            <div class="flex items-center gap-2 flex-shrink-0"><LicenceAlertPill :alert="licenceAlertFor(d, windowDays)" :days="daysUntilLicenceExpiry(d)" /><ChevronRight class="w-4 h-4 text-[#A8A29E]" /></div>
          </button>
        </li>
      </ul>
    </section>

    <div class="flex flex-col lg:flex-row gap-2 mb-4">
      <div class="relative flex-1">
        <Search class="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#A8A29E]" />
        <input v-model="search" type="text" placeholder="Search by licence number, name, email or phone..." class="w-full bg-white border border-[#E7E5E4] rounded-lg pl-9 pr-3 py-2 text-sm text-[#0C0A09] placeholder-[#A8A29E] focus:outline-none focus:border-[#15803D] focus:ring-2 focus:ring-[#15803D]/15 transition-colors" />
      </div>
      <SelectFilter v-model="status" label="Status" :options="statusOptions" />
      <SelectFilter v-model="alertFilter" label="Licence" :options="alertOptions" />
      <SelectFilter v-model="classFilter" label="Class" :options="classOptions" />
    </div>

    <ErrorNotice v-if="error" :error="error" class="mb-4" />

    <div class="bg-white border border-[#E7E5E4] rounded-xl overflow-hidden">
      <div v-if="loading && !rows.length" class="flex items-center justify-center py-16 text-[#A8A29E]"><Spinner class="w-5 h-5" /></div>
      <template v-else>
        <div class="hidden md:block overflow-x-auto" :class="loading ? 'opacity-60' : ''">
          <table v-if="rows.length" class="w-full text-sm">
            <thead>
              <tr class="bg-[#FAFAF9] border-b border-[#E7E5E4]">
                <th v-for="h in ['Driver', 'Licence', 'Class', 'Expiry', 'Assignments', 'Status']" :key="h" class="text-left text-[11px] font-semibold uppercase tracking-wider text-[#57534E] px-5 py-2.5">{{ h }}</th>
                <th class="w-10" />
              </tr>
            </thead>
            <tbody class="divide-y divide-[#E7E5E4]">
              <tr v-for="d in rows" :key="d.id" class="hover:bg-[#FAFAF9] transition-colors cursor-pointer" @click="selected = d">
                <td class="px-5 py-3">
                  <div class="flex items-center gap-2.5">
                    <div class="w-8 h-8 rounded-full bg-[#0C0A09] text-white text-[11px] font-bold flex items-center justify-center flex-shrink-0">{{ initials(d.user.name) }}</div>
                    <div class="min-w-0"><p class="text-xs font-bold text-[#0C0A09] truncate">{{ d.user.name }}</p><p class="text-[11px] text-[#57534E] truncate">{{ d.user.email }}</p></div>
                  </div>
                </td>
                <td class="px-5 py-3"><p class="text-xs text-[#0C0A09] font-mono">{{ d.licence_number }}</p><p class="text-[11px] text-[#57534E]">{{ d.licence_issuing_authority }}</p></td>
                <td class="px-5 py-3"><span class="inline-block px-2 py-0.5 bg-[#F5F5F4] border border-[#E7E5E4] rounded text-[11px] font-bold text-[#0C0A09]">{{ d.licence_class.toUpperCase() }}</span></td>
                <td class="px-5 py-3"><LicenceAlertPill :alert="licenceAlertFor(d, windowDays)" :days="daysUntilLicenceExpiry(d)" /><p class="text-[11px] text-[#57534E] mt-0.5">{{ formatDate(d.licence_expiry_date) }}</p></td>
                <td class="px-5 py-3 text-xs text-[#0C0A09] font-semibold">{{ d.assignments_count }}</td>
                <td class="px-5 py-3"><DriverStatusPill :status="d.status" /></td>
                <td class="px-5 py-3"><ChevronRight class="w-4 h-4 text-[#A8A29E]" /></td>
              </tr>
            </tbody>
          </table>
        </div>

        <ul class="md:hidden divide-y divide-[#E7E5E4]">
          <li v-for="d in rows" :key="d.id">
            <button class="w-full text-left px-4 py-3 hover:bg-[#FAFAF9] transition-colors cursor-pointer" @click="selected = d">
              <div class="flex items-start justify-between gap-2 mb-1"><p class="text-sm font-bold text-[#0C0A09]">{{ d.user.name }}</p><DriverStatusPill :status="d.status" /></div>
              <p class="text-[11px] text-[#57534E] font-mono">{{ d.licence_number }} · Class {{ d.licence_class.toUpperCase() }}</p>
              <div class="flex items-center gap-2 mt-2"><LicenceAlertPill :alert="licenceAlertFor(d, windowDays)" :days="daysUntilLicenceExpiry(d)" /><span class="text-[11px] text-[#57534E]">{{ d.assignments_count }} assignments</span></div>
            </button>
          </li>
        </ul>

        <EmptyState v-if="!rows.length && !error" :title="search || status || alertFilter || classFilter ? 'No drivers match your filters.' : 'No drivers yet'" :description="search || status || alertFilter || classFilter ? '' : 'Create a driver profile for a staff member with the Driver permission.'">
          <template #icon><Users class="w-5 h-5" /></template>
        </EmptyState>
        <Pagination :meta="meta" @page="goTo" />
      </template>
    </div>

    <CreateDriverPanel v-if="creating" @close="creating = false" @saved="created" />
    <CreateDriverPanel v-if="editing" :driver="editing" @close="editing = null" @saved="edited" />
    <DriverDetailPanel
      v-if="selected && !editing"
      ref="detailRef"
      :key="selected.id"
      :driver="selected"
      :can-manage="canManage"
      :can-assign="canAssign"
      @close="selected = null"
      @edit="editing = selected"
      @assign="assigning = { driver: selected, assignment: null }"
      @reschedule="(a) => (assigning = { driver: selected, assignment: a })"
      @changed="refresh"
      @deleted="driverDeleted"
    />
    <AssignTripPanel v-if="assigning" :driver="assigning.driver" :editing="assigning.assignment" @close="assigning = null" @saved="assignmentSaved" />
  </div>
</template>
