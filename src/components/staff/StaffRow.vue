<script setup>
import { Pencil, Trash2 } from '@lucide/vue'
import { getRoleBySlug, titleCaseSlug } from '../../lib/roles'
import { initials } from '../../utils/bookings'
import { formatDay } from '../../utils/datetime'

defineProps({ staff: { type: Object, required: true }, canManage: Boolean, isSelf: Boolean, mobile: Boolean })
defineEmits(['edit', 'remove'])

const roleName = (slug) => getRoleBySlug(slug)?.name || titleCaseSlug(slug)
const STATUS = {
  active: 'bg-[#DCFCE7] text-[#15803D]',
  suspended: 'bg-[#FEE2E2] text-[#DC2626]',
  inactive: 'bg-[#F5F5F4] text-[#57534E]'
}
</script>

<template>
  <li v-if="mobile" class="px-4 py-3">
    <div class="flex items-start gap-2.5">
      <div class="w-9 h-9 rounded-full bg-[#0C0A09] text-white text-xs font-bold flex items-center justify-center flex-shrink-0">{{ initials(staff.name) }}</div>
      <div class="min-w-0 flex-1">
        <div class="flex items-center justify-between gap-2">
          <p class="text-sm font-bold text-[#0C0A09] truncate">{{ staff.name }}</p>
          <span class="inline-block px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider" :class="STATUS[staff.status] || STATUS.inactive">{{ staff.status }}</span>
        </div>
        <p class="text-[11px] text-[#57534E] truncate">{{ staff.email }}</p>
        <div class="flex flex-wrap items-center gap-1.5 mt-1.5">
          <span v-for="s in staff.permissions" :key="s" class="inline-flex items-center px-2 py-0.5 bg-[#F5F5F4] border border-[#E7E5E4] rounded text-[11px] font-semibold text-[#0C0A09] whitespace-nowrap">{{ roleName(s) }}</span>
        </div>
        <div v-if="canManage" class="flex items-center gap-3 mt-2">
          <button class="text-xs font-semibold text-[#57534E] hover:text-[#0C0A09] cursor-pointer" @click="$emit('edit')">Edit</button>
          <button v-if="!isSelf" class="text-xs font-semibold text-[#DC2626] hover:text-[#B91C1C] cursor-pointer" @click="$emit('remove')">Remove</button>
        </div>
      </div>
    </div>
  </li>
  <tr v-else class="hover:bg-[#FAFAF9] transition-colors">
    <td class="px-5 py-3">
      <div class="flex items-center gap-2.5">
        <div class="w-8 h-8 rounded-full bg-[#0C0A09] text-white text-[11px] font-bold flex items-center justify-center flex-shrink-0">{{ initials(staff.name) }}</div>
        <div class="min-w-0">
          <p class="text-xs font-bold text-[#0C0A09] truncate">{{ staff.name }}<span v-if="isSelf" class="ml-1.5 text-[10px] font-semibold text-[#A8A29E]">(you)</span></p>
          <p class="text-[11px] text-[#57534E] truncate">{{ staff.email }}</p>
        </div>
      </div>
    </td>
    <td class="px-5 py-3">
      <div class="flex flex-wrap gap-1">
        <span v-for="s in staff.permissions" :key="s" class="inline-flex items-center px-2 py-0.5 bg-[#F5F5F4] border border-[#E7E5E4] rounded text-[11px] font-semibold text-[#0C0A09] whitespace-nowrap">{{ roleName(s) }}</span>
        <span v-if="!staff.permissions.length" class="text-xs text-[#A8A29E]">—</span>
      </div>
    </td>
    <td class="px-5 py-3 text-xs text-[#0C0A09]">{{ staff.phone || '—' }}</td>
    <td class="px-5 py-3">
      <span class="inline-block px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider" :class="STATUS[staff.status] || STATUS.inactive">{{ staff.status }}</span>
    </td>
    <td class="px-5 py-3 text-xs text-[#57534E]">{{ formatDay(staff.created_at) }}</td>
    <td v-if="canManage" class="px-5 py-3">
      <div class="flex items-center justify-end gap-0.5">
        <button class="p-1.5 rounded hover:bg-[#F5F5F4] text-[#A8A29E] hover:text-[#0C0A09] transition-colors cursor-pointer" aria-label="Edit staff" @click="$emit('edit')"><Pencil class="w-4 h-4" /></button>
        <button v-if="!isSelf" class="p-1.5 rounded hover:bg-[#FEE2E2] text-[#A8A29E] hover:text-[#DC2626] transition-colors cursor-pointer" aria-label="Remove staff" @click="$emit('remove')"><Trash2 class="w-4 h-4" /></button>
      </div>
    </td>
  </tr>
</template>
