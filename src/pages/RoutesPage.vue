<script setup>
import { computed, onMounted, ref } from 'vue'
import { ChevronRight, Plus, Route as RouteIcon, Search } from '@lucide/vue'
import PageHeader from '../components/ui/PageHeader.vue'
import Pagination from '../components/ui/Pagination.vue'
import EmptyState from '../components/ui/EmptyState.vue'
import ErrorNotice from '../components/ui/ErrorNotice.vue'
import ConfirmDialog from '../components/ui/ConfirmDialog.vue'
import Spinner from '../components/ui/Spinner.vue'
import Badge from '../components/ui/Badge.vue'
import SelectFilter from '../components/ui/SelectFilter.vue'
import RouteDetailPanel from '../components/routes/RouteDetailPanel.vue'
import RouteFormPanel from '../components/routes/RouteFormPanel.vue'
import { listRoutes, updateRoute, deleteRoute } from '../api/routes'
import { ROUTE_STATUSES, ROUTE_STATUS_TONE, currentFare, routeLabel, stopoversPayload, pricesPayload } from '../lib/routes'
import { useSessionStore } from '../stores/session'
import { useToast } from '../stores/toast'
import { describeError } from '../utils/reasons'
import { normaliseMeta } from '../utils/paginate'
import { formatMoney } from '../utils/money'
import { formatDuration } from '../utils/datetime'
import { primaryButtonClass } from '../utils/styles'

const session = useSessionStore()
const toast = useToast()
const canManage = () => session.can('routes.manage')

const rows = ref([])
const meta = ref(normaliseMeta(null))
const page = ref(1)
const status = ref('all')
const search = ref('')
const loading = ref(true)
const error = ref(null)
const openId = ref(null)
const form = ref(null) // { route } | null
const removing = ref(null)
const busy = ref(false)

const open = computed(() => rows.value.find((r) => r.id === openId.value) || null)

// The API filters routes by status only; the text box narrows the page that is loaded.
const visible = computed(() => {
  const q = search.value.trim().toLowerCase()
  if (!q) return rows.value
  return rows.value.filter((r) => [routeLabel(r), r.origin_terminal?.title, r.destination_terminal?.title, r.origin_terminal?.code, r.destination_terminal?.code].join(' ').toLowerCase().includes(q))
})

let seq = 0
async function load() {
  const mine = ++seq
  loading.value = true
  error.value = null
  try {
    const res = await listRoutes({ status: status.value === 'all' ? undefined : status.value, page: page.value })
    if (mine !== seq) return
    rows.value = res.data
    meta.value = normaliseMeta(res.meta, res.data.length)
  } catch (e) {
    if (mine !== seq) return
    error.value = e
  } finally {
    if (mine === seq) loading.value = false
  }
}
onMounted(load)

function setStatus(v) {
  status.value = v
  page.value = 1
  load()
}
function goTo(p) {
  page.value = p
  load()
}
function saved(route) {
  form.value = null
  openId.value = route?.id || null
  load()
}

async function changeStatus(route, next) {
  busy.value = true
  try {
    // PUT replaces stopovers and prices, so send the stored ones back unchanged.
    await updateRoute(route.id, {
      origin_terminal_id: route.origin_terminal.id,
      destination_terminal_id: route.destination_terminal.id,
      distance_km: route.distance_km,
      estimated_duration_minutes: route.estimated_duration_minutes,
      status: next,
      stopovers: stopoversPayload(
        route.stopovers.map((s) => ({ terminal_id: s.terminal?.id, stop_duration_minutes: s.stop_duration_minutes })),
        route.stopovers.map((s) => s.terminal).filter(Boolean)
      ),
      prices: pricesPayload(route.prices.map((p) => ({ ...p, effective_from: String(p.effective_from || '').slice(0, 10), effective_to: String(p.effective_to || '').slice(0, 10) })))
    })
    toast(`${routeLabel(route)} is now ${next}`)
    load()
  } catch (e) {
    toast(describeError(e).message, 'error')
  } finally {
    busy.value = false
  }
}

async function confirmRemove() {
  const r = removing.value
  busy.value = true
  try {
    await deleteRoute(r.id)
    toast(`${routeLabel(r)} deleted`)
    removing.value = null
    openId.value = null
    if (rows.value.length === 1 && page.value > 1) page.value -= 1
    load()
  } catch (e) {
    toast(describeError(e).message, 'error')
    removing.value = null
  } finally {
    busy.value = false
  }
}
</script>

<template>
  <div class="max-w-[1600px] mx-auto">
    <PageHeader title="Routes" :description="`${meta.total} route${meta.total === 1 ? '' : 's'} · stopovers and fare tables`">
      <button v-if="canManage()" :class="primaryButtonClass" @click="form = { route: null }"><Plus class="w-4 h-4" />Add route</button>
    </PageHeader>

    <div class="flex flex-col sm:flex-row gap-2 mb-4">
      <div class="relative flex-1">
        <Search class="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#A8A29E]" />
        <input
          v-model="search"
          placeholder="Search by city or terminal"
          class="w-full bg-white border border-[#E7E5E4] rounded-lg pl-9 pr-3 py-2 text-sm focus:outline-none focus:border-[#15803D] focus:ring-2 focus:ring-[#15803D]/15"
        />
      </div>
      <div class="sm:w-44">
        <SelectFilter label="Status" :model-value="status" :options="[{ value: 'all', label: 'All statuses' }, ...ROUTE_STATUSES.map((s) => ({ value: s.id, label: s.label }))]" @update:model-value="setStatus" />
      </div>
    </div>

    <ErrorNotice v-if="error" :error="error" class="mb-4" />

    <div class="bg-white border border-[#E7E5E4] rounded-xl overflow-hidden">
      <div v-if="loading && !rows.length" class="flex items-center justify-center py-16 text-[#A8A29E]"><Spinner class="w-5 h-5" /></div>
      <template v-else>
        <div v-if="visible.length" class="overflow-x-auto" :class="loading ? 'opacity-60' : ''">
          <table class="w-full text-sm">
            <thead>
              <tr class="text-left text-xs text-[#57534E] border-b border-[#E7E5E4] bg-[#FAFAF9]">
                <th class="px-5 py-2.5 font-medium">Route</th>
                <th class="px-5 py-2.5 font-medium">Distance · time</th>
                <th class="px-5 py-2.5 font-medium">Stopovers</th>
                <th class="px-5 py-2.5 font-medium text-right">Standard fare</th>
                <th class="px-5 py-2.5 font-medium">Status</th>
                <th class="w-8"></th>
              </tr>
            </thead>
            <tbody class="divide-y divide-[#F5F5F4]">
              <tr v-for="r in visible" :key="r.id" class="cursor-pointer hover:bg-[#FAFAF9] transition-colors" @click="openId = r.id">
                <td class="px-5 py-3">
                  <p class="font-semibold text-[#0C0A09]">{{ routeLabel(r) }}</p>
                  <p class="text-[11px] text-[#57534E]">{{ r.origin_terminal?.code }} → {{ r.destination_terminal?.code }}</p>
                </td>
                <td class="px-5 py-3 text-[#57534E] tabular-nums whitespace-nowrap">{{ r.distance_km }} km · {{ formatDuration(r.estimated_duration_minutes) }}</td>
                <td class="px-5 py-3 text-[#57534E]">{{ r.stopovers.length === 0 ? 'Direct' : r.stopovers.map((s) => s.terminal?.city || s.city).join(', ') }}</td>
                <td class="px-5 py-3 text-right font-semibold text-[#0C0A09] tabular-nums">
                  <template v-if="currentFare(r)">{{ formatMoney(currentFare(r).price, currentFare(r).currency) }}</template>
                  <span v-else class="text-[#A8A29E] font-normal">Not priced</span>
                </td>
                <td class="px-5 py-3"><Badge :tone="ROUTE_STATUS_TONE[r.status] || 'neutral'">{{ r.status }}</Badge></td>
                <td class="pr-4"><ChevronRight class="w-4 h-4 text-[#A8A29E]" /></td>
              </tr>
            </tbody>
          </table>
        </div>
        <EmptyState v-if="!visible.length && !error" :title="search || status !== 'all' ? 'No routes match.' : 'No routes yet'" :description="search || status !== 'all' ? '' : 'Add terminals, then create your first route.'">
          <template #icon><RouteIcon class="w-5 h-5" /></template>
        </EmptyState>
        <Pagination :meta="meta" @page="goTo" />
      </template>
    </div>

    <RouteDetailPanel
      v-if="open && !form"
      :route="open"
      :can-manage="canManage()"
      :busy="busy"
      @close="openId = null"
      @edit="form = { route: open }"
      @remove="removing = open"
      @status="(v) => changeStatus(open, v)"
    />
    <RouteFormPanel v-if="form" :route="form.route" @close="form = null" @saved="saved" />

    <ConfirmDialog v-if="removing" title="Delete route?" confirm-label="Delete" cancel-label="Keep" tone="danger" :busy="busy" @confirm="confirmRemove" @cancel="removing = null">
      {{ routeLabel(removing) }} and its stopovers and fares will be removed. The server may refuse if departures use it.
    </ConfirmDialog>
  </div>
</template>
