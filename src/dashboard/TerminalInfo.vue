<template>
  <Transition name="slide-panel">
    <aside v-if="terminal" class="fixed bottom-0 right-0 top-0 z-50 flex w-full max-w-[720px] flex-col bg-white shadow-[-18px_0_36px_rgba(0,0,0,0.16)]">
      <header class="flex min-h-[107px] items-start justify-between border-b border-[#e5e5e5] px-[30px] py-8">
        <div>
          <h2 class="text-[24px] font-bold leading-none tracking-[-0.03em]">Terminal details</h2>
          <p class="mt-2 text-[16px] text-[#555]">View and edit terminal information.</p>
        </div>
        <div class="flex items-center gap-3">
          <button v-if="!editMode" type="button" class="grid h-8 w-8 cursor-pointer place-items-center rounded hover:bg-[#f3f3f3]" @click="editMode = true" aria-label="Edit terminal">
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
            <span>Terminal name</span>
            <input v-model="form.name" :disabled="!editMode" class="h-[47px] w-full rounded-[9px] border border-[#dfdfdf] bg-white px-4 text-[18px] outline-none placeholder:text-[#9b9b9b] focus:border-[#111]" />
          </label>

          <label class="block space-y-2 text-[15px] font-bold">
            <span>Terminal code</span>
            <input v-model="form.code" :disabled="!editMode" class="h-[47px] w-full rounded-[9px] border border-[#dfdfdf] bg-white px-4 text-[18px] outline-none placeholder:text-[#9b9b9b] focus:border-[#111]" />
          </label>

          <label class="block space-y-2 text-[15px] font-bold">
            <span>Country</span>
            <input v-model="form.country" :disabled="!editMode" class="h-[47px] w-full rounded-[9px] border border-[#dfdfdf] bg-white px-4 text-[18px] outline-none placeholder:text-[#9b9b9b] focus:border-[#111]" />
          </label>

          <label class="block space-y-2 text-[15px] font-bold">
            <span>Address</span>
            <input v-model="form.address" :disabled="!editMode" class="h-[47px] w-full rounded-[9px] border border-[#dfdfdf] bg-white px-4 text-[18px] outline-none placeholder:text-[#9b9b9b] focus:border-[#111]" />
          </label>

          <div class="grid grid-cols-2 gap-3">
            <label class="block space-y-2 text-[15px] font-bold">
              <span>City</span>
              <input v-model="form.city" :disabled="!editMode" class="h-[47px] w-full rounded-[9px] border border-[#dfdfdf] bg-white px-4 text-[18px] outline-none placeholder:text-[#9b9b9b] focus:border-[#111]" />
            </label>

            <label class="block space-y-2 text-[15px] font-bold">
              <span>State</span>
              <input v-model="form.state" :disabled="!editMode" class="h-[47px] w-full rounded-[9px] border border-[#dfdfdf] bg-white px-4 text-[18px] outline-none placeholder:text-[#9b9b9b] focus:border-[#111]" />
            </label>
          </div>

          <div class="flex items-center justify-between gap-4">
            <div>
              <div class="text-[14px] font-bold">Status</div>
              <div class="mt-2">
                <button type="button" class="inline-flex h-[38px] items-center rounded-[8px] px-3 text-[14px] font-semibold" :class="form.status === 'Active' ? 'bg-[#d8f7e5] text-[#07843d]' : 'bg-[#ffefc2] text-[#b45a00]'" @click="editMode ? confirmToggle() : null" :disabled="!editMode || isToggling">
                  <span v-if="!isToggling">{{ form.status }}</span>
                  <span v-else>Updating...</span>
                </button>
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

      <div v-if="showConfirm" class="fixed inset-0 z-60 grid place-items-center bg-black/40">
        <div class="w-[420px] rounded bg-white p-6">
          <h3 class="text-lg font-bold">Confirm</h3>
          <p class="mt-3">Are you sure you want to {{ toggleTargetStatus === 'Active' ? 'activate' : 'deactivate' }} this terminal?</p>
          <div class="mt-6 flex justify-end gap-3">
            <button type="button" class="inline-flex h-[40px] items-center justify-center rounded border border-[#dfdfdf] px-4" @click="showConfirm = false">Cancel</button>
            <button type="button" class="inline-flex h-[40px] items-center justify-center rounded bg-black px-4 text-white" @click="doToggle">Yes, proceed</button>
          </div>
        </div>
      </div>
    </aside>
  </Transition>
</template>

<script setup>
import { ref, watch } from 'vue'
import { updateTerminal, deleteTerminal } from '../services/terminals'

const props = defineProps({ terminal: Object })
const emit = defineEmits(['close', 'updated', 'deleted'])

const editMode = ref(false)
const deleting = ref(false)
const showConfirm = ref(false)
const toggleTargetStatus = ref('')
const isSaving = ref(false)
const isToggling = ref(false)

const form = ref({ name: '', code: '', country: '', address: '', city: '', state: '', status: 'Active' })

watch(() => props.terminal, (t) => {
  if (t) {
    form.value = {
      name: t.name || t.title || '',
      code: t.code || '',
      country: t.country || '',
      address: t.address || '',
      city: t.city || '',
      state: t.state || '',
      status: t.status || 'Active'
    }
    editMode.value = false
  }
}, { immediate: true })

function cancelEdit() {
  editMode.value = false
  // reset form to props
  if (props.terminal) {
    form.value = {
      name: props.terminal.name || props.terminal.title || '',
      code: props.terminal.code || '',
      country: props.terminal.country || '',
      address: props.terminal.address || '',
      city: props.terminal.city || '',
      state: props.terminal.state || '',
      status: props.terminal.status || 'Active'
    }
  }
}

async function save() {
  if (!props.terminal) return
  const payload = {
    title: form.value.name,
    code: form.value.code,
    country: form.value.country,
    address: form.value.address,
    city: form.value.city,
    state: form.value.state,
    status: form.value.status
  }

  isSaving.value = true
  try {
    const res = await updateTerminal(props.terminal.id, payload)
    emit('updated', res)
    editMode.value = false
  } catch (err) {
    alert(err.message || 'Failed to update')
  } finally {
    isSaving.value = false
  }
}

function confirmToggle() {
  if (!editMode.value) return
  toggleTargetStatus.value = form.value.status === 'Active' ? 'Inactive' : 'Active'
  showConfirm.value = true
}

async function doToggle() {
  if (!props.terminal) return
  const newStatus = toggleTargetStatus.value
  showConfirm.value = false
  // Server expects full payload for PUT — send full fields
  const payload = {
    title: form.value.name,
    code: form.value.code,
    country: form.value.country,
    address: form.value.address,
    city: form.value.city,
    state: form.value.state,
    status: newStatus
  }

  isToggling.value = true
  try {
    const res = await updateTerminal(props.terminal.id, payload)
    form.value.status = newStatus
    emit('updated', res)
  } catch (err) {
    alert(err.message || 'Failed to update status')
  } finally {
    isToggling.value = false
  }
}

async function remove() {
  if (!props.terminal) return
  if (!confirm('Delete this terminal? This action cannot be undone.')) return
  deleting.value = true
  try {
    await deleteTerminal(props.terminal.id)
    emit('deleted', props.terminal.id)
  } catch (err) {
    alert(err.message || 'Failed to delete')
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
