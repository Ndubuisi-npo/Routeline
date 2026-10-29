<template>
  <section class="px-10 py-11">
    <div class="mb-8 flex items-start justify-between gap-6">
      <div>
        <h1 class="text-[32px] font-bold leading-none tracking-[-0.04em]">Staff</h1>
        <p class="mt-3 text-[18px] text-[#2d2d2d]">{{ totalStaff }} team members across all terminals</p>
      </div>
      <button type="button" class="flex h-[46px] cursor-pointer items-center gap-3 rounded-[9px] bg-black px-5 text-[18px] font-bold text-white hover:bg-[#202020]" @click="openDrawer">
        <svg class="h-5 w-5" viewBox="0 0 20 20" fill="none" aria-hidden="true">
          <path d="M10 4v12M4 10h12" stroke="currentColor" stroke-width="2" stroke-linecap="round" />
        </svg>
        Add staff
      </button>
    </div>

    <div class="mb-5 grid grid-cols-[1fr_238px] gap-3">
      <label class="relative block">
        <svg class="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-[#9b9b9b]" viewBox="0 0 20 20" fill="none" aria-hidden="true">
          <circle cx="9" cy="9" r="5.5" stroke="currentColor" stroke-width="1.5" />
          <path d="m13 13 3 3" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" />
        </svg>
        <input v-model="staffSearch" class="h-[47px] w-full rounded-[9px] border border-[#dfdfdf] bg-white pl-12 pr-4 text-[18px] outline-none placeholder:text-[#9b9b9b] focus:border-[#111]" placeholder="Search by name, email or phone..." />
      </label>

      <label class="relative block">
        <svg class="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-[#9b9b9b]" viewBox="0 0 20 20" fill="none" aria-hidden="true">
          <path d="M4 5h12l-5 6v3.5l-2 1V11L4 5Z" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round" />
        </svg>
        <select v-model="roleFilter" class="h-[47px] w-full appearance-none rounded-[9px] border border-[#dfdfdf] bg-white pl-12 pr-10 text-[17px] outline-none focus:border-[#111]">
          <option value="All roles">All roles</option>
          <option v-for="role in roles" :key="role.name" :value="role.name">{{ role.name }}</option>
        </select>
      </label>
    </div>

    <div class="overflow-hidden rounded-[12px] border border-[#e0e0e0] bg-white">
      <table class="w-full border-collapse">
        <thead>
          <tr class="h-[49px] border-b border-[#e5e5e5] text-left text-[13px] font-bold uppercase tracking-[0.06em] text-[#444]">
            <th class="w-[29%] px-6">Staff</th>
            <th class="w-[18%] px-4">Role</th>
            <th class="w-[16%] px-4">Permission</th>
            <th class="w-[16%] px-4">Terminal</th>
            <th class="w-[14%] px-4">Phone number</th>
            <th class="w-[12%] px-4">Status</th>
            <th class="w-[6%] px-4"></th>
          </tr>
        </thead>
        <tbody v-if="isLoading">
          <tr v-for="n in 6" :key="`skeleton-${n}`" class="h-[76px] border-b border-[#e5e5e5]"><td v-for="column in 7" :key="column" class="px-4"><div class="h-4 animate-pulse rounded bg-[#ececec]"></div></td></tr>
        </tbody>
        <tbody v-else>
          <tr v-for="member in filteredStaff" :key="member.id" class="h-[76px] border-b border-[#e5e5e5]">
            <td class="px-6">
              <div class="flex items-center gap-4">
                <span class="grid h-10 w-10 place-items-center rounded-full bg-black text-[14px] font-bold text-white">{{ member.initials }}</span>
                <span>
                  <strong class="block text-[16px] leading-tight">{{ member.name }}</strong>
                  <small class="text-[14px] text-[#444]">{{ member.email }}</small>
                </span>
              </div>
            </td>
            <td class="px-4">
              <span class="inline-flex h-8 items-center rounded-[5px] border border-[#dfdfdf] bg-[#f7f7f7] px-3 text-[14px] font-bold">{{ member.role }}</span>
            </td>
            <td class="px-4 text-[15px]">{{ member.permission }}</td>
            <td class="px-4 text-[16px]">{{ member.terminal }}</td>
            <td class="px-4 text-[15px]">{{ member.phone || '--' }}</td>
            <td class="px-4">
              <span class="inline-flex h-[30px] items-center rounded-[5px] px-[10px] text-[12px] font-bold uppercase tracking-[0.04em]" :class="member.status === 'Active' ? 'bg-[#d8f7e5] text-[#07843d]' : 'bg-[#ffefc2] text-[#b45a00]'">{{ member.status }}</span>
            </td>
            <td class="relative px-4 text-right">
              <button type="button" class="grid h-8 w-8 place-items-center rounded text-[#aaa] hover:bg-[#f1f1f1]" aria-label="Staff actions" @click.stop="toggleActions(member.id)">
                <svg class="h-5 w-5" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                  <circle cx="5" cy="10" r="1.3" /><circle cx="10" cy="10" r="1.3" /><circle cx="15" cy="10" r="1.3" />
                </svg>
              </button>
              <div v-if="activeActionsId === member.id" class="absolute bottom-10 right-4 z-10 w-32 rounded-[8px] border border-[#dfdfdf] bg-white p-1 text-left shadow-lg">
                <button type="button" class="w-full rounded px-3 py-2 text-sm font-semibold hover:bg-[#f4f4f4]" @click="openEdit(member)">Edit</button>
                <button type="button" class="w-full rounded px-3 py-2 text-sm font-semibold text-[#b42318] hover:bg-[#fff1f0]" @click="removeStaff(member)">Remove</button>
              </div>
            </td>
          </tr>
          <tr v-if="filteredStaff.length === 0" class="h-[80px]"><td colspan="7" class="px-6 text-[16px] text-[#666]">No staff members match your search or filter.</td></tr>
        </tbody>
      </table>
    </div>
    <p v-if="errorMessage" class="mt-4 rounded-[8px] bg-[#fff1f0] px-4 py-3 text-[14px] font-semibold text-[#b42318]">{{ errorMessage }}</p>
    <div v-if="lastPage > 1" class="mt-4 flex items-center justify-end gap-3 text-sm">
      <button type="button" class="rounded border border-[#dfdfdf] px-3 py-2 disabled:opacity-40" :disabled="page === 1" @click="loadStaff(page - 1)">Previous</button>
      <span>Page {{ page }} of {{ lastPage }}</span>
      <button type="button" class="rounded border border-[#dfdfdf] px-3 py-2 disabled:opacity-40" :disabled="page === lastPage" @click="loadStaff(page + 1)">Next</button>
    </div>
  </section>

  <Transition name="fade">
    <div v-if="isDrawerOpen" class="fixed inset-0 z-30 bg-black/40" @click="closeDrawer"></div>
  </Transition>

  <Transition name="slide-panel">
    <aside v-if="isDrawerOpen" class="fixed bottom-0 right-0 top-0 z-40 flex w-full max-w-[720px] flex-col bg-white shadow-[-18px_0_36px_rgba(0,0,0,0.16)]">
      <header class="flex min-h-[107px] items-start justify-between border-b border-[#e5e5e5] px-[30px] py-8">
        <div>
          <h2 class="text-[24px] font-bold leading-none tracking-[-0.03em]">{{ editingStaff ? 'Edit staff member' : 'Add a new staff member' }}</h2>
          <p class="mt-2 text-[16px] text-[#555]">{{ editingStaff ? 'Update their contact details, permissions or status.' : "They'll be able to sign in once you share their credentials." }}</p>
        </div>
        <button type="button" class="grid h-8 w-8 cursor-pointer place-items-center rounded hover:bg-[#f3f3f3]" @click="closeDrawer" aria-label="Close add staff panel">
          <svg class="h-6 w-6 text-[#555]" viewBox="0 0 20 20" fill="none" aria-hidden="true">
            <path d="m5 5 10 10M15 5 5 15" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" />
          </svg>
        </button>
      </header>

      <div class="flex-1 overflow-y-auto px-[30px] py-8">
        <section>
          <div class="mb-5 flex items-start gap-4">
            <span class="grid h-6 w-6 place-items-center rounded-full bg-black text-[13px] font-bold text-white">1</span>
            <span>
              <h3 class="text-[20px] font-bold leading-tight">Personal information</h3>
              <p class="mt-1 text-[15px] text-[#5d5d5d]">Who is this staff member?</p>
            </span>
          </div>

            <div class="space-y-4">
              <label class="block space-y-2 text-[15px] font-bold">
                <span>Full name <span class="text-[#0b7f3a]">*</span></span>
                <span class="relative block">
                <svg class="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-[#9b9b9b]" viewBox="0 0 20 20" fill="none" aria-hidden="true">
                  <path d="M10 10a3 3 0 1 0 0-6 3 3 0 0 0 0 6Zm-5 6a5 5 0 0 1 10 0" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" />
                </svg>
                  <input v-model="staffForm.name" class="h-[47px] w-full rounded-[9px] border border-[#dfdfdf] bg-white pl-12 pr-4 text-[18px] outline-none placeholder:text-[#9b9b9b] focus:border-[#111]" placeholder="e.g. Adebayo Ogundimu" />
                </span>
              </label>

            <div class="grid grid-cols-2 gap-3">
              <label class="block space-y-2 text-[15px] font-bold">
                <span>Email <span class="text-[#0b7f3a]">*</span></span>
                <span class="relative block">
                  <svg class="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-[#9b9b9b]" viewBox="0 0 20 20" fill="none" aria-hidden="true">
                    <path d="M3.5 5.5h13v9h-13v-9Zm1 1 5.5 4 5.5-4" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" />
                  </svg>
                  <input v-model="staffForm.email" type="email" class="h-[47px] w-full rounded-[9px] border border-[#dfdfdf] bg-white pl-12 pr-4 text-[18px] outline-none placeholder:text-[#9b9b9b] focus:border-[#111]" placeholder="name@company.com" />
                </span>
              </label>

              <label class="block space-y-2 text-[15px] font-bold">
                <span>Phone number <span class="text-[#0b7f3a]">*</span></span>
                <span class="relative block">
                  <svg class="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-[#9b9b9b]" viewBox="0 0 20 20" fill="none" aria-hidden="true">
                    <path d="M7.2 4.2 8.4 7 6.9 8.4c.7 1.5 1.9 2.8 3.5 3.6l1.5-1.5 2.8 1.2-.4 2.6c-.1.6-.6 1-1.2 1A8.8 8.8 0 0 1 4.6 6.8c0-.6.4-1.1 1-1.2l1.6-.4Z" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round" />
                  </svg>
                  <input v-model="staffForm.phone" class="h-[47px] w-full rounded-[9px] border border-[#dfdfdf] bg-white pl-12 pr-4 text-[18px] outline-none placeholder:text-[#9b9b9b] focus:border-[#111]" placeholder="+234 800 000 0000" />
                </span>
              </label>
            </div>

          </div>
        </section>

        <section class="mt-9">
          <div class="mb-5 flex items-start gap-4">
            <span class="grid h-6 w-6 place-items-center rounded-full bg-black text-[13px] font-bold text-white">2</span>
            <span>
              <h3 class="text-[20px] font-bold leading-tight">Role & permissions</h3>
              <p class="mt-1 text-[15px] text-[#5d5d5d]">Permissions are automatically assigned based on role.</p>
            </span>
          </div>

          <div class="grid grid-cols-2 gap-[10px]">
            <button
              v-for="role in roles"
              :key="role.name"
              type="button"
              class="relative min-h-[74px] cursor-pointer rounded-[9px] border bg-white px-4 py-4 text-left"
              :class="staffForm.role === role.name ? 'border-black ring-1 ring-black' : 'border-[#dfdfdf] hover:border-[#888]'"
              @click="staffForm.role = role.name">
              <strong class="block text-[16px] leading-tight">{{ role.name }}</strong>
              <span class="mt-1 block text-[15px] text-[#5b5b5b]">{{ role.summary }}</span>
              <span v-if="staffForm.role === role.name" class="absolute right-4 top-1/2 grid h-[18px] w-[18px] -translate-y-1/2 place-items-center rounded-full bg-black text-white">
                <svg class="h-3 w-3" viewBox="0 0 20 20" fill="none" aria-hidden="true">
                  <path d="m5 10.4 3 3 7-7" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" />
                </svg>
              </span>
            </button>
          </div>

          <div class="mt-[14px] rounded-[9px] border border-[#dfdfdf] bg-white p-5">
            <div class="mb-4 flex items-start gap-3">
              <svg class="mt-1 h-5 w-5 text-black" viewBox="0 0 20 20" fill="none" aria-hidden="true">
                <path d="M10 3.5 15 5v4.3c0 3.2-2 5.8-5 7.2-3-1.4-5-4-5-7.2V5l5-1.5Z" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round" />
              </svg>
              <span>
                <strong class="block text-[17px]">{{ selectedRole.name }} permissions</strong>
                <span class="text-[15px] text-[#5b5b5b]">{{ selectedRole.description }}</span>
              </span>
            </div>
            <div class="space-y-4">
              <div v-for="permission in selectedRole.permissions" :key="permission.title" class="flex gap-3">
                <svg class="mt-1 h-4 w-4 shrink-0 text-[#07843d]" viewBox="0 0 20 20" fill="none" aria-hidden="true">
                  <path d="m5 10.4 3 3 7-7" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
                </svg>
                <span>
                  <strong class="block text-[15px]">{{ permission.title }}</strong>
                  <span class="text-[15px] text-[#5b5b5b]">{{ permission.detail }}</span>
                </span>
              </div>
            </div>
          </div>

          <label v-if="editingStaff" class="mt-4 block space-y-2 text-[15px] font-bold">
            <span>Status</span>
            <select v-model="staffForm.status" class="h-[47px] w-full rounded-[9px] border border-[#dfdfdf] bg-white px-4 text-[18px] outline-none focus:border-[#111]">
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
            </select>
          </label>
        </section>

        <section v-if="!editingStaff" class="mt-9 pb-4">
          <div class="mb-5 flex items-start gap-4">
            <span class="grid h-6 w-6 place-items-center rounded-full bg-black text-[13px] font-bold text-white">3</span>
            <span>
              <h3 class="text-[20px] font-bold leading-tight">Sign-in credentials</h3>
              <p class="mt-1 text-[15px] text-[#5d5d5d]">A password your staff will use for first sign-in.</p>
            </span>
          </div>

          <label class="block space-y-2 text-[15px] font-bold">
            <span>Password <span class="text-[#0b7f3a]">*</span></span>
            <span class="grid grid-cols-[1fr_123px] gap-3">
              <span class="relative block">
                <input v-model="staffForm.password" :type="showPassword ? 'text' : 'password'" class="h-[47px] w-full rounded-[9px] border border-[#dfdfdf] bg-white px-4 pr-20 text-[18px] outline-none focus:border-[#111]" />
                <span class="absolute right-3 top-1/2 flex -translate-y-1/2 items-center gap-3 text-[#9b9b9b]">
                  <button type="button" class="cursor-pointer" @click="showPassword = !showPassword" aria-label="Toggle password visibility">
                    <svg class="h-5 w-5" viewBox="0 0 20 20" fill="none" aria-hidden="true">
                      <path d="M2.8 10s2.5-4 7.2-4 7.2 4 7.2 4-2.5 4-7.2 4-7.2-4-7.2-4Z" stroke="currentColor" stroke-width="1.5" />
                      <circle cx="10" cy="10" r="1.7" stroke="currentColor" stroke-width="1.5" />
                    </svg>
                  </button>
                  <button type="button" class="cursor-pointer" @click="copyPassword" aria-label="Copy password">
                    <svg class="h-5 w-5" viewBox="0 0 20 20" fill="none" aria-hidden="true">
                      <rect x="7" y="6" width="8" height="10" rx="1.5" stroke="currentColor" stroke-width="1.5" />
                      <path d="M5 13H4.5A1.5 1.5 0 0 1 3 11.5v-7A1.5 1.5 0 0 1 4.5 3H10a1.5 1.5 0 0 1 1.5 1.5V5" stroke="currentColor" stroke-width="1.5" />
                    </svg>
                  </button>
                </span>
              </span>
              <button type="button" class="flex h-[47px] cursor-pointer items-center justify-center gap-2 rounded-[9px] border border-[#dfdfdf] bg-white text-[16px] font-bold hover:bg-[#f7f7f7]" @click="generatePassword">
                <svg class="h-5 w-5" viewBox="0 0 20 20" fill="none" aria-hidden="true">
                  <path d="M15.5 7A5.5 5.5 0 0 0 5 5.5L3.5 7M4.5 13A5.5 5.5 0 0 0 15 14.5l1.5-1.5M3.5 3.5V7H7M16.5 16.5V13H13" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" />
                </svg>
                Generate
              </button>
            </span>
            <span class="block text-[14px] font-normal text-[#666]">Staff will be required to change this password on first sign-in.</span>
          </label>

          <label class="mt-5 block space-y-2 text-[15px] font-bold">
            <span>Confirm password <span class="text-[#0b7f3a]">*</span></span>
            <span class="relative block">
              <input v-model="staffForm.passwordConfirmation" :type="showConfirmationPassword ? 'text' : 'password'" class="h-[47px] w-full rounded-[9px] border border-[#dfdfdf] bg-white px-4 pr-12 text-[18px] outline-none focus:border-[#111]" />
              <button type="button" class="absolute right-3 top-1/2 -translate-y-1/2 cursor-pointer text-[#9b9b9b]" @click="showConfirmationPassword = !showConfirmationPassword" aria-label="Toggle confirmation password visibility">
                <svg class="h-5 w-5" viewBox="0 0 20 20" fill="none" aria-hidden="true">
                  <path d="M2.8 10s2.5-4 7.2-4 7.2 4 7.2 4-2.5 4-7.2 4-7.2-4-7.2-4Z" stroke="currentColor" stroke-width="1.5" />
                  <circle cx="10" cy="10" r="1.7" stroke="currentColor" stroke-width="1.5" />
                </svg>
              </button>
            </span>
          </label>

          <label class="mt-6 flex cursor-pointer gap-3 rounded-[9px] border border-[#dfdfdf] bg-white p-4">
            <input v-model="staffForm.sendInvite" type="checkbox" class="mt-1 h-[16px] w-[16px] accent-[#1473e6]" />
            <span>
              <strong class="block text-[16px]">Send invite email with sign-in instructions</strong>
              <span class="text-[15px] text-[#5b5b5b]">The staff member will receive their email and password at their email address.</span>
            </span>
          </label>
        </section>
      </div>

      <footer class="flex min-h-[76px] items-center justify-end gap-3 border-t border-[#e5e5e5] bg-white px-[30px]">
        <button type="button" class="h-[44px] rounded-[9px] border border-[#dfdfdf] bg-white px-5 text-[16px] font-bold hover:bg-[#f7f7f7]" @click="closeDrawer">Cancel</button>
        <button type="button" class="flex h-[44px] items-center justify-center gap-2 rounded-[9px] px-5 text-[16px] font-bold text-white" :class="canSubmit && !isSaving ? 'bg-black hover:bg-[#202020]' : 'cursor-not-allowed bg-[#9b9b9b]'" :disabled="!canSubmit || isSaving" :aria-busy="isSaving" @click="submitStaff">
          <svg v-if="isSaving" class="h-4 w-4 animate-spin" viewBox="0 0 20 20" fill="none" aria-hidden="true">
            <circle cx="10" cy="10" r="7" stroke="currentColor" stroke-opacity="0.35" stroke-width="2" />
            <path d="M17 10a7 7 0 0 0-7-7" stroke="currentColor" stroke-width="2" stroke-linecap="round" />
          </svg>
          {{ isSaving ? (editingStaff ? 'Saving...' : 'Creating...') : (editingStaff ? 'Save changes' : 'Create staff') }}
        </button>
      </footer>
    </aside>
  </Transition>
</template>

<script setup>
import { computed, onMounted, onUnmounted, reactive, ref, watch } from 'vue'
import { createStaff as createStaffRequest, deleteStaff, listStaff, updateStaff } from '../services/staff'

const staffSearch = ref('')
const roleFilter = ref('All roles')
const isDrawerOpen = ref(false)
const showPassword = ref(false)
const showConfirmationPassword = ref(false)
const isLoading = ref(false)
const isSaving = ref(false)
const errorMessage = ref('')
const activeActionsId = ref(null)
const editingStaff = ref(null)
const page = ref(1)
const lastPage = ref(1)
const totalStaff = ref(0)
let searchTimer
const staffForm = reactive({
  name: '',
  email: '',
  phone: '',
  role: 'Fleet Manager',
  password: 'routeline@2026',
  passwordConfirmation: 'routeline@2026',
  status: 'active',
  sendInvite: true
})

const roles = [
  {
    name: 'Terminal Manager',
    summary: 'Leads day-to-day operations at an assigned terminal',
    description: 'Responsible for terminal staff, daily activity, revenue oversight and safe, on-time departures.',
    permissions: [
      { title: 'Manage terminal staff', detail: 'Invite, update and suspend staff assigned to the terminal.' },
      { title: 'View terminal reports', detail: 'Access operational, sales and revenue summaries.' },
      { title: 'Approve departures', detail: 'Review manifests and release scheduled departures.' }
    ]
  },
  {
    name: 'Route Manager',
    summary: 'Plans and oversees the company route network',
    description: 'Responsible for creating, updating and monitoring routes, schedules and route performance across the transport network.',
    permissions: [
      { title: 'Manage routes', detail: 'Create, update and remove routes in the company network.' },
      { title: 'Manage route schedules', detail: 'Set route departure times, availability and operating status.' },
      { title: 'View route performance', detail: 'Monitor route activity, demand and operational performance.' }
    ]
  },
  {
    name: 'Cashier',
    summary: 'Sells tickets and handles payments',
    description: 'Handles ticket payments, cash reconciliation and customer payment support.',
    permissions: [
      { title: 'Sell tickets', detail: 'Create paid bookings for walk-in passengers.' },
      { title: 'Record payments', detail: 'Log cash, POS and transfer payments.' },
      { title: 'View shift totals', detail: 'Track sales collected during assigned shifts.' }
    ]
  },
  {
    name: 'Dispatcher',
    summary: 'Schedules and dispatches departures',
    description: 'Coordinates vehicle loading, manifests and trip departures.',
    permissions: [
      { title: 'Manage manifests', detail: 'Assign passengers and parcels to departures.' },
      { title: 'Dispatch trips', detail: 'Mark vehicles as departed from terminals.' },
      { title: 'Update schedules', detail: 'Adjust departure times and loading status.' }
    ]
  },
  {
    name: 'Fleet Manager',
    summary: 'Manages vehicles and maintenance',
    description: 'Responsible for the bus fleet. Tracks vehicle health, schedules maintenance, monitors fuel consumption and assigns vehicles to routes.',
    permissions: [
      { title: 'Manage vehicles', detail: 'Add, retire and edit details for buses in the fleet.' },
      { title: 'Schedule maintenance', detail: 'Plan service intervals and log repairs.' },
      { title: 'Track fuel & expenses', detail: 'Record fuel purchases, mileage and operating costs.' },
      { title: 'Assign vehicles to routes', detail: 'Allocate the fleet across terminals and trip schedules.' }
    ]
  },
  {
    name: 'Auditor',
    summary: 'Read-only access to financial data',
    description: 'Reviews financial activity and operational records without changing them.',
    permissions: [
      { title: 'View finance records', detail: 'Inspect revenue, refunds and payment summaries.' },
      { title: 'Export reports', detail: 'Download audit-ready transaction reports.' },
      { title: 'Review activity logs', detail: 'See staff actions across the workspace.' }
    ]
  },
  {
    name: 'Agent',
    summary: 'Sells tickets via remote channels',
    description: 'Handles remote ticket sales and basic passenger support.',
    permissions: [
      { title: 'Create bookings', detail: 'Reserve and sell passenger tickets.' },
      { title: 'View assigned sales', detail: 'Track bookings created by the agent.' },
      { title: 'Help passengers', detail: 'Update passenger contact details and booking notes.' }
    ]
  },
  {
    name: 'Driver',
    summary: 'Operates assigned vehicles',
    description: 'Receives trip assignments and updates vehicle journey status.',
    permissions: [
      { title: 'View assigned trips', detail: 'See departure details and trip manifest.' },
      { title: 'Update trip status', detail: 'Mark trips as started, delayed or completed.' },
      { title: 'Report issues', detail: 'Log vehicle faults and route incidents.' }
    ]
  },
  {
    name: 'Support',
    summary: 'Handles customer enquiries',
    description: 'Responds to passenger support issues and parcel enquiries.',
    permissions: [
      { title: 'View customer records', detail: 'Find bookings, parcels and passenger details.' },
      { title: 'Update support notes', detail: 'Add resolution notes to enquiries.' },
      { title: 'Escalate cases', detail: 'Forward finance or operations cases to managers.' }
    ]
  }
]

const staffMembers = ref([])

const selectedRole = computed(() => roles.find((role) => role.name === staffForm.role) || roles[0])

const filteredStaff = computed(() => staffMembers.value.filter((member) => roleFilter.value === 'All roles' || member.role === roleFilter.value))

const canCreateStaff = computed(() => {
  return hasText(staffForm.name)
    && isValidEmail(staffForm.email)
    && hasText(staffForm.phone)
    && hasText(staffForm.role)
    && staffForm.password.length >= 8
    && staffForm.password === staffForm.passwordConfirmation
})

const canSubmit = computed(() => editingStaff.value ? hasText(staffForm.name) && isValidEmail(staffForm.email) && hasText(staffForm.phone) : canCreateStaff.value)

const permissionSlugs = {
  'Route Manager': ['route_manager'], 'Terminal Manager': ['terminal_manager'], Cashier: ['cashier'], Dispatcher: ['dispatcher'],
  'Fleet Manager': ['fleet_manager'], Auditor: ['auditor'], Agent: ['agent'], Driver: ['driver'], Support: ['support']
}

function hasText(value) {
  return String(value || '').trim().length > 0
}

function isValidEmail(value) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(value || '').trim())
}

function openDrawer() {
  editingStaff.value = null
  errorMessage.value = ''
  isDrawerOpen.value = true
}

function closeDrawer() {
  isDrawerOpen.value = false
  editingStaff.value = null
}

function initialsFromName(name) {
  const words = name.trim().split(/\s+/)
  return words.slice(0, 2).map((word) => word[0]).join('').toUpperCase()
}

function normalizeMember(member) {
  return {
    ...member,
    initials: initialsFromName(member.name || ''),
    role: formatRole(member.role),
    permission: formatPermissions(member.permissions),
    terminal: member.terminal?.name || member.company?.brand_name || '--',
    status: formatStatus(member.status),
    phone: member.phone || '--'
  }
}

function formatRole(role) {
  return String(role || '').replace(/_/g, ' ').replace(/\b\w/g, (letter) => letter.toUpperCase())
}

function formatStatus(status) {
  return String(status || 'active').replace(/\b\w/g, (letter) => letter.toUpperCase())
}

function formatPermissions(permissions) {
  if (!Array.isArray(permissions) || permissions.length === 0) return '--'
  return permissions.map((permission) => formatRole(permission)).join(', ')
}

async function loadStaff(nextPage = 1) {
  isLoading.value = true
  errorMessage.value = ''
  try {
    const response = await listStaff({ search: staffSearch.value, page: nextPage })
    const rows = Array.isArray(response) ? response : response.data || response.users || []
    staffMembers.value = rows.map(normalizeMember)
    page.value = response.meta?.current_page || response.meta?.currentPage || nextPage
    lastPage.value = response.meta?.last_page || response.meta?.lastPage || 1
    totalStaff.value = response.meta?.total || staffMembers.value.length
  } catch (error) {
    errorMessage.value = error.message
  } finally {
    isLoading.value = false
  }
}

function toggleActions(id) {
  activeActionsId.value = activeActionsId.value === id ? null : id
}

function openEdit(member) {
  activeActionsId.value = null
  editingStaff.value = member
  Object.assign(staffForm, {
    name: member.name || '', email: member.email || '', phone: member.phone || '',
    role: member.role || 'Fleet Manager', status: String(member.status || 'active').toLowerCase()
  })
  isDrawerOpen.value = true
}

async function submitStaff() {
  if (!canSubmit.value || isSaving.value) return
  isSaving.value = true
  errorMessage.value = ''
  try {
    const payload = { name: staffForm.name.trim(), email: staffForm.email.trim(), phone: staffForm.phone.trim(), permissions: permissionSlugs[staffForm.role] || [] }
    const response = editingStaff.value
      ? await updateStaff(editingStaff.value.id, { ...payload, status: staffForm.status })
      : await createStaffRequest({ ...payload, password: staffForm.password, password_confirmation: staffForm.passwordConfirmation })
    const saved = response.user || response.data
    if (saved) {
      const index = staffMembers.value.findIndex((member) => member.id === saved.id)
      if (index >= 0) staffMembers.value.splice(index, 1, normalizeMember(saved))
    }
    closeDrawer()
    await loadStaff(page.value)
  } catch (error) {
    errorMessage.value = error.message
  } finally {
    isSaving.value = false
  }
}

async function removeStaff(member) {
  activeActionsId.value = null
  if (!window.confirm(`Remove ${member.name}?`)) return
  try {
    await deleteStaff(member.id)
    await loadStaff(page.value)
  } catch (error) {
    errorMessage.value = error.message
  }
}

function generatePassword() {
  const characters = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789!@#$'
  staffForm.password = Array.from({ length: 12 }, () => characters[Math.floor(Math.random() * characters.length)]).join('')
  staffForm.passwordConfirmation = staffForm.password
}

async function copyPassword() {
  if (!navigator.clipboard) return
  await navigator.clipboard.writeText(staffForm.password)
}

watch(staffSearch, () => {
  clearTimeout(searchTimer)
  searchTimer = setTimeout(() => loadStaff(1), 350)
})

onMounted(() => loadStaff())
onUnmounted(() => clearTimeout(searchTimer))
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
