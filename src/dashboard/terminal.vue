<template>
  <section class="px-10 py-11">
    <div class="mb-8 flex items-start justify-between gap-6">
      <div>
        <h1 class="text-[32px] font-bold leading-none tracking-[-0.04em]">Terminals</h1>
        <p class="mt-3 text-[18px] text-[#2d2d2d]">Manage your terminals and create new locations for operations.</p>
      </div>
      <button type="button" class="flex h-[46px] cursor-pointer items-center gap-3 rounded-[9px] bg-black px-5 text-[18px] font-bold text-white hover:bg-[#202020]" @click="openDrawer">
        <svg class="h-5 w-5" viewBox="0 0 20 20" fill="none" aria-hidden="true">
          <path d="M10 4v12M4 10h12" stroke="currentColor" stroke-width="2" stroke-linecap="round" />
        </svg>
        Add terminal
      </button>
    </div>

    <div class="mb-5 grid grid-cols-[1fr_238px] gap-3">
      <label class="relative block">
        <svg class="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-[#9b9b9b]" viewBox="0 0 20 20" fill="none" aria-hidden="true">
          <circle cx="9" cy="9" r="5.5" stroke="currentColor" stroke-width="1.5" />
          <path d="m13 13 3 3" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" />
        </svg>
        <input v-model="terminalSearch" class="h-[47px] w-full rounded-[9px] border border-[#dfdfdf] bg-white pl-12 pr-4 text-[18px] outline-none placeholder:text-[#9b9b9b] focus:border-[#111]" placeholder="Search by terminal, code, city or state..." />
      </label>

      <label class="relative block">
        <svg class="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-[#9b9b9b]" viewBox="0 0 20 20" fill="none" aria-hidden="true">
          <path d="M4 5h12l-5 6v3.5l-2 1V11L4 5Z" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round" />
        </svg>
        <select v-model="statusFilter" class="h-[47px] w-full appearance-none rounded-[9px] border border-[#dfdfdf] bg-white pl-12 pr-10 text-[17px] outline-none focus:border-[#111]">
          <option value="All">All statuses</option>
          <option value="Active">Active</option>
          <option value="Inactive">Inactive</option>
        </select>
      </label>
    </div>

    <div class="overflow-hidden rounded-[12px] border border-[#e0e0e0] bg-white">
      <table class="w-full border-collapse">
        <thead>
          <tr class="h-[49px] border-b border-[#e5e5e5] text-left text-[13px] font-bold uppercase tracking-[0.06em] text-[#444]">
            <th class="w-[24%] px-6">Terminal name</th>
            <th class="w-[16%] px-4">Code</th>
            <th class="w-[28%] px-4">Address</th>
            <th class="w-[16%] px-4">City / state</th>
            <th class="w-[12%] px-4">Status</th>
            <th class="w-[4%] px-4"></th>
          </tr>
        </thead>
        <tbody v-if="isLoading">
          <tr v-for="n in 6" :key="'skeleton-' + n" class="h-[76px] border-b border-[#e5e5e5]">
            <td class="px-6"><div class="h-[16px] w-[70%] animate-pulse rounded bg-[#ececec]"></div></td>
            <td class="px-4"><div class="h-[16px] w-[60%] animate-pulse rounded bg-[#ececec]"></div></td>
            <td class="px-4"><div class="h-[16px] w-[80%] animate-pulse rounded bg-[#ececec]"></div></td>
            <td class="px-4"><div class="h-[16px] w-[65%] animate-pulse rounded bg-[#ececec]"></div></td>
            <td class="px-4"><div class="h-[22px] w-[70px] animate-pulse rounded-[5px] bg-[#ececec]"></div></td>
            <td class="px-4"></td>
          </tr>
        </tbody>
        <tbody v-else>
          <tr v-for="terminal in filteredTerminals" :key="terminal.code" class="h-[76px] border-b border-[#e5e5e5] hover:bg-[#fafafa] cursor-pointer" @click="openTerminal(terminal)">
            <td class="px-6 text-[16px] font-semibold text-[#111]">{{ terminal.name }}</td>
            <td class="px-4 text-[16px] text-[#333]">{{ terminal.code }}</td>
            <td class="px-4 text-[16px] text-[#333]">{{ terminal.address }}</td>
            <td class="px-4 text-[16px] text-[#333]">{{ terminal.city }}, {{ terminal.state }}</td>
            <td class="px-4">
              <span class="inline-flex h-[30px] items-center rounded-[5px] px-[10px] text-[12px] font-bold uppercase tracking-[0.04em]" :class="terminal.status === 'Active' ? 'bg-[#d8f7e5] text-[#07843d]' : 'bg-[#ffefc2] text-[#b45a00]'">{{ terminal.status }}</span>
            </td>
            <td class="px-4 text-right">
            </td>
          </tr>
          <tr v-if="filteredTerminals.length === 0" class="h-[80px]">
            <td colspan="6" class="px-6 text-[16px] text-[#666]">No terminals match your search or filter.</td>
          </tr>
        </tbody>
      </table>
    </div>

    <Transition name="fade">
      <div v-if="isDrawerOpen" class="fixed inset-0 z-30 bg-black/40" @click="closeDrawer"></div>
    </Transition>

    <Transition name="fade">
      <div v-if="selectedTerminal">
        <TerminalInfo :terminal="selectedTerminal" @close="closeTerminal" @updated="handleUpdated" @deleted="handleDeleted" />
      </div>
    </Transition>

    <Transition name="slide-panel">
      <aside v-if="isDrawerOpen" class="fixed bottom-0 right-0 top-0 z-40 flex w-full max-w-[720px] flex-col bg-white shadow-[-18px_0_36px_rgba(0,0,0,0.16)]">
        <header class="flex min-h-[107px] items-start justify-between border-b border-[#e5e5e5] px-[30px] py-8">
          <div>
            <h2 class="text-[24px] font-bold leading-none tracking-[-0.03em]">Add a new terminal</h2>
            <p class="mt-2 text-[16px] text-[#555]">Enter terminal details so it can be used across your operations.</p>
          </div>
          <button type="button" class="grid h-8 w-8 cursor-pointer place-items-center rounded hover:bg-[#f3f3f3]" @click="closeDrawer" aria-label="Close add terminal panel">
            <svg class="h-6 w-6 text-[#555]" viewBox="0 0 20 20" fill="none" aria-hidden="true">
              <path d="m5 5 10 10M15 5 5 15" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" />
            </svg>
          </button>
        </header>

        <div class="flex-1 overflow-y-auto px-[30px] py-8">
          <div class="space-y-6">
            <label class="block space-y-2 text-[15px] font-bold">
              <span>Terminal name <span class="text-[#0b7f3a]">*</span></span>
              <input v-model="terminalForm.name" class="h-[47px] w-full rounded-[9px] border border-[#dfdfdf] bg-white px-4 text-[18px] outline-none placeholder:text-[#9b9b9b] focus:border-[#111]" placeholder="e.g. Lagos Central Terminal" />
            </label>

            <label class="block space-y-2 text-[15px] font-bold">
              <span>Terminal code <span class="text-[#0b7f3a]">*</span></span>
              <input v-model="terminalForm.code" class="h-[47px] w-full rounded-[9px] border border-[#dfdfdf] bg-white px-4 text-[18px] outline-none placeholder:text-[#9b9b9b] focus:border-[#111]" placeholder="e.g. LAT-001" />
            </label>

            <label class="block space-y-2 text-[15px] font-bold">
              <span>Country <span class="text-[#0b7f3a]">*</span></span>
              <input v-model="terminalForm.country" class="h-[47px] w-full rounded-[9px] border border-[#dfdfdf] bg-white px-4 text-[18px] outline-none placeholder:text-[#9b9b9b] focus:border-[#111]" placeholder="e.g. NG" />
            </label>

            <label class="block space-y-2 text-[15px] font-bold">
              <span>Address <span class="text-[#0b7f3a]">*</span></span>
              <input v-model="terminalForm.address" class="h-[47px] w-full rounded-[9px] border border-[#dfdfdf] bg-white px-4 text-[18px] outline-none placeholder:text-[#9b9b9b] focus:border-[#111]" placeholder="Street address, building or area" />
            </label>

            <div class="grid grid-cols-2 gap-3">
              <label class="block space-y-2 text-[15px] font-bold">
                <span>City <span class="text-[#0b7f3a]">*</span></span>
                <input v-model="terminalForm.city" class="h-[47px] w-full rounded-[9px] border border-[#dfdfdf] bg-white px-4 text-[18px] outline-none placeholder:text-[#9b9b9b] focus:border-[#111]" placeholder="City" />
              </label>

              <label class="block space-y-2 text-[15px] font-bold">
                <span>State <span class="text-[#0b7f3a]">*</span></span>
                <input v-model="terminalForm.state" class="h-[47px] w-full rounded-[9px] border border-[#dfdfdf] bg-white px-4 text-[18px] outline-none placeholder:text-[#9b9b9b] focus:border-[#111]" placeholder="State" />
              </label>
            </div>

            <label class="block space-y-2 text-[15px] font-bold">
              <span>Status</span>
              <select v-model="terminalForm.status" class="h-[47px] w-full rounded-[9px] border border-[#dfdfdf] bg-white px-4 text-[18px] outline-none focus:border-[#111]">
                <option value="Active">Active</option>
                <option value="Inactive">Inactive</option>
              </select>
            </label>
          </div>
        </div>

        <div class="border-t border-[#e5e5e5] px-[30px] py-5">
          <div class="flex flex-wrap items-center gap-3">
            <button type="button" class="inline-flex h-[48px] items-center justify-center rounded-[10px] bg-black px-5 text-[16px] font-bold text-white hover:bg-[#202020]" @click="addTerminal" :disabled="isCreating">
              <span v-if="!isCreating">Create terminal</span>
              <span v-else>Creating...</span>
            </button>
            <button type="button" class="inline-flex h-[48px] items-center justify-center rounded-[10px] border border-[#dfdfdf] bg-white px-5 text-[16px] font-semibold text-[#333] hover:border-[#999]" @click="closeDrawer">Cancel</button>
          </div>
        </div>
      </aside>
    </Transition>
  </section>
</template>

<script setup>
import { computed, ref, onMounted } from 'vue'
import { listTerminals, createTerminal } from '../services/terminals'
import TerminalInfo from './TerminalInfo.vue'

const isDrawerOpen = ref(false)
const terminalSearch = ref('')
const statusFilter = ref('All')

const terminalForm = ref({
  name: '',
  code: '',
  country: '',
  address: '',
  city: '',
  state: '',
  status: 'Active'
})

const terminals = ref([])
const selectedTerminal = ref(null)
const isCreating = ref(false)
const isLoading = ref(true)

function transform(t) {
  return {
    id: t.id || t._id || null,
    name: t.title || t.name || '',
    code: t.code || '',
    address: t.address || '',
    country: t.country || '',
    city: t.city || '',
    state: t.state || '',
    status: (t.status || 'Active').charAt(0).toUpperCase() + (t.status || 'Active').slice(1)
  }
}

const filteredTerminals = computed(() => {
  return terminals.value.filter((terminal) => {
    const q = terminalSearch.value.toLowerCase()
    const matchesSearch = q === '' || [terminal.name, terminal.code, terminal.city, terminal.state, terminal.address]
      .some((field) => String(field || '').toLowerCase().includes(q))
    const matchesStatus = statusFilter.value === 'All' || terminal.status === statusFilter.value
    return matchesSearch && matchesStatus
  })
})

async function loadTerminals() {
  isLoading.value = true
  try {
    const res = await listTerminals()
    const items = (res?.data || res)?.map ? (res.data || res).map(transform) : []
    terminals.value = items
  } catch (err) {
    console.error('Failed to load terminals', err)
  } finally {
    isLoading.value = false
  }
}

onMounted(loadTerminals)

function openDrawer() {
  isDrawerOpen.value = true
}

function closeDrawer() {
  isDrawerOpen.value = false
}

function openTerminal(t) {
  selectedTerminal.value = t
}

function closeTerminal() {
  selectedTerminal.value = null
}

async function addTerminal() {
  if (!terminalForm.value.name || !terminalForm.value.code || !terminalForm.value.country || !terminalForm.value.address || !terminalForm.value.city || !terminalForm.value.state) {
    return
  }

  const payload = {
    title: terminalForm.value.name,
    code: terminalForm.value.code,
    country: terminalForm.value.country,
    address: terminalForm.value.address,
    city: terminalForm.value.city,
    state: terminalForm.value.state,
    status: terminalForm.value.status
  }

  isCreating.value = true
  try {
    await createTerminal(payload)
    // reload terminals to ensure server canonical data (and id) is used
    await loadTerminals()
    terminalForm.value = { name: '', code: '', country: '', address: '', city: '', state: '', status: 'Active' }
    closeDrawer()
  } catch (err) {
    alert(err.message || 'Failed to create terminal')
  } finally {
    isCreating.value = false
  }
}

function handleUpdated(payload) {
  // payload might be full server response; try to find id
  const t = payload?.data ? (Array.isArray(payload.data) ? payload.data[0] : payload.data) : payload
  const updated = transform(t)
  const idx = terminals.value.findIndex(x => x.id === updated.id)
  if (idx !== -1) terminals.value.splice(idx, 1, updated)
  selectedTerminal.value = updated
}

function handleDeleted(id) {
  const idx = terminals.value.findIndex(x => x.id === id)
  if (idx !== -1) terminals.value.splice(idx, 1)
  selectedTerminal.value = null
}
</script>

<style scoped>
.fade-enter-active,
.fade-leave-active {
  transition: opacity 180ms ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}

.slide-panel-enter-active,
.slide-panel-leave-active {
  transition: transform 260ms ease;
}

.slide-panel-enter-from,
.slide-panel-leave-to {
  transform: translateX(100%);
}
</style>
