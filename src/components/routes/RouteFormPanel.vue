<script setup>
import { computed, onMounted, reactive, ref } from 'vue'
import { Plus, RefreshCw } from '@lucide/vue'
import SlideOver from '../ui/SlideOver.vue'
import Field from '../ui/Field.vue'
import ErrorNotice from '../ui/ErrorNotice.vue'
import Spinner from '../ui/Spinner.vue'
import StopoversEditor from './StopoversEditor.vue'
import FaresEditor from './FaresEditor.vue'
import { createRoute, updateRoute } from '../../api/routes'
import { listAllTerminals } from '../../api/terminals'
import { ApiError } from '../../api/http'
import { ROUTE_STATUSES, routeLabel, emptyPrice, stopoversPayload, pricesPayload, validateRoute } from '../../lib/routes'
import { useToast } from '../../stores/toast'
import { fieldClass, fieldErrorClass, primaryButtonClass, ghostButtonClass } from '../../utils/styles'

/** Create (no `route` prop) or edit a route, including its stopovers and fares. */
const props = defineProps({ route: { type: Object, default: null } })
const emit = defineEmits(['close', 'saved'])
const toast = useToast()
const editing = computed(() => Boolean(props.route))
const r = props.route

const form = reactive({
  origin_terminal_id: r?.origin_terminal?.id || '',
  destination_terminal_id: r?.destination_terminal?.id || '',
  distance_km: r?.distance_km || '',
  estimated_duration_minutes: r?.estimated_duration_minutes || '',
  status: r?.status || 'active',
  stopovers: (r?.stopovers || []).map((s) => ({ terminal_id: s.terminal?.id || '', stop_duration_minutes: s.stop_duration_minutes })),
  prices: r
    ? r.prices.map((p) => ({ fare_type: p.fare_type, price: p.price, currency: p.currency, effective_from: String(p.effective_from || '').slice(0, 10), effective_to: String(p.effective_to || '').slice(0, 10) }))
    : [{ ...emptyPrice() }]
})

const terminals = ref([])
const loadingTerminals = ref(true)
const busy = ref(false)
const error = ref(null)
const local = reactive({ stopovers: {}, prices: {} })

onMounted(async () => {
  try {
    terminals.value = await listAllTerminals()
  } catch (e) {
    error.value = e
  } finally {
    loadingTerminals.value = false
  }
})

const serverErr = (name) => (error.value instanceof ApiError ? error.value.fieldError(name) : null) || ''
const fe = (key, apiName) => local[key] || serverErr(apiName) || ''
const cls = (key, apiName) => [fieldClass, fe(key, apiName) ? fieldErrorClass : '']

// Server errors for nested rows arrive as `stopovers.0.terminal_id` / `prices.1.price`.
function nestedErrors(prefix) {
  const out = {}
  const errs = error.value instanceof ApiError ? error.value.errors || {} : {}
  for (const key of Object.keys(errs)) {
    const m = key.match(new RegExp(`^${prefix}\\.(\\d+)\\.`))
    if (m) out[m[1]] = Array.isArray(errs[key]) ? errs[key][0] : errs[key]
  }
  return out
}
const stopErrors = computed(() => ({ ...nestedErrors('stopovers'), ...local.stopovers }))
const priceErrors = computed(() => ({ ...nestedErrors('prices'), ...local.prices }))

const originOptions = computed(() => terminals.value.filter((t) => t.status === 'active' || t.id === form.origin_terminal_id))
const destOptions = computed(() => terminals.value.filter((t) => t.status === 'active' || t.id === form.destination_terminal_id))
const stopOptions = computed(() => terminals.value.filter((t) => t.id !== form.origin_terminal_id && t.id !== form.destination_terminal_id))

const preview = computed(() => {
  const o = terminals.value.find((t) => t.id === form.origin_terminal_id)
  const d = terminals.value.find((t) => t.id === form.destination_terminal_id)
  return o && d ? routeLabel({ origin_terminal: o, destination_terminal: d }) : ''
})

async function submit() {
  error.value = null
  const { errors, ok } = validateRoute(form)
  local.origin = errors.origin
  local.destination = errors.destination
  local.distance_km = errors.distance_km
  local.duration = errors.duration
  local.stopovers = errors.stopovers
  local.prices = errors.prices
  if (!ok) return
  busy.value = true
  try {
    const payload = {
      origin_terminal_id: form.origin_terminal_id,
      destination_terminal_id: form.destination_terminal_id,
      distance_km: Number(form.distance_km),
      estimated_duration_minutes: Math.round(Number(form.estimated_duration_minutes)),
      status: form.status,
      stopovers: stopoversPayload(form.stopovers, terminals.value),
      prices: pricesPayload(form.prices)
    }
    const saved = editing.value ? await updateRoute(props.route.id, payload) : await createRoute(payload)
    toast(editing.value ? 'Route updated' : 'Route created')
    emit('saved', saved)
  } catch (e) {
    error.value = e
  } finally {
    busy.value = false
  }
}
</script>

<template>
  <SlideOver :title="editing ? 'Edit route' : 'Add a route'" :subtitle="preview || 'Origin, destination, stopovers and fares'" width="xl" elevated @close="emit('close')">
    <div v-if="loadingTerminals" class="flex items-center justify-center py-20 text-[#A8A29E]"><Spinner class="w-5 h-5" /></div>
    <form v-else id="route-form" class="px-6 py-6 space-y-8" @submit.prevent="submit">
      <ErrorNotice v-if="error && !(error.status === 422 && error.errors)" :error="error" />
      <p v-else-if="error" class="text-xs text-[#DC2626]">The server rejected some fields. Check the highlighted inputs.</p>

      <section class="space-y-3">
        <h3 class="text-sm font-bold text-[#0C0A09]">Journey</h3>
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <Field label="Origin terminal" required :error="fe('origin', 'origin_terminal_id')">
            <select v-model="form.origin_terminal_id" :class="cls('origin', 'origin_terminal_id')">
              <option value="">Choose terminal</option>
              <option v-for="t in originOptions" :key="t.id" :value="t.id">{{ t.title }} · {{ t.city }}</option>
            </select>
          </Field>
          <Field label="Destination terminal" required :error="fe('destination', 'destination_terminal_id')">
            <select v-model="form.destination_terminal_id" :class="cls('destination', 'destination_terminal_id')">
              <option value="">Choose terminal</option>
              <option v-for="t in destOptions" :key="t.id" :value="t.id">{{ t.title }} · {{ t.city }}</option>
            </select>
          </Field>
        </div>
        <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <Field label="Distance (km)" required :error="fe('distance_km', 'distance_km')">
            <input v-model="form.distance_km" type="number" min="0" step="0.1" placeholder="120.5" :class="cls('distance_km', 'distance_km')" />
          </Field>
          <Field label="Travel time (min)" required :error="fe('duration', 'estimated_duration_minutes')">
            <input v-model="form.estimated_duration_minutes" type="number" min="0" placeholder="150" :class="cls('duration', 'estimated_duration_minutes')" />
          </Field>
          <Field label="Status" :error="serverErr('status')">
            <select v-model="form.status" :class="cls('status', 'status')">
              <option v-for="s in ROUTE_STATUSES" :key="s.id" :value="s.id">{{ s.label }}</option>
            </select>
          </Field>
        </div>
      </section>

      <section>
        <h3 class="text-sm font-bold text-[#0C0A09]">Stopovers</h3>
        <p class="text-[11px] text-[#57534E] mt-0.5 mb-3">In travel order. Saving replaces the stored stopovers.</p>
        <StopoversEditor v-model="form.stopovers" :terminals="stopOptions" :errors="stopErrors" />
      </section>

      <section>
        <h3 class="text-sm font-bold text-[#0C0A09]">Fares</h3>
        <p class="text-[11px] text-[#57534E] mt-0.5 mb-3">Each departure snapshots the standard fare when published. Saving replaces the stored fares.</p>
        <FaresEditor v-model="form.prices" :errors="priceErrors" />
      </section>
    </form>
    <template #footer>
      <span />
      <div class="flex items-center gap-2">
        <button type="button" :class="ghostButtonClass" @click="emit('close')">Cancel</button>
        <button type="submit" form="route-form" :class="primaryButtonClass" :disabled="busy || loadingTerminals">
          <RefreshCw v-if="busy" class="w-3.5 h-3.5 animate-spin" />
          <Plus v-else-if="!editing" class="w-3.5 h-3.5" />
          {{ busy ? 'Saving...' : editing ? 'Save changes' : 'Create route' }}
        </button>
      </div>
    </template>
  </SlideOver>
</template>
