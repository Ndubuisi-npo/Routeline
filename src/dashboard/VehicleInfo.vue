<template>
  <Transition name="slide-panel">
    <aside v-if="vehicle" class="fixed bottom-0 right-0 top-0 z-50 flex w-full max-w-[720px] flex-col bg-white shadow-[-18px_0_36px_rgba(0,0,0,0.16)]">
      <header class="border-b border-[#e5e5e5] px-[30px] pb-0 pt-8">
        <div class="mb-5 flex items-start justify-between">
          <div>
            <div class="flex items-center gap-2.5">
              <h2 class="font-mono text-[22px] font-bold leading-none tracking-[-0.02em]">{{ vehicle.registration_number }}</h2>
              <span class="inline-flex h-[26px] items-center rounded-[5px] px-[10px] text-[11px] font-bold uppercase tracking-[0.04em]" :class="statusClasses(form.status)">{{ form.status }}</span>
            </div>
            <p class="mt-2 text-[15px] text-[#555]">{{ vehicle.make }} {{ vehicle.model }} · {{ vehicle.year }} · {{ vehicle.capacity }} seats</p>
          </div>
          <div class="flex items-center gap-3">
            <button v-if="!editMode" type="button" class="grid h-8 w-8 cursor-pointer place-items-center rounded hover:bg-[#f3f3f3]" @click="editMode = true" aria-label="Edit vehicle">
              <svg class="h-5 w-5 text-[#555]" viewBox="0 0 20 20" fill="none"><path d="M5.75 13.25 13.75 5.25" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/><path d="M14.75 4.25a1 1 0 0 1 1.5 1.5L7.75 14.25H5.25v-2.5L14.75 4.25Z" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg>
            </button>
            <button type="button" class="grid h-8 w-8 cursor-pointer place-items-center rounded hover:bg-[#f3f3f3]" @click="$emit('close')" aria-label="Close">
              <svg class="h-6 w-6 text-[#555]" viewBox="0 0 20 20" fill="none"><path d="m5 5 10 10M15 5 5 15" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/></svg>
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
            @click="tab = t.id"
          >
            {{ t.label }}
            <span v-if="t.count !== undefined" class="ml-1 text-[12px] font-semibold text-[#a0a0a0]">{{ t.count }}</span>
          </button>
        </nav>
      </header>

      <div class="flex-1 overflow-y-auto px-[30px] py-8">
        <!-- Overview -->
        <div v-if="tab === 'overview'" class="space-y-8">
          <section>
            <h3 class="mb-3 text-[13px] font-bold uppercase tracking-[0.04em] text-[#888]">Vehicle identity</h3>
            <div class="space-y-4">
              <div class="grid grid-cols-2 gap-3">
                <label class="block space-y-2 text-[15px] font-bold">
                  <span>Registration number</span>
                  <input v-model="form.registration_number" :disabled="!editMode" class="h-[47px] w-full rounded-[9px] border border-[#dfdfdf] bg-white px-4 font-mono text-[18px] uppercase outline-none focus:border-[#111] disabled:bg-[#f7f7f7] disabled:text-[#333]" />
                </label>
                <label class="block space-y-2 text-[15px] font-bold">
                  <span>VIN</span>
                  <input v-model="form.vin" :disabled="!editMode" class="h-[47px] w-full rounded-[9px] border border-[#dfdfdf] bg-white px-4 font-mono text-[18px] uppercase outline-none focus:border-[#111] disabled:bg-[#f7f7f7] disabled:text-[#333]" />
                </label>
              </div>
              <div class="grid grid-cols-2 gap-3">
                <label class="block space-y-2 text-[15px] font-bold">
                  <span>Assigned terminal</span>
                  <select v-model="form.terminal_id" :disabled="!editMode" :class="{ 'appearance-none': !editMode }" class="h-[47px] w-full rounded-[9px] border border-[#dfdfdf] bg-white px-4 text-[18px] outline-none focus:border-[#111] disabled:bg-[#f7f7f7] disabled:text-[#333]">
                    <option value="">Select terminal</option>
                    <option v-for="t in terminals" :key="t.id" :value="t.id">{{ t.name }}</option>
                  </select>
                </label>
                <label class="block space-y-2 text-[15px] font-bold">
                  <span>Status</span>
                  <select v-model="form.status" :disabled="!editMode" :class="{ 'appearance-none': !editMode }" class="h-[47px] w-full rounded-[9px] border border-[#dfdfdf] bg-white px-4 text-[18px] outline-none focus:border-[#111] disabled:bg-[#f7f7f7] disabled:text-[#333]">
                    <option value="active">Active</option>
                    <option value="under_maintenance">Under maintenance</option>
                    <option value="retired">Retired</option>
                    <option value="unavailable">Unavailable</option>
                    <option value="in_transit">In transit</option>
                  </select>
                </label>
              </div>
            </div>
          </section>

          <section>
            <h3 class="mb-3 text-[13px] font-bold uppercase tracking-[0.04em] text-[#888]">Model & seating</h3>
            <div class="grid grid-cols-3 gap-3">
              <label class="block space-y-2 text-[15px] font-bold">
                <span>Make</span>
                <select :value="form.make" :disabled="!editMode" :class="{ 'appearance-none': !editMode }" class="h-[47px] w-full rounded-[9px] border border-[#dfdfdf] bg-white px-4 text-[18px] outline-none focus:border-[#111] disabled:bg-[#f7f7f7] disabled:text-[#333]" @change="handleMakeChange($event.target.value)">
                  <option value="">Select make</option>
                  <option v-for="make in VEHICLE_CATALOGUE" :key="make.name" :value="make.name">{{ make.name }}</option>
                </select>
              </label>
              <label class="block space-y-2 text-[15px] font-bold">
                <span>Model</span>
                <select :value="form.model" :disabled="!editMode || !selectedMake" :class="{ 'appearance-none': !editMode }" class="h-[47px] w-full rounded-[9px] border border-[#dfdfdf] bg-white px-4 text-[18px] outline-none focus:border-[#111] disabled:bg-[#f7f7f7] disabled:text-[#333]" @change="handleModelChange($event.target.value)">
                  <option value="">{{ selectedMake ? 'Select model' : 'Select a make first' }}</option>
                  <option v-for="model in selectedMake?.models ?? []" :key="model.name" :value="model.name">{{ model.name }} · {{ capacityOf(model.layout) }} seats</option>
                </select>
              </label>
              <label class="block space-y-2 text-[15px] font-bold">
                <span>Year</span>
                <input v-model.number="form.year" type="number" :disabled="!editMode" class="h-[47px] w-full rounded-[9px] border border-[#dfdfdf] bg-white px-4 text-[18px] outline-none focus:border-[#111] disabled:bg-[#f7f7f7] disabled:text-[#333]" />
              </label>
            </div>
            <div class="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-[9px] border border-[#07843d]/20 bg-[#d8f7e5]/40 p-3">
              <p class="text-[14px] text-[#111]"><span class="font-bold">{{ seatLayout.length }} seats</span><span class="text-[#555]"> · {{ selectedModel?.arrangement || 'Current seat layout' }}</span></p>
              <div v-if="editMode && selectedModel" class="flex items-center gap-3">
                <button v-if="override" type="button" class="text-[12px] font-semibold text-[#555] hover:text-[#111]" @click="resetLayout">Reset to default</button>
                <button type="button" class="text-[12px] font-semibold text-[#07843d] hover:text-[#056029]" @click="customising = !customising">{{ customising ? 'Hide' : 'Customise' }}</button>
              </div>
            </div>
            <div v-if="editMode && customising && layout" class="mt-4 grid grid-cols-4 gap-3 rounded-[9px] border border-[#e5e5e5] bg-[#fafafa] p-3">
              <label class="block space-y-1 text-[13px] font-bold">
                <span>Rows</span>
                <input type="number" min="1" max="20" class="h-[42px] w-full rounded-[8px] border border-[#dfdfdf] bg-white px-3 text-[16px] outline-none focus:border-[#111]" :value="layout.rows" @input="patchLayout({ rows: clamp(Number($event.target.value), 1, 20) })" />
              </label>
              <label class="block space-y-1 text-[13px] font-bold">
                <span>Seats across</span>
                <input type="number" min="2" max="6" class="h-[42px] w-full rounded-[8px] border border-[#dfdfdf] bg-white px-3 text-[16px] outline-none focus:border-[#111]" :value="layout.columns" @input="patchLayout({ columns: clamp(Number($event.target.value), 2, 6) })" />
              </label>
              <label class="block space-y-1 text-[13px] font-bold">
                <span>Aisle after</span>
                <select class="h-[42px] w-full rounded-[8px] border border-[#dfdfdf] bg-white px-3 text-[15px] outline-none focus:border-[#111]" :value="layout.aisleAfter" @change="patchLayout({ aisleAfter: Number($event.target.value) })">
                  <option v-for="n in layout.columns - 1" :key="n" :value="n">Column {{ n }}</option>
                </select>
              </label>
              <label class="block space-y-1 text-[13px] font-bold">
                <span>Rear bench</span>
                <select class="h-[42px] w-full rounded-[8px] border border-[#dfdfdf] bg-white px-3 text-[15px] outline-none focus:border-[#111]" :value="layout.backRowSeats ?? 0" @change="patchLayout({ backRowSeats: Number($event.target.value) === 0 ? undefined : Number($event.target.value) })">
                  <option :value="0">None</option>
                  <option v-for="n in [4, 5, 6]" :key="n" :value="n">{{ n }} seats</option>
                </select>
              </label>
            </div>
            <SeatMap class="mt-4" :seats="seatLayout" :aisle-after="layout?.aisleAfter" />
          </section>

          <section>
            <h3 class="mb-3 text-[13px] font-bold uppercase tracking-[0.04em] text-[#888]">Compliance</h3>
            <div class="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div class="rounded-[9px] border border-[#e5e5e5] p-3.5">
                <div class="mb-2 flex items-center justify-between">
                  <p class="text-[13px] font-bold">Insurance</p>
                  <span class="inline-flex h-[22px] items-center rounded-[5px] px-[8px] text-[11px] font-bold uppercase tracking-[0.04em]" :class="expiryClasses(daysUntil(vehicle.insurance_expiry_date))">{{ expiryLabel(daysUntil(vehicle.insurance_expiry_date)) }}</span>
                </div>
                <input v-model="form.insurance_provider" :disabled="!editMode" class="mb-2 h-[38px] w-full rounded-[7px] border border-[#dfdfdf] bg-white px-3 text-[14px] outline-none focus:border-[#111] disabled:border-transparent disabled:bg-transparent disabled:px-0" />
                <input v-model="form.insurance_policy_number" :disabled="!editMode" class="mb-2 h-[38px] w-full rounded-[7px] border border-[#dfdfdf] bg-white px-3 font-mono text-[13px] outline-none focus:border-[#111] disabled:border-transparent disabled:bg-transparent disabled:px-0" />
                <label class="block text-[12px] text-[#777]">
                  Expires
                  <span v-if="!editMode" class="mt-1 block text-[13px] text-[#333]">{{ displayDate(form.insurance_expiry_date) }}</span>
                  <input v-else v-model="form.insurance_expiry_date" type="date" class="mt-1 h-[34px] w-full rounded-[7px] border border-[#dfdfdf] bg-white px-2 text-[13px] outline-none focus:border-[#111]" />
                </label>
              </div>
              <div class="rounded-[9px] border border-[#e5e5e5] p-3.5">
                <div class="mb-2 flex items-center justify-between">
                  <p class="text-[13px] font-bold">Roadworthiness</p>
                  <span class="inline-flex h-[22px] items-center rounded-[5px] px-[8px] text-[11px] font-bold uppercase tracking-[0.04em]" :class="expiryClasses(daysUntil(vehicle.roadworthiness_expiry_date))">{{ expiryLabel(daysUntil(vehicle.roadworthiness_expiry_date)) }}</span>
                </div>
                <input v-model="form.roadworthiness_certificate_number" :disabled="!editMode" class="mb-2 h-[38px] w-full rounded-[7px] border border-[#dfdfdf] bg-white px-3 font-mono text-[13px] outline-none focus:border-[#111] disabled:border-transparent disabled:bg-transparent disabled:px-0" />
                <label class="block text-[12px] text-[#777]">
                  Expires
                  <span v-if="!editMode" class="mt-1 block text-[13px] text-[#333]">{{ displayDate(form.roadworthiness_expiry_date) }}</span>
                  <input v-else v-model="form.roadworthiness_expiry_date" type="date" class="mt-1 h-[34px] w-full rounded-[7px] border border-[#dfdfdf] bg-white px-2 text-[13px] outline-none focus:border-[#111]" />
                </label>
              </div>
            </div>
          </section>

          <section>
            <h3 class="mb-3 text-[13px] font-bold uppercase tracking-[0.04em] text-[#888]">Maintenance summary</h3>
            <div class="grid grid-cols-3 gap-3">
              <div class="rounded-[9px] border border-[#e5e5e5] p-3">
                <p class="truncate text-[16px] font-bold tracking-[-0.01em]">{{ vehicle.maintenance.length }}</p>
                <p class="mt-0.5 text-[11px] text-[#777]">Records</p>
              </div>
              <div class="rounded-[9px] border border-[#e5e5e5] p-3">
                <p class="truncate text-[16px] font-bold tracking-[-0.01em]">{{ formatNaira(totalSpend) }}</p>
                <p class="mt-0.5 text-[11px] text-[#777]">Lifetime spend</p>
              </div>
              <div class="rounded-[9px] border border-[#e5e5e5] p-3">
                <p class="truncate text-[16px] font-bold tracking-[-0.01em]">{{ nextService }}</p>
                <p class="mt-0.5 text-[11px] text-[#777]">Next service</p>
              </div>
            </div>
          </section>

          <div v-if="editMode" class="flex items-center gap-3 border-t border-[#e5e5e5] pt-6">
            <button type="button" class="inline-flex h-[44px] items-center justify-center rounded-[10px] bg-black px-5 text-[16px] font-bold text-white" @click="save" :disabled="isSaving">
              <span v-if="!isSaving">Save</span>
              <span v-else>Saving...</span>
            </button>
            <button type="button" class="inline-flex h-[44px] items-center justify-center rounded-[10px] border border-[#dfdfdf] bg-white px-5 text-[16px] font-semibold text-[#333]" @click="cancelEdit" :disabled="isSaving">Cancel</button>
            <button type="button" class="ml-auto inline-flex h-[44px] items-center justify-center rounded-[10px] border border-[#ef4444] bg-white px-5 text-[16px] font-semibold text-[#ef4444]" @click="remove" :disabled="deleting">
              <span v-if="!deleting">Delete</span>
              <span v-else>Deleting...</span>
            </button>
          </div>
        </div>

        <!-- Seat layout -->
        <SeatMap v-else-if="tab === 'seats'" :seats="vehicle.seat_layout" />

        <!-- Maintenance -->
        <div v-else-if="tab === 'maintenance'">
          <div class="mb-4 flex items-center justify-between">
            <p class="text-[13px] text-[#777]">{{ vehicle.maintenance.length }} record{{ vehicle.maintenance.length === 1 ? '' : 's' }} on this vehicle</p>
            <button v-if="!showMaintenanceForm" type="button" class="inline-flex h-[38px] items-center gap-1.5 rounded-[8px] bg-black px-3.5 text-[13px] font-bold text-white" @click="showMaintenanceForm = true">
              <svg class="h-3.5 w-3.5" viewBox="0 0 20 20" fill="none"><path d="M10 4v12M4 10h12" stroke="currentColor" stroke-width="2" stroke-linecap="round" /></svg>
              Add record
            </button>
          </div>

          <form v-if="showMaintenanceForm" class="mb-4 space-y-3 rounded-[9px] border border-[#e5e5e5] bg-[#fafafa] p-4" @submit.prevent="submitMaintenance">
            <label class="block space-y-1 text-[13px] font-bold">
              <span>Description <span class="text-[#0b7f3a]">*</span></span>
              <input v-model="maintenanceForm.description" class="h-[42px] w-full rounded-[8px] border border-[#dfdfdf] bg-white px-3 text-[15px] outline-none placeholder:text-[#9b9b9b] focus:border-[#111]" placeholder="Brake pad replacement" />
            </label>
            <div class="grid grid-cols-3 gap-3">
              <label class="block space-y-1 text-[13px] font-bold">
                <span>Cost (₦) <span class="text-[#0b7f3a]">*</span></span>
                <input v-model.number="maintenanceForm.cost" type="number" min="0" class="h-[42px] w-full rounded-[8px] border border-[#dfdfdf] bg-white px-3 text-[15px] outline-none focus:border-[#111]" placeholder="45000" />
              </label>
              <label class="block space-y-1 text-[13px] font-bold">
                <span>Performed at <span class="text-[#0b7f3a]">*</span></span>
                <input v-model="maintenanceForm.performed_at" type="date" class="h-[42px] w-full rounded-[8px] border border-[#dfdfdf] bg-white px-3 text-[15px] outline-none focus:border-[#111]" />
              </label>
              <label class="block space-y-1 text-[13px] font-bold">
                <span>Next due at</span>
                <input v-model="maintenanceForm.next_due_at" type="date" class="h-[42px] w-full rounded-[8px] border border-[#dfdfdf] bg-white px-3 text-[15px] outline-none focus:border-[#111]" />
              </label>
            </div>
            <label class="block space-y-1 text-[13px] font-bold">
              <span>Notes</span>
              <textarea v-model="maintenanceForm.notes" rows="2" class="w-full resize-none rounded-[8px] border border-[#dfdfdf] bg-white px-3 py-2 text-[15px] outline-none placeholder:text-[#9b9b9b] focus:border-[#111]" placeholder="Optional detail for the workshop log" />
            </label>
            <div class="flex items-center justify-end gap-2">
              <button type="button" class="rounded-[8px] px-3 py-2 text-[13px] font-semibold text-[#333] hover:bg-white" @click="showMaintenanceForm = false">Cancel</button>
              <button type="submit" class="inline-flex h-[38px] items-center rounded-[8px] bg-[#0b7f3a] px-3.5 text-[13px] font-bold text-white disabled:opacity-40" :disabled="!canSaveMaintenance || isSavingMaintenance">
                <span v-if="!isSavingMaintenance">Save record</span>
                <span v-else>Saving...</span>
              </button>
            </div>
          </form>

          <div v-if="vehicle.maintenance.length === 0" class="rounded-[9px] border border-dashed border-[#dfdfdf] p-10 text-center">
            <p class="text-[14px] text-[#777]">No maintenance recorded for this vehicle yet.</p>
          </div>
          <ol v-else class="space-y-2.5">
            <li v-for="r in sortedMaintenance" :key="r.id" class="rounded-[9px] border border-[#e5e5e5] p-3.5">
              <div class="mb-1.5 flex items-start justify-between gap-3">
                <p class="text-[14px] font-bold">{{ r.description }}</p>
                <p class="flex-shrink-0 text-[14px] font-bold">{{ formatNaira(r.cost) }}</p>
              </div>
              <div class="flex flex-wrap items-center gap-x-3 gap-y-1 text-[12px] text-[#777]">
                <span>Performed {{ formatDate(r.performed_at) }}</span>
                <span v-if="r.next_due_at">
                  Next due {{ formatDate(r.next_due_at) }}
                  <span v-if="daysUntil(r.next_due_at) <= 30" class="ml-1 font-semibold text-[#b45a00]">{{ daysUntil(r.next_due_at) < 0 ? 'overdue' : `in ${daysUntil(r.next_due_at)}d` }}</span>
                </span>
              </div>
              <p v-if="r.notes" class="mt-2 border-t border-[#e5e5e5] pt-2 text-[12px] leading-snug text-[#777]">{{ r.notes }}</p>
            </li>
          </ol>
        </div>
      </div>
    </aside>
  </Transition>
</template>

<script setup>
import { computed, ref, watch } from 'vue'
import { updateVehicle, deleteVehicle, addMaintenanceRecord } from '../services/vehicles'
import {
  VEHICLE_CATALOGUE,
  getMake,
  getModel,
  capacityOf,
  generateSeatLayout,
  daysUntil,
  formatDate,
  formatNaira,
  statusClasses,
  expiryClasses,
  expiryLabel
} from '../lib/fleet'
import SeatMap from '../components/fleet/SeatMap.vue'

const props = defineProps({ vehicle: Object, terminals: { type: Array, default: () => [] } })
const emit = defineEmits(['close', 'updated', 'deleted'])

const tab = ref('overview')
const tabs = computed(() => [
  { id: 'overview', label: 'Overview' },
  { id: 'seats', label: 'Seat layout', count: props.vehicle?.seat_layout?.length ?? 0 },
  { id: 'maintenance', label: 'Maintenance', count: props.vehicle?.maintenance?.length ?? 0 }
])

const editMode = ref(false)
const deleting = ref(false)
const isSaving = ref(false)
const override = ref(null)
const customising = ref(false)

const form = ref(emptyForm())

function emptyForm() {
  return {
    registration_number: '',
    vin: '',
    make: '',
    model: '',
    capacity: 0,
    seat_layout: [],
    year: null,
    terminal_id: '',
    status: 'active',
    insurance_provider: '',
    insurance_policy_number: '',
    insurance_expiry_date: '',
    roadworthiness_certificate_number: '',
    roadworthiness_expiry_date: ''
  }
}

function dateInputValue(value) {
  if (!value) return ''
  return String(value).slice(0, 10)
}

function displayDate(value) {
  if (!value) return '—'
  return formatDate(value)
}

function syncForm(v) {
  if (!v) return
  form.value = {
    registration_number: v.registration_number || '',
    vin: v.vin || '',
    make: v.make || '',
    model: v.model || '',
    capacity: v.capacity || 0,
    seat_layout: v.seat_layout || [],
    year: v.year || null,
    terminal_id: v.terminal_id || '',
    status: v.status || 'active',
    insurance_provider: v.insurance_provider || '',
    insurance_policy_number: v.insurance_policy_number || '',
    insurance_expiry_date: dateInputValue(v.insurance_expiry_date),
    roadworthiness_certificate_number: v.roadworthiness_certificate_number || '',
    roadworthiness_expiry_date: dateInputValue(v.roadworthiness_expiry_date)
  }
  override.value = null
  customising.value = false
  editMode.value = false
  tab.value = 'overview'
}

watch(() => props.vehicle, syncForm, { immediate: true })

function cancelEdit() {
  editMode.value = false
  syncForm(props.vehicle)
}

const selectedMake = computed(() => (form.value.make ? getMake(form.value.make) : undefined))
const selectedModel = computed(() => (form.value.make && form.value.model ? getModel(form.value.make, form.value.model) : undefined))
const layout = computed(() => override.value ?? selectedModel.value?.layout ?? null)
const seatLayout = computed(() => {
  if (override.value) return generateSeatLayout(override.value)
  if (form.value.seat_layout?.length) return form.value.seat_layout
  return layout.value ? generateSeatLayout(layout.value) : []
})

function handleMakeChange(make) {
  form.value.make = make
  form.value.model = ''
  form.value.seat_layout = []
  form.value.capacity = 0
  override.value = null
  customising.value = false
}

function handleModelChange(model) {
  form.value.model = model
  override.value = null
  customising.value = false
  if (model) {
    const modelDefinition = getModel(form.value.make, model)
    form.value.seat_layout = modelDefinition?.layout ? generateSeatLayout(modelDefinition.layout) : []
    form.value.capacity = form.value.seat_layout.length
  }
}

function clamp(value, min, max) {
  if (Number.isNaN(value)) return min
  return Math.max(min, Math.min(max, value))
}

function patchLayout(patch) {
  if (!layout.value) return
  const next = { ...layout.value, ...patch }
  if (next.aisleAfter >= next.columns) next.aisleAfter = next.columns - 1
  if (next.aisleAfter < 1) next.aisleAfter = 1
  if (next.backRowSeats && next.backRowSeats < next.columns) next.backRowSeats = next.columns
  override.value = next
  form.value.seat_layout = generateSeatLayout(next)
  form.value.capacity = form.value.seat_layout.length
}

function resetLayout() {
  override.value = null
  form.value.seat_layout = selectedModel.value ? generateSeatLayout(selectedModel.value.layout) : form.value.seat_layout
  form.value.capacity = form.value.seat_layout.length
}

async function save() {
  if (!props.vehicle) return
  const payload = {
    registration_number: form.value.registration_number.trim().toUpperCase(),
    vin: form.value.vin.trim().toUpperCase(),
    make: form.value.make,
    model: form.value.model,
    capacity: seatLayout.value.length,
    seat_layout: seatLayout.value,
    year: form.value.year,
    terminal_id: form.value.terminal_id || null,
    status: form.value.status,
    insurance_provider: form.value.insurance_provider.trim(),
    insurance_policy_number: form.value.insurance_policy_number.trim(),
    insurance_expiry_date: form.value.insurance_expiry_date,
    roadworthiness_certificate_number: form.value.roadworthiness_certificate_number.trim(),
    roadworthiness_expiry_date: form.value.roadworthiness_expiry_date
  }

  isSaving.value = true
  try {
    const res = await updateVehicle(props.vehicle.id, payload)
    emit('updated', res)
    editMode.value = false
  } catch (err) {
    alert(err.message || 'Failed to update vehicle')
  } finally {
    isSaving.value = false
  }
}

async function remove() {
  if (!props.vehicle) return
  if (!confirm('Delete this vehicle? This action cannot be undone.')) return
  deleting.value = true
  try {
    await deleteVehicle(props.vehicle.id)
    emit('deleted', props.vehicle.id)
  } catch (err) {
    alert(err.message || 'Failed to delete vehicle')
  } finally {
    deleting.value = false
  }
}

const totalSpend = computed(() => (props.vehicle?.maintenance || []).reduce((sum, m) => sum + (m.cost || 0), 0))
const nextService = computed(() => {
  const upcoming = (props.vehicle?.maintenance || []).map((m) => m.next_due_at).filter(Boolean).sort()
  return upcoming.length ? formatDate(upcoming[0]) : '—'
})
const sortedMaintenance = computed(() => [...(props.vehicle?.maintenance || [])].sort((a, b) => b.performed_at.localeCompare(a.performed_at)))

const showMaintenanceForm = ref(false)
const isSavingMaintenance = ref(false)
const maintenanceForm = ref(emptyMaintenanceForm())

function emptyMaintenanceForm() {
  return {
    description: '',
    cost: null,
    performed_at: new Date().toISOString().slice(0, 10),
    next_due_at: '',
    notes: ''
  }
}

const canSaveMaintenance = computed(() => maintenanceForm.value.description.trim() && maintenanceForm.value.cost !== null && maintenanceForm.value.performed_at)

async function submitMaintenance() {
  if (!canSaveMaintenance.value || !props.vehicle) return
  const payload = {
    description: maintenanceForm.value.description.trim(),
    cost: maintenanceForm.value.cost,
    performed_at: maintenanceForm.value.performed_at,
    next_due_at: maintenanceForm.value.next_due_at || null,
    notes: maintenanceForm.value.notes.trim()
  }

  isSavingMaintenance.value = true
  try {
    const res = await addMaintenanceRecord(props.vehicle.id, payload)
    const record = res?.data || res
    const updatedVehicle = {
      ...props.vehicle,
      maintenance: [record?.id ? record : { ...payload, id: String(Date.now()) }, ...props.vehicle.maintenance]
    }
    emit('updated', updatedVehicle)
    maintenanceForm.value = emptyMaintenanceForm()
    showMaintenanceForm.value = false
  } catch (err) {
    alert(err.message || 'Failed to add maintenance record')
  } finally {
    isSavingMaintenance.value = false
  }
}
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
