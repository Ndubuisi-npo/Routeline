<script setup>
import { onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { MapPin, Plus, Search } from '@lucide/vue'
import PageHeader from '../components/ui/PageHeader.vue'
import Pagination from '../components/ui/Pagination.vue'
import EmptyState from '../components/ui/EmptyState.vue'
import ErrorNotice from '../components/ui/ErrorNotice.vue'
import ConfirmDialog from '../components/ui/ConfirmDialog.vue'
import Spinner from '../components/ui/Spinner.vue'
import Badge from '../components/ui/Badge.vue'
import TerminalPanel from '../components/terminals/TerminalPanel.vue'
import { listTerminals, updateTerminal, deleteTerminal } from '../api/terminals'
import { useSessionStore } from '../stores/session'
import { useToast } from '../stores/toast'
import { describeError } from '../utils/reasons'
import { normaliseMeta } from '../utils/paginate'
import { primaryButtonClass } from '../utils/styles'

const session = useSessionStore()
const toast = useToast()
const canManage = () => session.can('terminals.manage')

const rows = ref([])
const meta = ref(normaliseMeta(null))
const page = ref(1)
const search = ref('')
const loading = ref(true)
const error = ref(null)
const panel = ref(null) // { terminal } | null
const removing = ref(null)
const busy = ref(false)

let seq = 0
async function load() {
  const mine = ++seq
  loading.value = true
  error.value = null
  try {
    const res = await listTerminals({ search: search.value, page: page.value })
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

let timer
watch(search, () => {
  clearTimeout(timer)
  timer = setTimeout(() => {
    page.value = 1
    load()
  }, 350)
})
onBeforeUnmount(() => clearTimeout(timer))
onMounted(load)

function goTo(p) {
  page.value = p
  load()
}

function saved() {
  panel.value = null
  load()
}

async function toggle(t) {
  const next = t.status === 'active' ? 'inactive' : 'active'
  busy.value = true
  try {
    await updateTerminal(t.id, { title: t.title, code: t.code, country: t.country, state: t.state, city: t.city, address: t.address, status: next })
    toast(`${t.title} marked ${next}`)
    load()
  } catch (e) {
    toast(describeError(e).message, 'error')
  } finally {
    busy.value = false
  }
}

async function confirmRemove() {
  const t = removing.value
  busy.value = true
  try {
    await deleteTerminal(t.id)
    toast(`${t.title} deleted`)
    removing.value = null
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
    <PageHeader title="Terminals" :description="`${meta.total} terminal${meta.total === 1 ? '' : 's'} across your network`">
      <button v-if="canManage()" :class="primaryButtonClass" @click="panel = { terminal: null }"><Plus class="w-4 h-4" />Add terminal</button>
    </PageHeader>

    <div class="relative mb-4">
      <Search class="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#A8A29E]" />
      <input
        v-model="search"
        type="text"
        placeholder="Search by title or code..."
        class="w-full bg-white border border-[#E7E5E4] rounded-lg pl-9 pr-3 py-2 text-sm text-[#0C0A09] placeholder-[#A8A29E] focus:outline-none focus:border-[#15803D] focus:ring-2 focus:ring-[#15803D]/15 transition-all"
      />
    </div>

    <ErrorNotice v-if="error" :error="error" class="mb-4" />

    <div class="bg-white border border-[#E7E5E4] rounded-xl overflow-hidden">
      <div v-if="loading && !rows.length" class="flex items-center justify-center py-16 text-[#A8A29E]"><Spinner class="w-5 h-5" /></div>
      <template v-else>
        <div class="overflow-x-auto" :class="loading ? 'opacity-60' : ''">
          <table v-if="rows.length" class="w-full text-sm">
            <thead>
              <tr class="text-left text-xs text-[#57534E] border-b border-[#E7E5E4] bg-[#FAFAF9]">
                <th class="px-5 py-2.5 font-medium">Terminal</th>
                <th class="px-5 py-2.5 font-medium">Address</th>
                <th class="px-5 py-2.5 font-medium">Status</th>
                <th v-if="canManage()" class="px-5 py-2.5"></th>
              </tr>
            </thead>
            <tbody class="divide-y divide-[#F5F5F4]">
              <tr v-for="t in rows" :key="t.id">
                <td class="px-5 py-3">
                  <p class="font-semibold text-[#0C0A09]">{{ t.title }}</p>
                  <p class="text-[11px] text-[#57534E] font-mono">{{ t.code }}</p>
                </td>
                <td class="px-5 py-3 text-[#57534E]">{{ [t.address, t.city, t.state].filter(Boolean).join(', ') }}</td>
                <td class="px-5 py-3"><Badge :tone="t.status === 'active' ? 'green' : 'neutral'">{{ t.status }}</Badge></td>
                <td v-if="canManage()" class="px-5 py-3 text-right whitespace-nowrap">
                  <button class="text-xs font-semibold text-[#57534E] hover:text-[#0C0A09] cursor-pointer" @click="panel = { terminal: t }">Edit</button>
                  <button class="ml-3 text-xs font-semibold text-[#57534E] hover:text-[#0C0A09] cursor-pointer disabled:opacity-40" :disabled="busy" @click="toggle(t)">{{ t.status === 'active' ? 'Deactivate' : 'Activate' }}</button>
                  <button class="ml-3 text-xs font-semibold text-[#DC2626] hover:text-[#B91C1C] cursor-pointer" @click="removing = t">Delete</button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
        <EmptyState v-if="!rows.length && !error" :title="search ? 'No terminals match your search.' : 'No terminals yet'" :description="search ? '' : 'Add your first terminal to start building routes.'">
          <template #icon><MapPin class="w-5 h-5" /></template>
        </EmptyState>
        <Pagination :meta="meta" @page="goTo" />
      </template>
    </div>

    <TerminalPanel v-if="panel" :terminal="panel.terminal" @close="panel = null" @saved="saved" />

    <ConfirmDialog v-if="removing" title="Delete terminal?" confirm-label="Delete" cancel-label="Keep" tone="danger" :busy="busy" @confirm="confirmRemove" @cancel="removing = null">
      {{ removing.title }} ({{ removing.code }}) will be removed. Terminals used by routes or vehicles may be refused by the server.
    </ConfirmDialog>
  </div>
</template>
