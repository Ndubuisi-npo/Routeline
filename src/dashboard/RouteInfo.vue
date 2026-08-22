<template>
  <Transition name="slide-panel">
    <aside v-if="route" class="fixed bottom-0 right-0 top-0 z-50 flex w-full max-w-[720px] flex-col bg-white shadow-[-18px_0_36px_rgba(0,0,0,0.16)]">
      <header class="flex min-h-[107px] items-start justify-between border-b border-[#e5e5e5] px-[30px] py-8">
        <div>
          <h2 class="text-[24px] font-bold leading-none tracking-[-0.03em]">Route details</h2>
          <p class="mt-2 text-[16px] text-[#555]">View and edit route information.</p>
        </div>
        <div class="flex items-center gap-3">
          <button v-if="!editMode" type="button" class="grid h-8 w-8 cursor-pointer place-items-center rounded hover:bg-[#f3f3f3]" @click="editMode = true" aria-label="Edit route">
            <svg class="h-5 w-5 text-[#555]" viewBox="0 0 20 20" fill="none"><path d="M5.75 13.25 13.75 5.25" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/><path d="M14.75 4.25a1 1 0 0 1 1.5 1.5L7.75 14.25H5.25v-2.5L14.75 4.25Z" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg>
          </button>
          <button type="button" class="grid h-8 w-8 cursor-pointer place-items-center rounded hover:bg-[#f3f3f3]" @click="$emit('close')" aria-label="Close">
            <svg class="h-6 w-6 text-[#555]" viewBox="0 0 20 20" fill="none"><path d="m5 5 10 10M15 5 5 15" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/></svg>
          </button>
        </div>
      </header>

      <div class="flex-1 overflow-y-auto px-[30px] py-8">
        <div class="space-y-6">
          <label class="block space-y-2 text-[15px] font-bold">
            <span>Origin terminal</span>
            <select v-model="form.origin_terminal_id" :disabled="!editMode" class="h-[47px] w-full rounded-[9px] border border-[#dfdfdf] bg-white px-4 text-[18px] outline-none focus:border-[#111] disabled:bg-[#f7f7f7] disabled:text-[#555]">
              <option v-for="t in terminals" :key="t.id" :value="t.id">{{ t.name }}</option>
            </select>
          </label>

          <label class="block space-y-2 text-[15px] font-bold">
            <span>Destination terminal</span>
            <select v-model="form.destination_terminal_id" :disabled="!editMode" class="h-[47px] w-full rounded-[9px] border border-[#dfdfdf] bg-white px-4 text-[18px] outline-none focus:border-[#111] disabled:bg-[#f7f7f7] disabled:text-[#555]">
              <option v-for="t in terminals" :key="t.id" :value="t.id">{{ t.name }}</option>
            </select>
          </label>

          <div class="grid grid-cols-2 gap-3">
            <label class="block space-y-2 text-[15px] font-bold">
              <span>Distance (km)</span>
              <input v-model.number="form.distance_km" type="number" min="0" step="0.1" :disabled="!editMode" class="h-[47px] w-full rounded-[9px] border border-[#dfdfdf] bg-white px-4 text-[18px] outline-none focus:border-[#111] disabled:bg-[#f7f7f7]" />
            </label>

            <label class="block space-y-2 text-[15px] font-bold">
              <span>Duration (minutes)</span>
              <input v-model.number="form.estimated_duration_minutes" type="number" min="0" :disabled="!editMode" class="h-[47px] w-full rounded-[9px] border border-[#dfdfdf] bg-white px-4 text-[18px] outline-none focus:border-[#111] disabled:bg-[#f7f7f7]" />
            </label>
          </div>

          <div class="grid grid-cols-2 gap-3">
            <label class="block space-y-2 text-[15px] font-bold">
              <span>Base fare</span>
              <input v-model.number="form.price" type="number" min="0" step="0.01" :disabled="!editMode" class="h-[47px] w-full rounded-[9px] border border-[#dfdfdf] bg-white px-4 text-[18px] outline-none focus:border-[#111] disabled:bg-[#f7f7f7]" />
            </label>

            <label class="block space-y-2 text-[15px] font-bold">
              <span>Currency</span>
              <input v-model="form.currency" :disabled="!editMode" class="h-[47px] w-full rounded-[9px] border border-[#dfdfdf] bg-white px-4 text-[18px] outline-none focus:border-[#111] disabled:bg-[#f7f7f7]" />
            </label>
          </div>

          <div class="flex items-center justify-between gap-4">
            <div>
              <div class="text-[14px] font-bold">Status</div>
              <div class="mt-2">
                <select v-if="editMode" v-model="form.status" class="h-[38px] rounded-[8px] border border-[#dfdfdf] bg-white px-3 text-[14px] font-semibold outline-none focus:border-[#111]">
                  <option value="active">Active</option>
                  <option value="seasonal">Seasonal</option>
                  <option value="suspended">Suspended</option>
                </select>
                <span v-else class="inline-flex h-[30px] items-center rounded-[5px] px-[10px] text-[12px] font-bold uppercase tracking-[0.04em]" :class="statusClasses(form.status)">{{ form.status }}</span>
              </div>
            </div>

            <div class="text-right">
              <button v-if="editMode" type="button" class="inline-flex h-[44px] items-center justify-center rounded-[10px] bg-black px-5 text-[16px] font-bold text-white" @click="save" :disabled="isSaving">
                <span v-if="!isSaving">Save</span>
                <span v-else>Saving...</span>
              </button>
              <button v-if="editMode" type="button" class="inline-flex h-[44px] items-center justify-center rounded-[10px] border border-[#dfdfdf] bg-white px-5 text-[16px] font-semibold text-[#333] ml-3" @click="cancelEdit" :disabled="isSaving">Cancel</button>
              <button v-else type="button" class="inline-flex h-[44px] items-center justify-center rounded-[10px] border border-[#ef4444] bg-white px-5 text-[16px] font-semibold text-[#ef4444] ml-3" @click="remove" :disabled="deleting">
                <span v-if="!deleting">Delete</span>
                <span v-else>Deleting...</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </aside>
  </Transition>
</template>

<script setup>
import { ref, watch } from 'vue'
import { updateRoute, deleteRoute } from '../services/routes'

const props = defineProps({ route: Object, terminals: { type: Array, default: () => [] } })
const emit = defineEmits(['close', 'updated', 'deleted'])

const editMode = ref(false)
const deleting = ref(false)
const isSaving = ref(false)

const form = ref({
  origin_terminal_id: '',
  destination_terminal_id: '',
  distance_km: 0,
  estimated_duration_minutes: 0,
  status: 'active',
  price: 0,
  currency: 'NGN'
})

function statusClasses(status) {
  if (status === 'active') return 'bg-[#d8f7e5] text-[#07843d]'
  if (status === 'seasonal') return 'bg-[#ffefc2] text-[#b45a00]'
  return 'bg-[#fde2e1] text-[#c81e1e]'
}

function syncForm(r) {
  if (!r) return
  form.value = {
    origin_terminal_id: r.originId || '',
    destination_terminal_id: r.destinationId || '',
    distance_km: r.distanceKm ?? 0,
    estimated_duration_minutes: r.durationMinutes ?? 0,
    status: r.status || 'active',
    price: r.basePrice ?? 0,
    currency: r.currency || 'NGN'
  }
  editMode.value = false
}

watch(() => props.route, syncForm, { immediate: true })

function cancelEdit() {
  editMode.value = false
  syncForm(props.route)
}

async function save() {
  if (!props.route) return
  if (form.value.origin_terminal_id === form.value.destination_terminal_id) {
    alert('Origin and destination terminals must be different.')
    return
  }

  const payload = {
    origin_terminal_id: form.value.origin_terminal_id,
    destination_terminal_id: form.value.destination_terminal_id,
    distance_km: form.value.distance_km || 0,
    estimated_duration_minutes: form.value.estimated_duration_minutes || 0,
    status: form.value.status,
    prices: [
      {
        fare_type: 'standard',
        price: form.value.price || 0,
        currency: form.value.currency || 'NGN'
      }
    ]
  }

  isSaving.value = true
  try {
    const res = await updateRoute(props.route.id, payload)
    emit('updated', res)
    editMode.value = false
  } catch (err) {
    alert(err.message || 'Failed to update route')
  } finally {
    isSaving.value = false
  }
}

async function remove() {
  if (!props.route) return
  if (!confirm('Delete this route? This action cannot be undone.')) return
  deleting.value = true
  try {
    await deleteRoute(props.route.id)
    emit('deleted', props.route.id)
  } catch (err) {
    alert(err.message || 'Failed to delete route')
  } finally {
    deleting.value = false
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
