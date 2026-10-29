<template>
  <section class="px-10 py-11">
    <div class="mb-8 flex items-start justify-between gap-6">
      <div>
        <h1 class="text-[32px] font-bold leading-none tracking-[-0.04em]">Drivers</h1>
        <p class="mt-3 text-[18px] text-[#2d2d2d]">{{ drivers.length }} driver profiles · licence compliance and trip assignments</p>
      </div>
      <button type="button" class="flex h-[46px] cursor-pointer items-center gap-3 rounded-[9px] bg-black px-5 text-[18px] font-bold text-white hover:bg-[#202020]" @click="openDrawer">
        <svg class="h-5 w-5" viewBox="0 0 20 20" fill="none" aria-hidden="true"><path d="M10 4v12M4 10h12" stroke="currentColor" stroke-width="2" stroke-linecap="round" /></svg>
        Create driver
      </button>
    </div>

    <!-- Stats -->
    <div class="mb-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
      <div class="rounded-[12px] border border-[#e0e0e0] bg-white p-4">
        <div class="mb-3 grid h-9 w-9 place-items-center rounded-[8px] bg-[#fafafa]">
          <svg class="h-4 w-4 text-[#111]" viewBox="0 0 20 20" fill="none"><path d="M7.5 10a3 3 0 1 0 0-6 3 3 0 0 0 0 6Zm-5 6a5 5 0 0 1 10 0M14 9.5a2.2 2.2 0 1 0 0-4.4M13.5 12.5A4 4 0 0 1 17.5 16" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" /></svg>
        </div>
        <p class="text-[24px] font-bold tracking-[-0.02em]">{{ stats.total }}</p>
        <p class="mt-0.5 text-[12px] text-[#666]">Total drivers</p>
      </div>
      <div class="rounded-[12px] border border-[#e0e0e0] bg-white p-4">
        <div class="mb-3 grid h-9 w-9 place-items-center rounded-[8px] bg-[#fafafa]">
          <svg class="h-4 w-4 text-[#111]" viewBox="0 0 20 20" fill="none"><path d="M4 8h11l2 3v4H3V9a1 1 0 0 1 1-1Z" stroke="currentColor" stroke-width="1.4" /><path d="M6 15.5a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3Zm8 0a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3Z" stroke="currentColor" stroke-width="1.4" /></svg>
        </div>
        <p class="text-[24px] font-bold tracking-[-0.02em]">{{ stats.onTrip }}</p>
        <p class="mt-0.5 text-[12px] text-[#666]">Currently on trip</p>
      </div>
      <div class="rounded-[12px] border border-[#e0e0e0] bg-white p-4">
        <div class="mb-3 grid h-9 w-9 place-items-center rounded-[8px] bg-[#fafafa]">
          <svg class="h-4 w-4 text-[#111]" viewBox="0 0 20 20" fill="none"><path d="m4 10 4 4 8-9" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" /></svg>
        </div>
        <p class="text-[24px] font-bold tracking-[-0.02em]">{{ stats.attendanceRate }}%</p>
        <p class="mt-0.5 text-[12px] text-[#666]">Attendance rate</p>
      </div>
      <div class="rounded-[12px] border border-[#e0e0e0] bg-white p-4">
        <div class="mb-3 grid h-9 w-9 place-items-center rounded-[8px]" :class="alertsCounts.total > 0 ? 'bg-[#ffefc2] text-[#b45a00]' : 'bg-[#fafafa] text-[#111]'">
          <svg class="h-4 w-4" viewBox="0 0 20 20" fill="none"><path d="M10 3 3 6.5v4c0 4 3 6.7 7 7.5 4-.8 7-3.5 7-7.5v-4L10 3Zm0 5.5v3.2" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" /><circle cx="10" cy="14.2" r=".2" fill="currentColor" /></svg>
        </div>
        <p class="text-[24px] font-bold tracking-[-0.02em]">{{ alertsCounts.total }}</p>
        <p class="mt-0.5 text-[12px] text-[#666]">Licences needing action</p>
      </div>
    </div>

    <!-- Licence alert board -->
    <section v-if="alertsList.length > 0" class="mb-6 overflow-hidden rounded-[12px] border border-[#f3d38a]">
      <div class="flex flex-wrap items-center justify-between gap-2 border-b border-[#f3d38a] bg-[#fff7e6] px-4 py-3">
        <div class="flex min-w-0 items-center gap-2">
          <svg class="h-4 w-4 flex-shrink-0 text-[#b45a00]" viewBox="0 0 20 20" fill="none"><path d="M10 3 3 6.5v4c0 4 3 6.7 7 7.5 4-.8 7-3.5 7-7.5v-4L10 3Zm0 5.5v3.2" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" /><circle cx="10" cy="14.2" r=".2" fill="currentColor" /></svg>
          <div class="min-w-0">
            <p class="text-[13px] font-bold">Licence attention required</p>
            <p class="mt-0.5 text-[12px] text-[#666]">{{ alertsCounts.expired }} expired · {{ alertsCounts.expiring_soon }} expiring within {{ windowDays }} days</p>
          </div>
        </div>
        <label class="flex items-center gap-1.5 text-[12px] text-[#666]">
          Window
          <select v-model.number="windowDays" class="appearance-none rounded border border-[#f3d38a] bg-white px-2 py-1 text-[12px] font-bold outline-none focus:border-[#b45a00]">
            <option v-for="d in ALERT_WINDOW_OPTIONS" :key="d" :value="d">{{ d }} days</option>
          </select>
        </label>
      </div>
      <ul class="divide-y divide-[#e5e5e5] bg-white">
        <li v-for="item in alertsList" :key="item.driver.id">
          <button type="button" class="flex w-full cursor-pointer items-center justify-between gap-3 px-4 py-2.5 text-left hover:bg-[#fafafa]" @click="openDriver(item.driver)">
            <div class="flex min-w-0 items-center gap-2.5">
              <svg class="h-3.5 w-3.5 flex-shrink-0 text-[#9b9b9b]" viewBox="0 0 20 20" fill="none"><path d="M5 4h10v13l-5-2.5L5 17V4Z" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round" /></svg>
              <div class="min-w-0">
                <p class="truncate text-[13px] font-bold">{{ item.driver.user.name }}</p>
                <p class="truncate text-[12px] text-[#666]">{{ item.driver.licence_number }} · {{ licenceLabel(item.driver.licence_class) }} · expires {{ formatDate(item.driver.licence_expiry_date) }}</p>
              </div>
            </div>
            <span class="inline-flex h-[22px] flex-shrink-0 items-center rounded-[5px] px-[8px] text-[10px] font-bold uppercase tracking-[0.04em]" :class="licenceAlertClasses(item.alert)">{{ licenceAlertLabel(item.alert, item.days) }}</span>
          </button>
        </li>
      </ul>
    </section>

    <!-- Filters -->
    <div class="mb-5 grid grid-cols-4 gap-3">
      <label class="relative col-span-2 block">
        <svg class="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-[#9b9b9b]" viewBox="0 0 20 20" fill="none" aria-hidden="true"><circle cx="9" cy="9" r="5.5" stroke="currentColor" stroke-width="1.5" /><path d="m13 13 3 3" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" /></svg>
        <input v-model="search" class="h-[47px] w-full rounded-[9px] border border-[#dfdfdf] bg-white pl-12 pr-4 text-[18px] outline-none placeholder:text-[#9b9b9b] focus:border-[#111]" placeholder="Search by licence number, name, email or phone..." />
      </label>
      <select v-model="statusFilter" class="h-[47px] w-full appearance-none rounded-[9px] border border-[#dfdfdf] bg-white px-4 text-[17px] outline-none focus:border-[#111]">
        <option value="All">All statuses</option>
        <option v-for="s in DRIVER_STATUSES" :key="s.id" :value="s.id">{{ s.label }}</option>
      </select>
      <select v-model="classFilter" class="h-[47px] w-full appearance-none rounded-[9px] border border-[#dfdfdf] bg-white px-4 text-[17px] outline-none focus:border-[#111]">
        <option value="All">All classes</option>
        <option v-for="c in LICENCE_CLASSES" :key="c.id" :value="c.id">{{ c.label }}</option>
      </select>
    </div>

    <!-- Table -->
    <div class="overflow-hidden rounded-[12px] border border-[#e0e0e0] bg-white">
      <table class="w-full border-collapse">
        <thead>
          <tr class="h-[49px] border-b border-[#e5e5e5] text-left text-[13px] font-bold uppercase tracking-[0.06em] text-[#444]">
            <th class="w-[26%] px-6">Driver</th>
            <th class="w-[18%] px-4">Licence</th>
            <th class="w-[10%] px-4">Class</th>
            <th class="w-[16%] px-4">Expiry</th>
            <th class="w-[14%] px-4">Assignments</th>
            <th class="w-[12%] px-4">Status</th>
            <th class="w-[4%] px-4"></th>
          </tr>
        </thead>
        <tbody v-if="isLoading">
          <tr v-for="n in 6" :key="'skeleton-' + n" class="h-[76px] border-b border-[#e5e5e5]">
            <td class="px-6"><div class="h-[16px] w-[75%] animate-pulse rounded bg-[#ececec]"></div></td>
            <td class="px-4"><div class="h-[16px] w-[70%] animate-pulse rounded bg-[#ececec]"></div></td>
            <td class="px-4"><div class="h-[16px] w-[40%] animate-pulse rounded bg-[#ececec]"></div></td>
            <td class="px-4"><div class="h-[16px] w-[75%] animate-pulse rounded bg-[#ececec]"></div></td>
            <td class="px-4"><div class="h-[16px] w-[60%] animate-pulse rounded bg-[#ececec]"></div></td>
            <td class="px-4"><div class="h-[22px] w-[70px] animate-pulse rounded-[5px] bg-[#ececec]"></div></td>
            <td class="px-4"></td>
          </tr>
        </tbody>
        <tbody v-else>
          <tr v-for="d in filteredDrivers" :key="d.id" class="h-[76px] cursor-pointer border-b border-[#e5e5e5] hover:bg-[#fafafa]" @click="openDriver(d)">
            <td class="px-6">
              <div class="flex items-center gap-2.5">
                <span class="grid h-8 w-8 flex-shrink-0 place-items-center rounded-full bg-black text-[11px] font-bold text-white">{{ initials(d.user.name) }}</span>
                <div class="min-w-0">
                  <p class="truncate text-[15px] font-semibold text-[#111]">{{ d.user.name }}</p>
                  <p class="truncate text-[13px] text-[#777]">{{ d.user.email }}</p>
                </div>
              </div>
            </td>
            <td class="px-4">
              <p class="font-mono text-[14px] text-[#333]">{{ d.licence_number }}</p>
              <p class="text-[13px] text-[#777]">{{ d.licence_issuing_authority }}</p>
            </td>
            <td class="px-4">
              <span class="inline-flex h-[24px] items-center rounded border border-[#e5e5e5] bg-[#f7f7f7] px-2 text-[12px] font-bold">{{ String(d.licence_class).toUpperCase() }}</span>
            </td>
            <td class="px-4">
              <div class="flex items-center gap-1.5">
                <span class="inline-flex h-[22px] items-center rounded-[5px] px-[8px] text-[11px] font-bold uppercase tracking-[0.04em]" :class="licenceAlertClasses(d.licence_alert)">{{ licenceAlertLabel(d.licence_alert, d.days_until_licence_expiry) }}</span>
              </div>
              <p class="mt-0.5 text-[13px] text-[#777]">{{ formatDate(d.licence_expiry_date) }}</p>
            </td>
            <td class="px-4">
              <p class="text-[15px] font-semibold text-[#111]">{{ d.assignments_count }}</p>
              <p class="text-[13px] text-[#777]">{{ d.assignments_count > 0 ? 'View history' : 'None yet' }}</p>
            </td>
            <td class="px-4">
              <span class="inline-flex h-[30px] items-center rounded-[5px] px-[10px] text-[12px] font-bold uppercase tracking-[0.04em]" :class="driverStatusClasses(d.status)">{{ d.status.replace('_', ' ') }}</span>
            </td>
            <td class="px-4">
              <svg class="h-4 w-4 text-[#9b9b9b]" viewBox="0 0 20 20" fill="none"><path d="m8 5 5 5-5 5" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" /></svg>
            </td>
          </tr>
          <tr v-if="filteredDrivers.length === 0" class="h-[80px]">
            <td colspan="7" class="px-6 text-[16px] text-[#666]">No drivers match your search or filters.</td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- Overlays -->
    <Transition name="fade">
      <div v-if="isDrawerOpen" class="fixed inset-0 z-30 bg-black/40" @click="closeDrawer"></div>
    </Transition>

    <DriverInfo
      ref="driverInfoRef"
      :driver="selectedDriver"
      :routes="routes"
      @close="selectedDriver = null"
      @updated="handleDriverUpdated"
      @deleted="handleDriverDeleted"
      @assign-trip="openAssign"
      @reschedule="openReschedule"
      @assignments-changed="loadDrivers" />

    <AssignTripPanel
      v-if="assignFor"
      :driver="assignFor"
      :vehicles="vehicles"
      :routes="routes"
      :editing="editingAssignment"
      @close="closeAssign"
      @saved="handleAssignmentSaved" />

    <!-- Register driver drawer -->
    <Transition name="slide-panel">
      <aside v-if="isDrawerOpen" class="fixed bottom-0 right-0 top-0 z-40 flex w-full max-w-[640px] flex-col bg-white shadow-[-18px_0_36px_rgba(0,0,0,0.16)]">
        <header class="flex min-h-[107px] items-start justify-between border-b border-[#e5e5e5] px-[30px] py-8">
          <div>
            <h2 class="text-[24px] font-bold leading-none tracking-[-0.03em]">Create a driver profile</h2>
            <p class="mt-2 text-[16px] text-[#555]">Attaches licence details to an existing staff member.</p>
          </div>
          <button type="button" class="grid h-8 w-8 cursor-pointer place-items-center rounded hover:bg-[#f3f3f3]" @click="closeDrawer" aria-label="Close create driver panel">
            <svg class="h-6 w-6 text-[#555]" viewBox="0 0 20 20" fill="none" aria-hidden="true"><path d="m5 5 10 10M15 5 5 15" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" /></svg>
          </button>
        </header>

        <div class="flex-1 overflow-y-auto px-[30px] py-8">
          <div class="space-y-6">
            <!-- Staff member -->
            <div class="space-y-2">
              <p class="text-[15px] font-bold">Staff member <span class="text-[#0b7f3a]">*</span></p>
              <div v-if="availableStaff.length === 0" class="flex items-start gap-2 rounded-[9px] border border-[#e0e0e0] bg-[#fafafa] p-3">
                <svg class="mt-0.5 h-3.5 w-3.5 flex-shrink-0 text-[#9b9b9b]" viewBox="0 0 20 20" fill="none"><circle cx="10" cy="10" r="7" stroke="currentColor" stroke-width="1.5" /><path d="M10 9v4.5M10 6.8h.01" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" /></svg>
                <p class="text-[13px] leading-snug text-[#666]">Every staff member with the Driver permission already has a driver profile. Add a new Driver on the Staff page first.</p>
              </div>
              <template v-else>
                <select v-model="userId" class="h-[47px] w-full appearance-none rounded-[9px] border border-[#dfdfdf] bg-white px-4 text-[17px] outline-none focus:border-[#111]">
                  <option value="">Select a staff member</option>
                  <option v-for="s in availableStaff" :key="s.id" :value="s.id">{{ s.name }} · {{ s.email }}</option>
                </select>
                <p class="text-[12px] text-[#666]">Only staff holding the Driver role appear here.</p>
              </template>
            </div>

            <!-- Licence -->
            <section class="space-y-3">
              <h3 class="text-[14px] font-bold">Licence details</h3>
              <div class="grid grid-cols-2 gap-3">
                <label class="block space-y-2 text-[14px] font-bold">
                  <span>Licence number <span class="text-[#0b7f3a]">*</span></span>
                  <input v-model="form.licence_number" class="h-[47px] w-full rounded-[9px] border border-[#dfdfdf] bg-white px-4 font-mono text-[16px] uppercase outline-none placeholder:text-[#9b9b9b] placeholder:normal-case focus:border-[#111]" placeholder="FKJ-A0123456" />
                </label>
                <label class="block space-y-2 text-[14px] font-bold">
                  <span>Class <span class="text-[#0b7f3a]">*</span></span>
                  <select v-model="form.licence_class" class="h-[47px] w-full appearance-none rounded-[9px] border border-[#dfdfdf] bg-white px-4 text-[16px] outline-none focus:border-[#111]">
                    <option v-for="c in LICENCE_CLASSES" :key="c.id" :value="c.id">{{ c.label }} — {{ c.description }}</option>
                  </select>
                </label>
              </div>
              <label class="block space-y-2 text-[14px] font-bold">
                <span>Issuing authority <span class="text-[#0b7f3a]">*</span></span>
                <input v-model="form.licence_issuing_authority" class="h-[47px] w-full rounded-[9px] border border-[#dfdfdf] bg-white px-4 text-[16px] outline-none placeholder:text-[#9b9b9b] focus:border-[#111]" placeholder="FRSC Lagos" />
              </label>
              <div class="grid grid-cols-2 gap-3">
                <label class="block space-y-2 text-[14px] font-bold">
                  <span>Issued on <span class="text-[#0b7f3a]">*</span></span>
                  <input v-model="form.licence_issued_at" type="date" class="h-[47px] w-full rounded-[9px] border border-[#dfdfdf] bg-white px-4 text-[16px] outline-none focus:border-[#111]" />
                </label>
                <label class="block space-y-2 text-[14px] font-bold">
                  <span>Expires on <span class="text-[#0b7f3a]">*</span></span>
                  <input v-model="form.licence_expiry_date" type="date" class="h-[47px] w-full rounded-[9px] border border-[#dfdfdf] bg-white px-4 text-[16px] outline-none focus:border-[#111]" />
                </label>
              </div>
              <p v-if="!datesValid" class="text-[12px] font-semibold text-[#c81e1e]">Expiry must be after the issue date.</p>
            </section>

            <!-- Status -->
            <div class="space-y-2">
              <p class="text-[14px] font-bold">Status</p>
              <div class="grid grid-cols-4 gap-1.5">
                <button v-for="s in DRIVER_STATUSES" :key="s.id" type="button" class="cursor-pointer rounded-[9px] border py-1.5 text-[12px] font-bold" :class="form.status === s.id ? 'border-black bg-black text-white' : 'border-[#dfdfdf] bg-white hover:border-[#888]'" @click="form.status = s.id">{{ s.label }}</button>
              </div>
            </div>

            <!-- Notes -->
            <label class="block space-y-2 text-[14px] font-bold">
              <span>Notes</span>
              <textarea v-model="form.notes" rows="2" class="w-full resize-none rounded-[9px] border border-[#dfdfdf] bg-white px-4 py-3 text-[16px] outline-none placeholder:text-[#9b9b9b] focus:border-[#111]" placeholder="Route preferences, restrictions or endorsements"></textarea>
            </label>

            <p v-if="createError" class="text-[13px] font-semibold text-[#c81e1e]">{{ createError }}</p>
          </div>
        </div>

        <footer class="flex min-h-[76px] items-center justify-end gap-3 border-t border-[#e5e5e5] bg-white px-[30px]">
          <button type="button" class="h-[44px] rounded-[9px] border border-[#dfdfdf] bg-white px-5 text-[16px] font-bold hover:bg-[#f7f7f7]" @click="closeDrawer">Cancel</button>
          <button type="button" class="h-[44px] rounded-[9px] px-5 text-[16px] font-bold text-white" :class="canSubmit ? 'bg-black hover:bg-[#202020]' : 'cursor-not-allowed bg-[#9b9b9b]'" :disabled="!canSubmit || isCreating" @click="submitCreate">{{ isCreating ? 'Creating...' : 'Create driver' }}</button>
        </footer>
      </aside>
    </Transition>
  </section>
</template>

<script setup>
import { computed, onMounted, ref, watch } from 'vue'
import { listDrivers, createDriver, listLicenceAlerts } from '../services/drivers'
import { listVehicles } from '../services/vehicles'
import { listRoutes } from '../services/routes'
import { listStaff } from '../services/staff'
import { DRIVER_STATUSES, summariseAssignments, transformAssignment, driverStatusClasses, licenceAlertClasses, licenceAlertLabel } from '../lib/drivers'
import { LICENCE_CLASSES, licenceLabel } from '../lib/licence'
import { formatDate } from '../lib/fleet'
import DriverInfo from './DriverInfo.vue'
import AssignTripPanel from '../components/drivers/AssignTripPanel.vue'

const ALERT_WINDOW_OPTIONS = [7, 14, 30, 60, 90]

const drivers = ref([])
const vehicles = ref([])
const routes = ref([])
const staffMembers = ref([])
const driverInfoRef = ref(null)

const alertsList = ref([])
const alertsCounts = ref({ expired: 0, expiring_soon: 0, total: 0 })

const isLoading = ref(true)
const search = ref('')
const statusFilter = ref('All')
const classFilter = ref('All')
const windowDays = ref(30)

const selectedDriver = ref(null)
const isDrawerOpen = ref(false)
const isCreating = ref(false)
const createError = ref('')
const userId = ref('')

const assignFor = ref(null)
const editingAssignment = ref(null)

function emptyForm() {
  return {
    licence_number: '',
    licence_class: 'd',
    licence_issuing_authority: '',
    licence_issued_at: '',
    licence_expiry_date: '',
    status: 'active',
    notes: ''
  }
}
const form = ref(emptyForm())

function initials(name) {
  return String(name || '').trim().split(/\s+/).slice(0, 2).map((n) => n[0]).join('').toUpperCase()
}

// --- transforms --------------------------------------------------------

function transformDriver(d) {
  const licence_expiry_date = d.licence_expiry_date || d.license_expiry_date || ''
  const days_until_licence_expiry =
    typeof d.days_until_licence_expiry === 'number' ? d.days_until_licence_expiry : Math.ceil((new Date(licence_expiry_date).getTime() - Date.now()) / 86400000)
  const assignments = (d.assignments || []).map(transformAssignment)
  const embeddedAttendanceRate = summariseAssignments(assignments).attendance_rate
  const attendanceRate = d.attendance_rate ?? d.attendanceRate ?? d.attendance?.rate ?? d.summary?.attendance_rate

  return {
    id: d.id || d._id || null,
    user: {
      id: d.user?.id || d.user_id || d.staff_id || d.staff?.id || '',
      name: d.user?.name || d.staff?.name || d.name || '',
      email: d.user?.email || d.staff?.email || d.email || '',
      phone: d.user?.phone || d.staff?.phone || d.phone || ''
    },
    licence_number: d.licence_number || d.license_number || '',
    licence_class: String(d.licence_class || d.license_class || 'd').toLowerCase(),
    licence_issuing_authority: d.licence_issuing_authority || d.license_issuing_authority || '',
    licence_issued_at: d.licence_issued_at || d.license_issued_at || '',
    licence_expiry_date,
    // The API computes both of these; fall back to a local calc if absent.
    licence_alert: d.licence_alert || (days_until_licence_expiry < 0 ? 'expired' : days_until_licence_expiry <= 30 ? 'expiring_soon' : 'valid'),
    days_until_licence_expiry,
    status: d.status || 'active',
    notes: d.notes || '',
    assignments_count: typeof d.assignments_count === 'number' ? d.assignments_count : (d.assignments || []).length,
    attendance_rate: attendanceRate === null || attendanceRate === undefined ? embeddedAttendanceRate : Number(attendanceRate) || 0,
    assignments
  }
}

// --- loaders -------------------------------------------------------------

async function loadDrivers() {
  isLoading.value = true
  try {
    const res = await listDrivers()
    const items = (res?.data || res)?.map ? (res.data || res).map(transformDriver) : []
    drivers.value = items
  } catch (err) {
    console.error('Failed to load drivers', err)
  } finally {
    isLoading.value = false
  }
}

async function loadAlerts() {
  try {
    const res = await listLicenceAlerts(windowDays.value)
    const list = (res?.data || []).map((raw) => {
      const driver = transformDriver(raw)
      return { driver, alert: driver.licence_alert, days: driver.days_until_licence_expiry }
    })
    alertsList.value = list
    const expired = res?.counts?.expired || 0
    const expiring_soon = res?.counts?.expiring_soon || 0
    alertsCounts.value = { expired, expiring_soon, total: expired + expiring_soon }
  } catch (err) {
    console.error('Failed to load licence alerts', err)
  }
}

async function loadVehicles() {
  try {
    const res = await listVehicles()
    const items = (res?.data || res)?.map ? (res.data || res) : []
    vehicles.value = items
  } catch (err) {
    console.error('Failed to load vehicles', err)
  }
}

async function loadRoutes() {
  try {
    const res = await listRoutes()
    const items = (res?.data || res)?.map ? (res.data || res) : []
    routes.value = items
  } catch (err) {
    console.error('Failed to load routes', err)
  }
}

async function loadStaffList() {
  try {
    const res = await listStaff({ page: 1 })
    const rows = Array.isArray(res) ? res : res?.data || res?.users || []
    staffMembers.value = rows
  } catch (err) {
    console.error('Failed to load staff', err)
  }
}

onMounted(() => {
  loadDrivers()
  loadAlerts()
  loadVehicles()
  loadRoutes()
  loadStaffList()
})

watch(windowDays, loadAlerts)

// --- derived state ---------------------------------------------------------

const filteredDrivers = computed(() => {
  const q = search.value.toLowerCase().trim()
  return drivers.value.filter((d) => {
    const matchesStatus = statusFilter.value === 'All' || d.status === statusFilter.value
    const matchesClass = classFilter.value === 'All' || d.licence_class === classFilter.value
    const matchesSearch =
      !q ||
      [d.licence_number, d.user.name, d.user.email, d.user.phone].some((field) => String(field || '').toLowerCase().includes(q))
    return matchesStatus && matchesClass && matchesSearch
  })
})

const availableStaff = computed(() =>
  staffMembers.value.filter((s) => String(s.permissions || '').toLowerCase() === 'driver' && !drivers.value.some((d) => d.user.id === s.id))
)

const stats = computed(() => {
  const onTrip = drivers.value.filter((d) => d.status === 'on_trip').length
  const attendanceRate = drivers.value.length === 0
    ? 0
    : Math.round(drivers.value.reduce((total, driver) => total + driver.attendance_rate, 0) / drivers.value.length)
  return { total: drivers.value.length, onTrip, attendanceRate }
})

// --- register driver drawer -------------------------------------------------

function openDrawer() {
  isDrawerOpen.value = true
}
function closeDrawer() {
  isDrawerOpen.value = false
  userId.value = ''
  form.value = emptyForm()
  createError.value = ''
}

const datesValid = computed(
  () => !form.value.licence_issued_at || !form.value.licence_expiry_date || new Date(form.value.licence_expiry_date) > new Date(form.value.licence_issued_at)
)

const canSubmit = computed(
  () =>
    Boolean(userId.value) &&
    form.value.licence_number.trim() &&
    form.value.licence_issuing_authority.trim() &&
    form.value.licence_issued_at &&
    form.value.licence_expiry_date &&
    datesValid.value
)

async function submitCreate() {
  if (!canSubmit.value) return
  isCreating.value = true
  createError.value = ''
  try {
    const payload = {
      user_id: userId.value,
      licence_number: form.value.licence_number.trim().toUpperCase(),
      licence_class: form.value.licence_class,
      licence_issuing_authority: form.value.licence_issuing_authority.trim(),
      licence_issued_at: form.value.licence_issued_at,
      licence_expiry_date: form.value.licence_expiry_date,
      status: form.value.status,
      notes: form.value.notes.trim()
    }
    await createDriver(payload)
    await loadDrivers()
    closeDrawer()
  } catch (err) {
    createError.value = err.message || 'Failed to create driver'
  } finally {
    isCreating.value = false
  }
}

// --- detail panel ------------------------------------------------------------

function openDriver(d) {
  selectedDriver.value = d
}

function handleDriverUpdated(driverRaw) {
  const updated = transformDriver(driverRaw)
  const idx = drivers.value.findIndex((x) => x.id === updated.id)
  if (idx !== -1) drivers.value.splice(idx, 1, updated)
  selectedDriver.value = updated
}

function handleDriverDeleted(id) {
  const idx = drivers.value.findIndex((x) => x.id === id)
  if (idx !== -1) drivers.value.splice(idx, 1)
  selectedDriver.value = null
}

// --- assign trip panel ---------------------------------------------------

function openAssign(driver) {
  editingAssignment.value = null
  assignFor.value = driver
}
function openReschedule(assignment) {
  editingAssignment.value = assignment
  assignFor.value = selectedDriver.value
}
function closeAssign() {
  assignFor.value = null
  editingAssignment.value = null
}
async function handleAssignmentSaved() {
  closeAssign()
  await loadDrivers()
  driverInfoRef.value?.reload()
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
