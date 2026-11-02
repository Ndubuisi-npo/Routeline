<script setup>
import { onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { Plus, Search, Users } from '@lucide/vue'
import PageHeader from '../components/ui/PageHeader.vue'
import Pagination from '../components/ui/Pagination.vue'
import EmptyState from '../components/ui/EmptyState.vue'
import ErrorNotice from '../components/ui/ErrorNotice.vue'
import ConfirmDialog from '../components/ui/ConfirmDialog.vue'
import Spinner from '../components/ui/Spinner.vue'
import StaffPanel from '../components/staff/StaffPanel.vue'
import StaffRow from '../components/staff/StaffRow.vue'
import { listStaff, deleteStaff } from '../api/staff'
import { useSessionStore } from '../stores/session'
import { useToast } from '../stores/toast'
import { describeError } from '../utils/reasons'
import { normaliseMeta } from '../utils/paginate'
import { primaryButtonClass } from '../utils/styles'

const session = useSessionStore()
const toast = useToast()
const canManage = () => session.can('staff.manage')

const rows = ref([])
const meta = ref(normaliseMeta(null))
const page = ref(1)
const search = ref('')
const loading = ref(true)
const error = ref(null)
const panel = ref(null) // { staff } | null
const removing = ref(null)
const removeBusy = ref(false)

let seq = 0
async function load() {
  const mine = ++seq
  loading.value = true
  error.value = null
  try {
    const res = await listStaff({ search: search.value, page: page.value })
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

async function confirmRemove() {
  const s = removing.value
  removeBusy.value = true
  try {
    await deleteStaff(s.id)
    toast(`${s.name} removed`)
    removing.value = null
    if (rows.value.length === 1 && page.value > 1) page.value -= 1
    load()
  } catch (e) {
    toast(describeError(e).message, 'error')
    removing.value = null
  } finally {
    removeBusy.value = false
  }
}
</script>

<template>
  <div class="max-w-[1600px] mx-auto">
    <PageHeader title="Staff" :description="`${meta.total} team member${meta.total === 1 ? '' : 's'} across all terminals`">
      <button v-if="canManage()" :class="primaryButtonClass" @click="panel = { staff: null }"><Plus class="w-4 h-4" />Add staff</button>
    </PageHeader>

    <div class="relative mb-4">
      <Search class="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#A8A29E]" />
      <input
        v-model="search"
        type="text"
        placeholder="Search by name, email or phone..."
        class="w-full bg-white border border-[#E7E5E4] rounded-lg pl-9 pr-3 py-2 text-sm text-[#0C0A09] placeholder-[#A8A29E] focus:outline-none focus:border-[#15803D] focus:ring-2 focus:ring-[#15803D]/15 transition-all"
      />
    </div>

    <ErrorNotice v-if="error" :error="error" class="mb-4" />

    <div class="bg-white border border-[#E7E5E4] rounded-xl overflow-hidden">
      <div v-if="loading && !rows.length" class="flex items-center justify-center py-16 text-[#A8A29E]"><Spinner class="w-5 h-5" /></div>
      <template v-else>
        <div class="hidden md:block overflow-x-auto" :class="loading ? 'opacity-60' : ''">
          <table class="w-full text-sm">
            <thead>
              <tr class="bg-[#FAFAF9] border-b border-[#E7E5E4]">
                <th v-for="h in ['Staff', 'Role', 'Phone', 'Status', 'Added']" :key="h" class="text-left text-[11px] font-semibold uppercase tracking-wider text-[#57534E] px-5 py-2.5">{{ h }}</th>
                <th v-if="canManage()" class="px-5 py-2.5 w-24"></th>
              </tr>
            </thead>
            <tbody class="divide-y divide-[#E7E5E4]">
              <StaffRow v-for="s in rows" :key="s.id" :staff="s" :can-manage="canManage()" :is-self="s.id === session.user?.id" @edit="panel = { staff: s }" @remove="removing = s" />
            </tbody>
          </table>
        </div>
        <ul class="md:hidden divide-y divide-[#E7E5E4]" :class="loading ? 'opacity-60' : ''">
          <StaffRow v-for="s in rows" :key="s.id" mobile :staff="s" :can-manage="canManage()" :is-self="s.id === session.user?.id" @edit="panel = { staff: s }" @remove="removing = s" />
        </ul>
        <EmptyState v-if="!rows.length && !error" :title="search ? 'No staff match your search.' : 'No staff yet'" :description="search ? '' : 'Add your first team member to get started.'">
          <template #icon><Users class="w-5 h-5" /></template>
        </EmptyState>
        <Pagination :meta="meta" @page="goTo" />
      </template>
    </div>

    <StaffPanel v-if="panel" :staff="panel.staff" @close="panel = null" @saved="saved" />

    <ConfirmDialog v-if="removing" title="Remove staff member?" confirm-label="Remove" cancel-label="Keep" tone="danger" :busy="removeBusy" @confirm="confirmRemove" @cancel="removing = null">
      {{ removing.name }} will lose access to the company workspace immediately. This cannot be undone.
    </ConfirmDialog>
  </div>
</template>
