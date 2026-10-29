<template>
  <section class="px-10 py-11">
    <div class="mb-8 flex items-start justify-between gap-6">
      <div>
        <h1 class="text-[32px] font-bold leading-none tracking-[-0.04em]">Fleet</h1>
        <p class="mt-3 text-[18px] text-[#2d2d2d]">{{ vehicles.length }} vehicles across all terminals</p>
      </div>
      <button type="button" class="flex h-[46px] cursor-pointer items-center gap-3 rounded-[9px] bg-black px-5 text-[18px] font-bold text-white hover:bg-[#202020]" @click="openDrawer">
        <svg class="h-5 w-5" viewBox="0 0 20 20" fill="none" aria-hidden="true">
          <path d="M10 4v12M4 10h12" stroke="currentColor" stroke-width="2" stroke-linecap="round" />
        </svg>
        Register vehicle
      </button>
    </div>

    <div class="mb-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
      <div class="rounded-[12px] border border-[#e0e0e0] bg-white p-4">
        <div class="mb-3 grid h-9 w-9 place-items-center rounded-[8px] bg-[#fafafa]">
          <svg class="h-4 w-4 text-[#111]" viewBox="0 0 20 20" fill="none"><path d="m4 10 4 4 8-9" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" /></svg>
        </div>
        <p class="text-[24px] font-bold tracking-[-0.02em]">{{ stats.active }}</p>
        <p class="mt-0.5 text-[12px] text-[#666]">Active vehicles</p>
      </div>
      <div class="rounded-[12px] border border-[#e0e0e0] bg-white p-4">
        <div class="mb-3 grid h-9 w-9 place-items-center rounded-[8px] bg-[#fafafa]">
          <svg class="h-4 w-4 text-[#111]" viewBox="0 0 20 20" fill="none"><path d="M8.5 4.5 6 7l1.2 1.2L4.5 11l3 3 2.8-2.7L11.5 12.5l2.5-2.5-1.2-1.2 2.7-2.8-3-3-2.8 2.7L8.5 4.5Z" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round" /></svg>
        </div>
        <p class="text-[24px] font-bold tracking-[-0.02em]">{{ stats.inMaintenance }}</p>
        <p class="mt-0.5 text-[12px] text-[#666]">In maintenance</p>
      </div>
      <div class="rounded-[12px] border border-[#e0e0e0] bg-white p-4">
        <div class="mb-3 grid h-9 w-9 place-items-center rounded-[8px]" :class="stats.expiring > 0 ? 'bg-[#ffefc2] text-[#b45a00]' : 'bg-[#fafafa] text-[#111]'">
          <svg class="h-4 w-4" viewBox="0 0 20 20" fill="none"><path d="M10 3 3 6.5v4c0 4 3 6.7 7 7.5 4-.8 7-3.5 7-7.5v-4L10 3Zm0 5.5v3.2" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" /><circle cx="10" cy="14.2" r=".2" fill="currentColor" /></svg>
        </div>
        <p class="text-[24px] font-bold tracking-[-0.02em]">{{ stats.expiring }}</p>
        <p class="mt-0.5 text-[12px] text-[#666]">Docs expiring &le;30d</p>
      </div>
      <div class="rounded-[12px] border border-[#e0e0e0] bg-white p-4">
        <div class="mb-3 grid h-9 w-9 place-items-center rounded-[8px] bg-[#fafafa]">
          <svg class="h-4 w-4 text-[#111]" viewBox="0 0 20 20" fill="none"><path d="M7.5 10a3 3 0 1 0 0-6 3 3 0 0 0 0 6Zm-5 6a5 5 0 0 1 10 0M14 9.5a2.2 2.2 0 1 0 0-4.4M13.5 12.5A4 4 0 0 1 17.5 16" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" /></svg>
        </div>
        <p class="text-[24px] font-bold tracking-[-0.02em]">{{ stats.seats.toLocaleString() }}</p>
        <p class="mt-0.5 text-[12px] text-[#666]">Total seat capacity</p>
      </div>
    </div>

    <div class="mb-5 grid grid-cols-[1fr_238px] gap-3">
      <label class="relative block">
        <svg class="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-[#9b9b9b]" viewBox="0 0 20 20" fill="none" aria-hidden="true">
          <circle cx="9" cy="9" r="5.5" stroke="currentColor" stroke-width="1.5" />
          <path d="m13 13 3 3" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" />
        </svg>
        <input v-model="search" class="h-[47px] w-full rounded-[9px] border border-[#dfdfdf] bg-white pl-12 pr-4 text-[18px] outline-none placeholder:text-[#9b9b9b] focus:border-[#111]" placeholder="Search by registration, VIN, model or terminal..." />
      </label>

      <label class="relative block">
        <svg class="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-[#9b9b9b]" viewBox="0 0 20 20" fill="none" aria-hidden="true">
          <path d="M4 5h12l-5 6v3.5l-2 1V11L4 5Z" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round" />
        </svg>
        <select v-model="statusFilter" class="h-[47px] w-full appearance-none rounded-[9px] border border-[#dfdfdf] bg-white pl-12 pr-10 text-[17px] outline-none focus:border-[#111]">
          <option value="All">All statuses</option>
          <option v-for="s in VEHICLE_STATUSES" :key="s.id" :value="s.id">{{ s.label }}</option>
        </select>
      </label>
    </div>

    <div class="overflow-hidden rounded-[12px] border border-[#e0e0e0] bg-white">
      <table class="w-full border-collapse">
        <thead>
          <tr class="h-[49px] border-b border-[#e5e5e5] text-left text-[13px] font-bold uppercase tracking-[0.06em] text-[#444]">
            <th class="w-[22%] px-6">Vehicle</th>
            <th class="w-[18%] px-4">Make & model</th>
            <th class="w-[10%] px-4">Capacity</th>
            <th class="w-[16%] px-4">Insurance</th>
            <th class="w-[16%] px-4">Roadworthiness</th>
            <th class="w-[12%] px-4">Status</th>
            <th class="w-[6%] px-4"></th>
          </tr>
        </thead>
        <tbody v-if="isLoading">
          <tr v-for="n in 6" :key="'skeleton-' + n" class="h-[76px] border-b border-[#e5e5e5]">
            <td class="px-6"><div class="h-[16px] w-[75%] animate-pulse rounded bg-[#ececec]"></div></td>
            <td class="px-4"><div class="h-[16px] w-[70%] animate-pulse rounded bg-[#ececec]"></div></td>
            <td class="px-4"><div class="h-[16px] w-[40%] animate-pulse rounded bg-[#ececec]"></div></td>
            <td class="px-4"><div class="h-[16px] w-[75%] animate-pulse rounded bg-[#ececec]"></div></td>
            <td class="px-4"><div class="h-[16px] w-[75%] animate-pulse rounded bg-[#ececec]"></div></td>
            <td class="px-4"><div class="h-[22px] w-[70px] animate-pulse rounded-[5px] bg-[#ececec]"></div></td>
            <td class="px-4"></td>
          </tr>
        </tbody>
        <tbody v-else>
          <tr v-for="v in filteredVehicles" :key="v.id" class="h-[76px] cursor-pointer border-b border-[#e5e5e5] hover:bg-[#fafafa]" @click="openVehicle(v)">
            <td class="px-6">
              <p class="text-[16px] font-semibold text-[#111]">{{ v.registration_number }}</p>
              <p class="text-[13px] text-[#777]">{{ terminalTitle(v) || '—' }}</p>
            </td>
            <td class="px-4">
              <p class="text-[16px] text-[#333]">{{ v.make }} {{ v.model }}</p>
              <p class="text-[13px] text-[#777]">{{ v.year }}</p>
            </td>
            <td class="px-4 text-[16px] text-[#333]">{{ v.capacity }}</td>
            <td class="px-4">
              <div class="flex items-center gap-1.5">
                <span class="inline-flex h-[22px] items-center rounded-[5px] px-[8px] text-[11px] font-bold uppercase tracking-[0.04em]" :class="expiryClasses(daysUntil(v.insurance_expiry_date))">{{ expiryLabel(daysUntil(v.insurance_expiry_date)) }}</span>
                <span class="text-[13px] text-[#666]">{{ formatDate(v.insurance_expiry_date) }}</span>
              </div>
            </td>
            <td class="px-4">
              <div class="flex items-center gap-1.5">
                <span class="inline-flex h-[22px] items-center rounded-[5px] px-[8px] text-[11px] font-bold uppercase tracking-[0.04em]" :class="expiryClasses(daysUntil(v.roadworthiness_expiry_date))">{{ expiryLabel(daysUntil(v.roadworthiness_expiry_date)) }}</span>
                <span class="text-[13px] text-[#666]">{{ formatDate(v.roadworthiness_expiry_date) }}</span>
              </div>
            </td>
            <td class="px-4">
              <span class="inline-flex h-[30px] items-center rounded-[5px] px-[10px] text-[12px] font-bold uppercase tracking-[0.04em]" :class="statusClasses(v.status)">{{ v.status }}</span>
            </td>
            <td class="px-4">
              <svg class="h-4 w-4 text-[#9b9b9b]" viewBox="0 0 20 20" fill="none"><path d="m8 5 5 5-5 5" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" /></svg>
            </td>
          </tr>
          <tr v-if="filteredVehicles.length === 0" class="h-[80px]">
            <td colspan="7" class="px-6 text-[16px] text-[#666]">No vehicles match your search or filter.</td>
          </tr>
        </tbody>
      </table>
    </div>

    <Transition name="fade">
      <div v-if="isDrawerOpen" class="fixed inset-0 z-30 bg-black/40" @click="closeDrawer"></div>
    </Transition>

    <Transition name="fade">
      <div v-if="selectedVehicle">
        <VehicleInfo :vehicle="selectedVehicle" :terminals="terminals" @close="closeVehicle" @updated="handleUpdated" @deleted="handleDeleted" />
      </div>
    </Transition>

    <Transition name="slide-panel">
      <aside v-if="isDrawerOpen" class="fixed bottom-0 right-0 top-0 z-40 flex w-full max-w-[720px] flex-col bg-white shadow-[-18px_0_36px_rgba(0,0,0,0.16)]">
        <header class="flex min-h-[107px] items-start justify-between border-b border-[#e5e5e5] px-[30px] py-8">
          <div>
            <h2 class="text-[24px] font-bold leading-none tracking-[-0.03em]">Register a new vehicle</h2>
            <p class="mt-2 text-[16px] text-[#555]">Add a bus to the fleet with its compliance documents and seat plan.</p>
          </div>
          <button type="button" class="grid h-8 w-8 cursor-pointer place-items-center rounded hover:bg-[#f3f3f3]" @click="closeDrawer" aria-label="Close register vehicle panel">
            <svg class="h-6 w-6 text-[#555]" viewBox="0 0 20 20" fill="none" aria-hidden="true">
              <path d="m5 5 10 10M15 5 5 15" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" />
            </svg>
          </button>
        </header>

        <div class="flex-1 overflow-y-auto px-[30px] py-8">
          <div class="space-y-8">
            <!-- Identity -->
            <section class="space-y-4">
              <h3 class="text-[15px] font-bold">Vehicle identity</h3>
              <div class="grid grid-cols-2 gap-3">
                <label class="block space-y-2 text-[15px] font-bold">
                  <span>Registration number <span class="text-[#0b7f3a]">*</span></span>
                  <input v-model="form.registration_number" class="h-[47px] w-full rounded-[9px] border border-[#dfdfdf] bg-white px-4 font-mono text-[18px] uppercase outline-none placeholder:text-[#9b9b9b] placeholder:normal-case focus:border-[#111]" placeholder="LND-234-XY" />
                </label>
                <label class="block space-y-2 text-[15px] font-bold">
                  <span>VIN <span class="text-[#0b7f3a]">*</span></span>
                  <input v-model="form.vin" maxlength="17" class="h-[47px] w-full rounded-[9px] border bg-white px-4 font-mono text-[18px] uppercase outline-none placeholder:text-[#9b9b9b] placeholder:normal-case focus:border-[#111]" :class="vinValid ? 'border-[#dfdfdf]' : 'border-[#ef4444]'" placeholder="1HGCM82633A004352" />
                  <span v-if="!vinValid" class="block text-[12px] font-semibold text-[#ef4444]">VIN must be exactly 17 characters</span>
                </label>
              </div>
              <div class="grid grid-cols-2 gap-3">
                <label class="block space-y-2 text-[15px] font-bold">
                  <span>Assigned terminal</span>
                  <select v-model="form.terminal_id" class="h-[47px] w-full rounded-[9px] border border-[#dfdfdf] bg-white px-4 text-[18px] outline-none focus:border-[#111]">
                    <option value="">Select terminal</option>
                    <option v-for="t in terminals" :key="t.id" :value="t.id">{{ t.name }}</option>
                  </select>
                </label>
                <label class="block space-y-2 text-[15px] font-bold">
                  <span>Status</span>
                  <select v-model="form.status" class="h-[47px] w-full rounded-[9px] border border-[#dfdfdf] bg-white px-4 text-[18px] outline-none focus:border-[#111]">
                    <option v-for="s in VEHICLE_STATUSES" :key="s.id" :value="s.id">{{ s.label }}</option>
                  </select>
                </label>
              </div>
            </section>

            <!-- Model & seating -->
            <section class="space-y-4">
              <h3 class="text-[15px] font-bold">Model & seating</h3>
              <div class="grid grid-cols-3 gap-3">
                <label class="block space-y-2 text-[15px] font-bold">
                  <span>Make <span class="text-[#0b7f3a]">*</span></span>
                  <select :value="form.make" class="h-[47px] w-full rounded-[9px] border border-[#dfdfdf] bg-white px-4 text-[18px] outline-none focus:border-[#111]" @change="handleMakeChange($event.target.value)">
                    <option value="">Select make</option>
                    <option v-for="m in VEHICLE_CATALOGUE" :key="m.name" :value="m.name">{{ m.name }}</option>
                  </select>
                </label>
                <label class="block space-y-2 text-[15px] font-bold">
                  <span>Model <span class="text-[#0b7f3a]">*</span></span>
                  <select :value="form.model" :disabled="!selectedMake" class="h-[47px] w-full rounded-[9px] border border-[#dfdfdf] bg-white px-4 text-[18px] outline-none focus:border-[#111] disabled:bg-[#f7f7f7] disabled:text-[#9b9b9b]" @change="handleModelChange($event.target.value)">
                    <option value="">{{ selectedMake ? 'Select model' : 'Select a make first' }}</option>
                    <option v-for="m in selectedMake?.models ?? []" :key="m.name" :value="m.name">{{ m.name }} · {{ capacityOf(m.layout) }} seats</option>
                  </select>
                </label>
                <label class="block space-y-2 text-[15px] font-bold">
                  <span>Year <span class="text-[#0b7f3a]">*</span></span>
                  <input v-model.number="form.year" type="number" min="1990" max="2030" class="h-[47px] w-full rounded-[9px] border border-[#dfdfdf] bg-white px-4 text-[18px] outline-none placeholder:text-[#9b9b9b] focus:border-[#111]" placeholder="2022" />
                </label>
              </div>

              <div v-if="!selectedModel" class="rounded-[9px] border border-dashed border-[#dfdfdf] p-8 text-center">
                <p class="text-[15px] text-[#666]">Select a make and model to load its seat layout.</p>
              </div>

              <template v-else>
                <div class="flex flex-wrap items-center justify-between gap-2 rounded-[9px] border border-[#07843d]/20 bg-[#d8f7e5]/40 p-3">
                  <p class="text-[14px] text-[#111]">
                    <span class="font-bold">{{ capacity }} seats</span>
                    <span class="text-[#555]"> · {{ selectedModel.arrangement }} · {{ layout.rows }} rows{{ layout.backRowSeats ? ` · ${layout.backRowSeats}-seat rear bench` : '' }}</span>
                  </p>
                  <div class="flex items-center gap-3">
                    <button v-if="override" type="button" class="text-[12px] font-semibold text-[#555] hover:text-[#111]" @click="resetLayout">Reset to default</button>
                    <button type="button" class="text-[12px] font-semibold text-[#07843d] hover:text-[#056029]" @click="customising = !customising">{{ customising ? 'Hide' : 'Customise' }}</button>
                  </div>
                </div>

                <div v-if="customising && layout" class="grid grid-cols-4 gap-3 rounded-[9px] border border-[#e5e5e5] bg-[#fafafa] p-3">
                  <label class="block space-y-1 text-[13px] font-bold">
                    <span>Rows</span>
                    <input type="number" min="1" max="20" class="h-[42px] w-full rounded-[8px] border border-[#dfdfdf] bg-white px-3 text-[16px] outline-none focus:border-[#111]" :value="layout.rows" @input="patchLayout({ rows: clamp(Number($event.target.value), 1, 20) })" />
                  </label>
                  <label class="block space-y-1 text-[13px] font-bold">
                    <span>Seats across</span>
                    <input type="number" min="2" max="6" class="h-[42px] w-full rounded-[8px] border border-[#dfdfdf] bg-white px-3 text-[16px] outline-none focus:border-[#111]" :value="layout.columns" @input="patchLayout({ columns: clamp(Number($event.target.value), 2, 6) })" />
                  </label>
                  <label class="block space-y-1 text-[13px] font-bold">
                    <span>Aisle after</span>
                    <select class="h-[42px] w-full rounded-[8px] border border-[#dfdfdf] bg-white px-3 text-[15px] outline-none focus:border-[#111]" :value="layout.aisleAfter" @change="patchLayout({ aisleAfter: Number($event.target.value) })">
                      <option v-for="n in layout.columns - 1" :key="n" :value="n">Column {{ n }}</option>
                    </select>
                  </label>
                  <label class="block space-y-1 text-[13px] font-bold">
                    <span>Rear bench</span>
                    <select class="h-[42px] w-full rounded-[8px] border border-[#dfdfdf] bg-white px-3 text-[15px] outline-none focus:border-[#111]" :value="layout.backRowSeats ?? 0" @change="patchLayout({ backRowSeats: Number($event.target.value) === 0 ? undefined : Number($event.target.value) })">
                      <option :value="0">None</option>
                      <option v-for="n in [4, 5, 6]" :key="n" :value="n">{{ n }} seats</option>
                    </select>
                  </label>
                </div>

                <SeatMap :seats="seatLayout" :aisle-after="layout.aisleAfter" />
              </template>
            </section>

            <!-- Compliance -->
            <section class="space-y-4">
              <h3 class="text-[15px] font-bold">Compliance documents</h3>
              <div class="space-y-3 rounded-[9px] border border-[#e5e5e5] bg-[#fafafa] p-4">
                <p class="text-[13px] font-bold text-[#333]">Insurance</p>
                <div class="grid grid-cols-3 gap-3">
                  <label class="block space-y-1 text-[13px] font-bold">
                    <span>Provider <span class="text-[#0b7f3a]">*</span></span>
                    <input v-model="form.insurance_provider" class="h-[44px] w-full rounded-[8px] border border-[#dfdfdf] bg-white px-3 text-[15px] outline-none placeholder:text-[#9b9b9b] focus:border-[#111]" placeholder="Leadway Assurance" />
                  </label>
                  <label class="block space-y-1 text-[13px] font-bold">
                    <span>Policy number <span class="text-[#0b7f3a]">*</span></span>
                    <input v-model="form.insurance_policy_number" class="h-[44px] w-full rounded-[8px] border border-[#dfdfdf] bg-white px-3 font-mono text-[14px] outline-none placeholder:text-[#9b9b9b] focus:border-[#111]" placeholder="LW/MOT/2024/88213" />
                  </label>
                  <label class="block space-y-1 text-[13px] font-bold">
                    <span>Expiry date <span class="text-[#0b7f3a]">*</span></span>
                    <input v-model="form.insurance_expiry_date" type="date" class="h-[44px] w-full rounded-[8px] border border-[#dfdfdf] bg-white px-3 text-[15px] outline-none focus:border-[#111]" />
                  </label>
                </div>
              </div>

              <div class="space-y-3 rounded-[9px] border border-[#e5e5e5] bg-[#fafafa] p-4">
                <p class="text-[13px] font-bold text-[#333]">Roadworthiness</p>
                <div class="grid grid-cols-2 gap-3">
                  <label class="block space-y-1 text-[13px] font-bold">
                    <span>Certificate number <span class="text-[#0b7f3a]">*</span></span>
                    <input v-model="form.roadworthiness_certificate_number" class="h-[44px] w-full rounded-[8px] border border-[#dfdfdf] bg-white px-3 font-mono text-[14px] outline-none placeholder:text-[#9b9b9b] focus:border-[#111]" placeholder="RW-LAG-4471902" />
                  </label>
                  <label class="block space-y-1 text-[13px] font-bold">
                    <span>Expiry date <span class="text-[#0b7f3a]">*</span></span>
                    <input v-model="form.roadworthiness_expiry_date" type="date" class="h-[44px] w-full rounded-[8px] border border-[#dfdfdf] bg-white px-3 text-[15px] outline-none focus:border-[#111]" />
                  </label>
                </div>
              </div>
            </section>
          </div>
        </div>

        <div class="border-t border-[#e5e5e5] px-[30px] py-5">
          <div class="flex flex-wrap items-center gap-3">
            <button type="button" class="inline-flex h-[48px] items-center justify-center rounded-[10px] bg-black px-5 text-[16px] font-bold text-white disabled:opacity-40" :disabled="!canSubmit || isCreating" @click="registerVehicle">
              <span v-if="!isCreating">Register vehicle</span>
              <span v-else>Registering...</span>
            </button>
            <button type="button" class="inline-flex h-[48px] items-center justify-center rounded-[10px] border border-[#dfdfdf] bg-white px-5 text-[16px] font-semibold text-[#333] hover:border-[#999]" @click="closeDrawer">Cancel</button>
          </div>
        </div>
      </aside>
    </Transition>
  </section>
</template>

<script setup>
import { computed, onMounted, ref } from 'vue'
import { listVehicles, createVehicle } from '../services/vehicles'
import { listTerminals } from '../services/terminals'
import {
  VEHICLE_STATUSES,
  VEHICLE_CATALOGUE,
  getMake,
  getModel,
  capacityOf,
  generateSeatLayout,
  daysUntil,
  formatDate,
  statusClasses,
  expiryClasses,
  expiryLabel
} from '../lib/fleet'
import SeatMap from '../components/fleet/SeatMap.vue'
import VehicleInfo from './VehicleInfo.vue'

const isDrawerOpen = ref(false)
const search = ref('')
const statusFilter = ref('All')

const vehicles = ref([])
const terminals = ref([])
const selectedVehicle = ref(null)
const isCreating = ref(false)
const isLoading = ref(true)

function emptyForm() {
  return {
    registration_number: '',
    vin: '',
    make: '',
    model: '',
    year: new Date().getFullYear(),
    insurance_provider: '',
    insurance_policy_number: '',
    insurance_expiry_date: '',
    roadworthiness_certificate_number: '',
    roadworthiness_expiry_date: '',
    status: 'active',
    terminal_id: ''
  }
}

const form = ref(emptyForm())
/** Null means "use the model's factory layout". */
const override = ref(null)
const customising = ref(false)

function terminalLabel(t) {
  if (!t) return 'Unknown terminal'
  return t.title || t.name || t.code || t.label || 'Unknown terminal'
}

function terminalIdOf(v) {
  const terminal = v.assigned_terminal || v.terminal || null
  const terminalArray = Array.isArray(terminal) ? terminal[0] : terminal

  return v.terminal_id ||
    v.terminalId ||
    v.assigned_terminal_id ||
    v.assignedTerminalId ||
    (typeof v.terminal === 'string' ? v.terminal : '') ||
    terminalArray?.id ||
    v.terminal?.id ||
    v.terminal?.terminal_id ||
    v.terminal?.data?.id ||
    v.assigned_terminal?.id ||
    v.assigned_terminal?.terminal_id ||
    v.assigned_terminal?.data?.id ||
    ''
}

function transform(v) {
  const assignedTerminal = v.assigned_terminal || v.terminal || null
  const normalizedTerminal = Array.isArray(assignedTerminal) ? assignedTerminal[0] : assignedTerminal

  return {
    id: v.id || v._id || null,
    registration_number: v.registration_number || v.reg_no || '',
    vin: v.vin || '',
    make: v.make || '',
    model: v.model || '',
    year: v.year || null,
    capacity: v.capacity ?? (v.seat_layout ? v.seat_layout.length : 0),
    seat_layout: v.seat_layout || [],
    insurance_provider: v.insurance_provider || '',
    insurance_policy_number: v.insurance_policy_number || '',
    insurance_expiry_date: v.insurance_expiry_date || '',
    roadworthiness_certificate_number: v.roadworthiness_certificate_number || '',
    roadworthiness_expiry_date: v.roadworthiness_expiry_date || '',
    status: v.status || 'active',
    terminal_id: terminalIdOf(v),
    terminal_name: v.terminal_title || v.terminal_name || (normalizedTerminal ? terminalLabel(normalizedTerminal) : ''),
    assigned_terminal: normalizedTerminal || null,
    terminal: normalizedTerminal || null,
    maintenance: v.maintenance || []
  }
}

const stats = computed(() => {
  const active = vehicles.value.filter((v) => v.status === 'active').length
  const inMaintenance = vehicles.value.filter((v) => v.status === 'maintenance').length
  const expiring = vehicles.value.filter((v) => daysUntil(v.insurance_expiry_date) <= 30 || daysUntil(v.roadworthiness_expiry_date) <= 30).length
  const seats = vehicles.value.reduce((sum, v) => sum + (v.capacity || 0), 0)
  return { active, inMaintenance, expiring, seats }
})

const filteredVehicles = computed(() => {
  return vehicles.value.filter((v) => {
    const q = search.value.toLowerCase().trim()
    const matchesStatus = statusFilter.value === 'All' || v.status === statusFilter.value
    const matchesSearch =
      !q ||
      [v.registration_number, v.vin, `${v.make} ${v.model}`, terminalTitle(v)].some((field) => String(field || '').toLowerCase().includes(q))
    return matchesStatus && matchesSearch
  })
})

function terminalTitle(vehicle) {
  if (!vehicle) return ''

  const terminal = vehicle.assigned_terminal || vehicle.terminal || null
  if (terminal && typeof terminal === 'object') {
    if (Array.isArray(terminal) && terminal.length) return terminalLabel(terminal[0])
    return terminalLabel(terminal)
  }

  if (vehicle.terminal_title) return vehicle.terminal_title
  if (vehicle.terminal_name) return vehicle.terminal_name

  const terminalId = terminalIdOf(vehicle)
  if (terminalId) {
    const match = terminals.value.find((item) => String(item.id) === String(terminalId))
    if (match) return terminalLabel(match)
  }

  return ''
}

async function loadTerminalsList() {
  try {
    const res = await listTerminals()
    const items = (res?.data || res)?.map ? (res.data || res).map((t) => ({ id: t.id, name: terminalLabel(t) })) : []
    terminals.value = items
  } catch (err) {
    console.error('Failed to load terminals for fleet', err)
  }
}

async function loadVehicles() {
  isLoading.value = true
  try {
    const res = await listVehicles({ status: statusFilter.value })
    const items = (res?.data || res)?.map ? (res.data || res).map(transform) : []
    vehicles.value = items
  } catch (err) {
    console.error('Failed to load vehicles', err)
  } finally {
    isLoading.value = false
  }
}

onMounted(() => {
  loadTerminalsList()
  loadVehicles()
})

function openDrawer() {
  isDrawerOpen.value = true
}

function closeDrawer() {
  isDrawerOpen.value = false
  form.value = emptyForm()
  override.value = null
  customising.value = false
}

function openVehicle(v) {
  selectedVehicle.value = v
}

function closeVehicle() {
  selectedVehicle.value = null
}

const selectedMake = computed(() => (form.value.make ? getMake(form.value.make) : undefined))
const selectedModel = computed(() => (form.value.make && form.value.model ? getModel(form.value.make, form.value.model) : undefined))
const layout = computed(() => override.value ?? selectedModel.value?.layout ?? null)
const seatLayout = computed(() => (layout.value ? generateSeatLayout(layout.value) : []))
const capacity = computed(() => seatLayout.value.length)

function handleMakeChange(make) {
  form.value.make = make
  form.value.model = ''
  override.value = null
  customising.value = false
}

function handleModelChange(model) {
  form.value.model = model
  override.value = null
  customising.value = false
}

function clamp(value, min, max) {
  if (Number.isNaN(value)) return min
  return Math.max(min, Math.min(max, value))
}

function patchLayout(patch) {
  if (!layout.value) return
  const next = { ...layout.value, ...patch }
  if (next.aisleAfter >= next.columns) next.aisleAfter = next.columns - 1
  if (next.aisleAfter < 1) next.aisleAfter = 1
  if (next.backRowSeats && next.backRowSeats < next.columns) next.backRowSeats = next.columns
  override.value = next
}

function resetLayout() {
  override.value = null
}

const vinValid = computed(() => form.value.vin.length === 0 || form.value.vin.length === 17)

const canSubmit = computed(() => {
  const f = form.value
  return (
    !!f.registration_number.trim() &&
    f.vin.trim().length === 17 &&
    !!f.make &&
    !!f.model &&
    !!f.year &&
    !!f.insurance_provider.trim() &&
    !!f.insurance_policy_number.trim() &&
    !!f.insurance_expiry_date &&
    !!f.roadworthiness_certificate_number.trim() &&
    !!f.roadworthiness_expiry_date &&
    capacity.value > 0
  )
})

async function registerVehicle() {
  if (!canSubmit.value) return

  const payload = {
    registration_number: form.value.registration_number.trim().toUpperCase(),
    vin: form.value.vin.trim().toUpperCase(),
    make: form.value.make,
    model: form.value.model,
    year: form.value.year,
    capacity: capacity.value,
    seat_layout: seatLayout.value,
    insurance_provider: form.value.insurance_provider.trim(),
    insurance_policy_number: form.value.insurance_policy_number.trim(),
    insurance_expiry_date: form.value.insurance_expiry_date,
    roadworthiness_certificate_number: form.value.roadworthiness_certificate_number.trim(),
    roadworthiness_expiry_date: form.value.roadworthiness_expiry_date,
    status: form.value.status,
    terminal_id: form.value.terminal_id || null
  }

  isCreating.value = true
  try {
    await createVehicle(payload)
    await loadVehicles()
    closeDrawer()
  } catch (err) {
    alert(err.message || 'Failed to register vehicle')
  } finally {
    isCreating.value = false
  }
}

async function handleUpdated(payload) {
  const v = payload?.data ? (Array.isArray(payload.data) ? payload.data[0] : payload.data) : payload
  const updated = transform(v)
  const idx = vehicles.value.findIndex((x) => x.id === updated.id)
  if (idx !== -1) vehicles.value.splice(idx, 1, updated)
  selectedVehicle.value = null
  await loadVehicles()
}

function handleDeleted(id) {
  const idx = vehicles.value.findIndex((x) => x.id === id)
  if (idx !== -1) vehicles.value.splice(idx, 1)
  selectedVehicle.value = null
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
