<script setup>
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { Bus, CheckCircle2, ChevronRight, Plus, Search, ShieldAlert, Users, Wrench } from '@lucide/vue'
import PageHeader from '../components/ui/PageHeader.vue'
import Pagination from '../components/ui/Pagination.vue'
import EmptyState from '../components/ui/EmptyState.vue'
import ErrorNotice from '../components/ui/ErrorNotice.vue'
import Spinner from '../components/ui/Spinner.vue'
import SelectFilter from '../components/ui/SelectFilter.vue'
import StatusPill from '../components/fleet/StatusPill.vue'
import ExpiryPill from '../components/fleet/ExpiryPill.vue'
import RegisterVehiclePanel from '../components/fleet/RegisterVehiclePanel.vue'
import VehicleDetailPanel from '../components/fleet/VehicleDetailPanel.vue'
import { listVehicles, listAllVehicles } from '../api/vehicles'
import { API_BASE_URL } from '../config'
import { VEHICLE_STATUSES, daysUntil, formatDate } from '../lib/fleet'
import { useSessionStore } from '../stores/session'
import { useToast } from '../stores/toast'
import { normaliseMeta } from '../utils/paginate'
import { primaryButtonClass } from '../utils/styles'

const session = useSessionStore()
const toast = useToast()
const canManage = computed(() => session.can('fleet.manage'))

const rows = ref([])
const meta = ref(normaliseMeta(null))
const page = ref(1)
const search = ref('')
const status = ref('')
const loading = ref(true)
const error = ref(null)
const registering = ref(false)
const selected = ref(null)
const editing = ref(null)

// Fleet-wide figures need every vehicle, not just the visible page.
const stats = ref(null)

const statusOptions = [{ value: '', label: 'All statuses' }, ...VEHICLE_STATUSES.map((s) => ({ value: s.id, label: s.label }))]

let seq = 0
async function load() {
  const mine = ++seq
  loading.value = true
  error.value = null
  try {
    const res = await listVehicles({ search: search.value, status: status.value, page: page.value })
    if (mine !== seq) return
    rows.value = res.data
    meta.value = normaliseMeta(res.meta, res.data.length)
  } catch (e) {
    if (mine === seq) error.value = e
  } finally {
    if (mine === seq) loading.value = false
  }
}

async function loadStats() {
  try {
    const all = await listAllVehicles()
    stats.value = {
      total: all.length,
      active: all.filter((v) => v.status === 'active').length,
      maintenance: all.filter((v) => v.status === 'under_maintenance').length,
      expiring: all.filter((v) => daysUntil(v.insurance_expiry_date) <= 30 || daysUntil(v.roadworthiness_expiry_date) <= 30).length,
      seats: all.reduce((n, v) => n + v.capacity, 0)
    }
  } catch {
    stats.value = null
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
watch(status, () => {
  page.value = 1
  load()
})
onBeforeUnmount(() => clearTimeout(timer))
onMounted(() => {
  load()
  loadStats()
})

function goTo(p) {
  page.value = p
  load()
}

function refresh() {
  load()
  loadStats()
}

function vehicleImageSrc(src) {
  if (!src) return ''
  return /^(https?:|data:|blob:)/.test(src) ? src : `${API_BASE_URL}/${String(src).replace(/^\//, '')}`
}

function registered(v) {
  registering.value = false
  toast(`${v?.registration_number || 'Vehicle'} registered${v?.capacity ? ` with ${v.capacity} seats` : ''}`)
  refresh()
}

function edited(v) {
  editing.value = null
  selected.value = null
  toast(`${v?.registration_number || 'Vehicle'} updated`)
  refresh()
}
</script>

<template>
  <div class="max-w-[1600px] mx-auto">
    <PageHeader title="Fleet" :description="`${meta.total} vehicle${meta.total === 1 ? '' : 's'} across all terminals`">
      <button v-if="canManage" :class="primaryButtonClass" @click="registering = true"><Plus class="w-4 h-4" />Register vehicle</button>
    </PageHeader>

    <div class="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-6">
      <div v-for="s in [
        { icon: CheckCircle2, label: 'Active vehicles', value: stats?.active },
        { icon: Wrench, label: 'In maintenance', value: stats?.maintenance },
        { icon: ShieldAlert, label: 'Docs expiring ≤30d', value: stats?.expiring, alert: stats?.expiring > 0 },
        { icon: Users, label: 'Total seat capacity', value: stats?.seats }
      ]" :key="s.label" class="bg-white border border-[#E7E5E4] rounded-xl p-4">
        <div class="w-8 h-8 rounded-md flex items-center justify-center mb-3" :class="s.alert ? 'bg-[#FEF3C7] text-[#B45309]' : 'bg-[#FAFAF9] text-[#0C0A09]'"><component :is="s.icon" class="w-4 h-4" /></div>
        <p class="text-2xl font-bold text-[#0C0A09] tracking-tight">{{ s.value === undefined || s.value === null ? '—' : Number(s.value).toLocaleString() }}</p>
        <p class="text-[11px] text-[#57534E] mt-0.5">{{ s.label }}</p>
      </div>
    </div>

    <div class="flex flex-col sm:flex-row gap-2 mb-4">
      <div class="relative flex-1">
        <Search class="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#A8A29E]" />
        <input v-model="search" type="text" placeholder="Search by registration, VIN or model..." class="w-full bg-white border border-[#E7E5E4] rounded-lg pl-9 pr-3 py-2 text-sm text-[#0C0A09] placeholder-[#A8A29E] focus:outline-none focus:border-[#15803D] focus:ring-2 focus:ring-[#15803D]/15 transition-colors" />
      </div>
      <SelectFilter v-model="status" label="Status" :options="statusOptions" />
    </div>

    <ErrorNotice v-if="error" :error="error" class="mb-4" />

    <div class="bg-white border border-[#E7E5E4] rounded-xl overflow-hidden">
      <div v-if="loading && !rows.length" class="flex items-center justify-center py-16 text-[#A8A29E]"><Spinner class="w-5 h-5" /></div>
      <template v-else>
        <div class="hidden md:block overflow-x-auto" :class="loading ? 'opacity-60' : ''">
          <table v-if="rows.length" class="w-full text-sm">
            <thead>
              <tr class="bg-[#FAFAF9] border-b border-[#E7E5E4]">
                <th v-for="h in ['Vehicle', 'Make & model', 'Capacity', 'Insurance', 'Roadworthiness', 'Status']" :key="h" class="text-left text-[11px] font-semibold uppercase tracking-wider text-[#57534E] px-5 py-2.5">{{ h }}</th>
                <th class="w-10" />
              </tr>
            </thead>
            <tbody class="divide-y divide-[#E7E5E4]">
              <tr v-for="v in rows" :key="v.id" class="hover:bg-[#FAFAF9] transition-colors cursor-pointer" @click="selected = v">
                <td class="px-5 py-3">
                  <div class="flex items-center gap-2.5">
                    <div class="w-8 h-8 rounded-md bg-[#F5F5F4] flex items-center justify-center overflow-hidden flex-shrink-0">
                      <img v-if="v.vehicle_image" :src="vehicleImageSrc(v.vehicle_image)" :alt="`${v.make} ${v.model}`" class="w-full h-full object-cover" />
                      <Bus v-else class="w-4 h-4 text-[#0C0A09]" />
                    </div>
                    <div class="min-w-0">
                      <p class="text-xs font-bold text-[#0C0A09] font-mono">{{ v.registration_number }}</p>
                      <p class="text-[11px] text-[#57534E]">{{ v.assigned_terminal?.title || '—' }}</p>
                    </div>
                  </div>
                </td>
                <td class="px-5 py-3"><p class="text-xs text-[#0C0A09] font-medium">{{ v.make }} {{ v.model }}</p><p class="text-[11px] text-[#57534E]">{{ v.year }}</p></td>
                <td class="px-5 py-3 text-xs text-[#0C0A09]">{{ v.capacity }}</td>
                <td class="px-5 py-3">
                  <div class="flex items-center gap-1.5 mb-0.5"><ExpiryPill :days="daysUntil(v.insurance_expiry_date)" /><span class="text-[11px] text-[#0C0A09]">{{ formatDate(v.insurance_expiry_date) }}</span></div>
                  <p class="text-[11px] text-[#57534E] truncate max-w-[160px]">{{ v.insurance_provider }}</p>
                </td>
                <td class="px-5 py-3">
                  <div class="flex items-center gap-1.5 mb-0.5"><ExpiryPill :days="daysUntil(v.roadworthiness_expiry_date)" /><span class="text-[11px] text-[#0C0A09]">{{ formatDate(v.roadworthiness_expiry_date) }}</span></div>
                  <p class="text-[11px] text-[#57534E] truncate max-w-[160px]">{{ v.roadworthiness_certificate_number }}</p>
                </td>
                <td class="px-5 py-3"><StatusPill :status="v.status" /></td>
                <td class="px-5 py-3"><ChevronRight class="w-4 h-4 text-[#A8A29E]" /></td>
              </tr>
            </tbody>
          </table>
        </div>

        <ul class="md:hidden divide-y divide-[#E7E5E4]">
          <li v-for="v in rows" :key="v.id">
            <button class="w-full text-left px-4 py-3 hover:bg-[#FAFAF9] transition-colors cursor-pointer" @click="selected = v">
              <div class="flex items-start justify-between gap-2 mb-1"><p class="text-sm font-bold text-[#0C0A09] font-mono">{{ v.registration_number }}</p><StatusPill :status="v.status" /></div>
              <p class="text-[11px] text-[#57534E]">{{ v.make }} {{ v.model }} · {{ v.year }} · {{ v.capacity }} seats</p>
              <div class="flex items-center gap-2 mt-2"><ExpiryPill :days="daysUntil(v.insurance_expiry_date)" /><ExpiryPill :days="daysUntil(v.roadworthiness_expiry_date)" /></div>
            </button>
          </li>
        </ul>

        <EmptyState v-if="!rows.length && !error" :title="search || status ? 'No vehicles match your filters.' : 'No vehicles yet'" :description="search || status ? '' : 'Register a vehicle to start scheduling trips.'">
          <template #icon><Bus class="w-5 h-5" /></template>
        </EmptyState>
        <Pagination :meta="meta" @page="goTo" />
      </template>
    </div>

    <RegisterVehiclePanel v-if="registering" @close="registering = false" @saved="registered" />
    <RegisterVehiclePanel v-if="editing" :vehicle="editing" @close="editing = null" @saved="edited" />
    <VehicleDetailPanel v-if="selected && !editing" :key="selected.id" :vehicle="selected" :can-manage="canManage" @close="selected = null" @changed="refresh" @edit="editing = selected" />
  </div>
</template>
