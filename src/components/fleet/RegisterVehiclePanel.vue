<script setup>
// Registers a vehicle (POST /api/vehicles) or edits one (PUT /api/vehicles/{id}).
// A new photo goes as multipart (POST with _method=PUT on update, handled by api/vehicles.js).
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { AlertCircle, Bus, Calendar, FileCheck2, Fingerprint, Hash, ImagePlus, MapPin, Plus, RotateCcw, Save, ShieldCheck, Sliders, Trash2, Users } from '@lucide/vue'
import SlideOver from '../ui/SlideOver.vue'
import Field from '../ui/Field.vue'
import ErrorNotice from '../ui/ErrorNotice.vue'
import Spinner from '../ui/Spinner.vue'
import SeatMap from './SeatMap.vue'
import { createVehicle, updateVehicle } from '../../api/vehicles'
import { listAllTerminals } from '../../api/terminals'
import { API_BASE_URL } from '../../config'
import {
  VEHICLE_STATUSES,
  VEHICLE_CATALOGUE,
  VIN_LENGTH,
  generateSeatLayout,
  capacityOf,
  getMake,
  getModel,
  validateImageFile
} from '../../lib/fleet'
import { LICENCE_CLASSES, licenceLabel, requiredClassForCapacity } from '../../lib/licence'
import { useToast } from '../../stores/toast'
import { fieldClass, fieldErrorClass, ghostButtonClass, primaryButtonClass, secondaryButtonClass } from '../../utils/styles'

const props = defineProps({
  /** Pass a vehicle to edit it instead of registering a new one. */
  vehicle: { type: Object, default: null }
})
const emit = defineEmits(['close', 'saved'])
const toast = useToast()
const editing = computed(() => Boolean(props.vehicle))

const v = props.vehicle
const form = ref({
  registration_number: v?.registration_number || '',
  vin: v?.vin || '',
  make: v?.make || '',
  model: v?.model || '',
  year: String(v?.year || new Date().getFullYear()),
  insurance_provider: v?.insurance_provider || '',
  insurance_policy_number: v?.insurance_policy_number || '',
  insurance_expiry_date: String(v?.insurance_expiry_date || '').slice(0, 10),
  roadworthiness_certificate_number: v?.roadworthiness_certificate_number || '',
  roadworthiness_expiry_date: String(v?.roadworthiness_expiry_date || '').slice(0, 10),
  status: v?.status || 'active',
  terminal_id: v?.terminal_id || ''
})

/** Null means "use the model's factory layout". */
const override = ref(null)
/** When editing, the stored seat map is kept until the make/model or layout is changed. */
const layoutDirty = ref(!props.vehicle)
const customising = ref(false)
const saving = ref(false)
const error = ref(null)
const terminals = ref([])
const loadError = ref(null)

/** 'auto' follows the capacity; '' means any licence class may drive it. */
const reqChoice = ref(v ? v.required_licence_class || '' : 'auto')

const photo = ref(null)
const photoPreview = ref('')
const photoError = ref('')
const removePhoto = ref(false)
const fileInput = ref(null)

onMounted(async () => {
  try {
    terminals.value = await listAllTerminals()
  } catch (e) {
    loadError.value = e
  }
})
onBeforeUnmount(() => {
  if (photoPreview.value) URL.revokeObjectURL(photoPreview.value)
})

const set = (key, value) => {
  form.value[key] = value
}
const fe = (name) => error.value?.fieldError?.(name) || ''

const makeOptions = computed(() => {
  const names = VEHICLE_CATALOGUE.map((m) => m.name)
  return form.value.make && !names.includes(form.value.make) ? [...names, form.value.make] : names
})
const selectedMake = computed(() => (form.value.make ? getMake(form.value.make) : undefined))
const modelOptions = computed(() => {
  const names = selectedMake.value?.models.map((m) => m.name) || []
  return form.value.model && !names.includes(form.value.model) ? [...names, form.value.model] : names
})
const selectedModel = computed(() => (form.value.make && form.value.model ? getModel(form.value.make, form.value.model) : undefined))

const layout = computed(() => override.value ?? selectedModel.value?.layout ?? null)
const seatLayout = computed(() => {
  if (editing.value && !layoutDirty.value) return props.vehicle.seat_layout
  return layout.value ? generateSeatLayout(layout.value) : []
})
const capacity = computed(() => seatLayout.value.length || (editing.value && !layoutDirty.value ? props.vehicle.capacity : 0))
const suggestedClass = computed(() => requiredClassForCapacity(capacity.value))
const aisleAfter = computed(() => layout.value?.aisleAfter || (Math.max(0, ...seatLayout.value.map((s) => Number(s.column) || 0)) >= 4 ? 2 : 1))

function onMake(make) {
  form.value.make = make
  form.value.model = ''
  override.value = null
  customising.value = false
  layoutDirty.value = true
}
function onModel(model) {
  form.value.model = model
  override.value = null
  customising.value = false
  layoutDirty.value = true
}
function patchLayout(patch) {
  if (!layout.value) return
  const next = { ...layout.value, ...patch }
  if (next.aisleAfter >= next.columns) next.aisleAfter = next.columns - 1
  if (next.aisleAfter < 1) next.aisleAfter = 1
  if (next.backRowSeats && next.backRowSeats < next.columns) next.backRowSeats = next.columns
  override.value = next
  layoutDirty.value = true
}
function resetLayout() {
  override.value = null
}
const clamp = (value, min, max) => (Number.isNaN(value) ? min : Math.max(min, Math.min(max, value)))

function onFile(e) {
  const file = e.target.files?.[0]
  e.target.value = ''
  if (!file) return
  photoError.value = validateImageFile(file)
  if (photoError.value) return
  if (photoPreview.value) URL.revokeObjectURL(photoPreview.value)
  photo.value = file
  photoPreview.value = URL.createObjectURL(file)
  removePhoto.value = false
}
function clearPhoto() {
  if (photoPreview.value) URL.revokeObjectURL(photoPreview.value)
  photo.value = null
  photoPreview.value = ''
  photoError.value = ''
  if (editing.value && props.vehicle.vehicle_image) removePhoto.value = true
}
const currentImage = computed(() => {
  if (photoPreview.value) return photoPreview.value
  if (removePhoto.value || !props.vehicle?.vehicle_image) return ''
  const src = props.vehicle.vehicle_image
  return /^(https?:|data:|blob:)/.test(src) ? src : `${API_BASE_URL}/${String(src).replace(/^\//, '')}`
})

const vinFilled = computed(() => form.value.vin.trim().length > 0)
const vinValid = computed(() => !vinFilled.value || form.value.vin.trim().length === VIN_LENGTH)
const canSubmit = computed(
  () =>
    form.value.registration_number.trim() &&
    vinValid.value &&
    (editing.value || vinFilled.value) &&
    form.value.make &&
    form.value.model &&
    form.value.year &&
    capacity.value > 0 &&
    !photoError.value
)

async function submit() {
  if (!canSubmit.value || saving.value) return
  saving.value = true
  error.value = null
  const f = form.value
  const payload = {
    registration_number: f.registration_number.trim().toUpperCase(),
    vin: f.vin.trim().toUpperCase(),
    make: f.make,
    model: f.model,
    year: Number(f.year),
    capacity: capacity.value,
    required_licence_class: reqChoice.value === 'auto' ? suggestedClass.value : reqChoice.value || null,
    insurance_provider: f.insurance_provider.trim(),
    insurance_policy_number: f.insurance_policy_number.trim(),
    insurance_expiry_date: f.insurance_expiry_date || null,
    roadworthiness_certificate_number: f.roadworthiness_certificate_number.trim(),
    roadworthiness_expiry_date: f.roadworthiness_expiry_date || null,
    status: f.status,
    terminal_id: f.terminal_id || null
  }
  if (!editing.value || layoutDirty.value) payload.seat_layout = seatLayout.value
  if (photo.value) payload.vehicle_image = photo.value
  else if (editing.value && removePhoto.value) payload.vehicle_image = null
  try {
    const saved = editing.value ? await updateVehicle(props.vehicle.id, payload) : await createVehicle(payload)
    toast(editing.value ? `${payload.registration_number} updated` : `${payload.registration_number} registered with ${capacity.value} seats`)
    emit('saved', saved)
  } catch (e) {
    error.value = e
  } finally {
    saving.value = false
  }
}

const withIcon = fieldClass + ' !pl-9'
const iconClass = 'absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#A8A29E] pointer-events-none'
const sections = [
  { title: 'Vehicle identity', description: 'Registration details and where the bus is based.' },
  { title: 'Model & seating', description: 'Each model carries its own factory seat plan.' },
  { title: 'Compliance documents', description: 'Insurance and roadworthiness. Expiry dates drive fleet alerts.' }
]
</script>

<template>
  <SlideOver
    :title="editing ? 'Edit vehicle' : 'Register a new vehicle'"
    :subtitle="editing ? `${vehicle.registration_number} · changes apply to future departures.` : 'Add a bus to the fleet with its compliance documents and seat plan.'"
    width="xl"
    @close="emit('close')"
  >
    <form id="vehicle-form" class="px-6 py-6 space-y-7" @submit.prevent="submit">
      <ErrorNotice v-if="loadError" :error="loadError" />
      <ErrorNotice v-if="error" :error="error" />

      <!-- 1 · Identity -->
      <section>
        <div class="flex items-start gap-2.5 mb-3">
          <div class="w-5 h-5 rounded-full bg-[#0C0A09] text-white text-[10px] font-bold flex items-center justify-center flex-shrink-0 mt-0.5">1</div>
          <div class="min-w-0">
            <h3 class="text-sm font-bold text-[#0C0A09]">{{ sections[0].title }}</h3>
            <p class="text-[11px] text-[#57534E] mt-0.5">{{ sections[0].description }}</p>
          </div>
        </div>
        <div class="space-y-3">
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Field label="Registration number" required :error="fe('registration_number')">
              <div class="relative">
                <Hash :class="iconClass" />
                <input v-model="form.registration_number" :class="[withIcon, 'font-mono uppercase', fe('registration_number') ? fieldErrorClass : '']" placeholder="LND-234-XY" />
              </div>
            </Field>
            <Field label="VIN" :required="!editing" :error="!vinValid ? `VIN must be exactly ${VIN_LENGTH} characters` : fe('vin')">
              <div class="relative">
                <Fingerprint :class="iconClass" />
                <input
                  v-model="form.vin"
                  :class="[withIcon, 'font-mono uppercase', !vinValid || fe('vin') ? fieldErrorClass : '']"
                  placeholder="1HGCM82633A004352"
                  :maxlength="VIN_LENGTH"
                />
              </div>
              <template #hint>{{ form.vin.length }}/{{ VIN_LENGTH }} characters</template>
            </Field>
          </div>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Field label="Assigned terminal" :error="fe('terminal_id')">
              <div class="relative">
                <MapPin :class="iconClass" />
                <select v-model="form.terminal_id" :class="withIcon + ' appearance-none'">
                  <option value="">Not assigned</option>
                  <option v-for="t in terminals" :key="t.id" :value="t.id">{{ t.title }}{{ t.city ? ` · ${t.city}` : '' }}</option>
                </select>
              </div>
            </Field>
            <Field label="Status" :error="fe('status')">
              <select v-model="form.status" :class="fieldClass + ' appearance-none'">
                <option v-for="s in VEHICLE_STATUSES" :key="s.id" :value="s.id">{{ s.label }}</option>
              </select>
            </Field>
          </div>

          <!-- Photo -->
          <Field label="Vehicle photo" :error="photoError || fe('vehicle_image')" hint="JPEG, PNG, GIF or WEBP, up to 2 MB.">
            <div class="flex items-center gap-3">
              <div class="w-20 h-14 rounded-lg border border-[#E7E5E4] bg-[#F5F5F4] flex items-center justify-center overflow-hidden flex-shrink-0">
                <img v-if="currentImage" :src="currentImage" alt="Vehicle" class="w-full h-full object-cover" />
                <Bus v-else class="w-5 h-5 text-[#A8A29E]" />
              </div>
              <input ref="fileInput" type="file" accept="image/jpeg,image/png,image/gif,image/webp" class="hidden" @change="onFile" />
              <button type="button" :class="secondaryButtonClass" @click="fileInput.click()">
                <ImagePlus class="w-4 h-4" />
                {{ currentImage ? 'Replace photo' : 'Upload photo' }}
              </button>
              <button v-if="currentImage" type="button" :class="ghostButtonClass" @click="clearPhoto">
                <Trash2 class="w-4 h-4" />
                Remove
              </button>
            </div>
          </Field>
        </div>
      </section>

      <!-- 2 · Model & seating -->
      <section>
        <div class="flex items-start gap-2.5 mb-3">
          <div class="w-5 h-5 rounded-full bg-[#0C0A09] text-white text-[10px] font-bold flex items-center justify-center flex-shrink-0 mt-0.5">2</div>
          <div class="min-w-0">
            <h3 class="text-sm font-bold text-[#0C0A09]">{{ sections[1].title }}</h3>
            <p class="text-[11px] text-[#57534E] mt-0.5">{{ sections[1].description }}</p>
          </div>
        </div>
        <div class="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-4">
          <Field label="Make" required :error="fe('make')">
            <select :value="form.make" :class="fieldClass + ' appearance-none'" @change="onMake($event.target.value)">
              <option value="">Select make</option>
              <option v-for="m in makeOptions" :key="m" :value="m">{{ m }}</option>
            </select>
          </Field>
          <Field label="Model" required :error="fe('model')">
            <select :value="form.model" :class="fieldClass + ' appearance-none'" :disabled="!form.make" @change="onModel($event.target.value)">
              <option value="">{{ form.make ? 'Select model' : 'Select a make first' }}</option>
              <option v-for="name in modelOptions" :key="name" :value="name">
                {{ name }}<template v-if="getModel(form.make, name)"> · {{ capacityOf(getModel(form.make, name).layout) }} seats</template>
              </option>
            </select>
          </Field>
          <Field label="Year" required :error="fe('year')">
            <input v-model="form.year" type="number" min="1990" max="2030" :class="fieldClass" placeholder="2022" />
          </Field>
        </div>

        <div v-if="!seatLayout.length" class="border border-dashed border-[#E7E5E4] rounded-lg p-8 text-center">
          <Bus class="w-5 h-5 text-[#A8A29E] mx-auto mb-2" />
          <p class="text-xs text-[#57534E]">Select a make and model to load its seat layout.</p>
        </div>
        <template v-else>
          <div class="flex flex-wrap items-center justify-between gap-2 mb-3 p-3 bg-[#DCFCE7]/40 border border-[#15803D]/20 rounded-lg">
            <div class="flex items-center gap-2 min-w-0">
              <Users class="w-4 h-4 text-[#15803D] flex-shrink-0" />
              <p class="text-xs text-[#0C0A09]">
                <span class="font-bold">{{ capacity }} seats</span>
                <span class="text-[#57534E]">
                  <template v-if="selectedModel && layout"> · {{ selectedModel.arrangement }} · {{ layout.rows }} rows<template v-if="layout.backRowSeats"> · {{ layout.backRowSeats }}-seat rear bench</template></template>
                  · needs {{ licenceLabel(suggestedClass) }}
                </span>
              </p>
            </div>
            <div v-if="layout" class="flex items-center gap-2">
              <button v-if="override" type="button" class="text-[11px] font-semibold text-[#57534E] hover:text-[#0C0A09] flex items-center gap-1 transition-colors cursor-pointer" @click="resetLayout">
                <RotateCcw class="w-3 h-3" />
                Reset to default
              </button>
              <button type="button" class="text-[11px] font-semibold text-[#15803D] hover:text-[#166534] flex items-center gap-1 transition-colors cursor-pointer" @click="customising = !customising">
                <Sliders class="w-3 h-3" />
                {{ customising ? 'Hide' : 'Customise' }}
              </button>
            </div>
          </div>

          <div v-if="customising && layout" class="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-3 p-3 border border-[#E7E5E4] rounded-lg bg-[#FAFAF9] animate-fadeIn">
            <Field label="Rows">
              <input type="number" min="1" max="20" :class="fieldClass" :value="layout.rows" @input="patchLayout({ rows: clamp(Number($event.target.value), 1, 20) })" />
            </Field>
            <Field label="Seats across">
              <input type="number" min="2" max="6" :class="fieldClass" :value="layout.columns" @input="patchLayout({ columns: clamp(Number($event.target.value), 2, 6) })" />
            </Field>
            <Field label="Aisle after">
              <select :class="fieldClass + ' appearance-none'" :value="layout.aisleAfter" @change="patchLayout({ aisleAfter: Number($event.target.value) })">
                <option v-for="n in layout.columns - 1" :key="n" :value="n">Column {{ n }}</option>
              </select>
            </Field>
            <Field label="Rear bench">
              <select :class="fieldClass + ' appearance-none'" :value="layout.backRowSeats ?? 0" @change="patchLayout({ backRowSeats: Number($event.target.value) === 0 ? undefined : Number($event.target.value) })">
                <option :value="0">None</option>
                <option v-for="n in [4, 5, 6]" :key="n" :value="n">{{ n }} seats</option>
              </select>
            </Field>
          </div>

          <SeatMap :seats="seatLayout" :aisle-after="aisleAfter" />

          <div class="mt-4">
            <Field
              label="Required licence class"
              :error="fe('required_licence_class')"
              hint="Drivers below this class are blocked from being assigned to the vehicle."
            >
              <select v-model="reqChoice" :class="fieldClass + ' appearance-none'">
                <option value="auto">Automatic · {{ licenceLabel(suggestedClass) }} for {{ capacity }} seats</option>
                <option value="">Any licence class</option>
                <option v-for="c in LICENCE_CLASSES" :key="c.id" :value="c.id">{{ c.label }} — {{ c.description }}</option>
              </select>
            </Field>
          </div>
        </template>
      </section>

      <!-- 3 · Compliance -->
      <section>
        <div class="flex items-start gap-2.5 mb-3">
          <div class="w-5 h-5 rounded-full bg-[#0C0A09] text-white text-[10px] font-bold flex items-center justify-center flex-shrink-0 mt-0.5">3</div>
          <div class="min-w-0">
            <h3 class="text-sm font-bold text-[#0C0A09]">{{ sections[2].title }}</h3>
            <p class="text-[11px] text-[#57534E] mt-0.5">{{ sections[2].description }}</p>
          </div>
        </div>
        <div class="space-y-4">
          <div class="p-4 bg-[#FAFAF9] border border-[#E7E5E4] rounded-lg">
            <div class="flex items-center gap-1.5 mb-3">
              <ShieldCheck class="w-3.5 h-3.5 text-[#0C0A09]" />
              <p class="text-xs font-bold text-[#0C0A09]">Insurance</p>
            </div>
            <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <Field label="Provider" :error="fe('insurance_provider')">
                <input v-model="form.insurance_provider" :class="fieldClass" placeholder="Leadway Assurance" />
              </Field>
              <Field label="Policy number" :error="fe('insurance_policy_number')">
                <input v-model="form.insurance_policy_number" :class="fieldClass + ' font-mono'" placeholder="LW/MOT/2024/88213" />
              </Field>
              <Field label="Expiry date" :error="fe('insurance_expiry_date')">
                <div class="relative">
                  <Calendar :class="iconClass" />
                  <input v-model="form.insurance_expiry_date" type="date" :class="withIcon" />
                </div>
              </Field>
            </div>
          </div>

          <div class="p-4 bg-[#FAFAF9] border border-[#E7E5E4] rounded-lg">
            <div class="flex items-center gap-1.5 mb-3">
              <FileCheck2 class="w-3.5 h-3.5 text-[#0C0A09]" />
              <p class="text-xs font-bold text-[#0C0A09]">Roadworthiness</p>
            </div>
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <Field label="Certificate number" :error="fe('roadworthiness_certificate_number')">
                <input v-model="form.roadworthiness_certificate_number" :class="fieldClass + ' font-mono'" placeholder="RW-LAG-4471902" />
              </Field>
              <Field label="Expiry date" :error="fe('roadworthiness_expiry_date')">
                <div class="relative">
                  <Calendar :class="iconClass" />
                  <input v-model="form.roadworthiness_expiry_date" type="date" :class="withIcon" />
                </div>
              </Field>
            </div>
          </div>
          <p v-if="!form.insurance_expiry_date || !form.roadworthiness_expiry_date" class="text-[11px] text-[#57534E] flex items-start gap-1">
            <AlertCircle class="w-3 h-3 mt-0.5 flex-shrink-0" />
            Without both expiry dates the vehicle cannot be checked for road readiness.
          </p>
        </div>
      </section>
    </form>

    <template #footer>
      <button type="button" :class="ghostButtonClass" @click="emit('close')">Cancel</button>
      <button form="vehicle-form" type="submit" :disabled="!canSubmit || saving" :class="primaryButtonClass">
        <Spinner v-if="saving" class="w-3.5 h-3.5" />
        <Save v-else-if="editing" class="w-3.5 h-3.5" />
        <Plus v-else class="w-3.5 h-3.5" />
        {{ saving ? (editing ? 'Saving...' : 'Registering...') : editing ? 'Save changes' : 'Register vehicle' }}
      </button>
    </template>
  </SlideOver>
</template>
