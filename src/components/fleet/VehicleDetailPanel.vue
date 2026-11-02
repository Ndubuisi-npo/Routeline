<script setup>
// Vehicle drawer: overview, seat layout, maintenance history (add + delete against the API).
import { computed, onMounted, ref } from 'vue'
import { AlertTriangle, Calendar, Clock, FileCheck2, Plus, ShieldCheck, StickyNote, Trash2, Wrench } from '@lucide/vue'
import SlideOver from '../ui/SlideOver.vue'
import Tabs from '../ui/Tabs.vue'
import ConfirmDialog from '../ui/ConfirmDialog.vue'
import ErrorNotice from '../ui/ErrorNotice.vue'
import Spinner from '../ui/Spinner.vue'
import SeatMap from './SeatMap.vue'
import StatusPill from './StatusPill.vue'
import ExpiryPill from './ExpiryPill.vue'
import { addMaintenanceRecord, listMaintenanceRecords, removeMaintenanceRecord } from '../../api/vehicles'
import { aisleAfterFor, daysUntil, formatDate, getModel } from '../../lib/fleet'
import { licenceLabel } from '../../lib/licence'
import { formatMoney } from '../../utils/money'
import { describeError } from '../../utils/reasons'
import { API_BASE_URL } from '../../config'
import { useToast } from '../../stores/toast'
import { fieldClass, ghostButtonClass, primaryButtonClass, accentButtonClass } from '../../utils/styles'

const props = defineProps({
  vehicle: { type: Object, required: true },
  canManage: { type: Boolean, default: false }
})
const emit = defineEmits(['close', 'edit', 'changed'])
const toast = useToast()

const tab = ref('overview')
const records = ref([...(props.vehicle.maintenance || [])])
const recordsLoading = ref(false)
const recordsError = ref(null)
let recordsRequest = 0
const tabs = computed(() => [
  { id: 'overview', label: 'Overview' },
  { id: 'seats', label: 'Seat layout', count: props.vehicle.seat_layout.length },
  { id: 'maintenance', label: 'Maintenance', count: records.value.length }
])

const sorted = computed(() => [...records.value].sort((a, b) => String(b.performed_at).localeCompare(String(a.performed_at))))
const totalSpend = computed(() => records.value.reduce((s, m) => s + m.cost, 0))
const nextDue = computed(() => records.value.map((m) => m.next_due_at).filter(Boolean).sort()[0])

const showForm = ref(false)
const saving = ref(false)
const error = ref(null)
const pendingDelete = ref(null)
const today = () => new Date().toISOString().slice(0, 10)
const blank = () => ({ description: '', cost: '', performed_at: today(), next_due_at: '', notes: '' })
const form = ref(blank())
const canSave = computed(() => form.value.description.trim() && form.value.cost !== '' && form.value.performed_at)
const fe = (f) => error.value?.fieldError?.(f) || ''

async function loadMaintenanceRecords() {
  const request = ++recordsRequest
  recordsLoading.value = true
  recordsError.value = null
  try {
    const loaded = await listMaintenanceRecords(props.vehicle.id)
    if (request === recordsRequest) records.value = loaded
  } catch (e) {
    if (request === recordsRequest) recordsError.value = e
  } finally {
    if (request === recordsRequest) recordsLoading.value = false
  }
}

onMounted(loadMaintenanceRecords)

async function submit() {
  if (!canSave.value) return
  saving.value = true
  error.value = null
  try {
    const f = form.value
    const payload = {
      description: f.description.trim(),
      cost: Number(f.cost),
      performed_at: f.performed_at,
      next_due_at: f.next_due_at || null,
      notes: f.notes.trim() || null
    }
    const created = await addMaintenanceRecord(props.vehicle.id, payload)
    if (created?.id) records.value = [created, ...records.value.filter((record) => record.id !== created.id)]
    await loadMaintenanceRecords()
    if (created?.id && !records.value.some((record) => record.id === created.id)) records.value.unshift(created)
    toast(`Maintenance record added: ${f.description.trim()}`)
    form.value = blank()
    showForm.value = false
    emit('changed')
  } catch (e) {
    error.value = e
  } finally {
    saving.value = false
  }
}

async function confirmDelete() {
  const r = pendingDelete.value
  saving.value = true
  try {
    await removeMaintenanceRecord(props.vehicle.id, r.id)
    records.value = records.value.filter((x) => x.id !== r.id)
    toast('Maintenance record removed')
    emit('changed')
  } catch (e) {
    toast(describeError(e).message, 'error')
  } finally {
    saving.value = false
    pendingDelete.value = null
  }
}

const imageSrc = computed(() => {
  const src = props.vehicle.vehicle_image
  if (!src) return ''
  return /^(https?:|data:|blob:)/.test(src) ? src : `${API_BASE_URL}/${String(src).replace(/^\//, '')}`
})
const v = computed(() => props.vehicle)
const identification = computed(() => [
  ['Vehicle ID', v.value.id, true],
  ['VIN', v.value.vin || '—', true],
  ['Registration number', v.value.registration_number, true],
  ['Make & model', `${v.value.make} ${v.value.model}`],
  ['Year', String(v.value.year || '—')],
  ['Seating arrangement', getModel(v.value.make, v.value.model)?.arrangement || 'Custom'],
  ['Capacity', `${v.value.capacity} seats`],
  ['Licence class required', v.value.required_licence_class ? licenceLabel(v.value.required_licence_class) : 'Any'],
  ['Assigned terminal', v.value.assigned_terminal?.title || '—']
])
</script>

<template>
  <SlideOver width="xl" :title="vehicle.registration_number" @close="emit('close')">
    <template #title><span class="font-mono">{{ vehicle.registration_number }}</span> <StatusPill :status="vehicle.status" class="ml-1 align-middle" /></template>
    <template #subtitle>{{ vehicle.make }} {{ vehicle.model }} · {{ vehicle.year }} · {{ vehicle.capacity }} seats · {{ vehicle.assigned_terminal?.title || 'No terminal' }}</template>
    <template #headerExtra><Tabs v-model="tab" :items="tabs" class="border-b-0 -mb-px" /></template>

    <div class="px-6 py-6">
      <div v-if="tab === 'overview'" class="space-y-6">
        <img v-if="vehicle.vehicle_image" :src="imageSrc" alt="" class="w-full h-44 object-cover rounded-lg border border-[#E7E5E4]" />
        <section>
          <h3 class="text-xs font-bold text-[#0C0A09] mb-2.5">Identification</h3>
          <dl class="border border-[#E7E5E4] rounded-lg divide-y divide-[#E7E5E4]">
            <div v-for="[label, value, mono] in identification" :key="label" class="flex items-center justify-between gap-4 px-3.5 py-2.5">
              <dt class="text-xs text-[#57534E] flex-shrink-0">{{ label }}</dt>
              <dd class="text-xs font-semibold text-[#0C0A09] text-right truncate" :class="mono ? 'font-mono' : ''">{{ value }}</dd>
            </div>
          </dl>
        </section>
        <section>
          <h3 class="text-xs font-bold text-[#0C0A09] mb-2.5">Compliance</h3>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <div v-for="c in [{ icon: ShieldCheck, title: 'Insurance', a: vehicle.insurance_provider, b: vehicle.insurance_policy_number, d: vehicle.insurance_expiry_date }, { icon: FileCheck2, title: 'Roadworthiness', a: 'Certificate', b: vehicle.roadworthiness_certificate_number, d: vehicle.roadworthiness_expiry_date }]" :key="c.title" class="border border-[#E7E5E4] rounded-lg p-3.5">
              <div class="flex items-center justify-between mb-2">
                <div class="flex items-center gap-1.5 text-[#0C0A09]"><component :is="c.icon" class="w-4 h-4" /><p class="text-xs font-bold">{{ c.title }}</p></div>
                <ExpiryPill :days="daysUntil(c.d)" />
              </div>
              <p class="text-xs text-[#0C0A09] font-medium truncate">{{ c.a || '—' }}</p>
              <p class="text-[11px] text-[#57534E] font-mono truncate mt-0.5">{{ c.b || '—' }}</p>
              <p class="text-[11px] text-[#57534E] mt-2 flex items-center gap-1"><Calendar class="w-3 h-3" />Expires {{ formatDate(c.d) }}</p>
            </div>
          </div>
        </section>
        <section>
          <h3 class="text-xs font-bold text-[#0C0A09] mb-2.5">Maintenance summary</h3>
          <div class="grid grid-cols-3 gap-2.5">
            <div class="border border-[#E7E5E4] rounded-lg p-3"><p class="text-sm font-bold text-[#0C0A09]">{{ records.length }}</p><p class="text-[10px] text-[#57534E] mt-0.5">Records</p></div>
            <div class="border border-[#E7E5E4] rounded-lg p-3"><p class="text-sm font-bold text-[#0C0A09] truncate">{{ formatMoney(totalSpend.toFixed(2)) }}</p><p class="text-[10px] text-[#57534E] mt-0.5">Lifetime spend</p></div>
            <div class="border border-[#E7E5E4] rounded-lg p-3"><p class="text-sm font-bold text-[#0C0A09] truncate">{{ nextDue ? formatDate(nextDue) : '—' }}</p><p class="text-[10px] text-[#57534E] mt-0.5">Next service</p></div>
          </div>
        </section>
      </div>

      <SeatMap v-else-if="tab === 'seats'" :seats="vehicle.seat_layout" :aisle-after="aisleAfterFor(vehicle)" />

      <div v-else>
        <div class="flex items-center justify-between mb-4">
          <div>
            <h3 class="text-xs font-bold text-[#0C0A09]">Maintenance history</h3>
            <p class="text-[11px] text-[#57534E] mt-0.5">{{ records.length }} record{{ records.length === 1 ? '' : 's' }} on this vehicle</p>
          </div>
          <button v-if="!showForm && canManage" :class="primaryButtonClass" @click="showForm = true"><Plus class="w-3.5 h-3.5" />Add record</button>
        </div>

        <form v-if="showForm" class="border border-[#E7E5E4] rounded-lg p-4 mb-4 bg-[#FAFAF9] animate-fadeIn" @submit.prevent="submit">
          <div class="flex items-center gap-1.5 mb-3"><Wrench class="w-3.5 h-3.5" /><p class="text-xs font-bold">New maintenance record</p></div>
          <ErrorNotice v-if="error" :error="error" class="mb-3" />
          <div class="space-y-3">
            <div>
              <label class="block text-xs font-semibold mb-1.5">Description <span class="text-[#15803D]">*</span></label>
              <input v-model="form.description" :class="fieldClass" placeholder="Brake pad replacement" />
              <p v-if="fe('description')" class="text-[11px] text-[#DC2626] mt-1">{{ fe('description') }}</p>
            </div>
            <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div><label class="block text-xs font-semibold mb-1.5">Cost (₦) <span class="text-[#15803D]">*</span></label><input v-model="form.cost" type="number" min="0" step="0.01" :class="fieldClass" placeholder="45000" /></div>
              <div><label class="block text-xs font-semibold mb-1.5">Performed at <span class="text-[#15803D]">*</span></label><input v-model="form.performed_at" type="date" :class="fieldClass" /></div>
              <div><label class="block text-xs font-semibold mb-1.5">Next due at</label><input v-model="form.next_due_at" type="date" :class="fieldClass" /></div>
            </div>
            <div><label class="block text-xs font-semibold mb-1.5">Notes</label><textarea v-model="form.notes" rows="2" :class="[fieldClass, 'resize-none']" placeholder="Optional detail for the workshop log" /></div>
          </div>
          <div class="flex items-center justify-end gap-2 mt-4">
            <button type="button" :class="ghostButtonClass" @click="showForm = false">Cancel</button>
            <button type="submit" :class="accentButtonClass" :disabled="!canSave || saving"><Spinner v-if="saving" class="w-3 h-3" />{{ saving ? 'Saving...' : 'Save record' }}</button>
          </div>
        </form>

        <ErrorNotice v-if="recordsError" :error="recordsError" class="mb-4" />
        <div v-if="recordsLoading" class="flex items-center justify-center py-10 text-[#A8A29E]"><Spinner class="w-5 h-5" /></div>
        <div v-else-if="!sorted.length" class="border border-dashed border-[#E7E5E4] rounded-lg p-10 text-center">
          <Wrench class="w-5 h-5 text-[#A8A29E] mx-auto mb-2" />
          <p class="text-xs text-[#57534E]">No maintenance recorded for this vehicle yet.</p>
        </div>
        <ol v-else class="space-y-2.5">
          <li v-for="r in sorted" :key="r.id" class="border border-[#E7E5E4] rounded-lg p-3.5">
            <div class="flex items-start justify-between gap-3 mb-1.5">
              <p class="text-xs font-bold text-[#0C0A09]">{{ r.description }}</p>
              <div class="flex items-center gap-1 flex-shrink-0">
                <p class="text-xs font-bold text-[#0C0A09]">{{ formatMoney(r.cost.toFixed(2)) }}</p>
                <button v-if="canManage" class="p-1 rounded text-[#A8A29E] hover:text-[#DC2626] hover:bg-[#FEE2E2] transition-colors cursor-pointer" :aria-label="`Delete ${r.description}`" @click="pendingDelete = r"><Trash2 class="w-3.5 h-3.5" /></button>
              </div>
            </div>
            <div class="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-[#57534E]">
              <span class="flex items-center gap-1"><Calendar class="w-3 h-3" />Performed {{ formatDate(r.performed_at) }}</span>
              <span v-if="r.next_due_at" class="flex items-center gap-1"><Clock class="w-3 h-3" />Next due {{ formatDate(r.next_due_at) }}
                <span v-if="daysUntil(r.next_due_at) <= 30" class="ml-1 inline-flex items-center gap-0.5 text-[#B45309] font-semibold"><AlertTriangle class="w-3 h-3" />{{ daysUntil(r.next_due_at) < 0 ? 'overdue' : `in ${daysUntil(r.next_due_at)}d` }}</span>
              </span>
            </div>
            <p v-if="r.notes" class="text-[11px] text-[#57534E] mt-2 pt-2 border-t border-[#E7E5E4] flex items-start gap-1.5 leading-snug"><StickyNote class="w-3 h-3 mt-0.5 flex-shrink-0" />{{ r.notes }}</p>
          </li>
        </ol>
      </div>
    </div>

    <template v-if="canManage" #footer>
      <span class="text-[11px] text-[#57534E]">Edit details, photo and seat layout</span>
      <button :class="primaryButtonClass" @click="emit('edit')">Edit vehicle</button>
    </template>

    <ConfirmDialog v-if="pendingDelete" tone="danger" title="Delete maintenance record?" confirm-label="Delete record" :busy="saving" @confirm="confirmDelete" @cancel="pendingDelete = null">
      "{{ pendingDelete.description }}" ({{ formatMoney(pendingDelete.cost.toFixed(2)) }}) will be removed from {{ vehicle.registration_number }}'s history. This cannot be undone.
    </ConfirmDialog>
  </SlideOver>
</template>
