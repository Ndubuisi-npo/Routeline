<template>
  <section class="px-10 py-11">
    <div class="mb-8 flex items-start justify-between gap-6">
      <div>
        <h1 class="text-[32px] font-bold leading-none tracking-[-0.04em]">Staff</h1>
        <p class="mt-3 text-[18px] text-[#2d2d2d]">{{ staffMembers.length }} team members across all terminals</p>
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
        <input v-model="staffSearch" class="h-[47px] w-full rounded-[9px] border border-[#dfdfdf] bg-white pl-12 pr-4 text-[18px] outline-none placeholder:text-[#9b9b9b] focus:border-[#111]" placeholder="Search by name, email or terminal..." />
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
            <th class="w-[19%] px-4">Terminal</th>
            <th class="w-[14%] px-4">Status</th>
            <th class="w-[14%] px-4">Last active</th>
            <th class="w-[6%] px-4"></th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="member in filteredStaff" :key="member.email" class="h-[76px] border-b border-[#e5e5e5]">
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
            <td class="px-4 text-[16px]">{{ member.terminal }}</td>
            <td class="px-4">
              <span class="inline-flex h-[30px] items-center rounded-[5px] px-[10px] text-[12px] font-bold uppercase tracking-[0.04em]" :class="member.status === 'Active' ? 'bg-[#d8f7e5] text-[#07843d]' : 'bg-[#ffefc2] text-[#b45a00]'">{{ member.status }}</span>
            </td>
            <td class="px-4 text-[15px] text-[#333]">{{ member.lastActive }}</td>
            <td class="px-4 text-right">
              <button type="button" class="grid h-8 w-8 place-items-center rounded text-[#aaa] hover:bg-[#f1f1f1]" aria-label="Staff actions">
                <svg class="h-5 w-5" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                  <circle cx="5" cy="10" r="1.3" /><circle cx="10" cy="10" r="1.3" /><circle cx="15" cy="10" r="1.3" />
                </svg>
              </button>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </section>

  <Transition name="fade">
    <div v-if="isDrawerOpen" class="fixed inset-0 z-30 bg-black/40" @click="closeDrawer"></div>
  </Transition>

  <Transition name="slide-panel">
    <aside v-if="isDrawerOpen" class="fixed bottom-0 right-0 top-0 z-40 flex w-full max-w-[720px] flex-col bg-white shadow-[-18px_0_36px_rgba(0,0,0,0.16)]">
      <header class="flex min-h-[107px] items-start justify-between border-b border-[#e5e5e5] px-[30px] py-8">
        <div>
          <h2 class="text-[24px] font-bold leading-none tracking-[-0.03em]">Add a new staff member</h2>
          <p class="mt-2 text-[16px] text-[#555]">They'll be able to sign in once you share their credentials.</p>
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

            <label class="block space-y-2 text-[15px] font-bold">
              <span>Staff ID <span class="text-[#0b7f3a]">*</span></span>
              <span class="relative block">
                <svg class="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-[#9b9b9b]" viewBox="0 0 20 20" fill="none" aria-hidden="true">
                  <path d="M5 5.5h10v9H5v-9Zm2.5 3h5M7.5 11h3" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" />
                </svg>
                <input v-model="staffForm.staffId" class="h-[47px] w-full rounded-[9px] border border-[#dfdfdf] bg-white pl-12 pr-4 text-[18px] outline-none placeholder:text-[#9b9b9b] focus:border-[#111]" placeholder="e.g. GT-STAFF-001" />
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

            <label class="block space-y-2 text-[15px] font-bold">
              <span>Branch / terminal <span class="text-[#0b7f3a]">*</span></span>
              <span class="relative block">
                <svg class="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-[#9b9b9b]" viewBox="0 0 20 20" fill="none" aria-hidden="true">
                  <path d="M10 17s5-4.3 5-8A5 5 0 0 0 5 9c0 3.7 5 8 5 8Zm0-6.2a1.8 1.8 0 1 0 0-3.6 1.8 1.8 0 0 0 0 3.6Z" stroke="currentColor" stroke-width="1.5" />
                </svg>
                <select v-model="staffForm.terminal" class="h-[47px] w-full appearance-none rounded-[9px] border border-[#dfdfdf] bg-white pl-12 pr-4 text-[18px] outline-none focus:border-[#111]">
                  <option v-for="terminal in terminals" :key="terminal" :value="terminal">{{ terminal }}</option>
                </select>
              </span>
            </label>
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
        </section>

        <section class="mt-9 pb-4">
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
        <button type="button" class="h-[44px] rounded-[9px] px-5 text-[16px] font-bold text-white" :class="canCreateStaff ? 'bg-black hover:bg-[#202020]' : 'cursor-not-allowed bg-[#9b9b9b]'" :disabled="!canCreateStaff" @click="createStaff">Create staff</button>
      </footer>
    </aside>
  </Transition>
</template>

<script setup>
import { computed, reactive, ref } from 'vue'

const staffSearch = ref('')
const roleFilter = ref('All roles')
const isDrawerOpen = ref(false)
const showPassword = ref(false)
const terminals = ['Jibowu, Lagos', 'Utako, Abuja', 'Head Office, Lagos', 'Sabon Gari, Kano', 'Mile 1, Port Harcourt']

const staffForm = reactive({
  name: '',
  staffId: '',
  email: '',
  phone: '',
  terminal: 'Jibowu, Lagos',
  role: 'Fleet Manager',
  password: 'routeline@2026',
  sendInvite: true
})

const roles = [
  {
    name: 'Terminal Manager',
    summary: 'Oversees daily terminal operations',
    description: 'Responsible for terminal activity, staff coordination and daily revenue oversight.',
    permissions: [
      { title: 'Manage terminal staff', detail: 'Invite, update and suspend staff in assigned terminal.' },
      { title: 'View terminal reports', detail: 'Access operational and sales summaries.' },
      { title: 'Approve departures', detail: 'Review manifests and release trip schedules.' }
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

const staffMembers = ref([
  { initials: 'J', name: 'jkhb', email: 'jn@guotransport.com', role: 'Driver', terminal: 'Jibowu, Lagos', status: 'Invited', lastActive: '--' },
  { initials: 'AO', name: 'Adebayo Ogundimu', email: 'adebayo.o@guotransport.com', role: 'Terminal Manager', terminal: 'Jibowu, Lagos', status: 'Active', lastActive: '2m ago' },
  { initials: 'CE', name: 'Chidinma Eze', email: 'chidinma.e@guotransport.com', role: 'Cashier', terminal: 'Jibowu, Lagos', status: 'Active', lastActive: '14m ago' },
  { initials: 'IY', name: 'Ibrahim Yusuf', email: 'ibrahim.y@guotransport.com', role: 'Dispatcher', terminal: 'Utako, Abuja', status: 'Active', lastActive: '1h ago' },
  { initials: 'FA', name: 'Funmi Adebanjo', email: 'funmi.a@guotransport.com', role: 'Fleet Manager', terminal: 'Head Office, Lagos', status: 'Active', lastActive: '32m ago' },
  { initials: 'EO', name: 'Emeka Okonkwo', email: 'emeka.o@guotransport.com', role: 'Auditor', terminal: 'Head Office, Lagos', status: 'Active', lastActive: '3h ago' },
  { initials: 'AM', name: 'Aisha Mohammed', email: 'aisha.m@guotransport.com', role: 'Agent', terminal: 'Sabon Gari, Kano', status: 'Active', lastActive: '8m ago' },
  { initials: 'TB', name: 'Tunde Bakare', email: 'tunde.b@guotransport.com', role: 'Driver', terminal: 'Jibowu, Lagos', status: 'Active', lastActive: '46m ago' },
  { initials: 'NI', name: 'Ngozi Iwuchukwu', email: 'ngozi.i@guotransport.com', role: 'Support', terminal: 'Head Office, Lagos', status: 'Active', lastActive: '1h ago' },
  { initials: 'SB', name: 'Suleiman Bello', email: 'suleiman.b@guotransport.com', role: 'Cashier', terminal: 'Utako, Abuja', status: 'Active', lastActive: '12m ago' },
  { initials: 'BA', name: 'Blessing Akpan', email: 'blessing.a@guotransport.com', role: 'Cashier', terminal: 'Mile 1, Port Harcourt', status: 'Active', lastActive: '4h ago' },
  { initials: 'HO', name: 'Hakeem Olatunji', email: 'hakeem.o@guotransport.com', role: 'Driver', terminal: 'Utako, Abuja', status: 'Invited', lastActive: '--' },
  { initials: 'RK', name: 'Rita Kalu', email: 'rita.k@guotransport.com', role: 'Support', terminal: 'Head Office, Lagos', status: 'Active', lastActive: '27m ago' }
])

const selectedRole = computed(() => roles.find((role) => role.name === staffForm.role) || roles[0])

const filteredStaff = computed(() => {
  const query = staffSearch.value.trim().toLowerCase()

  return staffMembers.value.filter((member) => {
    const matchesRole = roleFilter.value === 'All roles' || member.role === roleFilter.value
    const matchesQuery = !query
      || member.name.toLowerCase().includes(query)
      || member.email.toLowerCase().includes(query)
      || member.terminal.toLowerCase().includes(query)

    return matchesRole && matchesQuery
  })
})

const canCreateStaff = computed(() => {
  return hasText(staffForm.name)
    && isValidEmail(staffForm.email)
    && hasText(staffForm.staffId)
    && hasText(staffForm.phone)
    && hasText(staffForm.terminal)
    && hasText(staffForm.role)
    && staffForm.password.length >= 8
})

function hasText(value) {
  return String(value || '').trim().length > 0
}

function isValidEmail(value) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(value || '').trim())
}

function openDrawer() {
  isDrawerOpen.value = true
}

function closeDrawer() {
  isDrawerOpen.value = false
}

function initialsFromName(name) {
  const words = name.trim().split(/\s+/)
  return words.slice(0, 2).map((word) => word[0]).join('').toUpperCase()
}

function createStaff() {
  if (!canCreateStaff.value) return

  staffMembers.value.unshift({
    initials: initialsFromName(staffForm.name),
    name: staffForm.name,
    email: staffForm.email,
    role: staffForm.role,
    terminal: staffForm.terminal,
    status: 'Invited',
    lastActive: '--'
  })

  staffForm.name = ''
  staffForm.staffId = ''
  staffForm.email = ''
  staffForm.phone = ''
  staffForm.terminal = 'Jibowu, Lagos'
  staffForm.role = 'Fleet Manager'
  staffForm.password = 'routeline@2026'
  staffForm.sendInvite = true
  closeDrawer()
}

function generatePassword() {
  const characters = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789!@#$'
  staffForm.password = Array.from({ length: 12 }, () => characters[Math.floor(Math.random() * characters.length)]).join('')
}

async function copyPassword() {
  if (!navigator.clipboard) return
  await navigator.clipboard.writeText(staffForm.password)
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
